import { OrdemServico, OrdemServicoItem } from '../types';
import { OrdemServicoRepository } from '../repositories/OrdemServicoRepository';

export class OrdemServicoService {
  private repository: OrdemServicoRepository;

  constructor() {
    this.repository = new OrdemServicoRepository();
  }

  async getAllOrdensServico(): Promise<OrdemServico[]> {
    return this.repository.findAll();
  }

  async createOrdemServico(data: Partial<Omit<OrdemServico, 'id' | 'createdAt' | 'updatedAt'>>): Promise<OrdemServico> {
    return this.repository.create(data);
  }

  async updateOrdemServico(id: string, data: Partial<OrdemServico>): Promise<OrdemServico> {
    return this.repository.update(id, { ...data, updatedAt: new Date() });
  }
}
