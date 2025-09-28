import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Loader2, DollarSign, Plus, Edit2 } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { Pagination } from '../components/ui/Pagination';
import { useContasReceber } from '../contexts/ContasReceberContext';
import { StatusContaReceber, ContaReceber } from '../types';
import { ContaReceberForm } from '../components/contas-receber/ContaReceberForm';
import toast from 'react-hot-toast';

export const ContasReceber: React.FC = () => {
  const { 
    contas, 
    loading, 
    error, 
    liquidarConta,
    currentPage,
    totalPages,
    goToPage
  } = useContasReceber();
  const [filtro, setFiltro] = useState('');
  const [liquidandoId, setLiquidandoId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingConta, setEditingConta] = useState<ContaReceber | undefined>();

  const contasFiltradas = contas.filter(conta =>
    (conta.fatura?.numeroFatura && conta.fatura.numeroFatura.toLowerCase().includes(filtro.toLowerCase())) ||
    (conta.fatura?.pedido?.cliente?.nome && conta.fatura.pedido.cliente.nome.toLowerCase().includes(filtro.toLowerCase())) ||
    (conta.cliente?.nome && conta.cliente.nome.toLowerCase().includes(filtro.toLowerCase())) ||
    (conta.descricao && conta.descricao.toLowerCase().includes(filtro.toLowerCase()))
  );
  
  const handleLiquidar = async (id: string) => {
    if (window.confirm('Tem certeza que deseja liquidar esta conta?')) {
      setLiquidandoId(id);
      const promise = liquidarConta(id);
      toast.promise(promise, {
        loading: 'Liquidando conta...',
        success: 'Conta liquidada com sucesso!',
        error: (err) => `Falha ao liquidar: ${err.message}`,
      });
      try {
        await promise;
      } finally {
        setLiquidandoId(null);
      }
    }
  };

  const handleEdit = (conta: ContaReceber) => {
    setEditingConta(conta);
    setShowForm(true);
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const formatDate = (date?: Date) => date ? new Date(date).toLocaleDateString('pt-BR') : 'N/A';

  const getStatusBadge = (status: StatusContaReceber) => {
    const colors = {
      [StatusContaReceber.A_RECEBER]: 'bg-blue-100 text-blue-700 border-blue-200',
      [StatusContaReceber.RECEBIDO]: 'bg-green-100 text-green-700 border-green-200',
      [StatusContaReceber.VENCIDO]: 'bg-red-100 text-red-700 border-red-200'
    };
    return <span className={`glass-badge ${colors[status]}`}>{status.replace('_', ' ')}</span>;
  };

  const renderContent = () => {
    if (loading && contas.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
          <Loader2 className="animate-spin text-blue-500" size={40} />
          <p className="text-gray-600 font-medium">Carregando contas a receber...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-10 text-red-500">
          <p className="font-semibold">Ocorreu um erro.</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      );
    }

    if (contasFiltradas.length === 0) {
      return (
        <div className="text-center py-10 text-gray-500">
          <p>Nenhuma conta a receber encontrada.</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/20">
              <th className="text-left py-4 px-2 font-medium text-gray-700">Origem/Descrição</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Cliente</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Vencimento</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Pagamento</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Valor</th>
              <th className="text-center py-4 px-2 font-medium text-gray-700">Status</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {contasFiltradas.map((conta, index) => (
                <motion.tr
                  key={conta.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-white/10 hover:bg-glass-50 hover:backdrop-blur-sm transition-all duration-200"
                >
                  <td className="py-4 px-2 font-medium text-gray-800">{conta.fatura?.numeroFatura || conta.descricao}</td>
                  <td className="py-4 px-2 text-gray-700">{conta.fatura?.pedido?.cliente?.nome || conta.cliente?.nome || 'N/A'}</td>
                  <td className="py-4 px-2 text-gray-700">{formatDate(conta.dataVencimento)}</td>
                  <td className="py-4 px-2 text-gray-700">{formatDate(conta.dataPagamento)}</td>
                  <td className="py-4 px-2 text-gray-700">{formatCurrency(conta.valor)}</td>
                  <td className="py-4 px-2 text-center">{getStatusBadge(conta.status)}</td>
                  <td className="py-4 px-2">
                    <div className="flex gap-2">
                       <GlassButton icon={Edit2} variant="secondary" size="sm" onClick={() => handleEdit(conta)} />
                        {conta.status !== StatusContaReceber.RECEBIDO && (
                          <GlassButton 
                            icon={liquidandoId === conta.id ? () => <Loader2 className="animate-spin" /> : DollarSign} 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => handleLiquidar(conta.id)}
                            disabled={liquidandoId === conta.id}
                          >
                             {liquidandoId !== conta.id && <span className="sr-only">Liquidar</span>}
                          </GlassButton>
                        )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <Header 
        title="Contas a Receber" 
        subtitle="Gerencie os recebimentos de suas vendas"
      />

      <GlassCard className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-[250px]">
            <GlassInput
              placeholder="Buscar por fatura, cliente ou descrição..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="w-full max-w-md"
            />
            <GlassButton icon={Filter} variant="secondary">Filtros</GlassButton>
          </div>
          <GlassButton icon={Plus} onClick={() => { setEditingConta(undefined); setShowForm(true); }}>
            Nova Conta
          </GlassButton>
        </div>
      </GlassCard>

      <GlassCard>
        {renderContent()}
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={goToPage}
        />
      </GlassCard>

      <AnimatePresence>
        {showForm && (
          <ContaReceberForm
            conta={editingConta}
            onCancel={() => { setShowForm(false); setEditingConta(undefined); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
