'use client';

import ProtectedArea from "../components/ProtectedArea";
import { createContext, useContext, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStore } from 'zustand';
import { createPanelStore, type PanelState } from '../stores/panel-store';

const PanelContext = createContext<ReturnType<typeof createPanelStore> | null>(null);

export function usePanelStore<T>(selector: (state: PanelState) => T): T {
  const store = useContext(PanelContext);
  if (!store) throw new Error('usePanelStore precisa estar dentro de Providers');
  return useStore(store, selector);
}

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
  }));
  const [panelStore] = useState(createPanelStore);

  return (
    <QueryClientProvider client={queryClient}>
      <PanelContext.Provider value={panelStore}><ProtectedArea>{children}</ProtectedArea></PanelContext.Provider>
    </QueryClientProvider>
  );
}
