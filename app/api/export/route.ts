import ExcelJS from 'exceljs';
import { db } from '@/lib/db';
import { guard } from '@/lib/api';
export const dynamic = 'force-dynamic';
export async function GET() {
  const g = guard(); if (g) return g;
  const items = await db.listItems();
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Inventaris');
  ws.columns = [
    { header: 'Nama', key: 'name' }, { header: 'Kategori', key: 'category' }, { header: 'Total', key: 'total' },
    { header: 'Dipinjam', key: 'borrowed' }, { header: 'Tersedia', key: 'available' }, { header: 'Frekuensi', key: 'freq' },
  ];
  items.forEach((i) => ws.addRow(i));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: 'FFE8EDDA' } };
  head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F4A2B' } };
  ws.eachRow((r, n) => { if (n > 1 && n % 2 === 0) r.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5E6' } }; });
  ws.columns.forEach((c) => {
    let w = 10;
    c.eachCell?.({ includeEmpty: false }, (cell) => { w = Math.max(w, String(cell.value ?? '').length + 3); });
    c.width = w;
  });
  const sum = wb.addWorksheet('Ringkasan');
  sum.addRows([['Jenis barang', items.length], ['Total unit', items.reduce((s, i) => s + i.total, 0)], ['Sedang dipinjam', items.reduce((s, i) => s + i.borrowed, 0)]]);
  sum.getColumn(1).width = 22;
  const buf = await wb.xlsx.writeBuffer();
  return new Response(new Uint8Array(buf as unknown as ArrayBuffer), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Content-Disposition': 'attachment; filename="inventaris.xlsx"' } });
}
