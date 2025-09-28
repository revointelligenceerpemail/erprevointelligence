import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Filter, Loader2, Eye, Receipt } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { Pagination } from '../components/ui/Pagination';
import { usePedidoVenda } from '../contexts/PedidoVendaContext';
import { PedidoVenda, PedidoVendaItem, StatusPedidoVenda } from '../types';
import { PedidoVendaForm } from '../components/pedidos-venda/PedidoVendaForm';
import { useNavigate } from 'react-router-dom';

export const PedidosVenda: React.FC = () => {
  const { 
    pedidosVenda, 
    loading, 
    error, 
    createPedidoVenda,
    currentPage,
    totalPages,
    goToPage
  } = usePedidoVenda();
  const [filtro, setFiltro] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingPedido, setEditingPedido] = useState<PedidoVenda | undefined>();
  const navigate = useNavigate();

  const pedidosFiltrados = pedidosVenda.filter(pedido =>
    pedido.numero.toLowerCase().includes(filtro.toLowerCase()) ||
    (pedido.cliente?.nome && pedido.cliente.nome.toLowerCase().includes(filtro.toLowerCase()))
  );
  
  const handleSave = async (
    pedidoData: Partial<Omit<PedidoVenda, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<PedidoVendaItem, 'id' | 'createdAt' | 'updatedAt' | 'pedidoId'>[]
  ) => {
    setIsSaving(true);
    try {
      if (editingPedido) {
        // await updatePedidoVenda(editingPedido.id, pedidoData, itensData); // Implementar update
      } else {
        await createPedidoVenda(pedidoData, itensData);
      }
      setShowForm(false);
      setEditingPedido(undefined);
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleFaturar = (pedidoId: string) => {
    navigate(`/notas-fiscais/novo/${pedidoId}`);
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const formatDate = (date: Date) => new Date(date).toLocaleDateString('pt-BR');

  const getStatusBadge = (status: StatusPedidoVenda) => {
    const colors = {
      [StatusPedidoVenda.ABERTO]: 'bg-blue-100 text-blue-700 border-blue-200',
      [StatusPedidoVenda.FATURADO]: 'bg-green-100 text-green-700 border-green-200',
      [StatusPedidoVenda.CANCELADO]: 'bg-red-100 text-red-700 border-red-200'
    };
    return <span className={`glass-badge ${colors[status]}`}>{status}</span>;
  };

  const renderContent = () => {
    if (loading && pedidosVenda.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center text-center py-10 space-y-4">
          <Loader2 className="animate-spin text-blue-500" size={40} />
          <p className="text-gray-600 font-medium">Carregando pedidos...</p>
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

    if (pedidosFiltrados.length === 0) {
      return (
        <div className="text-center py-10 text-gray-500">
          <p>Nenhum pedido de venda encontrado.</p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/20">
              <th className="text-left py-4 px-2 font-medium text-gray-700">Número</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Cliente</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Data</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Valor Total</th>
              <th className="text-center py-4 px-2 font-medium text-gray-700">Status</th>
              <th className="text-left py-4 px-2 font-medium text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {pedidosFiltrados.map((pedido, index) => (
                <motion.tr
                  key={pedido.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-white/10 hover:bg-glass-50 hover:backdrop-blur-sm transition-all duration-200"
                >
                  <td className="py-4 px-2 font-medium text-gray-800">{pedido.numero}</td>
                  <td className="py-4 px-2 text-gray-700">{pedido.cliente?.nome}</td>
                  <td className="py-4 px-2 text-gray-700">{formatDate(pedido.dataVenda)}</td>
                  <td className="py-4 px-2 text-gray-700">{formatCurrency(pedido.valorTotal)}</td>
                  <td className="py-4 px-2 text-center">{getStatusBadge(pedido.status)}</td>
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-2">
                      <GlassButton icon={Eye} variant="secondary" size="sm" onClick={() => { /* Implementar visualização */ }} />
                      {pedido.status === StatusPedidoVenda.ABERTO && (
                        <GlassButton 
                          icon={Receipt}
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleFaturar(pedido.id)}
                        />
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
        title="Pedidos de Venda" 
        subtitle="Gerencie suas vendas e propostas"
      />

      <GlassCard className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-[250px]">
            <GlassInput
              placeholder="Buscar por número ou cliente..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="w-full max-w-md"
            />
            <GlassButton icon={Filter} variant="secondary">Filtros</GlassButton>
          </div>
          <GlassButton icon={Plus} onClick={() => { setEditingPedido(undefined); setShowForm(true); }}>
            Novo Pedido de Venda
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
          <PedidoVendaForm
            pedido={editingPedido}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingPedido(undefined); }}
            loading={isSaving}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
