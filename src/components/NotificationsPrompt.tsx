import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { isStandalone, notificationState } from "@/lib/pwa";
import { enablePush, syncPushRegistration } from "@/lib/firebase-push";

const DISMISS_KEY = "surfia:notifications-prompt-dismissed";

export default function NotificationsPrompt() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (notificationState() === "granted") {
      void syncPushRegistration();
      return;
    }
    if (notificationState() !== "default") return;
    if (window.localStorage.getItem(DISMISS_KEY)) return;

    const timer = window.setTimeout(() => setVisible(true), 3500);
    return () => window.clearTimeout(timer);
  }, [user]);

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const enable = async () => {
    setBusy(true);
    const result = await enablePush();
    setBusy(false);

    if (result.status === "registered") {
      toast.success("Avisos activados", {
        description: "Te avisamos cuando se cumplan tus alertas, incluso con Surfia cerrada en dispositivos compatibles.",
      });
      setVisible(false);
      return;
    }

    const messages = {
      "not-configured": ["Los avisos aún no están disponibles", "Estamos completando la configuración. Prueba de nuevo más tarde."],
      unsupported: ["Este navegador no admite avisos", "En iPhone, instala Surfia en la pantalla de inicio y vuelve a intentarlo."],
      "open-in-new-tab": ["Abre Surfia en su propia pestaña", "El navegador no permite activar avisos dentro del editor de vista previa."],
      denied: ["Permiso de avisos bloqueado", "Activa las notificaciones para Surfia en los ajustes de tu navegador."],
      "storage-error": ["No hemos podido guardar este dispositivo", "Revisa tu conexión e inténtalo de nuevo."],
      "registration-error": ["No hemos podido conectar con Firebase", "Inténtalo de nuevo en unos minutos desde una pestaña propia de Surfia."],
    } as const;
    const [title, description] = messages[result.status];
    toast.error(title, { description });
    if (result.status === "denied" || result.status === "unsupported") dismiss();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed inset-x-4 bottom-24 z-[70] mx-auto max-w-md md:bottom-4"
        >
          <div className="glass-panel relative rounded-2xl p-4 pr-10 shadow-2xl">
            <button
              type="button"
              onClick={dismiss}
              aria-label="Cerrar el aviso de notificaciones"
              className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/20 text-primary">
                <Bell className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg leading-tight">Que el oleaje no te pille fuera</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isStandalone()
                    ? "Tienes Surfia instalada: activa los avisos y te avisamos cuando rompa buen oleaje, también con la app cerrada."
                    : "Activa los avisos y te avisamos cuando se cumplan las condiciones de tus alertas."}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button onClick={enable} disabled={busy} variant="hero" className="flex-1 rounded-xl">
                {busy ? "Activando…" : "Activar avisos"}
              </Button>
              <Button onClick={dismiss} variant="ghost" className="rounded-xl">
                Ahora no
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
