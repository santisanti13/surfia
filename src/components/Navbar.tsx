import { Waves, Bell, User, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Spots", href: "/spots" },
  { label: "Zonas", href: "/surf" },
  { label: "Blog", href: "/blog" },
  { label: "Alertas", href: "/alerts" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 pt-3">
      <div
        className={`max-w-7xl mx-auto px-6 h-16 flex items-center justify-between rounded-full transition-all duration-500 ${
          scrolled ? "glass-panel" : "glass-card"
        }`}
      >
        <Link to="/" className="flex items-center gap-1 text-ocean-deep">
          <span className="font-display text-2xl font-semibold tracking-tight lowercase">surfia</span>
          <svg aria-hidden viewBox="0 0 28 12" className="h-3 w-7 -mt-3 text-primary" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M1 4c4-4 8 3 13 0s8-3 13 0" />
            <path d="M5 9c3-3 6 2 10 0s6-2 9 0" opacity=".55" />
          </svg>
        </Link>
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="text-sm font-body font-medium text-foreground/75 hover:text-primary transition-colors duration-300"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground font-body truncate max-w-[120px]">
                {user.email}
              </span>
              <button
                onClick={signOut}
                className="text-foreground/70 hover:text-primary transition-colors"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth">
              <Button variant="hero" size="sm" className="rounded-full">
                <User className="h-4 w-4 mr-1" /> Entrar
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
