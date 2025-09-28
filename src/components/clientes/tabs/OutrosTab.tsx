import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Cliente, PessoaContato } from '../../../types';
import { GlassInput } from '../../ui/GlassInput';
import { GlassButton } from '../../ui/GlassButton';

interface OutrosTabProps {
  formData: Partial<Cliente>;
  setFormData: React.Dispatch<React.SetStateAction<Partial<Cliente>>>;
}

export const OutrosTab: React.FC<OutrosTabProps> = ({ formData, setFormData }) => {
  const [newContato, setNewContato] = useState({ nome: '', telefone: '', email: '', setor: '', ramal: '' });

  const handleAddContato = () => {
    if (newContato.nome && newContato.email) {
      const updatedPessoas = [...(formData.pessoasContato || []), newContato];
      setFormData(prev => ({ ...prev, pessoasContato: updatedPessoas as PessoaContato[] }));
      setNewContato({ nome: '', telefone: '', email: '', setor: '', ramal: '' });
    }
  };

  const handleRemoveContato = (index: number) => {
    const updatedPessoas = (formData.pessoasContato || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, pessoasContato: updatedPessoas }));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800">Pessoas de Contato</h3>
      <div className="space-y-2">
        {(formData.pessoasContato || []).map((pessoa, index) => (
          <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-glass-50">
            <p className="flex-1 text-sm">{pessoa.nome} ({pessoa.email})</p>
            <GlassButton icon={Trash2} size="sm" variant="danger" onClick={() => handleRemoveContato(index)} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end pt-4 border-t border-white/20">
        <GlassInput label="Nome" value={newContato.nome} onChange={(e) => setNewContato({...newContato, nome: e.target.value})} />
        <GlassInput label="Telefone" value={newContato.telefone} onChange={(e) => setNewContato({...newContato, telefone: e.target.value})} />
        <GlassInput label="Email" type="email" value={newContato.email} onChange={(e) => setNewContato({...newContato, email: e.target.value})} />
        <GlassInput label="Setor" value={newContato.setor} onChange={(e) => setNewContato({...newContato, setor: e.target.value})} />
        <GlassInput label="Ramal" value={newContato.ramal} onChange={(e) => setNewContato({...newContato, ramal: e.target.value})} />
      </div>
      <div className="flex justify-end mt-2">
        <GlassButton icon={Plus} onClick={handleAddContato} disabled={!newContato.nome || !newContato.email}>Adicionar Contato</GlassButton>
      </div>
    </div>
  );
};
