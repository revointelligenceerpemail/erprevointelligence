import { BaseRepository } from './BaseRepository';
import { Servico, SituacaoServico } from '../types';

export class ServicoRepository extends BaseRepository<Servico> {
  constructor() {
    super('servicos');
  }

  protected createEntity(data: Omit<Servico, 'id' | 'createdAt' | 'updatedAt'>): Servico {
    return {
      ...data,
      id: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async findAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: Servico[]; count: number }> {
    const { page = 1, pageSize = 10 } = options;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact' })
      .eq('situacao', SituacaoServico.ATIVO)
      .order('created_at', { ascending: false })
      .range(from, to);

    this.handleError(error, 'findAll');
    
    return {
      data: (data || []) as Servico[],
      count: count || 0,
    };
  }
}
