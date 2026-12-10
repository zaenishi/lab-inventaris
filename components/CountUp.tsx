'use client';
import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
export default function CountUp({ to }: { to: number }) {
  const rm = useReducedMotion(); const [v, setV] = useState(rm ? to : 0);
  useEffect(() => { if (rm) { setV(to); return; } const c = animate(0, to, { duration: 0.9, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) }); return () => c.stop(); }, [to, rm]);
  return <>{v}</>;
}
