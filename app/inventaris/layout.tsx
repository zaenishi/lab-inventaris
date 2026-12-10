import { isAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { getBranding } from '@/lib/branding';
import PinGate from '@/components/PinGate';
import AdminShell from '@/components/AdminShell';
export const dynamic = 'force-dynamic';
export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!isAdmin()) return <PinGate />;
  const [open, b] = await Promise.all([db.listBorrowings('open'), getBranding()]);
  const alerts = open.filter((x) => x.late_days > 0).sort((a, c) => c.late_days - a.late_days).map((x) => ({ id: x.id, name: x.name, item: x.item_name, late: x.late_days }));
  return <AdminShell alerts={alerts} labName={b.labName} logo={b.logo}>{children}</AdminShell>;
}
