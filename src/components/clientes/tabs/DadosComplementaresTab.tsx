import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Cliente } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';
import { VendedorService } from '../../../services/VendedorService';
import { CurrencyInput } from '../../ui/CurrencyInput';
import { AutocompleteInput } from '../../ui/AutocompleteInput';
import { InputWrapper } from '../../ui/InputWrapper';

interface DadosComplementaresTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const DadosComplementaresTab: React.FC<DadosComplementaresTabProps> = ({ formData, setFormData }) => {
  const vendedorService = useMemo(() => new VendedorService(), []);
  const [initialVendedorLabel, setInitialVendedorLabel] = useState('');

  useEffect(() => {
    if (formData.vendedorId) {
      vendedorService.repository.findById(formData.vendedorId).then(vendedor => {
        if (vendedor) {
          setInitialVendedorLabel(vendedor.nome);
        }
      });
    }
  }, [formData.vendedorId, vendedorService]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCurrencyChange = (field: keyof Cliente, unmaskedValue: string) => {
    const value = parseFloat(unmaskedValue);
    handleChange(field, isNaN(value) ? undefined : value);
  };
  
  const fetchVendedores = useCallback(async (query: string) => {
    const results = await vendedorService.search(query);
    return results.map(v => ({ value: v.id, label: v.nome }));
  }, [vendedorService]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <InputWrapper label="Estado Civil">
          <select className="glass-input" value={formData.estadoCivil || ''} onChange={(e) => handleChange('estadoCivil', e.target.value)}>
            <option value="">Selecione...</option>
            <option>Solteiro(a)</option>
            <option>Casado(a)</option>
            <option>Viúvo(a)</option>
            <option>Separado(a)</option>
            <option>Desquitado(a)</option>
          </select>
        </InputWrapper>
        <InputWrapper label="Profissão">
          <GlassInput value={formData.profissao || ''} onChange={(e) => handleChange('profissao', e.target.value)} />
        </InputWrapper>
        <InputWrapper label="Sexo">
          <select className="glass-input" value={formData.sexo || ''} onChange={(e) => handleChange('sexo', e.target.value)}>
            <option value="">Selecione...</option>
            <option>Masculino</option>
            <option>Feminino</option>
          </select>
        </InputWrapper>
        <InputWrapper label="Data de Nascimento">
          <GlassInput type="date" value={formData.dataNascimento ? new Date(formData.dataNascimento).toISOString().split('T')[0] : ''} onChange={(e) => handleChange('dataNascimento', e.target.value ? new Date(e.target.value) : undefined)} />
        </InputWrapper>
        <InputWrapper label="Naturalidade">
          <GlassInput value={formData.naturalidade || ''} onChange={(e) => handleChange('naturalidade', e.target.value)} />
        </InputWrapper>
        <InputWrapper label="Status no CRM">
          <select className="glass-input" value={formData.statusCrm || ''} onChange={(e) => handleChange('statusCrm', e.target.value)}>
            <option value="">Selecione...</option>
            <option>Cliente</option>
            <option>Lead</option>
            <option>Prospect</option>
          </select>
        </InputWrapper>
        <InputWrapper label="Vendedor">
           <AutocompleteInput
            value={formData.vendedorId || ''}
            onValueChange={(id) => handleChange('vendedorId', id)}
            fetchSuggestions={fetchVendedores}
            initialLabel={initialVendedorLabel}
            placeholder="Digite para buscar um vendedor..."
          />
        </InputWrapper>
        <InputWrapper label="Condição de Pagamento">
          <GlassInput value={formData.condicaoPagamentoPadraoId || ''} onChange={(e) => handleChange('condicaoPagamentoPadraoId', e.target.value)} />
        </InputWrapper>
        <InputWrapper label="Limite de Crédito">
          <CurrencyInput value={formData.limiteCredito ?? 0} onAccept={(v) => handleCurrencyChange('limiteCredito', v)} />
        </InputWrapper>
        <InputWrapper label="Data de Cadastro">
          <GlassInput value={formData.createdAt ? new Date(formData.createdAt).toLocaleDateString('pt-BR') : ''} disabled />
        </InputWrapper>
      </div>
    </div>
  );
};
