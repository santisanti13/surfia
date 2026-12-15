# Roadmap

- [x] Avisos emergentes cuando Surfia está instalada como web app (permiso + notificación del sistema)
- [x] Registro del service worker solo en producción, nunca en preview
- [ ] Avisos con la app cerrada y el móvil bloqueado (push real) — implementados y configurados; falta confirmar la entrega en un móvil real porque el navegador incógnito de pruebas bloquea Push API
- [x] Guardar el token de push de cada dispositivo en la base de datos — guardado autenticado verificado con un registro temporal ya eliminado
- [x] Función que envíe el push cuando se cumpla una alerta — desplegada y programada cada 30 minutos
