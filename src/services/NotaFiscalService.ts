import { FaturaVenda, StatusFatura, StatusPedidoVenda } from '../types';
import { NotaFiscalRepository } from '../repositories/NotaFiscalRepository';
import { PedidoVendaRepository } from '../repositories/PedidoVendaRepository';
import { ContasReceberRepository } from '../repositories/ContasReceberRepository';

export class NotaFiscalService {
  private faturaRepository: NotaFiscalRepository;
  private pedidoRepository: PedidoVendaRepository;
  private contasReceberRepository: ContasReceberRepository;

  constructor() {
    this.faturaRepository = new NotaFiscalRepository();
    this.pedidoRepository = new PedidoVendaRepository();
    this.contasReceberRepository = new ContasReceberRepository();
  }

  async getAllFaturas(options: { page?: number; pageSize?: number } = {}): Promise<{ data: FaturaVenda[]; count: number }> {
    return this.faturaRepository.findAll(options);
  }
}
