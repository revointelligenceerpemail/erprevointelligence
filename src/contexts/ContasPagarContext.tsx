import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { ContaPagar } from '../types';
import { ContasPagarService } from '../services/ContasPagarService';

interface ContasPagarContextType {
  contas: ContaPagar[];
  loading: boolean;
  error: string | null;
  loadContas: () => Promise<void>;
  liquidarConta: (id: string) => Promise<void>;
  createConta: (data: Partial<Omit<ContaPagar, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  updateConta: (id: string, data: Partial<ContaPagar>) => Promise<void>;
}

const ContasPagarContext = createContext<ContasPagarContextType | undefined>(undefined);

export const ContasPagarProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contas, setContas] = useState<ContaPagar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const service = useMemo(() => new ContasPagarService(), []);

  const loadContas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await service.getAllContasPagar();
      setContas(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar contas a pagar';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  const liquidarConta = async (id: string) => {
    try {
      await service.liquidarConta(id);
      await loadContas();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao liquidar conta';
      setError(errorMessage);
      throw err;
    }
  };

  const createConta = async (data: Partial<Omit<ContaPagar, 'id' | 'createdAt' | 'updatedAt'>>) => {
    try {
      await service.createContaPagar(data);
      await loadContas();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar conta';
      setError(errorMessage);
      throw err;
    }
  };
  
  const updateConta = async (id: string, data: Partial<ContaPagar>) => {
    try {
      await service.updateContaPagar(id, data);
      await loadContas();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar conta';
      setError(errorMessage);
      throw err;
    }
  };

  React.useEffect(() => {
    loadContas();
  }, [loadContas]);

  const value = {
    contas,
    loading,
    error,
    loadContas,
    liquidarConta,
    createConta,
    updateConta,
  };

  return (
    <ContasPagarContext.Provider value={value}>
      {children}
    </ContasPagarContext.Provider>
  );
};

export const useContasPagar = () => {
  const context = useContext(ContasPagarContext);
  if (context === undefined) {
    throw new Error('useContasPagar must be used within a ContasPagarProvider');
  }
  return context;
};
