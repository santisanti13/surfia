# Correo de Surfia + presencia en RRSS

## Qué está pasando ahora

Revisando la configuración actual:

- Dominio web principal: **surfiaa.com** — conectado y activo, el proyecto está publicado.
- `www.surfiaa.com` — la conexión se inició hace ~62 días pero **nunca se completó el DNS**. Faltan dos registros, por eso no resuelve.
- Dominio de correo configurado: **notify.surfia.com** (con una sola "a") — no corresponde a tu dominio real, y su verificación DNS **caducó a los 14 días**.

Esa discrepancia `surfia.com` vs `surfiaa.com` es la causa de que el correo no llegue a activarse nunca: se está intentando verificar un dominio que no es el tuyo.

Aclaración importante: el sistema de correo de Lovable **solo envía** (verificaciones, alertas, avisos de la app). No crea una bandeja de entrada. Para registrar cuentas de redes sociales necesitas además un buzón real que reciba los códigos de confirmación.

## Plan

### 1. Arreglar el dominio de correo (envío)

Rehacer la configuración de correo sobre el dominio correcto: subdominio de envío bajo **surfiaa.com**. Se hace desde el diálogo de configuración de email; el sistema genera los registros NS que hay que añadir en tu proveedor DNS y a partir de ahí gestiona SPF/DKIM/MX solo.

Resultado: los correos de la app salen desde tu marca (`noreply@notify.surfiaa.com`) en lugar del remitente por defecto.

### 2. Completar www.surfiaa.com

Añadir en tu proveedor DNS los dos registros que faltan:

```text
A     www.surfiaa.com            185.158.133.1
TXT   _lovable.www.surfiaa.com   lovable_verify=d606f2b621cef640e53a3da224dab1e11ac57655cbe8d3b751a59f6a3c492e3a
```

Así `www.surfiaa.com` redirige al dominio principal y no pierdes tráfico ni autoridad SEO.

### 3. Buzón real para las RRSS

Esto va fuera de Lovable, con un proveedor de correo:

- **Zoho Mail** (plan gratuito con dominio propio) o **Google Workspace** (~6 €/mes).
- Crear cuentas tipo `hola@surfiaa.com` y `prensa@surfiaa.com`.
- Los registros **MX van en el dominio raíz** `surfiaa.com`; el envío de la app va en el subdominio. No entran en conflicto.
- Con ese buzón ya puedes registrar Instagram, TikTok, YouTube y X.

### 4. Trackeo de RRSS en la app

Esta parte sí la implemento yo en el código:

- Página de enlaces sociales y metadatos `og:` afinados para que los enlaces compartidos se vean bien.
- Soporte de parámetros UTM: cuando alguien entre desde `surfiaa.com?utm_source=instagram`, se guarda el origen en la sesión y se registra en la base de datos junto a los registros/altas.
- Un panel sencillo en `/admin` con el desglose de visitas y altas por canal.

## Detalles técnicos

- Captura de UTM en un hook global que lee `utm_source`, `utm_medium` y `utm_campaign` en la primera visita y los persiste en `sessionStorage`.
- Nueva tabla `traffic_attribution` (con RLS: inserción anónima permitida, lectura solo para rol admin) que guarda origen, referrer y timestamp.
- Al completarse un registro, se asocia el origen guardado al `user_id`.
- Reutiliza el sistema de roles `user_roles` ya existente para proteger el panel.

## Qué necesito de ti

1. Confirmar el subdominio de envío que prefieres (`notify.surfiaa.com` es la opción estándar).
2. Acceso a tu proveedor DNS para añadir los registros (te doy los valores exactos).
3. Decidir si quieres Zoho (gratis) o Google Workspace para el buzón.
