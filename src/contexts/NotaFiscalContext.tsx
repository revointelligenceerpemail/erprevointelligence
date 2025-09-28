import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { FaturaVenda } from '../types';
import { NotaFiscalService } from '../services/NotaFiscalService';

interface NotaFiscalContextType {
  faturas: FaturaVenda[];
  loading: boolean;
  error: string | null;
  loadFaturas: (page: number) => Promise<void>;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
}

const NotaFiscalContext = createContext<NotaFiscalContextType | undefined>(undefined);

const PAGE_SIZE = 10;

export const NotaFiscalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [faturas, setFaturas] = useState<FaturaVenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const service = useMemo(() => new NotaFiscalService(), []);
  
  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const loadFaturas = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const { data, count } = await service.getAllFaturas({ page, pageSize: PAGE_SIZE });
      setFaturas(data);
      setTotalItems(count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar notas fiscais';
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [service]);
  
  React.useEffect(() => {
    loadFaturas(1);
  }, [loadFaturas]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadFaturas(page);
    }
  };

  const value = {
    faturas,
    loading,
    error,
    loadFaturas,
    currentPage,
    totalPages,
    goToPage,
  };

  return (
    <NotaFiscalContext.Provider value={value}>
      {children}
    </NotaFiscalContext.Provider>
  );
};

export const useNotaFiscal = () => {
  const context = useContext(NotaFiscalContext);
  if (context === undefined) {
    throw new Error('useNotaFiscal must be used within a NotaFiscalProvider');
  }
  return context;
};
