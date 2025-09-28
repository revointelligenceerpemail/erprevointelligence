import React, { useState } from 'react';
import { IMaskInput } from 'react-imask';
import { Cliente, TipoPessoa, PessoaContato, ContribuinteICMS } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';
import { GlassButton } from '../../ui/GlassButton';
import { Plus, Trash2 } from 'lucide-react';
import { InputWrapper } from '../../ui/InputWrapper';

interface DadosGeraisTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
  onBuscaCep: (cep: string, isCobranca?: boolean) => void;
}

export const DadosGeraisTab: React.FC<DadosGeraisTabProps> = ({ formData, setFormData, onBuscaCep }) => {
  const [possuiCobranca, setPossuiCobranca] = useState(!!formData.cobrancaCep);
  const [newContato, setNewContato] = useState({ nome: '', setor: '', email: '', telefone: '', ramal: '' });

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleAddContato = () => {
    if (newContato.nome) {
      const updatedPessoas = [...(formData.pessoasContato || []), newContato];
      setFormData(prev => ({ ...prev, pessoasContato: updatedPessoas as PessoaContato[] }));
      setNewContato({ nome: '', setor: '', email: '', telefone: '', ramal: '' });
    }
  };

  const handleRemoveContato = (index: number) => {
    const updatedPessoas = (formData.pessoasContato || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, pessoasContato: updatedPessoas }));
  };

  return (
    <div className="space-y-8">
      {/* INFORMAÇÕES GERAIS */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Informações Gerais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <InputWrapper label="Tipo de Pessoa *">
            <select className="glass-input" value={formData.tipoPessoa || ''} onChange={(e) => handleChange('tipoPessoa', e.target.value)}>
              {Object.values(TipoPessoa).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </InputWrapper>

          {formData.tipoPessoa === TipoPessoa.FISICA ? (
            <>
              <InputWrapper label="CPF *">
                <IMaskInput mask="000.000.000-00" value={formData.cpfCnpj || ''} onAccept={(v) => handleChange('cpfCnpj', v as string)} className="glass-input" />
              </InputWrapper>
              <InputWrapper label="RG">
                <GlassInput value={formData.rg || ''} onChange={(e) => handleChange('rg', e.target.value)} maxLength={10} />
              </InputWrapper>
              <InputWrapper label="Nome *">
                <GlassInput value={formData.nome || ''} onChange={(e) => handleChange('nome', e.target.value)} maxLength={50} />
              </InputWrapper>
            </>
          ) : (
            <>
              <InputWrapper label="CNPJ *">
                <IMaskInput mask="00.000.000/0000-00" value={formData.cpfCnpj || ''} onAccept={(v) => handleChange('cpfCnpj', v as string)} className="glass-input" />
              </InputWrapper>
              <InputWrapper label="Inscrição Estadual">
                <GlassInput value={formData.inscricaoEstadual || ''} onChange={(e) => handleChange('inscricaoEstadual', e.target.value)} maxLength={18} />
              </InputWrapper>
              <InputWrapper label="Razão Social *">
                <GlassInput value={formData.nome || ''} onChange={(e) => handleChange('nome', e.target.value)} maxLength={50} />
              </InputWrapper>
            </>
          )}
          
          <InputWrapper label="Código">
            <GlassInput value={formData.codigo || ''} onChange={(e) => handleChange('codigo', e.target.value)} />
          </InputWrapper>

          <InputWrapper label="Contribuinte ICMS *">
            <select className="glass-input" value={formData.contribuinteIcms || ''} onChange={(e) => handleChange('contribuinteIcms', e.target.value)}>
              {Object.values(ContribuinteICMS).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </InputWrapper>

          <div className="lg:col-span-2">
            <InputWrapper label="Tipo de Contato">
              <div className="flex gap-4 items-center h-full">
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.isCliente} onChange={(e) => handleChange('isCliente', e.target.checked)} className="form-checkbox" /> Cliente</label>
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.isFornecedor} onChange={(e) => handleChange('isFornecedor', e.target.checked)} className="form-checkbox" /> Fornecedor</label>
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.isTransportadora} onChange={(e) => handleChange('isTransportadora', e.target.checked)} className="form-checkbox" /> Transportadora</label>
              </div>
            </InputWrapper>
          </div>
        </div>
      </section>

      {/* ENDEREÇO */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Endereço</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <InputWrapper label="CEP *">
                <IMaskInput mask="00000-000" value={formData.cep || ''} onAccept={(v) => { handleChange('cep', v as string); if ((v as string).replace(/\D/g, '').length === 8) onBuscaCep(v as string); }} className="glass-input" />
            </InputWrapper>
            <InputWrapper label="Município" className="md:col-span-2">
                <GlassInput value={formData.cidade || ''} onChange={(e) => handleChange('cidade', e.target.value)} />
            </InputWrapper>
            <InputWrapper label="UF">
                <GlassInput value={formData.estado || ''} onChange={(e) => handleChange('estado', e.target.value)} maxLength={2} />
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
        <div className="mt-4">
            <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={possuiCobranca} onChange={(e) => setPossuiCobranca(e.target.checked)} className="form-checkbox" /> 
                Possui endereço de cobrança
            </label>
        </div>
        {possuiCobranca && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 p-4 border border-white/20 rounded-lg">
                <InputWrapper label="CEP Cobrança">
                    <IMaskInput mask="00000-000" value={formData.cobrancaCep || ''} onAccept={(v) => { handleChange('cobrancaCep', v as string); if ((v as string).replace(/\D/g, '').length === 8) onBuscaCep(v as string, true); }} className="glass-input" />
                </InputWrapper>
                <InputWrapper label="Município Cobrança" className="md:col-span-2">
                    <GlassInput value={formData.cobrancaCidade || ''} onChange={(e) => handleChange('cobrancaCidade', e.target.value)} />
                </InputWrapper>
                <InputWrapper label="UF Cobrança">
                    <GlassInput value={formData.cobrancaEstado || ''} onChange={(e) => handleChange('cobrancaEstado', e.target.value)} maxLength={2} />
                </InputWrapper>
            </div>
        )}
      </section>

      {/* CONTATO */}
      <section>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b border-white/30 pb-2">Contato</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputWrapper label="Celular">
            <IMaskInput mask="(00) 00000-0000" value={formData.celular || ''} onAccept={(v) => handleChange('celular', v as string)} className="glass-input" />
          </InputWrapper>
          <InputWrapper label="Telefone Adicional">
            <IMaskInput mask="(00) 0000-0000" value={formData.telefoneAdicional || ''} onAccept={(v) => handleChange('telefoneAdicional', v as string)} className="glass-input" />
          </InputWrapper>
          <InputWrapper label="Site"><GlassInput value={formData.site || ''} onChange={(e) => handleChange('site', e.target.value)} /></InputWrapper>
          <InputWrapper label="E-mail *"><GlassInput type="email" value={formData.email || ''} onChange={(e) => handleChange('email', e.target.value)} /></InputWrapper>
          <InputWrapper label="E-mail para NF-e"><GlassInput type="email" value={formData.emailNfe || ''} onChange={(e) => handleChange('emailNfe', e.target.value)} /></InputWrapper>
        </div>
        <div className="mt-4">
            <InputWrapper label="Observações do Contato">
                <textarea value={formData.observacoes || ''} onChange={(e) => handleChange('observacoes', e.target.value)} className="glass-input h-20 resize-y" />
            </InputWrapper>
        </div>
        <div className="mt-6">
            <h4 className="font-semibold text-gray-700 mb-2">Adicionar Contato</h4>
            <div className="space-y-2">
              {(formData.pessoasContato || []).map((pessoa, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-glass-50">
                  <p className="flex-1 text-sm">{pessoa.nome} ({pessoa.email})</p>
                  <GlassButton icon={Trash2} size="sm" variant="danger" onClick={() => handleRemoveContato(index)} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end pt-4 border-t border-white/20 mt-4">
              <GlassInput label="Nome" value={newContato.nome} onChange={(e) => setNewContato({...newContato, nome: e.target.value})} />
              <GlassInput label="Setor" value={newContato.setor} onChange={(e) => setNewContato({...newContato, setor: e.target.value})} />
              <GlassInput label="Email" type="email" value={newContato.email} onChange={(e) => setNewContato({...newContato, email: e.target.value})} />
              <IMaskInput mask="(00) 00000-0000" value={newContato.telefone} onAccept={(v) => setNewContato({...newContato, telefone: v as string})} placeholder="Telefone" className="glass-input" />
              <GlassInput label="Ramal" value={newContato.ramal} onChange={(e) => setNewContato({...newContato, ramal: e.target.value})} />
            </div>
            <div className="flex justify-end mt-2">
              <GlassButton icon={Plus} onClick={handleAddContato} disabled={!newContato.nome}>Adicionar Contato</GlassButton>
            </div>
        </div>
      </section>
    </div>
  );
};
