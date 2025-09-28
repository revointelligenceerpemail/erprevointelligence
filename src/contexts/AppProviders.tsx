import React, { ReactNode } from 'react';
import { SidebarProvider } from './SidebarContext';
import { PedidoVendaProvider } from './PedidoVendaContext';
import { NotaFiscalProvider } from './NotaFiscalContext';
import { ContasReceberProvider } from './ContasReceberContext';
import { ContasPagarProvider } from './ContasPagarContext';
import { CaixaProvider } from './CaixaContext';
import { OrdemCompraProvider } from './OrdemCompraContext';
import { EstoqueProvider } from './EstoqueContext';
import { CrmProvider } from './CrmContext';
import { PdvProvider } from './PdvContext';
import { ComissoesProvider } from './ComissoesContext';
import { DevolucaoVendaProvider } from './DevolucaoVendaContext';
import { ContratoProvider } from './ContratoContext';

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <EstoqueProvider>
        <CrmProvider>
          <PedidoVendaProvider>
            <PdvProvider>
              <NotaFiscalProvider>
                <ContasReceberProvider>
                  <ContasPagarProvider>
                    <CaixaProvider>
                      <OrdemCompraProvider>
                        <ComissoesProvider>
                          <DevolucaoVendaProvider>
                            <ContratoProvider>
                              {children}
                            </ContratoProvider>
                          </DevolucaoVendaProvider>
                        </ComissoesProvider>
                      </OrdemCompraProvider>
                    </CaixaProvider>
                  </ContasPagarProvider>
                </ContasReceberProvider>
              </NotaFiscalProvider>
            </PdvProvider>
          </PedidoVendaProvider>
        </CrmProvider>
      </EstoqueProvider>
    </SidebarProvider>
  );
};
