import { useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

type SetFormData<T> = React.Dispatch<React.SetStateAction<Partial<T>>>;

export const useCep = <T extends object>(setFormData: SetFormData<T>) => {
  const handleBuscaCep = useCallback(async (cep: string, isCobranca: boolean = false) => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;

    const toastId = toast.loading('Buscando CEP...');
    try {
      const { data } = await axios.get(`https://viacep.com.br/ws/${cleanCep}/json/`);
      if (data.erro) {
        toast.error('CEP não encontrado.', { id: toastId });
        return;
      }
      
      const addressData = {
        logradouro: data.logradouro,
        bairro: data.bairro,
        cidade: data.localidade,
        estado: data.uf,
      };

      if (isCobranca) {
        setFormData(prev => ({
          ...prev,
          cobrancaCep: cep,
          cobrancaLogradouro: addressData.logradouro,
          cobrancaBairro: addressData.bairro,
          cobrancaCidade: addressData.cidade,
          cobrancaEstado: addressData.estado,
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          cep,
          ...addressData,
          pais: 'Brasil',
        }));
      }
      toast.success('Endereço preenchido!', { id: toastId });
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      toast.error('Falha ao buscar CEP.', { id: toastId });
    }
  }, [setFormData]);

  return { handleBuscaCep };
};
