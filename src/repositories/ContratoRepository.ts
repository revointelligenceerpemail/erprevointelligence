import { BaseRepository } from './BaseRepository';
import { Contrato } from '../types';
import { snakeToCamel } from '../lib/utils';

export class ContratoRepository extends BaseRepository<Contrato> {
  constructor() {
    super('contratos');
  }

  protected createEntity(data: any): Contrato {
    return data as Contrato;
  }

  async findAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: Contrato[]; count: number }> {
    const { page = 1, pageSize = 10 } = options;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await this.supabase
      .from('contratos_view')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    this.handleError(error, 'findAll from view');
    
    return {
      data: (snakeToCamel(data || []) as Contrato[]),
      count: count || 0,
    };
  }
  
  async uploadAnexo(contratoId: string, file: File): Promise<string> {
    const filePath = `contratos/${contratoId}/${Date.now()}-${file.name}`;
    const { error } = await this.supabase.storage
      .from('anexos-gerais') // Usando um bucket genérico
      .upload(filePath, file);

    if (error) {
      this.handleError(error, 'uploadAnexo');
      throw new Error(error.message);
    }
    return filePath;
  }

  async deleteAnexo(anexoId: string, filePath: string): Promise<void> {
    const { error: dbError } = await this.supabase
      .from('contrato_anexos')
      .delete()
      .eq('id', anexoId);
    this.handleError(dbError, 'deleteAnexo (db)');

    const { error: storageError } = await this.supabase.storage
      .from('anexos-gerais')
      .remove([filePath]);
    this.handleError(storageError, 'deleteAnexo (storage)');
  }
}
