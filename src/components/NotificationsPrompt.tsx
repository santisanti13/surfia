import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { isStandalone, notificationState, requestNotificationPermission } from "@/lib/pwa";

const DISMISS_KEY = "surfia:notifications-prompt-dismissed";

export default function NotificationsPrompt() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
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
    const state = await requestNotificationPermission();
    setBusy(false);

    if (state === "granted") {
      toast.success("Avisos activados", {
        description: "Te avisamos cuando se cumplan las condiciones de tus alertas.",
      });
      setVisible(false);
    } else {
      toast.error("No hemos podido activar los avisos");
      dismiss();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-md"
        >
          <div className="glass-panel relative rounded-2xl p-4 pr-10 shadow-2xl">
            <button
              type="button"
              onClick={dismiss}
              aria-label="Cerrar el aviso de notificaciones"
              className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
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
                    ? "Tienes Surfia instalada: activa los avisos y te avisamos cuando rompa buen oleaje."
                    : "Activa los avisos y te avisamos cuando se cumplan las condiciones de tus alertas."}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button onClick={enable} disabled={busy} variant="hero" className="flex-1 rounded-xl">
                Activar avisos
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
