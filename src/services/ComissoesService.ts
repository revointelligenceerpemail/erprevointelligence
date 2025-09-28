import { Comissao } from '../types';
import { ComissoesRepository } from '../repositories/ComissoesRepository';

export class ComissoesService {
  public repository: ComissoesRepository;

  constructor() {
    this.repository = new ComissoesRepository();
  }

  async getAll(options: { page?: number; pageSize?: number } = {}): Promise<{ data: Comissao[]; count: number }> {
    return this.repository.findAll(options);
  }
}
