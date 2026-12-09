import { isAdmin } from '@/lib/auth';
import PinGate from '@/components/PinGate';
import AdminShell from '@/components/AdminShell';
export const dynamic = 'force-dynamic';
export default function Layout({ children }: { children: React.ReactNode }) {
  return isAdmin() ? <AdminShell>{children}</AdminShell> : <PinGate />;
}
