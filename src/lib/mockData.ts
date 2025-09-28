import { faker } from '@faker-js/faker';
import { KPI, Atividade } from '../types';

export const generateMockKPIs = (): KPI[] => [
  {
    title: 'Faturamento Total',
    value: `R$ ${faker.finance.amount(80000, 150000, 0, '', true)}`,
    icon: 'DollarSign',
    trend: faker.number.float({ min: -15, max: 25, precision: 0.1 }),
    color: 'text-green-600',
  },
  {
    title: 'Novos Clientes',
    value: faker.number.int({ min: 20, max: 50 }).toString(),
    icon: 'Users',
    trend: faker.number.float({ min: 5, max: 30, precision: 0.1 }),
    color: 'text-blue-600',
  },
  {
    title: 'Pedidos Realizados',
    value: faker.number.int({ min: 150, max: 300 }).toString(),
    icon: 'ShoppingCart',
    trend: faker.number.float({ min: -5, max: 15, precision: 0.1 }),
    color: 'text-orange-600',
  },
  {
    title: 'Taxa de Conversão',
    value: `${faker.number.float({ min: 2, max: 5, precision: 0.1 })}%`,
    icon: 'Target',
    trend: faker.number.float({ min: -2, max: 2, precision: 0.1 }),
    color: 'text-purple-600',
  },
];

export const generateMockAtividades = (): Atividade[] => 
  Array.from({ length: 5 }, (_, i) => ({
    id: faker.string.uuid(),
    tipo: faker.helpers.arrayElement(['Novo Pedido', 'Cliente Cadastrado', 'Fatura Paga', 'OS Finalizada']),
    descricao: faker.lorem.sentence({ min: 4, max: 8 }),
    timestamp: faker.date.recent({ days: 2 }),
    usuario: faker.person.firstName(),
  })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
