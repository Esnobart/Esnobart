# Esnobart

React + Vite portfolio. Use Node.js 22.12+ and run `npm ci` followed by `npm run dev`.
Run `npm run build` for a static build in `dist/` and `npm run preview` to check it locally.

## Deploying to esnobart.com

Run `npm run deploy -- --check` for a local build and archive check.
Run `npm run deploy` to publish using the existing root SSH login to the MoonFox server.
The server's host key must already be trusted. No private keys belong in this repository.

Set the apex A record to `178.104.169.169` and the www CNAME to `esnobart.com`.
Replace conflicting parking records. Keep email records intact.

The installer checks the Compose web container, the Caddyfile mount, the persistent
data volume and MoonFox HTTPS. It stores static releases under `/data/esnobart`
inside the Caddy volume. Keep the marked ESNOBART block when updating MoonFox's
server Caddyfile. If the Caddy reload or local MoonFox check fails, the installer
restores the previous file. A public HTTPS check failure leaves the new configuration
in place so certificate issuance can complete. Backups are in `/opt/esnobart/release.*/before`.

## Content

Edit `src/data/profile.json` for the introduction, GitHub link and technology lists.
The first skill group is game development. The second is web development.

Add entries to the array in `src/data/projects.json`. Example format:

```json
[
  {
    "title": "Project title",
    "slug": "project-title",
    "type": "Prototype",
    "icon": "cards",
    "description": "How the game plays.",
    "details": "What I built and how it works.",
    "tools": ["Unity", "C#"],
    "image": "./projects/cover.webp",
    "url": "https://nikitafatov.itch.io/lucky-roll",
    "linkLabel": "Play on itch.io"
  }
]
```

Use a unique title and a stable slug (lowercase letters, digits and hyphens). Each entry has a page at `?project=<slug>`. Only title, slug, description and tools are required. Optional icons are car, dice, flag and cards.

The Lucky Roll entry shows how to add a page-only cover, facts, gameplay, contributions and credits. The image field is used on both the card and the page unless a separate cover is provided. Add imageAlt for meaningful images. The url and linkLabel fields add an external link alongside the internal project link.
Store images in `public/projects/`. The order of entries determines the display order.
An empty list shows a link to GitHub. Rebuild after editing JSON for production.

## Hero artwork

The static skyline combines Chapter 2 artwork from DELTARUNE by Toby Fox and the DELTARUNE team.
The files in `src/city/` correspond to `spr_bg_cyber_parallax_clouds`, `spr_bg_cyber_parallax_buildings`, `spr_bg_cyber_parallax_buildings_lights` and `bg_cityscape`. The layout is custom.
