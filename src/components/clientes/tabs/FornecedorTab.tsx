import React from 'react';
import { Cliente } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';

interface FornecedorTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const FornecedorTab: React.FC<FornecedorTabProps> = ({ formData, setFormData }) => {
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800">Dados do Fornecedor</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassInput
          placeholder="Condição de Pagamento Padrão"
          value={formData.condicaoPagamentoPadraoId || ''}
          onChange={(e) => handleChange('condicaoPagamentoPadraoId', e.target.value)}
        />
        <GlassInput
          type="number"
          placeholder="Prazo Médio de Entrega (dias)"
          value={formData.prazoMedioEntregaDias?.toString() || ''}
          onChange={(e) => handleChange('prazoMedioEntregaDias', parseInt(e.target.value, 10))}
        />
        <GlassInput
          placeholder="Categoria de Despesa Padrão"
          value={formData.categoriaDespesaPadraoId || ''}
          onChange={(e) => handleChange('categoriaDespesaPadraoId', e.target.value)}
        />
      </div>
    </div>
  );
};
