
- Global motion lives in src/components/motion/GlobalMotion.tsx (page curtain, scroll reveal, cursor glow); never put transform/filter on the page wrapper, because it breaks position:fixed navbars. Scroll reveal skips /spots to keep the map stable.
