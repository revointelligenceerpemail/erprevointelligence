import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { ArrowLeft, Save, Plus, Trash2, Search } from 'lucide-react';
import { OrdemCompra, Cliente, OrdemCompraItem, StatusOrdemCompra, FretePorConta } from '../types';
import { useOrdemCompra } from '../contexts/OrdemCompraContext';
import { useCrud } from '../hooks/useCrud';
import { ClienteService } from '../services/ClienteService';
import toast from 'react-hot-toast';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { PercentageInput } from '../components/ui/PercentageInput';
import { InputWrapper } from '../components/ui/InputWrapper';

const getInitialData = (ordem?: Partial<OrdemCompra>): Partial<OrdemCompra> => ({
  id: ordem?.id,
  numero: ordem?.numero || `OC-${Date.now().toString().slice(-6)}`,
  fornecedorId: ordem?.fornecedorId || '',
  itens: ordem?.itens?.map(item => ({ ...item, id: item.id || crypto.randomUUID() })) || [],
  totalProdutos: ordem?.totalProdutos || 0,
  desconto: ordem?.desconto,
  frete: ordem?.frete,
  totalIpi: ordem?.totalIpi,
  totalIcmsSt: ordem?.totalIcmsSt,
  totalGeral: ordem?.totalGeral || 0,
  numeroNoFornecedor: ordem?.numeroNoFornecedor,
  dataCompra: ordem?.dataCompra ? new Date(ordem.dataCompra) : new Date(),
  dataPrevista: ordem?.dataPrevista ? new Date(ordem.dataPrevista) : undefined,
  condicaoPagamento: ordem?.condicaoPagamento,
  categoriaId: ordem?.categoriaId,
  transportadorNome: ordem?.transportadorNome,
  fretePorConta: ordem?.fretePorConta || FretePorConta.CIF,
  observacoes: ordem?.observacoes,
  marcadores: ordem?.marcadores || [],
  observacoesInternas: ordem?.observacoesInternas,
  status: ordem?.status || StatusOrdemCompra.ABERTA,
});

export const NovaOrdemCompra: React.FC = () => {
  const navigate = useNavigate();
  const { createOrdemCompra, loading: loadingOrdem } = useOrdemCompra();
  const [formData, setFormData] = useState<Partial<OrdemCompra>>(getInitialData());
  const [showFornecedor, setShowFornecedor] = useState(false);

  const clienteService = useMemo(() => new ClienteService(), []);
  const { items: clientes } = useCrud<Cliente>({ service: clienteService, entityName: 'Cliente' });
  const fornecedores = useMemo(() => clientes.filter(c => c.isFornecedor), [clientes]);
  
  const handleChange = (field: keyof OrdemCompra, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleCurrencyChange = (field: keyof OrdemCompra, unmaskedValue: string) => {
    const value = parseFloat(unmaskedValue);
    handleChange(field, isNaN(value) ? undefined : value);
  };

  const handleItemChange = (itemId: string, field: keyof OrdemCompraItem, value: any) => {
    const newItens = (formData.itens || []).map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantidade' || field === 'precoUnitario' || field === 'ipi') {
          const qtd = field === 'quantidade' ? Number(value) : item.quantidade;
          const preco = field === 'precoUnitario' ? Number(value) : item.precoUnitario;
          const ipi = field === 'ipi' ? Number(value) : (item.ipi || 0);
          updatedItem.precoTotal = qtd * preco * (1 + ipi / 100);
        }
        return updatedItem;
      }
      return item;
    });
    handleChange('itens', newItens);
  };

  const handleAddItem = () => {
    const newItem: OrdemCompraItem = {
      id: crypto.randomUUID(),
      ordemCompraId: formData.id || '',
      descricao: '',
      quantidade: 1,
      precoUnitario: 0,
      precoTotal: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    handleChange('itens', [...(formData.itens || []), newItem]);
  };

  const handleRemoveItem = (itemId: string) => {
    handleChange('itens', (formData.itens || []).filter(item => item.id !== itemId));
  };
  
  const calcularTotais = useCallback(() => {
    const totalProdutos = (formData.itens || []).reduce((acc, item) => acc + (item.quantidade * item.precoUnitario), 0);
    const totalIpi = (formData.itens || []).reduce((acc, item) => acc + (item.quantidade * item.precoUnitario * ((item.ipi || 0) / 100)), 0);
    
    const descontoValor = formData.desconto?.includes('%') 
      ? totalProdutos * (parseFloat(formData.desconto) / 100)
      : parseFloat(formData.desconto || '0');
    
    const totalGeral = totalProdutos - descontoValor + (formData.frete || 0) + totalIpi + (formData.totalIcmsSt || 0);
    
    setFormData(prev => ({
      ...prev,
      totalProdutos,
      totalIpi,
      totalGeral,
    }));
  }, [formData.itens, formData.desconto, formData.frete, formData.totalIcmsSt]);

  useEffect(() => {
    calcularTotais();
  }, [calcularTotais]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fornecedorId) {
      toast.error('O fornecedor é obrigatório.');
      return;
    }
    if ((formData.itens || []).length === 0) {
      toast.error('Adicione pelo menos um item ao pedido.');
      return;
    }
    
    const { itens, id, createdAt, updatedAt, fornecedor, ...ordemData } = formData;
    const itensData = (itens || []).map(({ id: itemId, ordemCompraId, createdAt: itemCreatedAt, updatedAt: itemUpdatedAt, ...rest }) => rest);
    
    await createOrdemCompra(ordemData, itensData);
    navigate('/ordens-compra');
  };

  return (
    <div className="pb-10">
      <Header 
        title="Nova Ordem de Compra" 
        subtitle="Preencha os dados para criar uma nova ordem"
      />
      <form onSubmit={handleSubmit}>
        <div className="space-y-8">
          
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Cabeçalho</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputWrapper label="Fornecedor *" className="md:col-span-2">
                <select className="glass-input" value={formData.fornecedorId} onChange={e => handleChange('fornecedorId', e.target.value)} required>
                  <option value="">Pesquise pelas iniciais do nome...</option>
                  {fornecedores.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select>
                <div className="text-xs mt-1 space-x-2">
                    <button type="button" onClick={() => setShowFornecedor(s => !s)} className="text-blue-600 hover:underline">dados do fornecedor</button>
                    <span className="text-gray-400">•</span>
                    <button type="button" className="text-blue-600 hover:underline">ver últimas compras</button>
                    <span className="text-gray-400">•</span>
                    <button type="button" className="text-blue-600 hover:underline">pessoas de contato</button>
                </div>
              </InputWrapper>
              <InputWrapper label="Número"><GlassInput value={formData.numero} disabled /></InputWrapper>
            </div>
            <AnimatePresence>
                {showFornecedor && (
                    <motion.div initial={{opacity: 0, height: 0}} animate={{opacity: 1, height: 'auto'}} exit={{opacity: 0, height: 0}} className="mt-4 p-4 bg-glass-50 rounded-xl border border-white/20">
                        <p className="text-center text-gray-500">Seção de dados do fornecedor em desenvolvimento.</p>
                    </motion.div>
                )}
            </AnimatePresence>
          </section>

          {/* Itens */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Itens da Compra</h3>
            <div className="overflow-x-auto -mx-2">
              <table className="w-full min-w-[900px]">
                <thead><tr className="border-b border-white/20"><th className="w-3/12 p-2 text-left">Item</th><th className="w-2/12 p-2 text-left">Cód.</th><th className="w-1/12 p-2 text-left">Qtde</th><th className="w-1/12 p-2 text-left">UN</th><th className="w-2/12 p-2 text-right">Preço un.</th><th className="w-1/12 p-2 text-right">IPI %</th><th className="w-2/12 p-2 text-right">Preço total</th><th className="w-1/12 p-2 text-center">Ações</th></tr></thead>
                <tbody>
                  {(formData.itens || []).map((item) => (
                    <tr key={item.id}><td className="p-1"><GlassInput value={item.descricao} onChange={e => handleItemChange(item.id, 'descricao', e.target.value)} /></td><td className="p-1"><GlassInput value={item.codigo || ''} onChange={e => handleItemChange(item.id, 'codigo', e.target.value)} /></td><td className="p-1"><GlassInput type="number" value={item.quantidade} onChange={e => handleItemChange(item.id, 'quantidade', e.target.value)} /></td><td className="p-1"><GlassInput value={item.unidade || ''} onChange={e => handleItemChange(item.id, 'unidade', e.target.value)} /></td><td className="p-1"><CurrencyInput value={item.precoUnitario} onAccept={v => handleItemChange(item.id, 'precoUnitario', parseFloat(v))} /></td><td className="p-1"><PercentageInput value={item.ipi || 0} onAccept={v => handleItemChange(item.id, 'ipi', parseFloat(v))} /></td><td className="p-1"><CurrencyInput value={item.precoTotal} onAccept={() => {}} disabled /></td><td className="p-1 text-center"><GlassButton icon={Trash2} variant="danger" size="sm" onClick={() => handleRemoveItem(item.id)} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-4 mt-4">
              <GlassButton icon={Plus} onClick={handleAddItem} type="button">Adicionar item</GlassButton>
              <GlassButton icon={Search} variant="secondary" type="button">Busca avançada de itens</GlassButton>
            </div>
          </section>

          {/* Totais */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Totais da Compra</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <InputWrapper label="Nº de itens"><GlassInput value={formData.itens?.length || 0} disabled /></InputWrapper>
              <InputWrapper label="Soma das qtes"><GlassInput value={(formData.itens || []).reduce((acc, i) => acc + i.quantidade, 0)} disabled /></InputWrapper>
              <InputWrapper label="Total dos produtos"><CurrencyInput value={formData.totalProdutos || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Desconto"><GlassInput placeholder="0,00 ou 0%" value={formData.desconto || ''} onChange={e => handleChange('desconto', e.target.value)} /></InputWrapper>
              <InputWrapper label="Frete"><CurrencyInput value={formData.frete || 0} onAccept={v => handleCurrencyChange('frete', v)} /></InputWrapper>
              <InputWrapper label="Total do IPI"><CurrencyInput value={formData.totalIpi || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Total ICMS ST"><CurrencyInput value={formData.totalIcmsSt || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Total geral"><CurrencyInput value={formData.totalGeral || 0} onAccept={() => {}} disabled className="font-bold text-lg" /></InputWrapper>
            </div>
          </section>

          {/* Detalhes da Compra e Pagamento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Detalhes da Compra</h3>
              <div className="space-y-4">
                <InputWrapper label="Nº no fornecedor"><GlassInput placeholder="Número" value={formData.numeroNoFornecedor || ''} onChange={e => handleChange('numeroNoFornecedor', e.target.value)} /></InputWrapper>
                <InputWrapper label="Data da compra"><GlassInput type="date" value={new Date(formData.dataCompra || Date.now()).toISOString().split('T')[0]} onChange={e => handleChange('dataCompra', new Date(e.target.value))} /></InputWrapper>
                <InputWrapper label="Data prevista"><GlassInput type="date" value={formData.dataPrevista ? new Date(formData.dataPrevista).toISOString().split('T')[0] : ''} onChange={e => handleChange('dataPrevista', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
              </div>
            </section>
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Pagamento</h3>
              <div className="space-y-4">
                <InputWrapper label="Condição de pagamento" helpText="Ex: 30 60, 3x ou 15 +2x">
                  <div className="flex gap-2">
                    <GlassInput value={formData.condicaoPagamento || ''} onChange={e => handleChange('condicaoPagamento', e.target.value)} />
                    <GlassButton type="button">Gerar Parcelas</GlassButton>
                  </div>
                </InputWrapper>
                <InputWrapper label="Categoria da despesa">
                  <GlassInput placeholder="Selecione" value={formData.categoriaId || ''} onChange={e => handleChange('categoriaId', e.target.value)} />
                </InputWrapper>
              </div>
            </section>
          </div>

          {/* Transportador e Observações */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Transportador</h3>
              <div className="space-y-4">
                <InputWrapper label="Nome"><GlassInput value={formData.transportadorNome || ''} onChange={e => handleChange('transportadorNome', e.target.value)} /></InputWrapper>
                <InputWrapper label="Frete por conta">
                  <select className="glass-input" value={formData.fretePorConta} onChange={e => handleChange('fretePorConta', e.target.value as FretePorConta)}>
                    {Object.values(FretePorConta).map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </InputWrapper>
              </div>
            </section>
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Observações</h3>
              <div className="space-y-4">
                <InputWrapper label="Observações"><textarea className="glass-input h-20 resize-y" value={formData.observacoes || ''} onChange={e => handleChange('observacoes', e.target.value)} /></InputWrapper>
                <InputWrapper label="Observações Internas"><textarea className="glass-input h-20 resize-y" value={formData.observacoesInternas || ''} onChange={e => handleChange('observacoesInternas', e.target.value)} /></InputWrapper>
                <InputWrapper label="Marcadores" helpText="Separados por vírgula ou tab"><GlassInput value={(formData.marcadores || []).join(', ')} onChange={e => handleChange('marcadores', e.target.value.split(',').map(m => m.trim()))} /></InputWrapper>
              </div>
            </section>
          </div>
          
          <div className="flex justify-end gap-4 mt-8">
            <GlassButton icon={ArrowLeft} variant="secondary" onClick={() => navigate('/ordens-compra')} type="button">Voltar</GlassButton>
            <GlassButton icon={Save} type="submit" disabled={loadingOrdem}>
              {loadingOrdem ? 'Salvando...' : 'Salvar Ordem de Compra'}
            </GlassButton>
          </div>
        </div>
      </form>
    </div>
  );
};
