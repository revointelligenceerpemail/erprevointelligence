import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { PedidoVenda, PedidoVendaItem } from '../types';
import { PedidoVendaService } from '../services/PedidoVendaService';
import toast from 'react-hot-toast';

interface PedidoVendaContextType {
  pedidosVenda: PedidoVenda[];
  loading: boolean;
  error: string | null;
  createPedidoVenda: (
    pedidoData: Partial<Omit<PedidoVenda, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<PedidoVendaItem, 'id' | 'createdAt' | 'updatedAt' | 'pedidoId'>[]
  ) => Promise<PedidoVenda | void>;
  loadPedidosVenda: (page: number) => Promise<void>;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
}

const PedidoVendaContext = createContext<PedidoVendaContextType | undefined>(undefined);

const PAGE_SIZE = 10;

export const PedidoVendaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [pedidosVenda, setPedidosVenda] = useState<PedidoVenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  const pedidoService = useMemo(() => new PedidoVendaService(), []);

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const loadPedidosVenda = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const { data, count } = await pedidoService.getAllPedidosVenda({ page, pageSize: PAGE_SIZE });
      setPedidosVenda(data);
      setTotalItems(count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar pedidos de venda';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [pedidoService]);

  const createPedidoVenda = async (
    pedidoData: Partial<Omit<PedidoVenda, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<PedidoVendaItem, 'id' | 'createdAt' | 'updatedAt' | 'pedidoId'>[]
  ) => {
    const promise = pedidoService.createPedidoVenda(pedidoData, itensData);
    toast.promise(promise, {
      loading: 'Criando pedido de venda...',
      success: (newPedido) => {
        loadPedidosVenda(1); // Volta para a primeira página
        return 'Pedido de venda criado com sucesso!';
      },
      error: (err) => `Falha ao criar pedido: ${err.message}`,
    });
    return promise;
  };
  
  React.useEffect(() => {
    loadPedidosVenda(1);
  }, [loadPedidosVenda]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadPedidosVenda(page);
    }
  };

  const value = {
    pedidosVenda,
    loading,
    error,
    createPedidoVenda,
    loadPedidosVenda,
    currentPage,
    totalPages,
    goToPage,
  };

  return (
    <PedidoVendaContext.Provider value={value}>
      {children}
    </PedidoVendaContext.Provider>
  );
};

export const usePedidoVenda = () => {
  const context = useContext(PedidoVendaContext);
  if (context === undefined) {
    throw new Error('usePedidoVenda must be used within a PedidoVendaProvider');
  }
  return context;
};
