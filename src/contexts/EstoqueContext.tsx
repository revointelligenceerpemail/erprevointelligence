import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { ProdutoComEstoque, EstoqueMovimento } from '../types';
import { EstoqueService } from '../services/EstoqueService';
import toast from 'react-hot-toast';

interface EstoqueContextType {
  produtos: ProdutoComEstoque[];
  loading: boolean;
  error: string | null;
  loadProdutos: (page: number) => Promise<void>;
  getHistorico: (produtoId: string) => Promise<EstoqueMovimento[]>;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
}

const EstoqueContext = createContext<EstoqueContextType | undefined>(undefined);

const PAGE_SIZE = 15;

export const EstoqueProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [produtos, setProdutos] = useState<ProdutoComEstoque[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const service = useMemo(() => new EstoqueService(), []);

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const loadProdutos = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const { data, count } = await service.getProdutosComEstoque({ page, pageSize: PAGE_SIZE });
      setProdutos(data);
      setTotalItems(count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar estoque';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  const getHistorico = async (produtoId: string): Promise<EstoqueMovimento[]> => {
    try {
      return await service.getHistoricoProduto(produtoId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar histórico';
      toast.error(errorMessage);
      return [];
    }
  };

  React.useEffect(() => {
    loadProdutos(1);
  }, [loadProdutos]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadProdutos(page);
    }
  };

  const value = {
    produtos,
    loading,
    error,
    loadProdutos,
    getHistorico,
    currentPage,
    totalPages,
    goToPage,
  };

  return (
    <EstoqueContext.Provider value={value}>
      {children}
    </EstoqueContext.Provider>
  );
};

export const useEstoque = () => {
  const context = useContext(EstoqueContext);
  if (context === undefined) {
    throw new Error('useEstoque must be used within a EstoqueProvider');
  }
  return context;
};
