import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { ContaReceber } from '../types';
import { ContasReceberService } from '../services/ContasReceberService';
import toast from 'react-hot-toast';

interface ContasReceberContextType {
  contas: ContaReceber[];
  loading: boolean;
  error: string | null;
  loadContas: (page: number) => Promise<void>;
  liquidarConta: (id: string) => Promise<void>;
  createConta: (data: Partial<Omit<ContaReceber, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  updateConta: (id: string, data: Partial<ContaReceber>) => Promise<void>;
  currentPage: number;
  totalPages: number;
  goToPage: (page: number) => void;
}

const ContasReceberContext = createContext<ContasReceberContextType | undefined>(undefined);

const PAGE_SIZE = 10;

export const ContasReceberProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contas, setContas] = useState<ContaReceber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const service = useMemo(() => new ContasReceberService(), []);

  const totalPages = Math.ceil(totalItems / PAGE_SIZE);

  const loadContas = useCallback(async (page: number) => {
    try {
      setLoading(true);
      setError(null);
      const { data, count } = await service.getAllContasReceber({ page, pageSize: PAGE_SIZE });
      setContas(data);
      setTotalItems(count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar contas a receber';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  const liquidarConta = async (id: string) => {
    try {
      await service.liquidarConta(id);
      await loadContas(currentPage); // Recarrega a página atual
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao liquidar conta';
      setError(errorMessage);
      throw err;
    }
  };

  const createConta = async (data: Partial<Omit<ContaReceber, 'id' | 'createdAt' | 'updatedAt'>>) => {
    try {
      await service.createContaReceber(data);
      await loadContas(1); // Volta para a primeira página
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar conta';
      setError(errorMessage);
      throw err;
    }
  };
  
  const updateConta = async (id: string, data: Partial<ContaReceber>) => {
    try {
      await service.updateContaReceber(id, data);
      await loadContas(currentPage);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar conta';
      setError(errorMessage);
      throw err;
    }
  };

  React.useEffect(() => {
    loadContas(1);
  }, [loadContas]);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      loadContas(page);
    }
  };

  const value = {
    contas,
    loading,
    error,
    loadContas,
    liquidarConta,
    createConta,
    updateConta,
    currentPage,
    totalPages,
    goToPage,
  };

  return (
    <ContasReceberContext.Provider value={value}>
      {children}
    </ContasReceberContext.Provider>
  );
};

export const useContasReceber = () => {
  const context = useContext(ContasReceberContext);
  if (context === undefined) {
    throw new Error('useContasReceber must be used within a ContasReceberProvider');
  }
  return context;
};
