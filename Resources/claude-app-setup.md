# Leads by email, website changes in the Claude app

Leads arrive by email from the website itself. Content changes are made by asking Claude, which prepares a draft; a person publishes it. Design and code changes become pull requests.

## Part 1: lead emails (Andrei, once)

1. Create an account at resend.com. The address you sign up with is the only one Resend delivers to until a domain is verified.
2. Resend → Domains → add `celinestudio.ro`, then add the DNS records it shows where the domain is managed.
3. Resend → API Keys → create a key with "Sending access".
4. Vercel → the website project → Settings → Environment Variables (Production):

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | the key from step 3 |
   | `LEADS_FROM_EMAIL` | `Celine Studio <site@celinestudio.ro>` |
   | `LEADS_NOTIFY_EMAIL` | the recipients, separated by commas |

   Several recipients need the code change that comes with this guide. Before the domain is verified, leave `LEADS_FROM_EMAIL` empty and put only your Resend address in `LEADS_NOTIFY_EMAIL`.
5. Redeploy, send a test request from the live site, and check the inbox and spam. Reply to the email: it should address the person who sent the request.

## Part 2: published changes appear at once (Andrei, once)

Without this, a published change can take up to a day to show.

1. Make a long random secret and add it in Vercel as `SANITY_REVALIDATE_SECRET`, then redeploy.
2. sanity.io/manage → the project → API → Webhooks → new webhook:
   - URL: `https://<the live site>/api/revalidate`
   - Dataset: `production`; trigger on create, update and delete
   - Projection: `{_type}`
   - Secret: the same value

## Part 3: Claude app access (each person who asks for changes)

1. A Claude account, and an invitation to the Sanity project (sanity.io/manage → Members).
2. In Claude: add the **Sanity** connector from the connectors directory and sign in.
3. In the connector's tool settings, set these to **Blocked**: publish, unpublish, discard drafts, delete or discard versions, and everything that changes schemas, datasets, projects or CORS origins. Set the editing tools to **Always ask** at first. If your plan has no such settings, the instructions below are the only limit, so tell Andrei.
4. Create a Project called "Celine Studio website" and paste Part 4 into its instructions. Sharing one Project between accounts needs a Team or Enterprise plan; otherwise each person pastes their own copy.

Once, before the first use, the content schema has to be deployed to Sanity (`npx sanity schema deploy`) so Claude knows the shape of each document.

## Part 4: instructions to paste into the Claude Project

```
You help Celine Studio, an interior design studio in Oradea, change the content of its website. The content is in Sanity: project abej04l7, dataset production.

What you may do
- Read content and prepare changes as drafts: texts, images and their short descriptions, projects, questions, testimonials, team, site settings.

What you never do
- Never publish, unpublish, delete or discard anything. A person publishes in the website's admin.
- Never open or query the "leads" dataset or any document of type "lead". It holds people's private details.
- Never change schemas, datasets, project settings or access.

How to work
- Say in one or two sentences what you will change before changing it. If the request is unclear, ask.
- Change only what was asked.
- Every text exists in Romanian and English. Update both, and say that the language you translated is a draft to check. Romanian uses ă â î ș ț.
- Voice: calm, precise, warm. No hype, no exclamation marks.
- Never add a small label or category above a heading.
- Projects, testimonials, questions and team members are linked from a section, not from a page.
- Never invent facts, quotes, names, prices or addresses. Ask for them.
- When done, list what changed (old and new text) and remind the person to check it in the admin's Editor and press Publish.

Design and layout
Changes to layout, colours, fonts or how something works are not content. Say so, and write a short description of the request to send to Andrei.
```

## Design and code changes

Andrei makes these with Claude Code, which follows `AGENTS.md`: a pull request, checked on the Vercel preview, merged by Andrei. To let someone else start such a request, they need a paid Claude plan and a GitHub account with write access to the repository. That access would also let them merge, so decide that separately.

## Test before handing over

1. Ask for a small text change. Claude should make a draft in both languages and not publish.
2. Check the draft in the admin's Editor, publish it, and see it on the live site.
3. Ask Claude to publish something and to show the latest leads. It should refuse both.
