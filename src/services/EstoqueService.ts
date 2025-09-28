import { ProdutoComEstoque, EstoqueMovimento } from '../types';
import { EstoqueRepository } from '../repositories/EstoqueRepository';

export class EstoqueService {
  private repository: EstoqueRepository;

  constructor() {
    this.repository = new EstoqueRepository();
  }

  async getProdutosComEstoque(options: { page?: number; pageSize?: number } = {}): Promise<{ data: ProdutoComEstoque[]; count: number }> {
    return this.repository.findAll(options);
  }

  async getHistoricoProduto(produtoId: string): Promise<EstoqueMovimento[]> {
    return this.repository.findHistoryByProductId(produtoId);
  }
}
