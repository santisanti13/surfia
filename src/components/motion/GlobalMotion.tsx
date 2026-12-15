import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { motion, useScroll, useSpring, useMotionValue } from "framer-motion";

/** Cortina + fundido al cambiar de página (sin transform en el contenedor para no romper elementos fijos) */
export const PageTransition = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <>
      <motion.div
        key={`curtain-${pathname}`}
        aria-hidden
        className="fixed inset-0 z-[70] bg-accent pointer-events-none origin-top"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </>
  );
};

export const GlobalScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX }} className="fixed top-0 inset-x-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-primary to-accent pointer-events-none" />;
};

/** Halo de luz que sigue al cursor (solo con ratón) */
export const CursorGlow = () => {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);
  const sx = useSpring(x, { stiffness: 150, damping: 20 });
  const sy = useSpring(y, { stiffness: 150, damping: 20 });
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const m = (e: PointerEvent) => { x.set(e.clientX - 200); y.set(e.clientY - 200); };
    window.addEventListener("pointermove", m);
    return () => window.removeEventListener("pointermove", m);
  }, [x, y]);
  return (
    <motion.div
      aria-hidden
      style={{ x: sx, y: sy }}
      className="fixed top-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none z-[55] mix-blend-multiply bg-[radial-gradient(circle,hsl(var(--primary)/0.10),transparent_65%)] hidden md:block"
    />
  );
};

/** Revela al hacer scroll títulos y tarjetas de todas las páginas (menos el mapa) */
export const ScrollReveal = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/spots") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("reveal-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    const t = setTimeout(() => {
      document.querySelectorAll<HTMLElement>("h2, article p, article li, footer > *, .glass-card").forEach((el, i) => {
        if (el.closest("nav, [data-no-reveal], [role=dialog]") || el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("reveal-init");
        el.style.transitionDelay = `${(i % 4) * 60}ms`;
        io.observe(el);
      });
    }, 400);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [pathname]);
  return null;
};
