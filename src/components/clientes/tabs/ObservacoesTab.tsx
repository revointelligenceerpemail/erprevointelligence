import React from 'react';
import { Cliente } from '../../../types';

interface ObservacoesTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const ObservacoesTab: React.FC<ObservacoesTabProps> = ({ formData, setFormData }) => {
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div>
      <label htmlFor="observacoes-gerais" className="text-sm text-gray-600 mb-1 block">Observações Gerais</label>
      <textarea
        id="observacoes-gerais"
        value={formData.observacoes || ''}
        onChange={(e) => handleChange('observacoes', e.target.value)}
        className="glass-input w-full h-64 resize-y"
        placeholder="Adicione qualquer observação relevante sobre este contato..."
      />
    </div>
  );
};
