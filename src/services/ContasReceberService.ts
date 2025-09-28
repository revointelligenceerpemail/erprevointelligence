import { ContaReceber, StatusContaReceber, ContaReceberAnexo } from '../types';
import { ContasReceberRepository } from '../repositories/ContasReceberRepository';
import { camelToSnake, snakeToCamel } from '../lib/utils';

export class ContasReceberService {
  private repository: ContasReceberRepository;

  constructor() {
    this.repository = new ContasReceberRepository();
  }

  async getAllContasReceber(options: { page?: number; pageSize?: number } = {}): Promise<{ data: ContaReceber[]; count: number }> {
    return this.repository.findAll(options);
  }

  async createContaReceber(data: Partial<Omit<ContaReceber, 'id' | 'createdAt' | 'updatedAt'>>): Promise<ContaReceber> {
    const contaParaCriar = {
      ...data,
      clienteId: data.clienteId || null,
      status: StatusContaReceber.A_RECEBER,
    };
    return this.repository.create(contaParaCriar as any);
  }

  async updateContaReceber(id: string, data: Partial<ContaReceber>): Promise<ContaReceber> {
    return this.repository.update(id, data);
  }

  async liquidarConta(id: string): Promise<ContaReceber> {
    const conta = await this.repository.findById(id);
    if (!conta) throw new Error('Conta a receber não encontrada.');
    if (conta.status === StatusContaReceber.RECEBIDO) throw new Error('Esta conta já foi recebida.');

    return this.repository.update(id, {
      status: StatusContaReceber.RECEBIDO,
      dataPagamento: new Date(),
    });
  }
  
  async uploadAnexo(contaId: string, file: File): Promise<ContaReceberAnexo> {
    const filePath = await this.repository.uploadAnexo(contaId, file);
    
    const anexoData = {
      contaReceberId: contaId,
      nomeArquivo: file.name,
      path: filePath,
      tamanho: file.size,
      tipo: file.type,
    };
    const { data: newAnexo, error } = await this.repository.supabase
      .from('contas_receber_anexos')
      .insert(camelToSnake(anexoData))
      .select()
      .single();

    if (error) {
      await this.repository.supabase.storage.from('anexos-financeiro').remove([filePath]);
      throw new Error(error.message);
    }
    
    return snakeToCamel(newAnexo) as ContaReceberAnexo;
  }

  async deleteAnexo(anexoId: string, filePath: string): Promise<void> {
    return this.repository.deleteAnexo(anexoId, filePath);
  }

  getAnexoPublicUrl(filePath: string): string {
    const { data } = this.repository.supabase.storage
      .from('anexos-financeiro')
      .getPublicUrl(filePath);
    return data.publicUrl;
  }
}
