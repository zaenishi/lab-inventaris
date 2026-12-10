import { create } from 'zustand';
export const useUI = create<{ collapsed: boolean; toggle: () => void }>((set) => ({ collapsed: false, toggle: () => set((s) => ({ collapsed: !s.collapsed })) }));
type T = { id: number; text: string; kind: 'ok' | 'err' };
let n = 0;
export const useToasts = create<{ items: T[]; push: (text: string, kind?: 'ok' | 'err') => void; drop: (id: number) => void }>((set) => ({
  items: [],
  push: (text, kind = 'ok') => { const id = ++n; set((s) => ({ items: [...s.items, { id, text, kind }] })); setTimeout(() => set((s) => ({ items: s.items.filter((x) => x.id !== id) })), 3800); },
  drop: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));
export const toast = (text: string, kind: 'ok' | 'err' = 'ok') => useToasts.getState().push(text, kind);
