import type { Repo } from './types';
// Stub: implementasikan setiap method interface Repo dengan firebase-admin (Firestore), lalu set config.dbProvider = 'firebase'.
const nope = () => { throw new Error('FirebaseAdapter belum diimplementasikan. Lihat DEPLOYMENT.md.'); };
export const firebaseRepo = new Proxy({}, { get: () => nope }) as Repo;
