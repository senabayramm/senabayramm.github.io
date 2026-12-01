# Sena Bayram — Portfolio

A personal site that grows like a shell: move slowly and it unfolds, rush and it comes apart.

**Live site:** https://senabayramm.github.io/

## Interaction promise

> Slow down. It grows.

The hero draws a shell as a logarithmic spiral, rib by rib, on a dark collage of slowly drifting spirals. Calm movement grows it; fast movement scatters the ribs and winds the growth back. The visitor can switch the shell between four elements (Earth, Water, Air, Fire). Each element changes how the ribs behave and tints the hero. After 19:00 (or with the Night sky button) stars come out behind the shell. More things to press: Send a gust, Plant a sunflower, Start over; a Lift button in Fitness that lays a stone in a spiral for every rep; premise filters in My Projects; Shake the tree and a cat you can wake in Contact.

## Premises

| Premise | In the experience | In the code (`assets/shell.js`) |
|---|---|---|
| Reciprocity | The site measures pointer speed and answers: rushing scatters the ribs. | `speed`, `SETTINGS.SPEED_LIMIT`, `SETTINGS.SCATTER_RADIUS` |
| Temporality | Calm time grows the shell; rushing rewinds it; stars after 19:00. | `calm`, `SETTINGS.SECONDS_TO_GROW`, `SETTINGS.REWIND_SPEED`, `checkNight()`; extra buttons in `assets/extras.js` |

They depend on each other: calm behaviour moves time forward, hurried behaviour moves it back.

## Libraries

- **p5.js 1.9.4** (via jsDelivr CDN). Interaction Atlas cluster I started from: **[WRITE THE CLUSTER NAME]**.
- Considered but not used: **Three.js**. A flat, drawn shell reads more clearly than a 3D one, and Three.js would be heavier and harder to change live. *(Update with your own reason.)*

## Accessibility

- Keyboard: `1` Earth, `2` Water, `3` Air, `4` Fire, `G` a gust (the keyboard version of rushing). Every button works with Tab and Enter.
- All content is readable without the interaction. The selected element is shown by border and underline, not colour alone.
- With `prefers-reduced-motion`, the shell is drawn fully grown and still, and the background and decorations stop moving.
- Test the night sky: `https://senabayramm.github.io/?hour=22`

## Projects

- [Chrono Swarm](https://senabayramm.github.io/interaktif/): an eight-string harp where time ghosts and a swarm of sound orbs compose music.
- [Ecosystem Equilibrium](https://senabayramm.github.io/ecosystem/): Agency premise study.
- [Thermal Equilibrium & Inertia](https://senabayramm.github.io/feedback/): Feedback premise study.
- [Echo & Tone Resonance](https://senabayramm.github.io/reciprocity/): Reciprocity premise study.
- [Temporal Ghosting & Decay](https://senabayramm.github.io/temporplatiy/): Temporality premise study.

## Credits

- p5.js — https://p5js.org/ (LGPL-2.1)
- NMED 3203 Interactive Media Applications lab: premises and readings
- Shell, collage pieces (tree rings, pebbles, sun, stained glass, swirl), sunflower, tree, cat, grass and project thumbnails are drawn in code / SVG for this site.
- Hallnäs, L. & Redström, J. (2001). Slow Technology.
- Dubberly, H., Pangaro, P. & Haque, U. (2009). What is interaction?

## AI note

**[WRITE THIS YOURSELF]** Which tools you used and for what (for example, "Claude for the code structure and translating the brief"), and one example of something you rejected or changed.
