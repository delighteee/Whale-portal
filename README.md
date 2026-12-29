# WHALE Fellowship Portal

A Next.js App Router scaffold for the private student portal described in the [PRD](whale-fellowship-portal-prd.md).

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Development without Supabase configuration opens a local preview with sample classes, a captioned clip and slide deck, assignments, a month and agenda calendar, and an RSVP stored in a browser cookie. The preview uses a fixed December 2026 schedule so the sample sessions stay in the same order. Advance the calendar to January to see Prototype lab. Use `npm run lint`, `npm run typecheck`, and `npm run build` to check the project.

## Deploy a sample preview on Vercel

With the app linked to a Vercel project, deploy a preview using `vercel deploy --env WHALE_DEMO_MODE=1`. Sample data is available in that preview when the Supabase URL and publishable key are both unset. Production requires the Supabase configuration below.

## Connect a development Supabase project

1. Apply [the initial migration](supabase/migrations/20261222154522_portal_foundation.sql) in a fresh Supabase project. Copy `.env.example` to `.env.local` and enter the project URL and publishable key.
2. Disable public signup in Supabase Auth. Create pilot users through the admin interface, then add their Auth user IDs to `cohort_memberships` and add staff IDs to `coordinators`. Set the Supabase Auth Site URL to your app origin. With the default Magic Link template, open the email link in the same browser where it was requested so the app can exchange the authorization code. If you customize the template, the app also supports `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}`. Use custom SMTP for a pilot.
3. Seed a cohort, instructor, class, and test assignment using a trusted database connection. Set `published_at` on rows that fellows should see. Use IANA zone names and supply UTC instants for class times. Ensure a targeted assignment has active membership rows in `assignment_recipients` before publishing.
4. Keep the `portal-pdfs` bucket private and grant browser roles no direct object access to it. Upload PDFs through the dashboard, then set the corresponding `slides_path` or `attachment_path`. Set `SUPABASE_SECRET_KEY` on the server so the portal can issue two-minute PDF links following a user-scoped query.
5. Download a representative recording from Zoho Meeting. Upload the export to Mux and create a playback ID with the **signed** policy. Verify the asset and any captions in Mux before inserting a ready `class_resources` row with its signed playback ID. Set the two server-side Mux signing variables to enable 15-minute playback access. The player can request a fresh token and reopen at the previous position. Never use public playback IDs for private classes.

[Supabase Next.js guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs) · [Zoho recording exports](https://help.zoho.com/portal/en/kb/meeting/user-guide/meetings/record-a-meeting/articles/record-a-meeting) · [Mux secure playback](https://www.mux.com/docs/guides/secure-video-playback)

## Scaffold status

- **Fellow portal** includes an overview, title/topic search, protected class and assignment reads, calendar, and RSVP/withdrawal. Anonymous or inactive users are redirected to sign-in. RLS filters cohort and recipient data on authenticated requests.
- **Media** includes a user-scoped issuance route for private PDF links and signed Mux playback. The local clip illustrates the experience using sample material.
- **Scheduling** has tables for instructor windows and date overrides. Database constraints reject overlapping scheduled sessions for the same instructor or cohort. Availability validation, impact review, and reschedule/cancel workflows are still to be implemented.
- **Notifications** records each RSVP state change and its outbox event in one transaction. Email delivery through Resend, worker retries, and schedule-change notifications are still to be implemented.
- **Coordinator sign-in** at `/coordinator/sign-in` uses the same Supabase magic-link template as fellow sign-in. Create the staff Auth user and add its user ID to `public.coordinators`. Staff land at `/coordinator` after confirming their link. Every workspace route checks that the user still holds the coordinator role. Sample mode includes fellow pages only.
- **Coordinator workspace** has staff-only views for enrollment, class materials, assignments, instructor availability, and the notification outbox. Coordinators can invite students by email in Enrollment. CSV roster checks, MP4/PDF previews, assignment drafts, and proposed class times run in the browser. CSV imports, saving drafts, publishing, and provider uploads still require backend workflows.

## Send student invitations

Set the server-only `SUPABASE_SECRET_KEY` and `RESEND_API_KEY`, set `WHALE_INVITE_FROM` to a sender on a verified Resend domain, and set `WHALE_PORTAL_URL` to the public HTTPS origin students can reach. Turn off click tracking for invitation emails so their private sign-in links reach the portal directly.

In **Coordinator → Enrollment → Invite students**, select a cohort, enter up to 20 email addresses, and send invitations. Inviting a student activates their access to that cohort. Enrollment stays active if email sending cannot be confirmed. Review the result for each address and retry the affected addresses if needed. Students open the invitation and select **Open fellowship portal** to sign in.

The production build requires Supabase configuration at runtime. Sample content is only used by the development preview. Verify invite and cohort access, playback from an actual Zoho export, private PDF delivery, and token expiry in a connected test environment before using real cohort data.
