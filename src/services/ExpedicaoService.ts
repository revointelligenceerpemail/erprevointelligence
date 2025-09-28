import { Expedicao, PedidoVenda, StatusExpedicao } from '../types';
import { ExpedicaoRepository } from '../repositories/ExpedicaoRepository';

export class ExpedicaoService {
  private repository: ExpedicaoRepository;

  constructor() {
    this.repository = new ExpedicaoRepository();
  }

  async getPedidosParaExpedir(formaEnvio: string, incluirSemForma: boolean): Promise<PedidoVenda[]> {
    return this.repository.findPedidosParaExpedir(formaEnvio, incluirSemForma);
  }

  async gerarExpedicao(formaEnvio: string, pedidoIds: string[]): Promise<Expedicao> {
    const expedicaoData: Omit<Expedicao, 'id' | 'createdAt' | 'updatedAt'> = {
      lote: `EXP-${Date.now().toString().slice(-8)}`,
      formaEnvio,
      status: StatusExpedicao.AGUARDANDO_ENVIO,
      dataCriacao: new Date(),
    };
    return this.repository.createExpedicao(expedicaoData, pedidoIds);
  }
}
