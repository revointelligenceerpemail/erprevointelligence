import React from 'react';
import { Cliente, ClienteSituacao } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';

interface ClienteTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const ClienteTab: React.FC<ClienteTabProps> = ({ formData, setFormData }) => {
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800">Dados do Cliente</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassInput
          type="number"
          placeholder="Limite de Crédito"
          value={formData.limiteCredito?.toString() || ''}
          onChange={(e) => handleChange('limiteCredito', parseFloat(e.target.value))}
        />
        <GlassInput
          placeholder="Tabela de Preços Padrão"
          value={formData.tabelaPrecoPadraoId || ''}
          onChange={(e) => handleChange('tabelaPrecoPadraoId', e.target.value)}
        />
        <select
          className="glass-input"
          value={formData.situacaoCliente || ClienteSituacao.ATIVO}
          onChange={(e) => handleChange('situacaoCliente', e.target.value)}
        >
          <option value={ClienteSituacao.ATIVO}>Ativo</option>
          <option value={ClienteSituacao.INATIVO}>Inativo</option>
        </select>
      </div>
      <GlassInput
        placeholder="Vendedor Associado"
        value={formData.vendedorId || ''}
        onChange={(e) => handleChange('vendedorId', e.target.value)}
      />
    </div>
  );
};
