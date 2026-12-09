import { db } from '@/lib/db';
import QrGrid from '@/components/QrGrid';
export const dynamic = 'force-dynamic';
export default async function Page() { return <QrGrid items={await db.listItems()} />; }
