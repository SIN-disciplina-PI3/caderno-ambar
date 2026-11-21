import { createStore } from 'zustand/vanilla';

export type CaseFilter = 'Todos' | 'A conferir' | 'Conferido';
export type PanelState = {
  filter: CaseFilter;
  search: string;
  setFilter: (filter: CaseFilter) => void;
  setSearch: (search: string) => void;
  reset: () => void;
};

// Uma instância por árvore React; não compartilha estado entre requisições SSR.
export const createPanelStore = () => createStore<PanelState>()((set) => ({
  filter: 'Todos',
  search: '',
  setFilter: (filter) => set({ filter }),
  setSearch: (search) => set({ search }),
  reset: () => set({ filter: 'Todos', search: '' }),
}));
