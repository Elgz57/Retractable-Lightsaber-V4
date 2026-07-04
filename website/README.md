# Retractable Lightsaber V4 — Website

An interactive showcase site for the **Retractable Lightsaber V4** build.
It renders a procedural 3D lightsaber you can orbit, ignite, retract, and
re-crystal, with scroll- and Framer-Motion-driven UI.

## Stack

- **[Three.js](https://threejs.org/)** via **[@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)** + **[drei](https://github.com/pmndrs/drei)** — real-time 3D lightsaber (procedural hilt, glowing blade, plasma flicker, dynamic blade light)
- **[Framer Motion](https://www.framer.com/motion/)** — hero, scroll-reveal, and blade-retract-on-scroll animations
- **[React](https://react.dev/)** + **[Vite](https://vitejs.dev/)** — app + build tooling

## Develop

```bash
cd website
npm install
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # outputs to website/dist
npm run preview  # preview the production build
```

## What's interactive

- **Ignite / Retract** — button in the hero toggles the blade extending out of the hilt.
- **Scroll** — as you scroll into the page the blade retracts back into the cane hilt.
- **Drag** — orbit the saber (OrbitControls).
- **Crystal chips** — swap the blade color (blue / red / green / purple) live.
