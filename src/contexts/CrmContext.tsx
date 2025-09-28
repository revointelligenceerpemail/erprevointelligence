import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode } from 'react';
import { CrmOportunidade } from '../types';
import { CrmService } from '../services/CrmService';
import toast from 'react-hot-toast';

interface CrmContextType {
  oportunidades: CrmOportunidade[];
  loading: boolean;
  error: string | null;
  loadOportunidades: () => Promise<void>;
  createOportunidade: (data: Partial<Omit<CrmOportunidade, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  updateOportunidade: (id: string, data: Partial<CrmOportunidade>) => Promise<void>;
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

export const CrmProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [oportunidades, setOportunidades] = useState<CrmOportunidade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const service = useMemo(() => new CrmService(), []);

  const loadOportunidades = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await service.getAll();
      setOportunidades(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar oportunidades';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  const createOportunidade = async (data: Partial<Omit<CrmOportunidade, 'id' | 'createdAt' | 'updatedAt'>>) => {
    const promise = service.create(data as any);
    toast.promise(promise, {
      loading: 'Criando oportunidade...',
      success: () => {
        loadOportunidades();
        return 'Oportunidade criada com sucesso!';
      },
      error: (err) => `Falha ao criar: ${err.message}`,
    });
    await promise;
  };
  
  const updateOportunidade = async (id: string, data: Partial<CrmOportunidade>) => {
    const isStatusUpdateOnly = Object.keys(data).length === 1 && 'etapa' in data;
    
    const originalOportunidades = oportunidades;
    
    // Optimistic update
    setOportunidades(prev => prev.map(op => op.id === id ? { ...op, ...data } as CrmOportunidade : op));

    try {
      const updated = await service.update(id, data);
      setOportunidades(prev => prev.map(op => op.id === id ? updated : op));
      if (!isStatusUpdateOnly) {
        toast.success('Oportunidade atualizada com sucesso!');
      }
    } catch (err) {
      setOportunidades(originalOportunidades); // Revert on error
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar oportunidade';
      toast.error(`Falha ao atualizar: ${errorMessage}`);
      throw err;
    }
  };

  React.useEffect(() => {
    loadOportunidades();
  }, [loadOportunidades]);

  const value = {
    oportunidades,
    loading,
    error,
    loadOportunidades,
    createOportunidade,
    updateOportunidade,
  };

  return (
    <CrmContext.Provider value={value}>
      {children}
    </CrmContext.Provider>
  );
};

export const useCrm = () => {
  const context = useContext(CrmContext);
  if (context === undefined) {
    throw new Error('useCrm must be used within a CrmProvider');
  }
  return context;
};
