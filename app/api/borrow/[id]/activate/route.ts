import { db } from '@/lib/db';
import { run } from '@/lib/api';
export const POST = (_: Request, { params }: { params: { id: string } }) => run(() => db.activateBorrowing(params.id));
