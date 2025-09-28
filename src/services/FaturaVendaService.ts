import { FaturaVenda, PedidoVenda, StatusFatura, StatusPedidoVenda, StatusContaReceber } from '../types';
import { FaturaVendaRepository } from '../repositories/FaturaVendaRepository';
import { PedidoVendaRepository } from '../repositories/PedidoVendaRepository';
import { ContasReceberRepository } from '../repositories/ContasReceberRepository';

export class FaturaVendaService {
  private faturaRepository: FaturaVendaRepository;
  private pedidoRepository: PedidoVendaRepository;
  private contasReceberRepository: ContasReceberRepository;

  constructor() {
    this.faturaRepository = new FaturaVendaRepository();
    this.pedidoRepository = new PedidoVendaRepository();
    this.contasReceberRepository = new ContasReceberRepository();
  }

  async getAllFaturas(options: { page?: number; pageSize?: number } = {}): Promise<{ data: FaturaVenda[]; count: number }> {
    return this.faturaRepository.findAll(options);
  }

  async faturarPedido(pedido: PedidoVenda): Promise<FaturaVenda> {
    if (pedido.status !== StatusPedidoVenda.ABERTO) {
      throw new Error('Apenas pedidos com status "ABERTO" podem ser faturados.');
    }

    // 1. Criar a fatura
    const dataVencimento = new Date();
    dataVencimento.setDate(dataVencimento.getDate() + 30); // Vencimento em 30 dias

    const faturaParaCriar = {
      pedidoId: pedido.id,
      numeroFatura: `FAT-${pedido.numero}`,
      dataEmissao: new Date(),
      dataVencimento: dataVencimento,
      valorTotal: pedido.valorTotal,
      status: StatusFatura.EMITIDA,
    };

    const novaFatura = await this.faturaRepository.create(faturaParaCriar);

    // 2. Criar a conta a receber correspondente
    const contaParaCriar = {
        faturaId: novaFatura.id,
        valor: novaFatura.valorTotal,
        dataVencimento: novaFatura.dataVencimento,
        status: StatusContaReceber.A_RECEBER,
    };
    await this.contasReceberRepository.create(contaParaCriar);

    // 3. Atualizar o status do pedido
    await this.pedidoRepository.update(pedido.id, { status: StatusPedidoVenda.FATURADO });

    return novaFatura;
  }
}
