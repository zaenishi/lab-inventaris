import { AlertTriangle, ArrowLeft, ArrowRight, AtSign, Bell, Box, Camera, Check, ChevronRight, ClipboardCheck, Clock, Code, Copy, ExternalLink, Fingerprint, Home, Loader2, Lock, LogOut, Menu, MessageSquare, Minus, Moon, Package, PenLine, Plus, QrCode, ScanLine, Settings, ShieldCheck, Sun, Undo2, X, type LucideIcon } from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  home: Home, box: Box, clock: Clock, ret: Undo2, qr: QrCode, chat: MessageSquare, gear: Settings, bell: Bell, sun: Sun, moon: Moon, menu: Menu, x: X, out: LogOut,
  check: Check, chev: ChevronRight, alert: AlertTriangle, lock: Lock, scan: ScanLine, camera: Camera, copy: Copy, finger: Fingerprint, back: ArrowLeft, next: ArrowRight,
  package: Package, clipboard: ClipboardCheck, pen: PenLine, spin: Loader2, minus: Minus, plus: Plus, shield: ShieldCheck, at: AtSign, link: ExternalLink, code: Code,
};
export default function Icon({ n, size = 20, className = '' }: { n: string; size?: number; className?: string }) {
  const C = MAP[n] ?? Box;
  return <C size={size} strokeWidth={2} aria-hidden="true" className={`${n === 'spin' ? 'animate-spin ' : ''}${className}`} />;
}
