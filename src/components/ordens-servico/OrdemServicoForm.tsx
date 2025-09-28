import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Plus, Trash2, Search, UploadCloud } from 'lucide-react';
import { GlassButton } from '../ui/GlassButton';
import { GlassInput } from '../ui/GlassInput';
import { OrdemServico, Cliente, Vendedor, OrdemServicoItem, StatusOS, PrioridadeOS } from '../../types';
import toast from 'react-hot-toast';
import { ClienteService } from '../../services/ClienteService';
import { VendedorService } from '../../services/VendedorService';
import { CurrencyInput } from '../ui/CurrencyInput';
import { AutocompleteInput } from '../ui/AutocompleteInput';
import { InputWrapper } from '../ui/InputWrapper';

interface OrdemServicoFormProps {
  os?: Partial<OrdemServico>;
  onSave: (os: Partial<OrdemServico>) => void;
  onCancel: () => void;
}

const getInitialData = (os?: Partial<OrdemServico>): Partial<OrdemServico> => ({
  id: os?.id,
  numero: os?.numero || '',
  clienteId: os?.clienteId || '',
  cliente: os?.cliente,
  descricaoServico: os?.descricaoServico || '',
  consideracoesFinais: os?.consideracoesFinais || '',
  itens: os?.itens?.map(item => ({ ...item, id: item.id || crypto.randomUUID() })) || [],
  dataInicio: os?.dataInicio ? new Date(os.dataInicio) : new Date(),
  dataPrevisao: os?.dataPrevisao ? new Date(os.dataPrevisao) : undefined,
  hora: os?.hora || '',
  dataConclusao: os?.dataConclusao ? new Date(os.dataConclusao) : undefined,
  totalServicos: os?.totalServicos || 0,
  desconto: os?.desconto,
  observacoesServico: os?.observacoesServico || '',
  observacoesInternas: os?.observacoesInternas || '',
  vendedorId: os?.vendedorId,
  vendedor: os?.vendedor,
  comissaoPercentual: os?.comissaoPercentual,
  valorComissao: os?.valorComissao,
  tecnicoId: os?.tecnicoId,
  tecnico: os?.tecnico,
  orcar: os?.orcar || false,
  formaRecebimento: os?.formaRecebimento || 'Boleto',
  meioPagamento: os?.meioPagamento || 'Banco',
  contaBancaria: os?.contaBancaria || 'Banco Inter',
  categoriaFinanceira: os?.categoriaFinanceira,
  condicaoPagamento: os?.condicaoPagamento,
  anexos: os?.anexos || [],
  marcadores: os?.marcadores || [],
  status: os?.status || StatusOS.ABERTA,
  prioridade: os?.prioridade || PrioridadeOS.MEDIA,
});

export const OrdemServicoForm: React.FC<OrdemServicoFormProps> = ({ os, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<OrdemServico>>(getInitialData(os));
  
  const clienteService = useMemo(() => new ClienteService(), []);
  const vendedorService = useMemo(() => new VendedorService(), []);

  const [initialClienteLabel, setInitialClienteLabel] = useState('');
  const [initialVendedorLabel, setInitialVendedorLabel] = useState('');
  const [initialTecnicoLabel, setInitialTecnicoLabel] = useState('');

  useEffect(() => {
    setFormData(getInitialData(os));
    if (os?.cliente) setInitialClienteLabel(os.cliente.nome);
    if (os?.vendedor) setInitialVendedorLabel(os.vendedor.nome);
    if (os?.tecnico) setInitialTecnicoLabel(os.tecnico.nome);
  }, [os]);

  const handleChange = (field: keyof OrdemServico, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (itemId: string, field: keyof OrdemServicoItem, value: any) => {
    const newItens = (formData.itens || []).map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantidade' || field === 'preco' || field === 'desconto') {
          const qtd = field === 'quantidade' ? Number(value) : item.quantidade;
          const preco = field === 'preco' ? Number(value) : item.preco;
          const desc = field === 'desconto' ? Number(value) : item.desconto;
          updatedItem.valorTotal = qtd * preco * (1 - desc / 100);
        }
        return updatedItem;
      }
      return item;
    });
    handleChange('itens', newItens);
  };

  const handleAddItem = () => {
    const newItem: OrdemServicoItem = {
      id: crypto.randomUUID(),
      ordemServicoId: formData.id || '',
      descricao: '',
      quantidade: 1,
      preco: 0,
      desconto: 0,
      valorTotal: 0,
      orcar: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    handleChange('itens', [...(formData.itens || []), newItem]);
  };

  const handleRemoveItem = (itemId: string) => {
    handleChange('itens', (formData.itens || []).filter(item => item.id !== itemId));
  };
  
  useEffect(() => {
    const total = (formData.itens || []).reduce((acc, item) => acc + item.valorTotal, 0);
    handleChange('totalServicos', total);
  }, [formData.itens]);

  const fetchClientes = useCallback(async (query: string) => {
    const results = await clienteService.search(query, 'cliente');
    return results.map(c => ({ value: c.id, label: c.nome }));
  }, [clienteService]);

  const fetchVendedores = useCallback(async (query: string) => {
    const results = await vendedorService.search(query);
    return results.map(v => ({ value: v.id, label: v.nome }));
  }, [vendedorService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clienteId) {
      toast.error('O cliente é obrigatório.');
      return;
    }
    if ((formData.itens || []).length === 0 && !formData.orcar) {
      toast.error('Adicione pelo menos um serviço ou marque como orçamento.');
      return;
    }
    onSave({ ...formData, numero: formData.numero || `OS-${Date.now().toString().slice(-6)}` });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gray-500/40 backdrop-blur flex items-center justify-center z-50 p-8"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-7xl h-[95vh] flex flex-col"
      >
        <div className="flex justify-end h-14 items-center">
          <GlassButton icon={X} variant="secondary" onClick={onCancel} />
        </div>
        
        <div className="flex-1 flex flex-col bg-glass-100 rounded-2xl shadow-glass-lg overflow-hidden border border-white/20">
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Cabeçalho */}
              <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <InputWrapper label="Número"><GlassInput value={formData.numero || ''} disabled /></InputWrapper>
                <div className="md:col-span-3">
                  <InputWrapper label="Cliente *">
                    <AutocompleteInput
                      value={formData.clienteId || ''}
                      onValueChange={(id) => handleChange('clienteId', id)}
                      fetchSuggestions={fetchClientes}
                      initialLabel={initialClienteLabel}
                      placeholder="Digite para buscar um cliente..."
                    />
                  </InputWrapper>
                </div>
              </section>

              {/* Descrições */}
              <section>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputWrapper label="Descrição do serviço">
                    <textarea className="glass-input h-24 resize-y" value={formData.descricaoServico} onChange={(e) => handleChange('descricaoServico', e.target.value)} />
                  </InputWrapper>
                  <InputWrapper label="Considerações finais">
                    <textarea className="glass-input h-24 resize-y" value={formData.consideracoesFinais} onChange={(e) => handleChange('consideracoesFinais', e.target.value)} />
                  </InputWrapper>
                </div>
              </section>

              {/* Serviços */}
              <section>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Serviços</h3>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="text-left py-2 px-2 font-medium text-gray-700 w-2/5">Descrição</th>
                        <th className="text-left py-2 px-2 font-medium text-gray-700 w-1/12">Cód.</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-700 w-1/12">Qtd</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-700 w-1/12">Preço</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-700 w-1/12">Desc %</th>
                        <th className="text-right py-2 px-2 font-medium text-gray-700 w-1/12">Total</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-700 w-1/12">Orçar</th>
                        <th className="text-center py-2 px-2 font-medium text-gray-700 w-1/12">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(formData.itens || []).map(item => (
                        <tr key={item.id} className="border-b border-white/10">
                          <td><GlassInput value={item.descricao} onChange={e => handleItemChange(item.id, 'descricao', e.target.value)} /></td>
                          <td><GlassInput value={item.codigo || ''} onChange={e => handleItemChange(item.id, 'codigo', e.target.value)} /></td>
                          <td><GlassInput type="number" value={item.quantidade} onChange={e => handleItemChange(item.id, 'quantidade', e.target.value)} className="text-right" /></td>
                          <td><CurrencyInput value={item.preco} onAccept={v => handleItemChange(item.id, 'preco', parseFloat(v))} /></td>
                          <td><GlassInput type="number" value={item.desconto} onChange={e => handleItemChange(item.id, 'desconto', e.target.value)} className="text-right" /></td>
                          <td><GlassInput value={item.valorTotal.toFixed(2)} disabled className="text-right" /></td>
                          <td className="text-center"><input type="checkbox" checked={item.orcar} onChange={e => handleItemChange(item.id, 'orcar', e.target.checked)} className="form-checkbox" /></td>
                          <td className="text-center"><GlassButton icon={Trash2} variant="danger" size="sm" onClick={() => handleRemoveItem(item.id)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex gap-4 mt-4">
                  <GlassButton icon={Plus} onClick={handleAddItem} type="button">Adicionar Serviço</GlassButton>
                  <GlassButton icon={Search} variant="secondary" type="button">Busca Avançada</GlassButton>
                </div>
              </section>

              {/* Detalhes da OS */}
              <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <InputWrapper label="Data de Início *"><GlassInput type="date" value={new Date(formData.dataInicio || Date.now()).toISOString().split('T')[0]} onChange={e => handleChange('dataInicio', new Date(e.target.value))} /></InputWrapper>
                <InputWrapper label="Data Prevista"><GlassInput type="date" value={formData.dataPrevisao ? new Date(formData.dataPrevisao).toISOString().split('T')[0] : ''} onChange={e => handleChange('dataPrevisao', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
                <InputWrapper label="Hora"><GlassInput type="time" value={formData.hora} onChange={e => handleChange('hora', e.target.value)} /></InputWrapper>
                <InputWrapper label="Data de Conclusão"><GlassInput type="date" value={formData.dataConclusao ? new Date(formData.dataConclusao).toISOString().split('T')[0] : ''} onChange={e => handleChange('dataConclusao', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
                <InputWrapper label="Total Serviços"><CurrencyInput value={(formData.totalServicos || 0)} onAccept={() => {}} disabled /></InputWrapper>
                <InputWrapper label="Desconto (Valor ou %)" helpText="Ex: 3,00 ou 10%"><GlassInput value={formData.desconto || ''} onChange={e => handleChange('desconto', e.target.value)} /></InputWrapper>
                <div className="md:col-span-2">
                  <InputWrapper label="Observações do serviço"><textarea className="glass-input h-20 resize-y" value={formData.observacoesServico} onChange={e => handleChange('observacoesServico', e.target.value)} /></InputWrapper>
                </div>
                <div className="md:col-span-2">
                  <InputWrapper label="Observações internas"><textarea className="glass-input h-20 resize-y" value={formData.observacoesInternas} onChange={e => handleChange('observacoesInternas', e.target.value)} /></InputWrapper>
                </div>
              </section>

              {/* Comissionamento / Equipe */}
              <section className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <InputWrapper label="Vendedor">
                  <AutocompleteInput
                    value={formData.vendedorId || ''}
                    onValueChange={(id) => handleChange('vendedorId', id)}
                    fetchSuggestions={fetchVendedores}
                    initialLabel={initialVendedorLabel}
                    placeholder="Digite para buscar um vendedor..."
                  />
                </InputWrapper>
                <InputWrapper label="Prioridade">
                  <select className="glass-input" value={formData.prioridade} onChange={(e) => handleChange('prioridade', e.target.value as PrioridadeOS)}>
                    {Object.values(PrioridadeOS).map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </InputWrapper>
                <InputWrapper label="Técnico">
                  <AutocompleteInput
                    value={formData.tecnicoId || ''}
                    onValueChange={(id) => handleChange('tecnicoId', id)}
                    fetchSuggestions={fetchVendedores}
                    initialLabel={initialTecnicoLabel}
                    placeholder="Digite para buscar um técnico..."
                  />
                </InputWrapper>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="orcar-os" checked={formData.orcar} onChange={e => handleChange('orcar', e.target.checked)} className="form-checkbox" />
                  <label htmlFor="orcar-os" className="text-sm text-gray-700">Orçar</label>
                </div>
              </section>

              {/* Pagamento */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputWrapper label="Forma de recebimento"><GlassInput value={formData.formaRecebimento || ''} onChange={e => handleChange('formaRecebimento', e.target.value)} /></InputWrapper>
                <InputWrapper label="Meio"><GlassInput value={formData.meioPagamento || ''} onChange={e => handleChange('meioPagamento', e.target.value)} /></InputWrapper>
                <InputWrapper label="Conta bancária"><GlassInput value={formData.contaBancaria || ''} onChange={e => handleChange('contaBancaria', e.target.value)} /></InputWrapper>
                <InputWrapper label="Categoria"><GlassInput placeholder="Selecione" value={formData.categoriaFinanceira || ''} onChange={e => handleChange('categoriaFinanceira', e.target.value)} /></InputWrapper>
                <div className="md:col-span-2">
                  <InputWrapper label="Condição de pagamento" helpText="Exemplos: 30 60, 3x ou 15 +2x">
                    <div className="flex gap-2">
                      <GlassInput value={formData.condicaoPagamento || ''} onChange={e => handleChange('condicaoPagamento', e.target.value)} />
                      <GlassButton type="button">Gerar Parcelas</GlassButton>
                    </div>
                  </InputWrapper>
                </div>
              </section>

              {/* Dados Adicionais */}
              <section>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputWrapper label="Anexos" helpText="O tamanho do arquivo não deve ultrapassar 2 MB">
                    <div className="p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-colors border-gray-300 hover:border-blue-400">
                      <UploadCloud size={32} className="mx-auto text-gray-400" />
                      <p className="mt-2 text-sm text-gray-600">Procurar arquivo</p>
                    </div>
                  </InputWrapper>
                  <InputWrapper label="Marcadores" helpText="Separados por vírgula ou tab">
                    <GlassInput value={(formData.marcadores || []).join(', ')} onChange={e => handleChange('marcadores', e.target.value.split(',').map(m => m.trim()))} />
                  </InputWrapper>
                </div>
              </section>
            </div>

            <div className="flex gap-4 p-8 border-t border-white/30 bg-glass-200">
              <GlassButton type="submit" icon={Save}>Salvar Ordem de Serviço</GlassButton>
              <GlassButton type="button" variant="secondary" onClick={onCancel}>Cancelar</GlassButton>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};
