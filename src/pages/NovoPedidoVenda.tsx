import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { ArrowLeft, Save, Plus, Trash2, Search, UploadCloud } from 'lucide-react';
import { PedidoVenda, Cliente, Vendedor, PedidoVendaItem, StatusPedidoVenda } from '../types';
import { usePedidoVenda } from '../contexts/PedidoVendaContext';
import { useCrud } from '../hooks/useCrud';
import { ClienteService } from '../services/ClienteService';
import { VendedorService } from '../services/VendedorService';
import toast from 'react-hot-toast';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { InputWrapper } from '../components/ui/InputWrapper';

const getInitialData = (pedido?: Partial<PedidoVenda>): Partial<PedidoVenda> => ({
  id: pedido?.id,
  numero: pedido?.numero || `PV-${Date.now().toString().slice(-6)}`,
  naturezaOperacao: pedido?.naturezaOperacao || 'Venda de mercadorias',
  clienteId: pedido?.clienteId || '',
  vendedorId: pedido?.vendedorId,
  enderecoEntregaDiferente: pedido?.enderecoEntregaDiferente || false,
  itens: pedido?.itens?.map(item => ({ ...item, id: item.id || crypto.randomUUID() })) || [],
  totalProdutos: pedido?.totalProdutos || 0,
  valorIpi: pedido?.valorIpi,
  valorIcmsSt: pedido?.valorIcmsSt,
  desconto: pedido?.desconto,
  freteCliente: pedido?.freteCliente,
  freteEmpresa: pedido?.freteEmpresa,
  despesas: pedido?.despesas,
  valorTotal: pedido?.valorTotal || 0,
  dataVenda: pedido?.dataVenda ? new Date(pedido.dataVenda) : new Date(),
  dataPrevistaEntrega: pedido?.dataPrevistaEntrega ? new Date(pedido.dataPrevistaEntrega) : undefined,
  dataEnvio: pedido?.dataEnvio ? new Date(pedido.dataEnvio) : undefined,
  dataMaximaDespacho: pedido?.dataMaximaDespacho ? new Date(pedido.dataMaximaDespacho) : undefined,
  numeroPedidoEcommerce: pedido?.numeroPedidoEcommerce,
  identificadorPedidoEcommerce: pedido?.identificadorPedidoEcommerce,
  numeroPedidoCanalVenda: pedido?.numeroPedidoCanalVenda,
  intermediador: pedido?.intermediador || 'Sem intermediador',
  formaRecebimento: pedido?.formaRecebimento || 'Boleto',
  meioPagamento: pedido?.meioPagamento || 'Banco',
  contaBancaria: pedido?.contaBancaria || 'Banco Inter',
  categoriaFinanceira: pedido?.categoriaFinanceira,
  condicaoPagamento: pedido?.condicaoPagamento,
  formaEnvio: pedido?.formaEnvio || 'Não definida',
  enviarParaExpedicao: pedido?.enviarParaExpedicao ?? true,
  deposito: pedido?.deposito || 'Padrão',
  observacoes: pedido?.observacoes,
  observacoesInternas: pedido?.observacoesInternas,
  marcadores: pedido?.marcadores || [],
  anexos: pedido?.anexos || [],
  status: pedido?.status || StatusPedidoVenda.ABERTO,
  pesoBruto: pedido?.pesoBruto,
  pesoLiquido: pedido?.pesoLiquido,
});

export const NovoPedidoVenda: React.FC = () => {
  const navigate = useNavigate();
  const { createPedidoVenda, loading: loadingPedido } = usePedidoVenda();
  const [formData, setFormData] = useState<Partial<PedidoVenda>>(getInitialData());

  const clienteService = useMemo(() => new ClienteService(), []);
  const { items: clientes } = useCrud<Cliente>({ service: clienteService, entityName: 'Cliente' });
  const vendedorService = useMemo(() => new VendedorService(), []);
  const { items: vendedores } = useCrud<Vendedor>({ service: vendedorService, entityName: 'Vendedor' });

  const handleChange = (field: keyof PedidoVenda, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleCurrencyChange = (field: keyof PedidoVenda, unmaskedValue: string) => {
    const value = parseFloat(unmaskedValue);
    handleChange(field, isNaN(value) ? undefined : value);
  };

  const handleItemChange = (itemId: string, field: keyof PedidoVendaItem, value: any) => {
    const newItens = (formData.itens || []).map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantidade' || field === 'valorUnitario' || field === 'descontoPercentual') {
          const qtd = field === 'quantidade' ? Number(value) : item.quantidade;
          const preco = field === 'valorUnitario' ? Number(value) : item.valorUnitario;
          const desc = field === 'descontoPercentual' ? Number(value) : (item.descontoPercentual || 0);
          updatedItem.valorTotal = qtd * preco * (1 - desc / 100);
        }
        return updatedItem;
      }
      return item;
    });
    handleChange('itens', newItens);
  };

  const handleAddItem = () => {
    const newItem: PedidoVendaItem = {
      id: crypto.randomUUID(),
      pedidoId: formData.id || '',
      descricao: '',
      quantidade: 1,
      valorUnitario: 0,
      valorTotal: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    handleChange('itens', [...(formData.itens || []), newItem]);
  };

  const handleRemoveItem = (itemId: string) => {
    handleChange('itens', (formData.itens || []).filter(item => item.id !== itemId));
  };
  
  const calcularTotais = useCallback(() => {
    const totalProdutos = (formData.itens || []).reduce((acc, item) => acc + item.valorTotal, 0);
    const descontoValor = formData.desconto?.includes('%') 
      ? totalProdutos * (parseFloat(formData.desconto) / 100)
      : parseFloat(formData.desconto || '0');
    
    const valorTotal = totalProdutos - descontoValor + (formData.freteCliente || 0) + (formData.despesas || 0);
    const pesoBruto = (formData.itens || []).reduce((acc, item) => acc + ((item as any).produto?.pesoBruto || 0) * item.quantidade, 0);
    const pesoLiquido = (formData.itens || []).reduce((acc, item) => acc + ((item as any).produto?.pesoLiquido || 0) * item.quantidade, 0);
    
    setFormData(prev => ({
      ...prev,
      totalProdutos,
      valorTotal,
      pesoBruto,
      pesoLiquido
    }));
  }, [formData.itens, formData.desconto, formData.freteCliente, formData.despesas]);

  useEffect(() => {
    calcularTotais();
  }, [calcularTotais]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clienteId) {
      toast.error('O cliente é obrigatório.');
      return;
    }
    if ((formData.itens || []).length === 0) {
      toast.error('Adicione pelo menos um item ao pedido.');
      return;
    }
    
    const { itens, id, createdAt, updatedAt, cliente, vendedor, anexos, ...pedidoData } = formData;
    const itensData = (itens || []).map(({ id: itemId, pedidoId, createdAt: itemCreatedAt, updatedAt: itemUpdatedAt, ...rest }) => rest);
    
    await createPedidoVenda(pedidoData, itensData);
    navigate('/pedidos-vendas');
  };

  return (
    <div className="pb-10">
      <Header 
        title="Novo Pedido de Venda" 
        subtitle="Preencha os dados para criar um novo pedido"
      />
      <form onSubmit={handleSubmit}>
        <div className="space-y-8">
          
          {/* Dados Gerais */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Dados Gerais</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputWrapper label="Natureza da operação"><GlassInput value={formData.naturezaOperacao} onChange={e => handleChange('naturezaOperacao', e.target.value)} /></InputWrapper>
              <InputWrapper label="Número"><GlassInput value={formData.numero} disabled /></InputWrapper>
              <InputWrapper label="Data da venda *"><GlassInput type="date" value={new Date(formData.dataVenda || Date.now()).toISOString().split('T')[0]} onChange={e => handleChange('dataVenda', new Date(e.target.value))} /></InputWrapper>
            </div>
          </section>

          {/* Partes */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Partes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputWrapper label="Cliente *" helpText="dados do cliente • ver últimas vendas • limite de crédito">
                <select className="glass-input" value={formData.clienteId} onChange={e => handleChange('clienteId', e.target.value)} required>
                  <option value="">Pesquise pelas iniciais do nome...</option>
                  {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </InputWrapper>
              <InputWrapper label="Vendedor">
                <select className="glass-input" value={formData.vendedorId} onChange={e => handleChange('vendedorId', e.target.value)}>
                  <option value="">Nome do vendedor</option>
                  {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
                </select>
              </InputWrapper>
            </div>
            <label className="flex items-center gap-2 mt-4 cursor-pointer">
              <input type="checkbox" checked={formData.enderecoEntregaDiferente} onChange={e => handleChange('enderecoEntregaDiferente', e.target.checked)} className="form-checkbox" />
              O endereço de entrega do cliente é diferente do endereço de cobrança
            </label>
          </section>
          
          {/* Itens */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Itens de produtos ou serviços</h3>
            <div className="overflow-x-auto -mx-2">
              <table className="w-full min-w-[900px]">
                <thead><tr className="border-b border-white/20"><th className="w-1/12 p-2 text-left">Nº</th><th className="w-3/12 p-2 text-left">Descrição</th><th className="w-2/12 p-2 text-left">Código</th><th className="w-1/12 p-2 text-left">Qtde</th><th className="w-1/12 p-2 text-left">UN</th><th className="w-2/12 p-2 text-right">Preço un.</th><th className="w-2/12 p-2 text-right">Preço total</th><th className="w-1/12 p-2 text-center">Ações</th></tr></thead>
                <tbody>
                  {(formData.itens || []).map((item, index) => (
                    <tr key={item.id}><td className="p-1">{index + 1}</td><td className="p-1"><GlassInput value={item.descricao} onChange={e => handleItemChange(item.id, 'descricao', e.target.value)} /></td><td className="p-1"><GlassInput value={item.codigo || ''} onChange={e => handleItemChange(item.id, 'codigo', e.target.value)} /></td><td className="p-1"><GlassInput type="number" value={item.quantidade} onChange={e => handleItemChange(item.id, 'quantidade', e.target.value)} /></td><td className="p-1"><GlassInput value={item.unidade || ''} onChange={e => handleItemChange(item.id, 'unidade', e.target.value)} /></td><td className="p-1"><CurrencyInput value={item.valorUnitario} onAccept={v => handleItemChange(item.id, 'valorUnitario', parseFloat(v))} /></td><td className="p-1"><CurrencyInput value={item.valorTotal} onAccept={() => {}} disabled /></td><td className="p-1 text-center"><GlassButton icon={Trash2} variant="danger" size="sm" onClick={() => handleRemoveItem(item.id)} /></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-4 mt-4">
              <GlassButton icon={Plus} onClick={handleAddItem} type="button">Adicionar outro item</GlassButton>
              <GlassButton icon={Search} variant="secondary" type="button">Busca avançada de itens</GlassButton>
            </div>
          </section>

          {/* Totais */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Totais</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <InputWrapper label="Nº de itens"><GlassInput value={formData.itens?.length || 0} disabled /></InputWrapper>
              <InputWrapper label="Soma das qtes"><GlassInput value={(formData.itens || []).reduce((acc, i) => acc + i.quantidade, 0)} disabled /></InputWrapper>
              <InputWrapper label="Peso Bruto (kg)"><GlassInput value={(formData.pesoBruto || 0).toFixed(3)} disabled /></InputWrapper>
              <InputWrapper label="Peso Líquido (kg)"><GlassInput value={(formData.pesoLiquido || 0).toFixed(3)} disabled /></InputWrapper>
              <InputWrapper label="Total produtos"><CurrencyInput value={formData.totalProdutos || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Valor IPI"><CurrencyInput value={formData.valorIpi || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Valor ICMS ST + FCP ST"><CurrencyInput value={formData.valorIcmsSt || 0} onAccept={() => {}} disabled /></InputWrapper>
              <InputWrapper label="Total da venda"><CurrencyInput value={formData.valorTotal || 0} onAccept={() => {}} disabled className="font-bold text-lg" /></InputWrapper>
            </div>
            <h4 className="font-semibold text-gray-700 mt-6 mb-2">Ajustes de preço/custos</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <InputWrapper label="Desconto" helpText="Ex: 3,00 ou 10%"><GlassInput value={formData.desconto || ''} onChange={e => handleChange('desconto', e.target.value)} /></InputWrapper>
              <InputWrapper label="Frete pago pelo cliente"><CurrencyInput value={formData.freteCliente || 0} onAccept={v => handleCurrencyChange('freteCliente', v)} /></InputWrapper>
              <InputWrapper label="Frete pago pela empresa"><CurrencyInput value={formData.freteEmpresa || 0} onAccept={v => handleCurrencyChange('freteEmpresa', v)} /></InputWrapper>
              <InputWrapper label="Despesas"><CurrencyInput value={formData.despesas || 0} onAccept={v => handleCurrencyChange('despesas', v)} /></InputWrapper>
            </div>
          </section>

          {/* Detalhes da Venda */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Detalhes da Venda</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <InputWrapper label="Data prevista de entrega"><GlassInput type="date" value={formData.dataPrevistaEntrega ? new Date(formData.dataPrevistaEntrega).toISOString().split('T')[0] : ''} onChange={e => handleChange('dataPrevistaEntrega', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
              <InputWrapper label="Data de envio"><GlassInput type="datetime-local" value={formData.dataEnvio ? new Date(formData.dataEnvio).toISOString().slice(0, 16) : ''} onChange={e => handleChange('dataEnvio', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
              <InputWrapper label="Data máxima de despacho" helpIcon><GlassInput type="datetime-local" value={formData.dataMaximaDespacho ? new Date(formData.dataMaximaDespacho).toISOString().slice(0, 16) : ''} onChange={e => handleChange('dataMaximaDespacho', e.target.value ? new Date(e.target.value) : undefined)} /></InputWrapper>
              <InputWrapper label="Nº pedido e-commerce"><GlassInput value={formData.numeroPedidoEcommerce || ''} onChange={e => handleChange('numeroPedidoEcommerce', e.target.value)} /></InputWrapper>
              <InputWrapper label="Identificador do pedido e-commerce"><GlassInput value={formData.identificadorPedidoEcommerce || ''} onChange={e => handleChange('identificadorPedidoEcommerce', e.target.value)} /></InputWrapper>
              <InputWrapper label="Nº do pedido no canal de venda"><GlassInput value={formData.numeroPedidoCanalVenda || ''} onChange={e => handleChange('numeroPedidoCanalVenda', e.target.value)} /></InputWrapper>
              <InputWrapper label="Intermediador">
                <select className="glass-input" value={formData.intermediador} onChange={e => handleChange('intermediador', e.target.value)}>
                  <option>Sem intermediador</option>
                  <option>Mercado Livre</option>
                  <option>Shopee</option>
                </select>
              </InputWrapper>
            </div>
          </section>

          {/* Pagamento */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Pagamento</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            </div>
          </section>

          {/* Transportador / Volumes */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Transportador / Volumes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputWrapper label="Forma de envio">
                <select className="glass-input" value={formData.formaEnvio} onChange={e => handleChange('formaEnvio', e.target.value)}>
                  <option>Não definida</option>
                  <option>Correios</option>
                  <option>Transportadora</option>
                </select>
              </InputWrapper>
              <InputWrapper label="Enviar para expedição">
                <select className="glass-input" value={formData.enviarParaExpedicao ? 'Sim' : 'Não'} onChange={e => handleChange('enviarParaExpedicao', e.target.value === 'Sim')}>
                  <option>Sim</option>
                  <option>Não</option>
                </select>
              </InputWrapper>
            </div>
          </section>

          {/* Dados Adicionais */}
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Dados Adicionais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputWrapper label="Depósito">
                <select className="glass-input" value={formData.deposito} onChange={e => handleChange('deposito', e.target.value)}>
                  <option>Padrão</option>
                </select>
              </InputWrapper>
               <InputWrapper label="Marcadores" helpText="Separados por vírgula ou tab">
                <GlassInput value={(formData.marcadores || []).join(', ')} onChange={e => handleChange('marcadores', e.target.value.split(',').map(m => m.trim()))} />
              </InputWrapper>
              <div className="md:col-span-2">
                <InputWrapper label="Observações" helpText="Esta informação será impressa na venda e transferida para as observações da nota.">
                  <textarea className="glass-input h-24 resize-y" value={formData.observacoes || ''} onChange={e => handleChange('observacoes', e.target.value)} />
                </InputWrapper>
              </div>
              <div className="md:col-span-2">
                <InputWrapper label="Observações Internas" helpText="Esta informação é de uso interno, portanto somente exibida na impressão detalhada.">
                  <textarea className="glass-input h-24 resize-y" value={formData.observacoesInternas || ''} onChange={e => handleChange('observacoesInternas', e.target.value)} />
                </InputWrapper>
              </div>
              <div className="md:col-span-2">
                <InputWrapper label="Anexos" helpText="O tamanho do arquivo não deve ultrapassar 2 MB">
                  <div className="p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-colors border-gray-300 hover:border-blue-400">
                    <UploadCloud size={32} className="mx-auto text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">Procurar arquivo</p>
                  </div>
                </InputWrapper>
              </div>
            </div>
          </section>
          
          <div className="flex justify-end gap-4 mt-8">
            <GlassButton icon={ArrowLeft} variant="secondary" onClick={() => navigate('/pedidos-vendas')} type="button">Voltar</GlassButton>
            <GlassButton icon={Save} type="submit" disabled={loadingPedido}>
              {loadingPedido ? 'Salvando...' : 'Salvar Pedido'}
            </GlassButton>
          </div>
        </div>
      </form>
    </div>
  );
};
