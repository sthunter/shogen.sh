# AGENTS.md

Guidance for AI coding agents working on the shogen.sh website.

## Project

Public website and installer host for **Shogen**, served at `shogen.sh`.

Shogen is a local-first, mouse-enabled TUI and CLI, written in Rust, that manages AI plan implementations and task completions. It keeps plans, work packages, todos, decisions, references, findings and handoffs in one local SQLite store, gives each stateless agent session the context its unit of work needs, and gives the operator a board to see status, intervene and assign work.

Facts the site can state:

- Local-first: one SQLite file in `~/.shogen/`, and Shogen opens no network connections itself.
- No trace in your repo: it writes into a repo only through an explicit `export`.
- Works with Claude Code and OpenCode through the `shogen` CLI.

The product is in early development. **Do not claim features that are not shipped.**

## Hosting

- `shogen.sh` is the only domain for now: the site at `/`, the installer at `/install.sh`, and cookieless first-party analytics beacons posted to `https://seanhunter.dev/_e` (our Cloudflare Worker, routed by `Origin`).
- Always use `https://` in documented URLs and commands. HTTPS is enforced at the host.
- Static hosting only. No server code in this repo.

## Current scope

A single plain placeholder page. Visual design is **not decided**: use neutral, readable defaults (system fonts, one column, good spacing) and don't invent a brand look, hero graphic or animation. Keep the CSS small and easy to restyle.

Out of scope for now: docs, the installer script, the animated demo.

## Not decided yet (ask before assuming)

- Visual design and tagline
- Product GitHub repo URLs, crate name and the exact install command
- Where docs will live

## Tech stack

This site is built with **raw HTML, JavaScript, and CSS** only.

- No frameworks (React, Vue, Svelte, etc.)
- No build step, bundlers, or transpilers
- No CSS preprocessors or utility frameworks (Sass, Tailwind, etc.)
- No npm dependencies required to run or deploy the site
- The page must work with JavaScript disabled
- Vanilla JS is fine as progressive enhancement: content and layout never depend on it, and each script is small, dependency-free, and does one job (e.g. `theme.js`)
- No third-party analytics, trackers, cookies, CDN scripts, external fonts or third-party requests (cookieless first-party beacons to `https://seanhunter.dev/_e` via `analytics.js` are allowed)
- Respect `prefers-color-scheme` and `prefers-reduced-motion`
- Use modern, widely supported browser features (ES modules, CSS variables, grid/flexbox)
- Files should open directly in a browser or be served by any static file server

## Open source

This repository is **public and open source**. Assume everything committed, including history, is permanently visible.

- Never commit secrets, API keys, tokens, `.env` files, or personal/private information
- Don't commit generated files, OS cruft (`.DS_Store`), editor config, or local agent settings
- Write code, comments, and docs as if a stranger will read them
- Keep third-party assets license-compatible, and credit them where required

## Git workflow

`main` is always deployable. Work happens on short-lived branches and lands via pull request.

### Branch names

`<type>/<short-kebab-description>`, e.g. `feat/hero-section`, `fix/nav-overflow-mobile`.

| Type | Use for |
|------|---------|
| `feat` | New user-facing functionality or content |
| `fix` | Bug fixes |
| `style` | Visual or CSS-only changes |
| `refactor` | Restructuring without behavior change |
| `docs` | Documentation only |
| `chore` | Tooling, config, repo maintenance |

### Before committing

Leave changes uncommitted until the maintainer has reviewed them. Agents commit, push and open PRs only when explicitly asked.

### Commit messages

[Conventional Commits](https://www.conventionalcommits.org/): `<type>: <summary>`

- Same types as branches
- Summary is imperative, lowercase, no trailing period, 72 characters or fewer (`feat: add pricing section`)
- Use the body to explain *why* when it isn't obvious
- One logical change per commit; don't mix unrelated work
- Never commit broken or half-finished states to `main`
- Don't rewrite history on `main`

### Pull requests

- Title follows the commit format; squash-merge so `main` stays linear and readable
- Description says what changed and why, with screenshots for visual changes
- Keep PRs small and focused

## Styling

Direction: a terminal, with restraint. Think high-end AI lab TUI: monospace, one accent, square-ish geometry, a few small flourishes (notched frame titles, a cursor, a status bar). No gradients, glows, shadows or emoji.

`style.css` has three layers, and each only references the one above it:

1. **Primitive tokens** are raw values (`--ink-900`, `--space-4`). Only semantic tokens reference them.
2. **Semantic tokens** are roles (`--bg`, `--fg`, `--accent`, `--border`). Theming happens here, and only here.
3. **Components** use semantic and scale tokens. Never hard-code a color, size or duration, and never use a primitive color directly.

Rules:

- The pulse wave (`.pulse`) is the one sanctioned gradient and the one multi-color element: a white, cyan, purple, blue wave that travels around a border, drawn in `--pulse-1..4`. It is a design primitive meant to carry over to the TUI. Use it on frames, not on text or fills, and still no glows or shadows. To reuse the gradient elsewhere, use `var(--pulse-ramp)` inside any `linear-gradient`, `conic-gradient` or `radial-gradient`; the TUI should mirror the same four colors. `pulse.js` is optional and only evens out its speed; the CSS alone must still look right.
- One accent color, used sparingly. Status colors (`--ok`) carry meaning, not decoration.
- Dark is the default; light follows `prefers-color-scheme`. Both must meet WCAG AA contrast.
- System monospace only (`--font-mono`). No webfonts.
- Spacing comes from the `--space-*` scale; sizes from `--text-*`.
- Motion is rare and purposeful (the cursor blink). Always honor `prefers-reduced-motion`.
- The default accent is periwinkle. `?accent=amber` switches to the backup accent via `theme.js`, which overrides semantic tokens only. The page must look correct without the script.
- Flourishes should read as terminal chrome, not decoration. If it doesn't look like something a TUI would draw, cut it.

## Conventions

- Semantic HTML, accessible by default (alt text, labels, keyboard navigation, sufficient contrast)
- Responsive, mobile-first CSS
- Keep JS small and dependency-free; prefer progressive enhancement
- Keep it simple: don't add tooling or abstractions unless asked
- Write "Shogen" in prose and `shogen` in code; always the full `shogen`, never an alias
- Never use the old names (Strands, Kansei)
- Tone: plain and precise, no marketing hype
