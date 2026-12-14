import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform, animate, type MotionValue } from "framer-motion";

export const ScrollProgress = ({ progress }: { progress: MotionValue<number> }) => (
  <motion.div
    style={{ scaleX: progress }}
    className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-primary to-accent"
  />
);

export const KineticTitle = ({ text }: { text: string }) => (
  <span aria-hidden>
    {text.split("").map((ch, i) => (
      <motion.span
        key={i}
        className="inline-block text-gradient-ocean"
        initial={{ y: "110%", rotate: 12, opacity: 0 }}
        animate={{ y: "0%", rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.1 + i * 0.07 }}
      >
        {ch}
      </motion.span>
    ))}
  </span>
);

export const Marquee = ({ items }: { items: string[] }) => (
  <div className="relative overflow-hidden py-6 border-y border-border/40 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
    <motion.div
      className="flex gap-12 whitespace-nowrap w-max"
      animate={{ x: ["0%", "-50%"] }}
      transition={{ repeat: Infinity, ease: "linear", duration: 30 }}
    >
      {[...items, ...items].map((t, i) => (
        <span key={i} className="font-display text-4xl md:text-6xl tracking-tight text-muted-foreground flex items-center gap-12">
          {t} <span className="text-primary">✦</span>
        </span>
      ))}
    </motion.div>
  </div>
);

export const TiltCard = ({ children, className }: { children: ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });
  const bg = useTransform([mx, my], ([x, y]: number[]) =>
    `radial-gradient(400px circle at ${x * 100}% ${y * 100}%, hsl(var(--primary) / 0.22), transparent 60%)`
  );
  return (
    <motion.div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={`relative ${className ?? ""}`}
    >
      <motion.div style={{ background: bg }} className="pointer-events-none absolute inset-0 rounded-2xl z-10" />
      {children}
    </motion.div>
  );
};

export const Counter = ({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setVal });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{val.toFixed(decimals).replace(".", ",")}{suffix}</span>;
};
