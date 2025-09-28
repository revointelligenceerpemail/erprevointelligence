import React, { createContext, useState, useMemo, useCallback, useContext, ReactNode, useEffect } from 'react';
import { FluxoCaixa, TipoMovimentoCaixa } from '../types';
import { FluxoCaixaService } from '../services/FluxoCaixaService';

interface CaixaContextType {
  movimentacoes: FluxoCaixa[];
  saldoAtual: number;
  totalEntradas: number;
  totalSaidas: number;
  loading: boolean;
  error: string | null;
  loadMovimentacoes: () => Promise<void>;
}

const CaixaContext = createContext<CaixaContextType | undefined>(undefined);

export const CaixaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [movimentacoes, setMovimentacoes] = useState<FluxoCaixa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const service = useMemo(() => new FluxoCaixaService(), []);

  const loadMovimentacoes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await service.getAllMovimentacoes();
      setMovimentacoes(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao carregar movimentações do caixa';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    loadMovimentacoes();
  }, [loadMovimentacoes]);

  const { saldoAtual, totalEntradas, totalSaidas } = useMemo(() => {
    return movimentacoes.reduce(
      (acc, mov) => {
        if (mov.tipo === TipoMovimentoCaixa.ENTRADA) {
          acc.totalEntradas += mov.valor;
          acc.saldoAtual += mov.valor;
        } else {
          acc.totalSaidas += mov.valor;
          acc.saldoAtual -= mov.valor;
        }
        return acc;
      },
      { saldoAtual: 0, totalEntradas: 0, totalSaidas: 0 }
    );
  }, [movimentacoes]);

  const value = {
    movimentacoes,
    saldoAtual,
    totalEntradas,
    totalSaidas,
    loading,
    error,
    loadMovimentacoes,
  };

  return (
    <CaixaContext.Provider value={value}>
      {children}
    </CaixaContext.Provider>
  );
};

export const useCaixa = () => {
  const context = useContext(CaixaContext);
  if (context === undefined) {
    throw new Error('useCaixa must be used within a CaixaProvider');
  }
  return context;
};
