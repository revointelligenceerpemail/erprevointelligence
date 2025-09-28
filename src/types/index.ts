// Interfaces base
export interface IEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRepository<T extends IEntity> {
  findAll(options?: { page?: number; pageSize?: number }): Promise<{ data: T[]; count: number }>;
  findById(id: string): Promise<T | null>;
  create(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: string, entity: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

// Enums Cliente
export enum TipoPessoa {
  FISICA = 'FISICA',
  JURIDICA = 'JURIDICA',
  ESTRANGEIRO = 'ESTRANGEIRO',
}

export enum ContribuinteICMS {
  NAO_INFORMADO = 'Não informado',
  CONTRIBUINTE_ICMS = 'Contribuinte ICMS',
  CONTRIBUINTE_ISENTO = 'Contribuinte Isento (sem IE)',
  NAO_CONTRIBUINTE = 'Não Contribuinte',
}

// Enums Vendedor
export enum TipoPessoaVendedor {
  FISICA = 'Física',
  JURIDICA = 'Jurídica',
  ESTRANGEIRO = 'Estrangeiro',
  ESTRANGEIRO_NO_BRASIL = 'Estrangeiro no Brasil',
}

export enum SituacaoVendedor {
  ATIVO_COM_ACESSO = 'Ativo com acesso ao sistema',
  ATIVO_SEM_ACESSO = 'Ativo sem acesso ao sistema',
  INATIVO = 'Inativo',
}

export enum RegraComissao {
  LIBERACAO_PARCIAL = 'Liberação parcial (pelo pagamento)',
  LIBERACAO_TOTAL_PEDIDO = 'Liberação total (no faturamento)',
  LIBERACAO_TOTAL_PAGAMENTO = 'Liberação total (no pagamento)',
}

export enum TipoComissaoVendedor {
  FIXA = 'Comissão com alíquota fixa',
  POR_DESCONTO = 'Comissão com alíquota conforme descontos',
}

// Enums Gerais
export enum StatusOS {
  ABERTA = 'ABERTA',
  EM_ANDAMENTO = 'EM_ANDAMENTO',
  FINALIZADA = 'FINALIZADA',
  CANCELADA = 'CANCELADA',
  ORCAMENTO = 'ORCAMENTO',
}

export enum PrioridadeOS {
  BAIXA = 'BAIXA',
  MEDIA = 'MEDIA',
  ALTA = 'ALTA',
  URGENTE = 'URGENTE'
}

export enum StatusPedidoVenda {
  ABERTO = 'ABERTO',
  FATURADO = 'FATURADO',
  CANCELADO = 'CANCELADO'
}

export enum StatusFatura {
  EMITIDA = 'EMITIDA',
  PAGA = 'PAGA',
  VENCIDA = 'VENCIDA',
  CANCELADA = 'CANCELADA'
}

export enum StatusContaReceber {
  A_RECEBER = 'A_RECEBER',
  RECEBIDO = 'RECEBIDO',
  VENCIDO = 'VENCIDO'
}

export enum StatusContaPagar {
  A_PAGAR = 'A_PAGAR',
  PAGO = 'PAGO',
  VENCIDO = 'VENCIDO'
}

export enum OcorrenciaConta {
    UNICA = 'Única',
    RECORRENTE = 'Recorrente',
}

export enum TipoMovimentoCaixa {
  ENTRADA = 'ENTRADA',
  SAIDA = 'SAIDA'
}

export enum TipoProduto {
    SIMPLES = 'Simples',
    COM_VARIACOES = 'Com variações',
    KIT = 'Kit',
    FABRICADO = 'Fabricado',
    MATERIA_PRIMA = 'Matéria Prima'
}

export enum SituacaoProduto {
    ATIVO = 'Ativo',
    INATIVO = 'Inativo'
}

export enum SituacaoServico {
    ATIVO = 'ATIVO',
    INATIVO = 'INATIVO'
}

export enum OrigemProduto {
    NACIONAL = '0 - Nacional',
    ESTRANGEIRA_DIRETA = '1 - Estrangeira (Imp. Direta)',
    ESTRANGEIRA_INTERNO = '2 - Estrangeira (Merc. Interno)',
    NACIONAL_CONTEUDO_40_70 = '3 - Nacional (Imp. > 40%)',
    NACIONAL_PROCESSO_BASICO = '4 - Nacional (Proc. Básico)',
    NACIONAL_CONTEUDO_INF_40 = '5 - Nacional (Imp. <= 40%)',
    ESTRANGEIRA_DIRETA_SEM_SIMILAR = '6 - Estrangeira (Imp. Direta, s/ similar)',
    ESTRANGEIRA_INTERNO_SEM_SIMILAR = '7 - Estrangeira (Merc. Interno, s/ similar)',
    NACIONAL_CONTEUDO_SUP_70 = '8 - Nacional (Imp. > 70%)'
}

export enum TipoEmbalagemProduto {
    PACOTE_CAIXA = 'Pacote / Caixa',
    ENVELOPE = 'Envelope',
    ROLO_CILINDRICO = 'Rolo / Cilindrico'
}

export enum EmbalagemProduto {
    CUSTOMIZADA = 'Embalagem customizada',
    FLEX = 'Caixa de Encomenda Flex',
    CE01 = 'Caixa de Encomenda CE – 01',
    CE02 = 'Caixa de Encomenda CE – 02',
    CE03 = 'Caixa de Encomenda CE – 03',
    CE07 = 'Caixa de Encomenda CE – 07',
    B5 = 'Caixa de Encomenda 5B',
    B6 = 'Caixa de Encomenda 6B',
    VAI_VEM = 'Caixa de Encomenda Vai e Vem',
    B = 'Caixa de Encomenda B',
    B2 = 'Caixa de Encomenda 2B',
    B4 = 'Caixa de Encomenda 4B',
    T01 = 'Caixa de Encomenda Temática 01',
    T02 = 'Caixa de Encomenda Temática 02',
    T03 = 'Caixa de Encomenda Temática 03',
    NOVA = 'Criar nova embalagem ...'
}

export enum TipoEmbalagem {
  ENVELOPE = 'ENVELOPE',
  CAIXA = 'CAIXA',
  CILINDRO = 'CILINDRO',
}

export enum StatusExpedicao {
  AGUARDANDO_ENVIO = 'AGUARDANDO_ENVIO',
  ENVIADO = 'ENVIADO',
  ENTREGUE = 'ENTREGUE',
  CANCELADO = 'CANCELADO',
}

export enum FretePorConta {
    CIF = 'CIF',
    FOB = 'FOB',
}

export enum StatusOrdemCompra {
    ABERTA = 'ABERTA',
    RECEBIDA = 'RECEBIDA',
    CANCELADA = 'CANCELADA',
}

// Enums CRM
export enum CrmEtapa {
  LEAD = 'Lead',
  PROSPECCAO = 'Prospecção',
  NEGOCIACAO = 'Negociação',
  GANHO = 'Ganho',
  PERDIDO = 'Perdido',
}

// Enums Comissões
export enum StatusComissao {
  PENDENTE = 'Pendente',
  LIBERADA = 'Liberada',
  PAGA = 'Paga',
  CANCELADA = 'Cancelada',
}

// Enums Contratos
export enum ContratoSituacao {
  ATIVO = 'Ativo',
  DEMONSTRACAO = 'Demonstração',
  INATIVO = 'Inativo',
  ISENTO = 'Isento',
  BAIXADO = 'Baixado',
  ENCERRADO = 'Encerrado',
}

export enum ContratoVencimentoRegra {
  MES_CORRENTE = 'No mês corrente',
  MES_SEGUINTE = 'No mês seguinte',
}

export enum ContratoPeriodicidade {
  MENSAL = 'Mensal',
  BIMESTRAL = 'Bimestral',
  TRIMESTRAL = 'Trimestral',
  SEMESTRAL = 'Semestral',
  ANUAL = 'Anual',
}


// Entidades
export interface Cliente extends IEntity {
  // Dados Gerais
  codigo: string;
  nome: string;
  nomeFantasia?: string;
  tipoPessoa: TipoPessoa;
  cpfCnpj: string;
  rg?: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  contribuinteIcms: ContribuinteICMS;
  isCliente: boolean;
  isFornecedor: boolean;
  isTransportadora: boolean;
  // Endereço
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cep: string;
  cidade: string;
  estado: string;
  pais: string;
  // Endereço Cobrança
  cobrancaLogradouro?: string;
  cobrancaNumero?: string;
  cobrancaComplemento?: string;
  cobrancaBairro?: string;
  cobrancaCep?: string;
  cobrancaCidade?: string;
  cobrancaEstado?: string;
  // Contato
  telefone?: string;
  telefoneAdicional?: string;
  celular: string;
  email: string;
  emailNfe?: string;
  site?: string;
  // Dados Complementares
  estadoCivil?: string;
  profissao?: string;
  sexo?: string;
  dataNascimento?: Date;
  naturalidade?: string;
  statusCrm?: string;
  vendedorId?: string;
  condicaoPagamentoPadraoId?: string;
  limiteCredito?: number;
  // Observações
  observacoes?: string;
  // Relações
  pessoasContato?: PessoaContato[];
  anexos?: Anexo[];
}

export interface PessoaContato extends IEntity {
  clienteId: string;
  nome: string;
  setor?: string;
  email?: string;
  telefone?: string;
  ramal?: string;
}

export interface Anexo extends IEntity {
    clienteId: string;
    nomeArquivo: string;
    path: string;
    tamanho: number;
    tipo: string;
}

export interface ProdutoImagem extends IEntity {
    produtoId: string;
    path: string;
    nomeArquivo: string;
    tamanho: number;
    tipo: string;
    url?: string;
}

export interface ProdutoAtributo {
    id: string; // Apenas para uso no lado do cliente (React key)
    atributo: string;
    valor: string;
}

export interface ProdutoAnuncio {
    id: string; // Apenas para uso no lado do cliente (React key)
    ecommerce: string;
    identificador: string;
    descricao?: string;
}

export interface ProdutoFornecedor {
    id: string; // Apenas para uso no lado do cliente (React key)
    produtoId: string;
    fornecedorId: string;
    codigoNoFornecedor: string;
    fornecedor?: { nome: string }; // Populado via JOIN
}

export interface Produto extends IEntity {
    // Aba Dados Gerais
    tipoProduto: TipoProduto;
    nome: string;
    codigoBarras?: string;
    codigo?: string;
    origem: OrigemProduto;
    unidade: string;
    ncm: string;
    cest?: string;
    precoVenda: number;
    pesoLiquido?: number;
    pesoBruto?: number;
    volumes?: number;
    tipoEmbalagem?: TipoEmbalagemProduto;
    embalagem?: EmbalagemProduto;
    largura?: number;
    altura?: number;
    comprimento?: number;
    controlarEstoque: boolean;
    estoqueInicial?: number;
    estoqueMinimo?: number;
    estoqueMaximo?: number;
    controlarLotes: boolean;
    localizacao?: string;
    diasPreparacao?: number;
    situacao: SituacaoProduto;
    
    // Aba Dados Complementares
    marca?: string;
    tabelaMedidas?: string;
    descricaoComplementar?: string;
    linkVideo?: string;
    slug?: string;
    keywords?: string;
    tituloSeo?: string;
    descricaoSeo?: string;

    // Aba Outros
    unidadePorCaixa?: number;
    custo?: number;
    linhaProduto?: string;
    garantia?: string;
    markup?: number;
    permitirVendas: boolean;
    gtinTributavel?: string;
    unidadeTributavel?: string;
    fatorConversao?: number;
    codigoEnquadramentoIpi?: string;
    valorIpiFixo?: number;
    exTipi?: string;
    observacoesProduto?: string;

    // Relações e JSON
    imagens: ProdutoImagem[];
    atributos?: ProdutoAtributo[];
    anuncios?: ProdutoAnuncio[];
    fornecedores?: ProdutoFornecedor[];
}

export interface Servico extends IEntity {
  descricao: string;
  codigo?: string;
  preco: number;
  unidade?: string;
  situacao: SituacaoServico;
  codigoServico?: string;
  nbs?: string;
  descricaoComplementar?: string;
  observacoes?: string;
}

export interface Vendedor extends IEntity {
  // Identificação
  nome: string;
  fantasia?: string;
  codigo?: string;
  tipoPessoa: TipoPessoaVendedor;
  cpfCnpj: string;
  contribuinte: ContribuinteICMS;
  inscricaoEstadual?: string;
  // Endereço
  cep: string;
  cidade: string;
  uf: string;
  logradouro: string;
  bairro: string;
  numero: string;
  complemento?: string;
  // Contatos
  telefone?: string;
  celular?: string;
  email: string;
  // Situação
  situacao: SituacaoVendedor;
  deposito?: string;
  emailComunicacoes?: string;
  // Acesso
  usuarioSistema?: string;
  acessoRestritoHorario: boolean;
  acessoRestritoIp: boolean;
  ipsPermitidos?: string;
  perfilAcessoContatos?: string;
  modulosAcessiveis: string[];
  podeIncluirProdutosNaoCadastrados: boolean;
  podeEmitirCobrancas: boolean;
  // Comissionamento
  regraLiberacaoComissao: RegraComissao;
  tipoComissao: TipoComissaoVendedor;
  aliquotaComissao?: number;
  desconsiderarComissaoLinhaProduto: boolean;
  // Observações
  observacoes?: string;
  // Controle Interno
  ativo: boolean;
}

export interface Embalagem extends IEntity {
  descricao: string;
  tipo: TipoEmbalagem;
  larguraCm?: number;
  alturaCm?: number;
  comprimentoCm?: number;
  diametroCm?: number;
  pesoKg: number;
}

export interface OrdemServicoItem extends IEntity {
  ordemServicoId: string;
  servicoId?: string;
  servico?: Servico;
  descricao: string;
  codigo?: string;
  quantidade: number;
  preco: number;
  desconto: number;
  valorTotal: number;
  orcar: boolean;
}

export interface OrdemServicoAnexo extends IEntity {
  ordemServicoId: string;
  nomeArquivo: string;
  path: string;
  tamanho: number;
  tipo: string;
}

export interface OrdemServico extends IEntity {
  numero: string;
  clienteId: string;
  cliente?: Cliente;
  descricaoServico?: string;
  consideracoesFinais?: string;
  itens: OrdemServicoItem[];
  dataInicio: Date;
  dataPrevisao?: Date;
  hora?: string;
  dataConclusao?: Date;
  totalServicos: number;
  desconto?: string; // Pode ser '10%' ou '100.00'
  observacoesServico?: string;
  observacoesInternas?: string;
  vendedorId?: string;
  vendedor?: Vendedor;
  comissaoPercentual?: number;
  valorComissao?: number;
  tecnicoId?: string;
  tecnico?: Vendedor;
  orcar: boolean;
  formaRecebimento?: string;
  meioPagamento?: string;
  contaBancaria?: string;
  categoriaFinanceira?: string;
  condicaoPagamento?: string;
  anexos: OrdemServicoAnexo[];
  marcadores?: string[];
  status: StatusOS;
  prioridade: PrioridadeOS;
}

export interface PedidoVendaItem extends IEntity {
  pedidoId: string; // CORRIGIDO
  produtoId?: string;
  servicoId?: string;
  descricao: string;
  codigo?: string;
  unidade?: string;
  quantidade: number;
  valorUnitario: number;
  descontoPercentual?: number;
  valorTotal: number;
}

export interface PedidoVendaAnexo extends IEntity {
    pedidoId: string; // CORRIGIDO
    nomeArquivo: string;
    path: string;
    tamanho: number;
    tipo: string;
}

export interface PedidoVenda extends IEntity {
  numero: string;
  naturezaOperacao: string;
  clienteId: string;
  cliente?: Cliente;
  vendedorId?: string;
  vendedor?: Vendedor;
  enderecoEntregaDiferente: boolean;
  itens: PedidoVendaItem[];
  // Totais
  totalProdutos: number;
  valorIpi?: number;
  valorIcmsSt?: number;
  desconto?: string; // '10%' ou '100.00'
  freteCliente?: number;
  freteEmpresa?: number;
  despesas?: number;
  valorTotal: number;
  // Detalhes da Venda
  dataVenda: Date;
  dataPrevistaEntrega?: Date;
  dataEnvio?: Date;
  dataMaximaDespacho?: Date;
  numeroPedidoEcommerce?: string;
  identificadorPedidoEcommerce?: string;
  numeroPedidoCanalVenda?: string;
  intermediador?: string;
  // Pagamento
  formaRecebimento?: string;
  meioPagamento?: string;
  contaBancaria?: string;
  categoriaFinanceira?: string;
  condicaoPagamento?: string;
  // Transporte
  formaEnvio?: string;
  enviarParaExpedicao: boolean;
  // Dados Adicionais
  deposito?: string;
  observacoes?: string;
  observacoesInternas?: string;
  marcadores?: string[];
  anexos?: PedidoVendaAnexo[];
  status: StatusPedidoVenda;
  pesoBruto?: number;
  pesoLiquido?: number;
  expedido: boolean;
}

export interface FaturaVenda extends IEntity {
  pedidoId: string;
  pedido?: PedidoVenda; // Populado via JOIN
  numeroFatura: string;
  dataEmissao: Date;
  dataVencimento: Date;
  valorTotal: number;
  status: StatusFatura;
}

export interface ContaReceberAnexo extends IEntity {
    contaReceberId: string;
    nomeArquivo: string;
    path: string;
    tamanho: number;
    tipo: string;
}

export interface ContaReceber extends IEntity {
  faturaId?: string;
  fatura?: FaturaVenda;
  clienteId?: string;
  cliente?: Cliente;
  contratoId?: string; // Adicionado para vínculo com Contratos
  descricao?: string;
  valor: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: StatusContaReceber;
  ocorrencia?: OcorrenciaConta;
  formaRecebimento?: string;
  numeroDocumento?: string;
  historico?: string;
  categoriaId?: string;
  marcadores?: string[];
  anexos?: ContaReceberAnexo[];
}

export interface ContaPagarAnexo extends IEntity {
    contaPagarId: string;
    nomeArquivo: string;
    path: string;
    tamanho: number;
    tipo: string;
}

export interface ContaPagar extends IEntity {
  descricao: string;
  valor: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: StatusContaPagar;
  fornecedorId?: string;
  fornecedor?: Cliente; // Populado via JOIN
  formaPagamento?: string;
  numeroDocumento?: string;
  historico?: string;
  categoriaId?: string;
  ocorrencia: OcorrenciaConta;
  competencia?: string; // Mês/Ano
  marcadores?: string[];
  anexos?: ContaPagarAnexo[];
}

export interface FluxoCaixa extends IEntity {
  data: Date;
  descricao: string;
  valor: number;
  tipo: TipoMovimentoCaixa;
  contaReceberId?: string;
  contaPagarId?: string;
}

export interface Expedicao extends IEntity {
  lote: string;
  formaEnvio: string;
  status: StatusExpedicao;
  dataCriacao: Date;
  dataEnvio?: Date;
}

export interface ExpedicaoPedido extends IEntity {
  expedicaoId: string;
  pedidoVendaId: string;
  pedidoVenda?: PedidoVenda;
}

export interface OrdemCompraAnexo extends IEntity {
    ordemCompraId: string;
    nomeArquivo: string;
    path: string;
    tamanho: number;
    tipo: string;
}

export interface OrdemCompraItem extends IEntity {
    ordemCompraId: string;
    produtoId?: string;
    descricao: string;
    codigo?: string;
    unidade?: string;
    quantidade: number;
    precoUnitario: number;
    ipi?: number;
    precoTotal: number;
}

export interface OrdemCompra extends IEntity {
    numero: string;
    fornecedorId: string;
    fornecedor?: Cliente;
    itens: OrdemCompraItem[];
    totalProdutos: number;
    desconto?: string;
    frete?: number;
    totalIpi?: number;
    totalIcmsSt?: number;
    totalGeral: number;
    numeroNoFornecedor?: string;
    dataCompra: Date;
    dataPrevista?: Date;
    condicaoPagamento?: string;
    categoriaId?: string;
    transportadorNome?: string;
    fretePorConta: FretePorConta;
    observacoes?: string;
    marcadores?: string[];
    observacoesInternas?: string;
    status: StatusOrdemCompra;
    anexos?: OrdemCompraAnexo[];
}

export interface CrmInteracao extends IEntity {
    oportunidadeId: string;
    tipo: string; // 'Email', 'Ligação', 'Reunião', 'Nota'
    descricao: string;
    data: Date;
    vendedorId: string;
    vendedor?: Vendedor;
}

export interface CrmOportunidade extends IEntity {
    nome: string;
    clienteId: string;
    cliente?: Cliente;
    vendedorId?: string;
    vendedor?: Vendedor;
    valorEstimado?: number;
    etapa: CrmEtapa;
    dataFechamentoPrevista?: Date;
    interacoes?: CrmInteracao[];
}


// Tipos para Relatórios
export interface DREMensal {
  ano: number;
  mes: number;
  mes_nome: string;
  receita: number;
  despesa: number;
  resultado: number;
}

export interface KPI {
  title: string;
  value: string;
  icon: string;
  trend: number;
  color: string;
}

export interface Atividade {
  id: string;
  tipo: string;
  descricao: string;
  timestamp: Date;
  usuario: string;
}

// Tipos para Estoque
export interface EstoqueMovimento extends IEntity {
  produtoId: string;
  tipo: 'ENTRADA' | 'SAIDA';
  quantidade: number;
  data: Date;
  origem?: string;
  observacao?: string;
}

export interface ProdutoComEstoque extends Pick<Produto, 
  'id' | 'nome' | 'codigo' | 'controlarEstoque' | 'estoqueMinimo' | 'estoqueMaximo' | 'unidade' | 'situacao' | 'imagens'
> {
  estoqueAtual: number;
}

// Tipos para Comissões
export interface Comissao extends IEntity {
  pedidoVendaId: string;
  vendedorId: string;
  vendedorNome: string;
  clienteNome: string;
  dataVenda: Date;
  valorVenda: number;
  baseComissao: number;
  percentualComissao: number;
  valorComissao: number;
  status: StatusComissao;
  dataPagamento?: Date;
}

// Tipos para Devolução de Venda
export interface DevolucaoVendaItem extends IEntity {
  devolucaoVendaId: string;
  pedidoVendaItemId: string;
  produtoId?: string;
  servicoId?: string;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
}

export interface DevolucaoVenda extends IEntity {
  numero: string;
  pedidoVendaId: string;
  pedidoVenda?: PedidoVenda;
  clienteId: string;
  cliente?: Cliente;
  dataDevolucao: Date;
  valorTotalDevolvido: number;
  observacoes?: string;
  itens: DevolucaoVendaItem[];
}

// Tipos para Contratos
export interface ContratoAnexo extends IEntity {
  contratoId: string;
  nomeArquivo: string;
  path: string;
  tamanho: number;
  tipo: string;
}

export interface Contrato extends IEntity {
  clienteId: string;
  cliente?: Cliente;
  descricao: string;
  situacao: ContratoSituacao;
  dataContrato: Date;
  valor: number;
  vencimentoRegra: ContratoVencimentoRegra;
  diaVencimento: number;
  periodicidade: ContratoPeriodicidade;
  categoriaId?: string;
  formaRecebimento?: string;
  emitirNf: boolean;
  dadosAdicionais?: any;
  marcadores?: string[];
  anexos?: ContratoAnexo[];
  // Campos da View
  clienteNome?: string;
  contasEmAberto?: number;
  ultimoPagamento?: Date;
}
