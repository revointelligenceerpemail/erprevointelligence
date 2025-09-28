import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { OrdemCompra, OrdemCompraItem } from '../types';
import { OrdemCompraService } from '../services/OrdemCompraService';
import toast from 'react-hot-toast';

interface OrdemCompraContextType {
  ordensCompra: OrdemCompra[];
  loading: boolean;
  error: string | null;
  createOrdemCompra: (
    ordemData: Partial<Omit<OrdemCompra, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<OrdemCompraItem, 'id' | 'createdAt' | 'updatedAt' | 'ordemCompraId'>[]
  ) => Promise<OrdemCompra | void>;
  loadOrdensCompra: (page: number) => Promise<void>;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
}

const OrdemCompraContext = createContext<OrdemCompraContextType | undefined>(undefined);

const PAGE_SIZE = 10;

export const OrdemCompraProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [ordensCompra, setOrdensCompra] = useState<OrdemCompra[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  const service = useMemo(() => new OrdemCompraService(), []);

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const loadOrdensCompra = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const { data, count } = await service.getAll({ page, pageSize: PAGE_SIZE });
      setOrdensCompra(data);
      setTotalItems(count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar ordens de compra';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  const createOrdemCompra = async (
    ordemData: Partial<Omit<OrdemCompra, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<OrdemCompraItem, 'id' | 'createdAt' | 'updatedAt' | 'ordemCompraId'>[]
  ) => {
    const promise = service.createWithItems(ordemData, itensData);
    toast.promise(promise, {
      loading: 'Criando ordem de compra...',
      success: () => {
        loadOrdensCompra(1);
        return 'Ordem de compra criada com sucesso!';
      },
      error: (err) => `Falha ao criar ordem: ${err.message}`,
    });
    return promise;
  };
  
  React.useEffect(() => {
    loadOrdensCompra(1);
  }, [loadOrdensCompra]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadOrdensCompra(page);
    }
  };

  const value = {
    ordensCompra,
    loading,
    error,
    createOrdemCompra,
    loadOrdensCompra,
    currentPage,
    totalPages,
    goToPage,
  };

  return (
    <OrdemCompraContext.Provider value={value}>
      {children}
    </OrdemCompraContext.Provider>
  );
};

export const useOrdemCompra = () => {
  const context = useContext(OrdemCompraContext);
  if (context === undefined) {
    throw new Error('useOrdemCompra must be used within a OrdemCompraProvider');
  }
  return context;
};
