import React, { createContext, useContext } from 'react';
import { Contrato } from '../types';
import { ContratoService } from '../services/ContratoService';
import { useCrud, ICrudService } from '../hooks/useCrud';

// Define a interface do contexto
interface ContratoContextType extends ReturnType<typeof useCrud<Contrato>> {}

// Cria o contexto
const ContratoContext = createContext<ContratoContextType | undefined>(undefined);

// Cria o provedor do contexto
export const ContratoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const contratoService = new ContratoService();
  const crud = useCrud<Contrato>({ service: contratoService as ICrudService<Contrato>, entityName: 'Contrato' });

  return (
    <ContratoContext.Provider value={crud}>
      {children}
    </ContratoContext.Provider>
  );
};

// Hook customizado para usar o contexto
export const useContratos = () => {
  const context = useContext(ContratoContext);
  if (context === undefined) {
    throw new Error('useContratos must be used within a ContratoProvider');
  }
  return context;
};
