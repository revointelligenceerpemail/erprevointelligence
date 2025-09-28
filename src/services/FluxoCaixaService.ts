import { FluxoCaixa } from '../types';
import { FluxoCaixaRepository } from '../repositories/FluxoCaixaRepository';

export class FluxoCaixaService {
  private repository: FluxoCaixaRepository;

  constructor() {
    this.repository = new FluxoCaixaRepository();
  }

  async getAllMovimentacoes(): Promise<FluxoCaixa[]> {
    return this.repository.findAll();
  }
}
