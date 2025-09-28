import { BaseRepository } from './BaseRepository';
import { Embalagem } from '../types';

export class EmbalagemRepository extends BaseRepository<Embalagem> {
  constructor() {
    super('embalagens');
  }

  protected createEntity(data: Omit<Embalagem, 'id' | 'createdAt' | 'updatedAt'>): Embalagem {
    return {
      ...data,
      id: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async findAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: Embalagem[]; count: number }> {
    const { page = 1, pageSize = 25 } = options;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await this.supabase
      .from(this.tableName)
      .select('*', { count: 'exact' })
      .order('descricao', { ascending: true })
      .range(from, to);

    this.handleError(error, 'findAll');
    
    return {
      data: (data || []) as Embalagem[],
      count: count || 0,
    };
  }
}
