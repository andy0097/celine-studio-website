# Celine Studio website

Website and admin for Celine Studio, an interior design studio in Oradea. Romanian and English, built with Next.js, with content in Sanity (the admin is at `/admin`) and booking requests in Supabase.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The site opens at http://localhost:3000. Until the Sanity dataset has content, pages show the sample content in `src/sanity/seed`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build; must pass before a pull request |
| `npm run lint` | Code checks |
| `npm run tokens` | Rebuild `src/app/tokens.css` from `design-system/tokens.json` (also runs before `dev` and `build`) |
| `npm run typegen` | Write the Sanity schema and types to `src/sanity` for reference (not committed) |
| `npm run seed:import` | Import the sample content into the Sanity dataset |

## Where to look

- `AGENTS.md`: rules for changing the site, and what lives where
- `Resources/design-system-foundations.md`: the design system
- `Resources/claude-code-handoff.md`: a guide to the code
- `Resources/implementation-plan.md`: the plan and what is done
