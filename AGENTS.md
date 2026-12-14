
- Global motion lives in src/components/motion/GlobalMotion.tsx (page curtain, scroll reveal, cursor glow); never put transform/filter on the page wrapper, because it breaks position:fixed navbars. Scroll reveal skips /spots to keep the map stable.

- Daily spot growth: edge function daily-add-spots (cron 04:00 UTC) uses AI web search for 20 real Spanish surf spots and only stores ones inside Spain with Open-Meteo marine data; Nominatim/Photon/Overpass block our servers, so do not reintroduce them.
