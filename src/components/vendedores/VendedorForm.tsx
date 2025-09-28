import React, { useCallback } from 'react';
import { Vendedor, TipoPessoaVendedor, ContribuinteICMS, SituacaoVendedor, RegraComissao, TipoComissaoVendedor } from '../../types';
import toast from 'react-hot-toast';
import { IMaskInput } from 'react-imask';
import { useFormState } from '../../hooks/useFormState';
import { GenericForm } from '../ui/GenericForm';
import { GlassInput } from '../ui/GlassInput';
import { PercentageInput } from '../ui/PercentageInput';
import { useCep } from '../../hooks/useCep';
import { InputWrapper } from '../ui/InputWrapper';

interface VendedorFormProps {
  vendedor?: Partial<Vendedor>;
  onSave: (vendedor: Partial<Vendedor>) => void;
  onCancel: () => void;
  loading?: boolean;
}

const getInitialData = (v?: Partial<Vendedor>): Partial<Vendedor> => ({
  id: v?.id,
  nome: v?.nome || '',
  fantasia: v?.fantasia || '',
  codigo: v?.codigo || '',
  tipoPessoa: v?.tipoPessoa || TipoPessoaVendedor.FISICA,
  cpfCnpj: v?.cpfCnpj || '',
  contribuinte: v?.contribuinte || ContribuinteICMS.NAO_INFORMADO,
  inscricaoEstadual: v?.inscricaoEstadual || '',
  cep: v?.cep || '',
  cidade: v?.cidade || '',
  uf: v?.uf || '',
  logradouro: v?.logradouro || '',
  bairro: v?.bairro || '',
  numero: v?.numero || '',
  complemento: v?.complemento || '',
  telefone: v?.telefone || '',
  celular: v?.celular || '',
  email: v?.email || '',
  situacao: v?.situacao || SituacaoVendedor.ATIVO_COM_ACESSO,
  deposito: v?.deposito || 'Padrão',
  emailComunicacoes: v?.emailComunicacoes || '',
  usuarioSistema: v?.usuarioSistema || (v?.email ? v.email.split('@')[0] : ''),
  acessoRestritoHorario: v?.acessoRestritoHorario || false,
  acessoRestritoIp: v?.acessoRestritoIp || false,
  ipsPermitidos: v?.ipsPermitidos || '',
  perfilAcessoContatos: v?.perfilAcessoContatos || '',
  modulosAcessiveis: v?.modulosAcessiveis || [],
  podeIncluirProdutosNaoCadastrados: v?.podeIncluirProdutosNaoCadastrados || false,
  podeEmitirCobrancas: v?.podeEmitirCobrancas || false,
  regraLiberacaoComissao: v?.regraLiberacaoComissao || RegraComissao.LIBERACAO_PARCIAL,
  tipoComissao: v?.tipoComissao || TipoComissaoVendedor.FIXA,
  aliquotaComissao: v?.aliquotaComissao,
  desconsiderarComissaoLinhaProduto: v?.desconsiderarComissaoLinhaProduto || false,
  observacoes: v?.observacoes || '',
  ativo: v?.ativo ?? true,
  createdAt: v?.createdAt,
  updatedAt: v?.updatedAt,
});

const CheckboxWrapper: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; helpText?: string; }> = ({ label, checked, onChange, helpText }) => (
  <div className="flex flex-col">
    <label className="flex items-center gap-2 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="form-checkbox" />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
    {helpText && <p className="text-xs text-gray-500 mt-1 ml-6">{helpText}</p>}
  </div>
);

const RadioWrapper: React.FC<{ label: string; name: string; value: string; checked: boolean; onChange: (value: string) => void; }> = ({ label, name, value, checked, onChange }) => (
  <label className="flex items-center gap-2 cursor-pointer">
    <input type="radio" name={name} value={value} checked={checked} onChange={(e) => onChange(e.target.value)} className="form-radio" />
    <span className="text-sm text-gray-700">{label}</span>
  </label>
);

const modulosDisponiveis = [
  'Clientes', 'Comissões', 'CRM', 'Pedidos de Venda', 'PDV', 'Propostas comerciais',
  'Relatório de Preços de Produtos', 'Cotação de fretes'
];

const perfisContatoDisponiveis = ['Cliente', 'Fornecedor', 'Vendedor', 'Transportador', 'Funcionário', 'Outro'];

export const VendedorForm: React.FC<VendedorFormProps> = ({ vendedor, onSave, onCancel, loading }) => {
  const getInitial = useCallback(() => getInitialData(vendedor), [vendedor]);
  const { formData, setFormData, handleChange } = useFormState<Vendedor>(getInitial);
  const { handleBuscaCep } = useCep(setFormData);

  const handleModuloChange = (modulo: string, checked: boolean) => {
    const currentModules = formData.modulosAcessiveis || [];
    const newModules = checked
      ? [...currentModules, modulo]
      : currentModules.filter(m => m !== modulo);
    handleChange('modulosAcessiveis', newModules);
  };
  
  const handleAliquotaChange = (unmaskedValue: string) => {
    const newValue = parseFloat(unmaskedValue);
    handleChange('aliquotaComissao', isNaN(newValue) ? undefined : newValue);
  };

  const handleSave = () => {
    if (!formData.nome?.trim()) {
      toast.error('O nome do vendedor é obrigatório.');
      return;
    }
    if (!formData.email?.trim()) {
      toast.error('O e-mail do vendedor é obrigatório.');
      return;
    }
    onSave(formData);
  };

  return (
    <GenericForm
      title={vendedor?.id ? 'Editar Vendedor' : 'Novo Vendedor'}
      onSave={handleSave}
      onCancel={onCancel}
      loading={loading}
      size="max-w-6xl"
    >
        {/* Identificação */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Identificação</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputWrapper label="Nome *" className="md:col-span-2">
              <GlassInput placeholder="Nome completo do vendedor" value={formData.nome || ''} onChange={(e) => handleChange('nome', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Fantasia">
              <GlassInput placeholder="Nome de fantasia ou apelido" value={formData.fantasia || ''} onChange={(e) => handleChange('fantasia', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Código (Opcional)">
              <GlassInput placeholder="Opcional" value={formData.codigo || ''} onChange={(e) => handleChange('codigo', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Tipo de Pessoa">
              <select className="glass-input" value={formData.tipoPessoa} onChange={(e) => handleChange('tipoPessoa', e.target.value as TipoPessoaVendedor)}>
                {Object.values(TipoPessoaVendedor).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label={formData.tipoPessoa === TipoPessoaVendedor.FISICA ? 'CPF' : 'CNPJ'}>
              <IMaskInput mask={formData.tipoPessoa === TipoPessoaVendedor.FISICA ? '000.000.000-00' : '00.000.000/0000-00'} value={formData.cpfCnpj || ''} onAccept={(v) => handleChange('cpfCnpj', v as string)} className="glass-input" />
            </InputWrapper>
            <InputWrapper label="Contribuinte">
              <select className="glass-input" value={formData.contribuinte} onChange={(e) => handleChange('contribuinte', e.target.value as ContribuinteICMS)}>
                {Object.values(ContribuinteICMS).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label="Inscrição Estadual">
              <GlassInput value={formData.inscricaoEstadual || ''} onChange={(e) => handleChange('inscricaoEstadual', e.target.value)} />
            </InputWrapper>
          </div>
        </section>

        {/* Endereço */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Endereço</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <InputWrapper label="CEP">
              <IMaskInput mask="00000-000" value={formData.cep || ''} onAccept={(v) => { handleChange('cep', v as string); if ((v as string).replace(/\D/g, '').length === 8) handleBuscaCep(v as string); }} className="glass-input" />
            </InputWrapper>
            <InputWrapper label="Cidade" className="md:col-span-2">
              <GlassInput value={formData.cidade || ''} onChange={(e) => handleChange('cidade', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="UF">
              <GlassInput value={formData.uf || ''} onChange={(e) => handleChange('uf', e.target.value)} maxLength={2} />
            </InputWrapper>
            <InputWrapper label="Endereço" className="md:col-span-3">
              <GlassInput value={formData.logradouro || ''} onChange={(e) => handleChange('logradouro', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Número">
              <GlassInput value={formData.numero || ''} onChange={(e) => handleChange('numero', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Bairro" className="md:col-span-2">
              <GlassInput value={formData.bairro || ''} onChange={(e) => handleChange('bairro', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="Complemento">
              <GlassInput value={formData.complemento || ''} onChange={(e) => handleChange('complemento', e.target.value)} />
            </InputWrapper>
          </div>
        </section>

        {/* Contatos */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Contatos</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputWrapper label="Telefone">
              <IMaskInput mask="(00) 0000-0000" value={formData.telefone || ''} onAccept={(v) => handleChange('telefone', v as string)} className="glass-input" />
            </InputWrapper>
            <InputWrapper label="Celular">
              <IMaskInput mask="(00) 00000-0000" value={formData.celular || ''} onAccept={(v) => handleChange('celular', v as string)} className="glass-input" />
            </InputWrapper>
            <InputWrapper label="Email *">
              <GlassInput type="email" value={formData.email || ''} onChange={(e) => handleChange('email', e.target.value)} />
            </InputWrapper>
          </div>
        </section>

        {/* Situação */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Situação / Depósito / E-mail para comunicações</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputWrapper label="Situação">
              <select className="glass-input" value={formData.situacao} onChange={(e) => handleChange('situacao', e.target.value as SituacaoVendedor)}>
                {Object.values(SituacaoVendedor).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </InputWrapper>
            <InputWrapper label="Depósito">
              <GlassInput value={formData.deposito || ''} onChange={(e) => handleChange('deposito', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="E-mail para comunicações" helpIcon>
              <GlassInput type="email" value={formData.emailComunicacoes || ''} onChange={(e) => handleChange('emailComunicacoes', e.target.value)} />
            </InputWrapper>
          </div>
        </section>

        {/* Acesso e Permissões */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Acesso e Permissões</h3>
          <InputWrapper label="Usuário do Sistema" helpText="A senha de acesso será configurada em um segundo passo, realizado após ser salvo o vendedor.">
            <GlassInput value={formData.usuarioSistema || ''} disabled />
          </InputWrapper>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="space-y-4">
              <CheckboxWrapper label="Acesso restrito por horário" checked={formData.acessoRestritoHorario || false} onChange={(c) => handleChange('acessoRestritoHorario', c)} />
              <CheckboxWrapper label="Acesso restrito por IP" checked={formData.acessoRestritoIp || false} onChange={(c) => handleChange('acessoRestritoIp', c)} helpText="Utilize esta opção apenas caso tenha IP fixo" />
              {formData.acessoRestritoIp && (
                <InputWrapper label="IPs Permitidos">
                  <GlassInput value={formData.ipsPermitidos || ''} onChange={(e) => handleChange('ipsPermitidos', e.target.value)} />
                </InputWrapper>
              )}
            </div>
            <InputWrapper label="Pode acessar contatos com o perfil">
              <select className="glass-input" value={formData.perfilAcessoContatos || ''} onChange={(e) => handleChange('perfilAcessoContatos', e.target.value)}>
                <option value="">Selecione...</option>
                {perfisContatoDisponiveis.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </InputWrapper>
          </div>
           <h4 className="font-semibold text-gray-700 mt-6 mb-2">Módulos que podem ser acessados</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {modulosDisponiveis.map(modulo => (
              <CheckboxWrapper key={modulo} label={modulo} checked={(formData.modulosAcessiveis || []).includes(modulo)} onChange={(c) => handleModuloChange(modulo, c)} />
            ))}
          </div>
          <div className="mt-4 space-y-2">
              <CheckboxWrapper label="Tem permissão para incluir produtos não cadastrados em pedidos de venda e propostas comerciais" checked={formData.podeIncluirProdutosNaoCadastrados || false} onChange={(c) => handleChange('podeIncluirProdutosNaoCadastrados', c)} />
              <CheckboxWrapper label="Pode emitir cobranças" checked={formData.podeEmitirCobrancas || false} onChange={(c) => handleChange('podeEmitirCobrancas', c)} />
          </div>
        </section>

        {/* Comissionamento */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Comissionamento</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputWrapper label="Regras para liberação de comissões">
              <select className="glass-input" value={formData.regraLiberacaoComissao} onChange={(e) => handleChange('regraLiberacaoComissao', e.target.value as RegraComissao)}>
                {Object.values(RegraComissao).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </InputWrapper>
            <div className="space-y-4">
              <InputWrapper label="Tipo de comissão">
                <div className="flex gap-6">
                  <RadioWrapper label="Comissão com alíquota fixa" name="tipoComissao" value={TipoComissaoVendedor.FIXA} checked={formData.tipoComissao === TipoComissaoVendedor.FIXA} onChange={(v) => handleChange('tipoComissao', v as TipoComissaoVendedor)} />
                  <RadioWrapper label="Comissão com alíquota conforme descontos" name="tipoComissao" value={TipoComissaoVendedor.POR_DESCONTO} checked={formData.tipoComissao === TipoComissaoVendedor.POR_DESCONTO} onChange={(v) => handleChange('tipoComissao', v as TipoComissaoVendedor)} />
                </div>
              </InputWrapper>
              {formData.tipoComissao === TipoComissaoVendedor.FIXA && (
                <InputWrapper label="Alíquota de comissão (%)">
                  <PercentageInput value={formData.aliquotaComissao ?? 0} onAccept={handleAliquotaChange} />
                </InputWrapper>
              )}
            </div>
          </div>
          <div className="mt-6">
            <CheckboxWrapper label="Desconsiderar comissionamento por linhas de produto para este vendedor" checked={formData.desconsiderarComissaoLinhaProduto || false} onChange={(c) => handleChange('desconsiderarComissaoLinhaProduto', c)} />
          </div>
        </section>

        {/* Observações */}
        <section>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Observações</h3>
          <InputWrapper label="Observações Gerais">
            <textarea value={formData.observacoes || ''} onChange={(e) => handleChange('observacoes', e.target.value)} className="glass-input w-full h-32 resize-y" placeholder="Adicione qualquer observação relevante sobre este vendedor..." />
          </InputWrapper>
        </section>
    </GenericForm>
  );
};
