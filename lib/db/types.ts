export type ItemStat = { id: string; name: string; category: string; total: number; printed: boolean; borrowed: number; available: number; freq: number; topClass: string | null; topPurpose: string | null; trend: number[] };
export type Borrowing = { id: string; item_id: string; item_name: string; name: string; kelas: string; phone: string; qty: number; purpose: string; note: string | null; status: 'pending' | 'active' | 'returned'; borrowed_at: string; due_at: string | null; returned_at: string | null; late_days: number };
export type NewBorrowing = { itemId: string; name: string; kelas: string; phone: string; qty: number; purpose: string; note?: string; signature?: string };
export interface Repo {
  listItems(): Promise<ItemStat[]>;
  getItem(id: string): Promise<ItemStat | null>;
  createItem(i: { name: string; category: string; total: number }): Promise<void>;
  updateItem(id: string, i: { name?: string; category?: string; total?: number }): Promise<void>;
  softDeleteItem(id: string): Promise<void>;
  setPrinted(id: string, printed: boolean): Promise<void>;
  createBorrowing(b: NewBorrowing): Promise<string>;
  activateBorrowing(id: string): Promise<void>;
  getBorrowing(id: string): Promise<Borrowing | null>;
  listBorrowings(status: 'open' | 'all'): Promise<Borrowing[]>;
  returnBorrowing(id: string, damaged: boolean, note?: string): Promise<void>;
}
