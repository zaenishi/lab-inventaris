import config from '@/lib/cfg';
import { db } from './db';
export type Branding = typeof config.branding;
export async function getBranding(): Promise<Branding> {
  try { return { ...config.branding, ...((await db.getSetting<Partial<Branding>>('branding')) ?? {}) }; } catch { return config.branding; }
}
