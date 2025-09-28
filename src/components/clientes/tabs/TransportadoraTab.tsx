import React from 'react';
import { Cliente } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';
import { IMaskInput } from 'react-imask';

interface TransportadoraTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const TransportadoraTab: React.FC<TransportadoraTabProps> = ({ formData, setFormData }) => {
  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800">Dados da Transportadora</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <IMaskInput
          mask="AAA0*00"
          definitions={{
            '*': /[A-Z0-9]/,
          }}
          value={formData.placaVeiculo || ''}
          onAccept={(value) => handleChange('placaVeiculo', value.toUpperCase())}
          placeholder="Placa do Veículo (Mercosul)"
          className="glass-input"
        />
        <GlassInput
          placeholder="UF da Placa"
          value={formData.ufPlaca || ''}
          onChange={(e) => handleChange('ufPlaca', e.target.value)}
          maxLength={2}
        />
        <GlassInput
          placeholder="Registro ANTT"
          value={formData.registroAntt || ''}
          onChange={(e) => handleChange('registroAntt', e.target.value)}
        />
      </div>
      <textarea
        placeholder="Observações de Frete"
        value={formData.observacoesFrete || ''}
        onChange={(e) => handleChange('observacoesFrete', e.target.value)}
        className="glass-input h-24 resize-none w-full"
        maxLength={200}
      />
    </div>
  );
};
