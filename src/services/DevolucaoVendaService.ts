import { DevolucaoVenda, DevolucaoVendaItem } from '../types';
import { DevolucaoVendaRepository } from '../repositories/DevolucaoVendaRepository';

export class DevolucaoVendaService {
  public repository: DevolucaoVendaRepository;

  constructor() {
    this.repository = new DevolucaoVendaRepository();
  }

  async getAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: DevolucaoVenda[]; count: number }> {
    return this.repository.findAll(options);
  }

  async create(
    devolucaoData: Omit<DevolucaoVenda, 'id' | 'createdAt' | 'updatedAt' | 'itens'>,
    itensData: Omit<DevolucaoVendaItem, 'id' | 'createdAt' | 'updatedAt' | 'devolucaoVendaId'>[]
  ): Promise<DevolucaoVenda> {
    // Aqui você poderia adicionar lógica de negócio, como gerar um movimento de estoque
    return this.repository.createWithItems(devolucaoData, itensData);
  }
}
