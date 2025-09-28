import { OrdemCompra, OrdemCompraItem } from '../types';
import { OrdemCompraRepository } from '../repositories/OrdemCompraRepository';

export class OrdemCompraService {
  private repository: OrdemCompraRepository;

  constructor() {
    this.repository = new OrdemCompraRepository();
  }

  async getAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: OrdemCompra[]; count: number }> {
    return this.repository.findAll(options);
  }

  async createWithItems(
    ordemData: Partial<Omit<OrdemCompra, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<OrdemCompraItem, 'id' | 'createdAt' | 'updatedAt' | 'ordemCompraId'>[]
  ): Promise<OrdemCompra> {
    return this.repository.createWithItems(ordemData, itensData);
  }
}
