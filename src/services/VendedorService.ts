import { Vendedor } from '../types';
import { VendedorRepository } from '../repositories/VendedorRepository';

export class VendedorService {
  public repository: VendedorRepository;

  constructor() {
    this.repository = new VendedorRepository();
  }

  async getAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: Vendedor[]; count: number }> {
    return this.repository.findAll(options);
  }

  async search(query: string): Promise<Pick<Vendedor, 'id' | 'nome'>[]> {
    return this.repository.search(query);
  }

  async create(data: Omit<Vendedor, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vendedor> {
    return this.repository.create(data);
  }

  async update(id: string, data: Partial<Vendedor>): Promise<Vendedor> {
    return this.repository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
