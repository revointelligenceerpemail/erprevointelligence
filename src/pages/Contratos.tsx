import React, { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Filter, Circle } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { Pagination } from '../components/ui/Pagination';
import { DataTable } from '../components/ui/DataTable';
import { useModalForm } from '../hooks/useModalForm';
import { Contrato, ContratoSituacao } from '../types';
import { useContratos } from '../contexts/ContratoContext';
import { ContratoForm } from '../components/contratos/ContratoForm';

const statusTabs: { label: string; value: ContratoSituacao | 'todos' }[] = [
  { label: 'Todos', value: 'todos' },
  { label: 'Ativos', value: ContratoSituacao.ATIVO },
  { label: 'Demonstração', value: ContratoSituacao.DEMONSTRACAO },
  { label: 'Inativos', value: ContratoSituacao.INATIVO },
  { label: 'Isentos', value: ContratoSituacao.ISENTO },
  { label: 'Baixados', value: ContratoSituacao.BAIXADO },
  { label: 'Encerrados', value: ContratoSituacao.ENCERRADO },
];

export const Contratos: React.FC = () => {
  const { 
    items: contratos, 
    loading, 
    error, 
    createItem, 
    updateItem, 
    deleteItem,
    currentPage,
    totalPages,
    goToPage
  } = useContratos();

  const { isFormOpen, editingItem, handleOpenCreateForm, handleOpenEditForm, handleCloseForm } = useModalForm<Contrato>();
  const [isSaving, setIsSaving] = useState(false);
  const [filtro, setFiltro] = useState('');
  const [activeStatus, setActiveStatus] = useState<ContratoSituacao | 'todos'>('todos');

  const contratosFiltrados = useMemo(() => {
    return contratos.filter(contrato =>
      (contrato.clienteNome?.toLowerCase().includes(filtro.toLowerCase()) || 
       contrato.descricao.toLowerCase().includes(filtro.toLowerCase())) &&
      (activeStatus === 'todos' || contrato.situacao === activeStatus)
    );
  }, [contratos, filtro, activeStatus]);
  
  const totais = useMemo(() => {
    const totalValor = contratosFiltrados.reduce((acc, c) => acc + c.valor, 0);
    return {
      quantidade: contratosFiltrados.length,
      valor: totalValor,
    };
  }, [contratosFiltrados]);

  const handleSave = async (contratoData: Partial<Contrato>) => {
    setIsSaving(true);
    try {
      if (editingItem) {
        await updateItem(editingItem.id, contratoData);
      } else {
        await createItem(contratoData as Omit<Contrato, 'id' | 'createdAt' | 'updatedAt'>);
      }
      handleCloseForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este contrato?')) {
      await deleteItem(id);
    }
  };
  
  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const formatDate = (dateString?: string | Date) => dateString ? new Date(dateString).toLocaleDateString('pt-BR') : '-';

  const columns = useMemo(() => [
    { header: 'Descrição', accessorKey: 'descricao', cell: (item: Contrato) => <p className="font-medium text-gray-800">{item.descricao}</p> },
    { header: 'Cliente', accessorKey: 'clienteNome' },
    { header: 'Data Contrato', accessorKey: 'dataContrato', cell: (item: Contrato) => formatDate(item.dataContrato) },
    { header: 'Dia Venc.', accessorKey: 'diaVencimento', className: 'text-center' },
    { header: 'Últ. Pagamento', accessorKey: 'ultimoPagamento', cell: (item: Contrato) => formatDate(item.ultimoPagamento) },
    { header: 'Contas Abertas', accessorKey: 'contasEmAberto', className: 'text-center' },
    { header: 'Valor', accessorKey: 'valor', cell: (item: Contrato) => formatCurrency(item.valor), className: 'text-right font-semibold' },
    { header: 'Marcadores', accessorKey: 'marcadores', cell: (item: Contrato) => (
      <div className="flex gap-1">
        {item.marcadores?.slice(0, 3).map((_, i) => <Circle key={i} size={8} className="fill-current text-blue-400" />)}
      </div>
    )},
  ], []);

  return (
    <div>
      <Header title="Contratos" subtitle="Gerencie seus contratos de serviço recorrentes" />

      <GlassCard className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-[250px]">
            <GlassInput placeholder="Pesquisar por cliente ou descrição..." value={filtro} onChange={(e) => setFiltro(e.target.value)} className="w-full max-w-sm" />
            <GlassButton icon={Filter} variant="secondary">Filtros</GlassButton>
          </div>
          <GlassButton icon={Plus} onClick={handleOpenCreateForm}>Incluir Contrato</GlassButton>
        </div>
        <div className="flex items-end -mb-px overflow-x-auto mt-4 border-b border-white/20">
          {statusTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveStatus(tab.value)}
              className={`flex-shrink-0 px-4 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
                activeStatus === tab.value
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-600 hover:text-blue-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <DataTable
          data={contratosFiltrados}
          columns={columns}
          loading={loading && contratos.length === 0}
          error={error}
          entityName="Contrato"
          actions={(item) => (
            <div className="flex items-center gap-2">
              <GlassButton icon={Edit2} variant="secondary" size="sm" onClick={() => handleOpenEditForm(item)} />
              <GlassButton icon={Trash2} variant="danger" size="sm" onClick={() => handleDelete(item.id)} />
            </div>
          )}
        />
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} />
      </GlassCard>
      
      <footer className="fixed bottom-0 left-0 lg:left-[22rem] right-0 p-4">
        <GlassCard className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center text-sm">
                <p>Mostrando <span className="font-bold">{contratosFiltrados.length}</span> de <span className="font-bold">{contratos.length}</span> contratos</p>
                <p>Valor Total (Filtro): <span className="font-bold">{formatCurrency(totais.valor)}</span></p>
            </div>
        </GlassCard>
      </footer>

      <AnimatePresence>
        {isFormOpen && (
          <ContratoForm
            contrato={editingItem}
            onSave={handleSave}
            onCancel={handleCloseForm}
            loading={isSaving}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
