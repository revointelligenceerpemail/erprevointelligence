import { PedidoVenda, PedidoVendaItem } from '../types';
import { PedidoVendaRepository } from '../repositories/PedidoVendaRepository';

export class PedidoVendaService {
  private repository: PedidoVendaRepository;

  constructor() {
    this.repository = new PedidoVendaRepository();
  }

  async getAllPedidosVenda(options: { page?: number; pageSize?: number } = {}): Promise<{ data: PedidoVenda[]; count: number }> {
    return this.repository.findAll(options);
  }

  async createPedidoVenda(
    pedidoData: Partial<Omit<PedidoVenda, 'id' | 'createdAt' | 'updatedAt'>>,
    itensData: Omit<PedidoVendaItem, 'id' | 'createdAt' | 'updatedAt' | 'pedidoId'>[]
  ): Promise<PedidoVenda> {
    return this.repository.createWithItems(pedidoData, itensData);
  }
}
