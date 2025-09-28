import React from 'react';
import { Header } from '../components/layout/Header';
import { KPICard } from '../components/dashboard/KPICard';
import { AtividadesRecentes } from '../components/dashboard/AtividadesRecentes';
import { GraficoFaturamento } from '../components/dashboard/GraficoFaturamento';
import { GraficoVendas } from '../components/dashboard/GraficoVendas';
import { RankingCategorias } from '../components/dashboard/RankingCategorias';
import { generateMockKPIs, generateMockAtividades } from '../lib/mockData';

export const Dashboard: React.FC = () => {
  const kpis = generateMockKPIs();
  const atividades = generateMockAtividades();

  return (
    <div>
      <Header 
        title="Dashboard" 
        subtitle="Visão geral do seu negócio em tempo real"
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, index) => (
          <KPICard key={kpi.title} kpi={kpi} index={index} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-8">
          <GraficoFaturamento />
        </div>
        <div className="lg:col-span-4">
          <AtividadesRecentes atividades={atividades} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <GraficoVendas />
        </div>
        <div className="lg:col-span-5">
          <RankingCategorias />
        </div>
      </div>
    </div>
  );
};
