import { CrmOportunidade } from '../types';
import { CrmRepository } from '../repositories/CrmRepository';

export class CrmService {
  public repository: CrmRepository;

  constructor() {
    this.repository = new CrmRepository();
  }

  async getAll(): Promise<CrmOportunidade[]> {
    return this.repository.findAll();
  }

  async create(data: Omit<CrmOportunidade, 'id' | 'createdAt' | 'updatedAt'>): Promise<CrmOportunidade> {
    return this.repository.create(data);
  }

  async update(id: string, data: Partial<CrmOportunidade>): Promise<CrmOportunidade> {
    return this.repository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
