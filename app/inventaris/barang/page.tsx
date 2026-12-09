import { db } from '@/lib/db';
import ItemsAdmin from '@/components/ItemsAdmin';
export const dynamic = 'force-dynamic';
export default async function Page() { return <ItemsAdmin items={await db.listItems()} />; }
