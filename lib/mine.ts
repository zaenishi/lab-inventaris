// Peminjaman yang dibuat dari perangkat ini, disimpan di localStorage agar pemindaian QR berikutnya dikenali sebagai pengembalian.
export type Mine = { id: string; itemId: string };
const KEY = 'lab.mine';
export const getMine = (): Mine[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const save = (l: Mine[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-30))); } catch { /* penyimpanan penuh atau dimatikan */ } };
export const addMine = (m: Mine) => save([...getMine().filter((x) => x.id !== m.id), m]);
export const removeMine = (id: string) => save(getMine().filter((x) => x.id !== id));
