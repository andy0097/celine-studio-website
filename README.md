# Celine Studio website

Website and admin for Celine Studio, an interior design studio in Oradea. Romanian and English, built with Next.js, with content in Sanity (the admin is at `/admin`) and booking requests in a separate Sanity dataset, hidden from the public.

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
| `npm run seed:import` | Import the current texts and images into the Sanity dataset; documents already there are left alone |
| `npm run studio:build` | Build the admin on its own into `dist`, for its own address |

## The admin at its own address

The admin runs inside the website at `/admin`. It can also run on its own, so editing and publishing never touch the website's server or its deployments:

1. Create a second Vercel project from this repository with the framework preset **Sanity**, build command `npm run studio:build` and output directory `dist`. Set `SANITY_STUDIO_SITE_URL=https://celinestudio.ro`.
2. Give it the domain `admin.celinestudio.ro`. It has to be a subdomain of the website's domain, or the live preview cannot stay signed in.
3. In sanity.io/manage → API → CORS origins, add `https://admin.celinestudio.ro` with credentials allowed.
4. On the website's Vercel project set `NEXT_PUBLIC_ADMIN_URL=https://admin.celinestudio.ro` and redeploy. `/admin` then forwards there, and the website accepts the leads, analytics and drawing requests from that address only.

## Where to look

- `AGENTS.md`: rules for changing the site, and what lives where
- `Resources/design-system-foundations.md`: the design system
- `Resources/claude-code-handoff.md`: a guide to the code
- `Resources/implementation-plan.md`: the plan and what is done
