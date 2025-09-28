import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { GenericForm } from '../ui/GenericForm';
import { Contrato, ContratoSituacao, ContratoVencimentoRegra, ContratoPeriodicidade, ContratoAnexo } from '../../types';
import toast from 'react-hot-toast';
import { useFormState } from '../../hooks/useFormState';
import { AutocompleteInput } from '../ui/AutocompleteInput';
import { CurrencyInput } from '../ui/CurrencyInput';
import { ClienteService } from '../../services/ClienteService';
import { InputWrapper } from '../ui/InputWrapper';
import { AttachmentManager } from '../ui/AttachmentManager';
import { ContratoService } from '../../services/ContratoService';
import { motion, AnimatePresence } from 'framer-motion';

interface ContratoFormProps {
  contrato?: Partial<Contrato>;
  onSave: (data: Partial<Contrato>) => void;
  onCancel: () => void;
  loading?: boolean;
}

const getInitialData = (c?: Partial<Contrato>): Partial<Contrato> => ({
  id: c?.id,
  clienteId: c?.clienteId || '',
  cliente: c?.cliente,
  descricao: c?.descricao || '',
  situacao: c?.situacao || ContratoSituacao.ATIVO,
  dataContrato: c?.dataContrato ? new Date(c.dataContrato) : new Date(),
  valor: c?.valor || 0,
  vencimentoRegra: c?.vencimentoRegra || ContratoVencimentoRegra.MES_CORRENTE,
  diaVencimento: c?.diaVencimento || 10,
  periodicidade: c?.periodicidade || ContratoPeriodicidade.MENSAL,
  categoriaId: c?.categoriaId || '',
  formaRecebimento: c?.formaRecebimento || '',
  emitirNf: c?.emitirNf || false,
  dadosAdicionais: c?.dadosAdicionais || {},
  marcadores: c?.marcadores || [],
  anexos: c?.anexos || [],
});

export const ContratoForm: React.FC<ContratoFormProps> = ({ contrato, onSave, onCancel, loading }) => {
  const getInitial = useCallback(() => getInitialData(contrato), [contrato]);
  const { formData, setFormData, handleChange } = useFormState<Contrato>(getInitial);
  
  const clienteService = useMemo(() => new ClienteService(), []);
  const contratoService = useMemo(() => new ContratoService(), []);
  const [initialClienteLabel, setInitialClienteLabel] = useState('');
  const [showAdicionais, setShowAdicionais] = useState(false);

  useEffect(() => {
    if (contrato?.clienteNome) {
      setInitialClienteLabel(contrato.clienteNome);
    }
  }, [contrato]);

  const fetchClientes = useCallback(async (query: string) => {
    const results = await clienteService.search(query, 'cliente');
    return results.map(c => ({ value: c.id, label: c.nome }));
  }, [clienteService]);

  const handleSave = () => {
    if (!formData.clienteId) return toast.error('O Cliente é obrigatório.');
    if (!formData.descricao?.trim()) return toast.error('A Descrição é obrigatória.');
    if ((formData.valor ?? 0) <= 0) return toast.error('O Valor deve ser maior que zero.');
    onSave(formData);
  };

  return (
    <GenericForm
      title={contrato?.id ? 'Editar Contrato' : 'Novo Contrato'}
      onSave={handleSave}
      onCancel={onCancel}
      loading={loading}
      size="max-w-4xl"
    >
      <div className="space-y-8">
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Dados do Contrato</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputWrapper label="Cliente *">
              <AutocompleteInput
                value={formData.clienteId || ''}
                onValueChange={(id) => handleChange('clienteId', id)}
                fetchSuggestions={fetchClientes}
                initialLabel={initialClienteLabel}
                placeholder="Digite para buscar um cliente..."
              />
            </InputWrapper>
            <InputWrapper label="Descrição do Contrato *">
              <input className="glass-input" value={formData.descricao} onChange={(e) => handleChange('descricao', e.target.value)} />
            </InputWrapper>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <InputWrapper label="Situação *">
              <select className="glass-input" value={formData.situacao} onChange={(e) => handleChange('situacao', e.target.value as ContratoSituacao)}>
                {Object.values(ContratoSituacao).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label="Data do Contrato *">
              <input type="date" className="glass-input" value={new Date(formData.dataContrato || Date.now()).toISOString().split('T')[0]} onChange={(e) => handleChange('dataContrato', new Date(e.target.value))} />
            </InputWrapper>
            <InputWrapper label="Valor *">
              <CurrencyInput value={formData.valor || 0} onAccept={(v) => handleChange('valor', parseFloat(v))} />
            </InputWrapper>
          </div>
        </section>

        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Faturamento e Cobrança</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <InputWrapper label="Periodicidade *">
              <select className="glass-input" value={formData.periodicidade} onChange={(e) => handleChange('periodicidade', e.target.value as ContratoPeriodicidade)}>
                {Object.values(ContratoPeriodicidade).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label="Vencimento *">
              <select className="glass-input" value={formData.vencimentoRegra} onChange={(e) => handleChange('vencimentoRegra', e.target.value as ContratoVencimentoRegra)}>
                {Object.values(ContratoVencimentoRegra).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label="Dia *">
              <input type="number" min="1" max="31" className="glass-input" value={formData.diaVencimento} onChange={(e) => handleChange('diaVencimento', parseInt(e.target.value, 10))} />
            </InputWrapper>
            <InputWrapper label="Forma de Recebimento">
              <input className="glass-input" placeholder="Ex: Boleto, PIX" value={formData.formaRecebimento || ''} onChange={(e) => handleChange('formaRecebimento', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Categoria Financeira">
              <input className="glass-input" placeholder="Selecione" value={formData.categoriaId || ''} onChange={(e) => handleChange('categoriaId', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Emitir NF de Serviço?">
              <select className="glass-input" value={formData.emitirNf ? 'Sim' : 'Não'} onChange={(e) => handleChange('emitirNf', e.target.value === 'Sim')}>
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </InputWrapper>
          </div>
        </section>

        <section>
          <button type="button" onClick={() => setShowAdicionais(s => !s)} className="text-blue-600 hover:underline text-sm font-medium">
            {showAdicionais ? 'Ocultar' : 'Exibir'} dados adicionais
          </button>
          <AnimatePresence>
            {showAdicionais && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4">
                <p className="text-center text-gray-500 p-4 bg-glass-50 rounded-lg">Seção de dados adicionais em desenvolvimento.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        
        <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Anexos</h3>
            <AttachmentManager<ContratoAnexo>
                entityId={formData.id}
                attachments={formData.anexos || []}
                setFormData={setFormData}
                uploadService={contratoService.uploadAnexo}
                deleteService={contratoService.deleteAnexo}
                getPublicUrlService={contratoService.getAnexoPublicUrl}
            />
        </section>
        
        <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Marcadores</h3>
            <InputWrapper label="" helpText="Separados por vírgula ou tab">
                <input className="glass-input" value={(formData.marcadores || []).join(', ')} onChange={(e) => handleChange('marcadores', e.target.value.split(',').map(m => m.trim()))} />
            </InputWrapper>
        </section>
      </div>
    </GenericForm>
  );
};
