import { Waves } from "lucide-react";
import { Link } from "react-router-dom";
import { CONTACT_EMAIL, SOCIALS } from "@/data/socials";

const Footer = () => {
  const links: Array<{ label: string; to: string }> = [
    { label: "Surf en España", to: "/surf" },
    { label: "Dónde hacer surf hoy", to: "/donde-hacer-surf-hoy" },
    { label: "Surf trip", to: "/surf-trip-espana" },
    { label: "Blog", to: "/blog" },
    { label: "Guía de previsiones", to: "/blog/como-leer-previsiones-surf" },
    { label: "Trust & Security", to: "/trust" },
    { label: "Privacy", to: "/trust" },
    { label: "Contact", to: `mailto:${CONTACT_EMAIL}` },
  ];
  return (
    <footer className="border-t border-border/50 py-16 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-2">
          <Waves className="h-5 w-5 text-primary" />
          <span className="font-display text-xl font-semibold tracking-tight lowercase">surfia</span>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          {links.map((link) =>
            link.to.startsWith("/") ? (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm text-muted-foreground hover:text-primary transition-colors font-body"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.to}
                className="text-sm text-muted-foreground hover:text-primary transition-colors font-body"
              >
                {link.label}
              </a>
            )
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-5">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer me"
              aria-label={`Surfia en ${s.label}`}
              className="text-sm text-muted-foreground hover:text-primary transition-colors font-body"
            >
              {s.label}
            </a>
          ))}
        </div>
        <p className="text-xs text-muted-foreground font-body">© 2026 Surfia. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
