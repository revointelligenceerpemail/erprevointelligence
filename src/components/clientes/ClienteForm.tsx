import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, FileText, Paperclip, Contact2 } from 'lucide-react';
import { Cliente, TipoPessoa, ContribuinteICMS } from '../../types';
import { DadosGeraisTab } from './tabs/DadosGeraisTab';
import { DadosComplementaresTab } from './tabs/DadosComplementaresTab';
import { AnexosTab } from './tabs/AnexosTab';
import { ObservacoesTab } from './tabs/ObservacoesTab';
import toast from 'react-hot-toast';
import { useFormState } from '../../hooks/useFormState';
import { useCep } from '../../hooks/useCep';
import { GenericForm } from '../ui/GenericForm';

interface ClienteFormProps {
  cliente?: Cliente;
  onSave: (cliente: Partial<Cliente>) => void;
  onCancel: () => void;
  loading?: boolean;
}

const getInitialData = (c?: Partial<Cliente>): Partial<Cliente> => ({
  id: c?.id,
  codigo: c?.codigo || '',
  nome: c?.nome || '',
  nomeFantasia: c?.nomeFantasia || '',
  tipoPessoa: c?.tipoPessoa || TipoPessoa.FISICA,
  cpfCnpj: c?.cpfCnpj || '',
  rg: c?.rg || '',
  inscricaoEstadual: c?.inscricaoEstadual || '',
  inscricaoMunicipal: c?.inscricaoMunicipal || '',
  contribuinteIcms: c?.contribuinteIcms || ContribuinteICMS.NAO_INFORMADO,
  isCliente: c?.isCliente ?? true,
  isFornecedor: c?.isFornecedor ?? false,
  isTransportadora: c?.isTransportadora ?? false,
  logradouro: c?.logradouro || '',
  numero: c?.numero || '',
  complemento: c?.complemento || '',
  bairro: c?.bairro || '',
  cep: c?.cep || '',
  cidade: c?.cidade || '',
  estado: c?.estado || '',
  pais: c?.pais || 'Brasil',
  cobrancaLogradouro: c?.cobrancaLogradouro || '',
  cobrancaNumero: c?.cobrancaNumero || '',
  cobrancaComplemento: c?.cobrancaComplemento || '',
  cobrancaBairro: c?.cobrancaBairro || '',
  cobrancaCep: c?.cobrancaCep || '',
  cobrancaCidade: c?.cobrancaCidade || '',
  cobrancaEstado: c?.cobrancaEstado || '',
  telefoneAdicional: c?.telefoneAdicional || '',
  celular: c?.celular || '',
  email: c?.email || '',
  emailNfe: c?.emailNfe || '',
  site: c?.site || '',
  estadoCivil: c?.estadoCivil || '',
  profissao: c?.profissao || '',
  sexo: c?.sexo || '',
  dataNascimento: c?.dataNascimento,
  naturalidade: c?.naturalidade || '',
  statusCrm: c?.statusCrm || '',
  vendedorId: c?.vendedorId || '',
  condicaoPagamentoPadraoId: c?.condicaoPagamentoPadraoId || '',
  limiteCredito: c?.limiteCredito ?? 0,
  observacoes: c?.observacoes || '',
  pessoasContato: c?.pessoasContato || [],
  anexos: c?.anexos || [],
  createdAt: c?.createdAt,
  updatedAt: c?.updatedAt,
});


export const ClienteForm: React.FC<ClienteFormProps> = ({ cliente, onSave, onCancel, loading }) => {
  const getInitial = useCallback(() => getInitialData(cliente), [cliente]);
  const { formData, setFormData } = useFormState<Cliente>(getInitial);
  const { handleBuscaCep } = useCep(setFormData);
  const [activeTab, setActiveTab] = useState('dadosGerais');

  const validateForm = (): boolean => {
    if (!formData.nome?.trim()) {
      toast.error("O campo 'Nome / Razão Social' é obrigatório.");
      return false;
    }
    if (!formData.email?.trim()) {
      toast.error("O campo 'E-mail' é obrigatório.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("O formato do e-mail é inválido.");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (validateForm()) {
      onSave(formData);
    }
  };
  
  const tabs = useMemo(() => [
    { id: 'dadosGerais', label: 'Dados Gerais', icon: Info },
    { id: 'dadosComplementares', label: 'Dados Complementares', icon: FileText },
    { id: 'anexos', label: 'Anexos', icon: Paperclip },
    { id: 'observacoes', label: 'Observações', icon: Contact2 },
  ], []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dadosGerais':
        return <DadosGeraisTab formData={formData} setFormData={setFormData} onBuscaCep={handleBuscaCep} />;
      case 'dadosComplementares':
        return <DadosComplementaresTab formData={formData} setFormData={setFormData} />;
      case 'anexos':
        return <AnexosTab entityId={formData.id} attachments={formData.anexos || []} setFormData={setFormData} />;
      case 'observacoes':
        return <ObservacoesTab formData={formData} setFormData={setFormData} />;
      default:
        return null;
    }
  };

  return (
    <GenericForm
      title={cliente?.id ? 'Editar Cadastro' : 'Novo Cadastro'}
      onSave={handleSave}
      onCancel={onCancel}
      loading={loading}
      size="max-w-6xl"
    >
      <div className="px-8 pt-4 border-b border-white/30 -mt-8 -mx-8 mb-8">
          <div className="flex items-end -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 pt-3 pb-2 transition-colors duration-300 text-sm font-medium border-b-2
                  ${activeTab === tab.id 
                    ? 'bg-glass-100 border-blue-600 text-blue-700 rounded-t-lg border-x border-t border-x-white/30 border-t-white/30' 
                    : 'border-transparent text-gray-600 hover:text-blue-600'
                  }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
    </GenericForm>
  );
};
