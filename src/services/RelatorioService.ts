import { DREMensal } from '../types';
import { RelatorioRepository } from '../repositories/RelatorioRepository';

export class RelatorioService {
  private repository: RelatorioRepository;

  constructor() {
    this.repository = new RelatorioRepository();
  }

  async getDREMensal(): Promise<DREMensal[]> {
    return this.repository.getDREMensal();
  }
}
