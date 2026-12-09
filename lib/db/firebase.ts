import type { Repo } from './types';
// Stub: implementasikan tiap method dengan firebase-admin (Firestore) lalu ganti config.dbProvider.
const nope = () => { throw new Error('FirebaseAdapter belum diimplementasikan. Lihat DEPLOYMENT.md.'); };
export const firebaseRepo: Repo = {
  listItems: nope as never, getItem: nope as never, createItem: nope as never, updateItem: nope as never,
  softDeleteItem: nope as never, setPrinted: nope as never, createBorrowing: nope as never,
  activateBorrowing: nope as never, getBorrowing: nope as never, listBorrowings: nope as never, returnBorrowing: nope as never,
};
