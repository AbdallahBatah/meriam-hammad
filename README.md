# The Swarm by Meriem — website, CMS & AI agent

Bilingual (English default at `/`, Arabic mirror at `/ar`) website for **The Swarm by Meriem**, with a full admin panel, booking system, manual payments, leads, SEO/GEO tools and a Gemini-powered AI assistant.

Built with Next.js 16 (App Router) · PostgreSQL · GSAP + Lenis · sharp · Gemini API.

## Run on Replit

1. Import this GitHub repo into Replit (Create Repl → Import from GitHub).
2. Open **Tools → Database** and create a PostgreSQL database. Replit adds `DATABASE_URL` automatically.
3. Open **Tools → Secrets** and add:

| Secret | Value |
|---|---|
| `AUTH_SECRET` | any long random text (40+ characters) |
| `ADMIN_EMAIL` | first admin login, e.g. `bee@theswarmbymeriem.com` |
| `ADMIN_PASSWORD` | first admin password (change it after first login) |
| `SITE_URL` | `https://theswarmbymeriem.com` (your final domain) |
| `GEMINI_API_KEY` | from https://aistudio.google.com/apikey |
| `GEMINI_MODEL` | optional, default `gemini-3.6-flash` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | optional — booking & lead emails |

4. Press **Run**. On first start the database tables are created and filled with the programmes, dates, FAQ, research areas, articles and gallery.
5. **Deploy → Autoscale**. Build: `npm ci && npm run build` · Run: `npm run start` (already set in `.replit`).
6. Connect the custom domain in Deployments → Settings → Domains.

> Without `DATABASE_URL` the app uses an embedded database in `./.data` — fine for local testing, **not** for production.

## Admin panel

`/admin` — log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` (if not set: `bee@theswarmbymeriem.com` / `Swarm@2027` — change it immediately in *My password*).

| Area | What you can do |
|---|---|
| Dashboard | Bookings, leads, payments and AI conversations at a glance; seat fill per date |
| Bookings | Filter, change status, edit amount/participants, WhatsApp/email the customer, export to Excel |
| Payments | Record bank transfer / cash / card payments; booking payment status updates automatically |
| Leads | Contact form, brochure requests, swarm relocation, partnerships, AI leads; status + export |
| AI conversations | Read what visitors asked the assistant |
| Courses & programmes | Add / edit / delete programmes in EN + AR, prices, discounts, sign-up mode |
| Dates & seats | Add cohorts, seats, per-date prices and open/full/closed status |
| Page content | Every text on the website, EN + AR, plus all image slots |
| Images & gallery | Upload (auto-compressed to WebP), replace, alt texts EN/AR, gallery categories, PDFs |
| Journal, Research, FAQ | Full bilingual CRUD |
| SEO · GEO · Sitemap | Meta titles/descriptions per page (EN/AR), OG image, noindex, sitemap priority, llms.txt, robots, GA4, Search Console |
| Settings | Phone, WhatsApp, email, address, map, socials, bank details & payment notes, AI on/off, model and extra knowledge |
| Users | Add/remove users with roles: admin, editor (content), sales (bookings/payments/leads) |

## AI assistant

The bee guide answers in Arabic or English, knows every programme, date, seat count, price, FAQ and payment note from the admin panel, and can:
- create bookings and booking requests (`create_booking`)
- save leads (`save_lead`)
- look up payment status/instructions by booking reference (`payment_instructions`)
- hand the visitor over to WhatsApp with a summary (`whatsapp_handoff`)

Every conversation is saved under **AI conversations**.

## SEO / GEO built in
- hreflang EN/AR + x-default, canonical URLs, Open Graph/Twitter cards
- JSON-LD: Organization + EducationalOrganization, Person (founder), WebSite, Course + CourseInstance, FAQPage, BlogPosting
- `/sitemap.xml` (both languages with alternates), `/robots.txt` (AI crawlers allowed), `/llms.txt` (auto-generated or custom)

## Website design (switchable in Admin → Settings → Website design)
Content, pages, menu and forms are the same in every design; only the look and motion change.
- **New design, cream** (default) and **New design, white**: calm light design with olive accents, a static honeycomb pattern and soft fade-ins on scroll.
- **Classic design**: the original dark honey look: interactive honeycomb canvas, a bee that flies down every page on a honey thread, scroll-built 3D photo cube, album fan-out, word-by-word manifesto, counters, parallax, smooth scrolling, preloader and custom cursor.
- Preview any design only in your own browser with `?theme=cream`, `?theme=white` or `?theme=classic` (`?theme=reset` to go back).
- Both respect the visitor's "reduce motion" setting.

**Editing styles:** edit `styles/calm.css`, `styles/classic.css` or `styles/shared.css`, then run `pip install tinycss2 && python3 scripts/build-themes.py`. It writes the scoped files in `app/themes/` that the site loads, so the two designs never affect each other.

## Structure
```
app/(site)/[lang]/…   public pages (EN at /, AR at /ar via proxy.ts)
app/(admin)/admin/…   admin panel + server actions
app/api/…             bookings, leads, chat, admin media & exports
lib/                  db, schema, seed, content defaults (all texts), agent, seo
components/fx/        Motion (calm) · MotionClassic, HexField, BeeJourney, CubeGallery, Preloader, Cursor (classic)
styles/               CSS sources for the designs → scripts/build-themes.py → app/themes/
```
