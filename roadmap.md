# Roadmap

- [x] Avisos emergentes cuando Surfia está instalada como web app (permiso + notificación del sistema)
- [x] Registro del service worker solo en producción, nunca en preview
- [ ] Avisos con la app cerrada y el móvil bloqueado (push real) — bloqueado: la conexión tiene la cuenta de servicio, pero faltan la API key web, el App ID y la clave pública VAPID («Include web push»)
- [x] Guardar el token de push de cada dispositivo en la base de datos — función desplegada; pendiente probar con un token real
- [x] Función que envíe el push cuando se cumpla una alerta — desplegada y programada cada 30 minutos
