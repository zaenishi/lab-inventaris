import config from '@/config';
import { supabaseRepo } from './supabase';
import { firebaseRepo } from './firebase';
export const db = config.dbProvider === 'firebase' ? firebaseRepo : supabaseRepo;
export * from './types';
