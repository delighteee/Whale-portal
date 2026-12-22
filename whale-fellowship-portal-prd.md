# Whale Fellowship Portal

**One-line description.** A private portal where enrolled Whale Fellowship students can rewatch past classes, access slides and assignments, and RSVP for upcoming sessions from a cohort calendar.

**Status.** Draft v1 · December 22, 2026

## Problem statement

Fellows need one place to catch up after missing a class, review a topic before the next session, and check when that session takes place. A class page gives them the recording, slides, and any assigned work in one place. Fellowship staff need a repeatable way to publish those materials, share assignments with the fellows who need them, and keep the calendar accurate when instructor availability changes.

## Target users

| User | Needs |
| --- | --- |
| **Primary — currently enrolled Whale Fellowship students** | Sign in with their enrollment email, see classes and materials for their cohort, catch up on missed sessions, and get an email when their RSVP is confirmed or a confirmed session changes. |
| **Secondary — fellowship coordinators** | Maintain cohort enrollment, set instructor availability, manage class schedules, publish recordings and slides, and share assignments with selected fellows or a cohort. Coordinators can enter availability on an instructor’s behalf in v1. |

Enrollment comes from the roster maintained by the fellowship team. For v1, assume staff can provide the roster as a CSV with each fellow’s enrollment email and cohort. Receiving a sign-in link verifies the email address. An active cohort membership determines what the fellow can access.

## Core features for v1

### 1. Enrollment-based sign-in

- **Fellow story.** As a currently enrolled fellow, I want to sign in with my enrollment email so I can access my classes without creating another password.
- **Coordinator story.** As a coordinator, I want to import a cohort roster and deactivate enrollment so access reflects the current roster.
- **Acceptance criteria.** Invite-only email sign-in works. Staff can preview CSV errors and reimport the same roster without creating duplicate memberships. Enrolled fellows see published content for their active cohorts. Signed-out, inactive, and other-cohort users are denied access on direct page, API, and media-link requests. An enrollment change takes effect for new requests, and already-issued media links expire within their configured lifetimes.

### 2. Class archive with recordings, slides, and assignments

- **Fellow story.** As a fellow who missed class or wants to review it, I want to find it by title, topic, or date and access the recording and slides together.
- **Coordinator story.** As a coordinator, I want to upload an exported recording and a PDF slide deck to the correct class so I can review and publish them together or as each becomes ready.
- **Coordinator story.** As a coordinator, I want to share an assignment with one fellow, several fellows, or the whole cohort so the right students receive the work when required.
- **Fellow story.** As a fellow, I want to see assignments shared with me from the class page and from an Assignments list so I can find the instructions, attachments, and any due date.
- **Acceptance criteria.** The archive lists past classes by date and supports title or topic search. The class page plays the recording inline with seeking, speed controls, and captions where available. Fellows can open or download the PDF. Staff can preview, replace, publish, and unpublish materials. Fellows see a clear status when a recording is processing or a resource has yet to be published. Failed uploads stay private and can be retried.
- **Assignment acceptance criteria.** A coordinator can draft, preview, publish, edit, and unpublish an assignment with a title, instructions, an optional due date, and an optional PDF attachment. Publish requires a cohort and either the full cohort or one or more active fellows from that cohort. Published assignments appear for eligible recipients in the Assignments list and, when linked to a class, on its class page. Drafts and assignments shared with other fellows are hidden, including on direct requests for the assignment or attachment. Editing recipients or unpublishing takes effect on new requests, and previously issued attachment links expire within their configured lifetime.

### 3. Cohort calendar

- **Fellow story.** As a fellow, I want to see upcoming and past classes in a month or agenda view so I can plan ahead and return to past materials.
- **Coordinator story.** As a coordinator, I want to update or cancel a session so fellows have an accurate schedule.
- **Acceptance criteria.** Calendar entries show the title, date, start and end times, time zone, and status. Display uses the fellow’s local time zone and falls back to the cohort time zone when it cannot be determined. Opening a past class leads to its class page. An upcoming class shows RSVP status and the live-class link when available. Reschedules appear at the new time, and cancellations are clearly labeled with RSVP and join actions disabled.

### 4. Instructor availability and class scheduling

- **Coordinator story.** As a coordinator, I want to set an instructor’s weekly availability and date-specific exceptions so I can schedule a cohort class when the instructor is free.
- **Fellow story.** As a fellow, I want to see published class slots so I can plan around confirmed times.
- **Acceptance criteria.** Staff can maintain weekly windows in the instructor’s time zone, add blackout dates or one-off windows, and enter a start time, end time, instructor, and cohort for each session. Scheduling and rescheduling enforce availability and reject overlapping sessions for the same instructor or cohort, including concurrent attempts. Availability edits that would affect published sessions identify the affected classes so staff can keep or explicitly reschedule them. Fellows see published class times. Instructor availability stays staff-only.

### 5. RSVPs and email confirmations

- **Fellow story.** As a fellow, I want to RSVP or cancel my RSVP and receive a confirmation so I can keep a record of my plans.
- **Coordinator story.** As a coordinator, I want confirmed attendees notified of reschedules and cancellations so they have the latest details.
- **Acceptance criteria.** A fellow has one RSVP per class. Confirmation, withdrawal, reschedule, and class cancellation emails show the current relevant date and time with an explicit time zone and a link to the protected class page. Saving an RSVP updates the portal even if email delivery is delayed. Email is queued with the RSVP or schedule change, repeated requests reuse the same notification record, and delivery failures are visible for staff follow-up.

## Recommended tech stack

| Layer | Recommendation | Why it fits v1 |
| --- | --- | --- |
| Web application | Next.js App Router with TypeScript, hosted on Vercel | One responsive application for fellows and staff, with server-side routes for privileged actions and provider callbacks. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) |
| Identity and data | Supabase Auth and PostgreSQL | Email sign-in plus relational roster, classes, availability, and RSVP data. Apply row-level security to exposed tables and check current cohort membership before returning protected data or issuing media access. [Supabase Next.js guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs) · [Securing Supabase data](https://supabase.com/docs/guides/database/secure-data) |
| File storage | Private Supabase Storage bucket | Store PDF decks and assignment attachments. Issue short-lived links after checking access to the class or verifying that the fellow is an assignment recipient. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control) |
| Video | Mux Video and Mux Player | Process exported recordings for adaptive playback and issue expiring playback tokens to authorized fellows. Track processing through Mux asset events. [Mux Video fundamentals](https://www.mux.com/docs/core/mux-fundamentals) · [Secure playback](https://www.mux.com/docs/guides/secure-video-playback) |
| Calendar | FullCalendar with React month and list views | Provides the calendar interface. Keep availability and scheduling rules on the server and store session times as UTC instants with the relevant IANA time zone for display and recurring availability. [FullCalendar plugins](https://fullcalendar.io/docs/plugin-index) |
| Email | Resend and a PostgreSQL-backed notification queue | A scheduled worker sends transactional email from a verified fellowship domain. Store delivery state and use both a unique notification record and Resend’s idempotency key to handle retries. [Resend Email API](https://resend.com/features/email-api) |

This stack keeps session scheduling and access rules in the portal while using managed services for video encoding, storage, and email. Estimate hosting and video costs using the number of historical recordings, hours uploaded per month, and expected viewing hours.

## Recording, schedule, and roster sources

- **Recordings.** The proposed v1 workflow assumes Whale Fellowship records in Zoho Meeting. Zoho documents recording and downloads for eligible accounts. Before launch, verify the fellowship's plan, staff permissions, and access to historical recordings. Have a coordinator download a representative class recording from Zoho, upload it to Mux through the portal, attach the PDF slides, and verify playback as a fellow. Staff should verify rights to distribute both resources to the enrolled cohort. [Zoho Meeting recording guide](https://help.zoho.com/portal/en/kb/meeting/user-guide/meetings/record-a-meeting/articles/record-a-meeting)
- **Schedule.** If Whale Fellowship uses Zoho Bookings with Zoho Meeting, Zoho can generate the live-class link when a session is booked. In v1, coordinators maintain the fellow-facing calendar in the portal and enter the Zoho join link. The coordinator who reschedules or cancels in Zoho also updates the portal so its calendar and RSVP emails reflect the change. Confirm the scheduling product and this workflow before launch. [Zoho Bookings and Meeting integration](https://help.zoho.com/portal/en/kb/bookings-2-0/integrations/video-conferencing/articles/integrate-zoho-bookings-with-zoho-meeting)
- **Enrollment.** Use the fellowship team’s approved roster for the first release. Confirm who exports it, who can apply changes, and when enrollment ends. Historical classes are visible to currently enrolled fellows when the class is assigned to one of their active cohorts.

## Explicitly out of scope for v1

- Public signup, fellowship applications, payments, and alumni access.
- Live video hosting or recording, automatic recording imports, and two-way sync with the scheduling provider or personal calendars.
- One-to-one appointment booking, fellow-submitted availability, waitlists, and seat limits.
- Native mobile apps, offline video, video downloads, and saved playback progress across devices.
- In-portal assignment submissions, grading, quizzes, certificates, discussion forums, and marketing email campaigns.

## Definition of done

- [ ] A currently enrolled pilot fellow signs in, finds a past class, plays a recording exported from the fellowship's Zoho account, and opens or downloads its slides on desktop and mobile.
- [ ] A coordinator publishes an assignment to an individual fellow and a separate assignment to the whole cohort. Recipients can read the instructions and due date and open the sample PDF. A fellow outside the audience cannot open the targeted assignment or request its attachment. Unpublishing removes it from the class page and Assignments list and denies new access requests.
- [ ] Staff can load the pilot roster, publish a class and its resources, correct or unpublish materials, and remove enrollment. Signed-out, inactive, and cross-cohort accounts fail authorization checks, including direct requests. Expired media links fail, and active fellows can refresh playback access during a long session.
- [ ] Staff set weekly availability and an exception, schedule a class, and reschedule or cancel it. Tests cover conflicting concurrent saves, display in two time zones, and a daylight-saving transition for an applicable zone.
- [ ] A pilot fellow can RSVP and withdraw. Confirmation, withdrawal, reschedule, and cancellation emails reach the intended test recipients. A repeat request generates one confirmation, and a simulated delivery failure appears in the staff view.
- [ ] The pilot roster, next class schedule, and approved archive set are loaded into production. A coordinator completes the publishing workflow and has a procedure for expired access, missing recordings, and failed email.
- [ ] Keyboard navigation, focus states, form labels, and player controls are checked. The pilot includes at least one captioned recording so caption playback can be verified.

## Pilot measures

| Measure | How to assess it |
| --- | --- |
| Archive coverage | Share of approved past classes with a playable recording and slides. Track the two resources separately when one is unavailable. |
| Fellow usage | Share of enrolled pilot fellows who play a recording or open slides during the first two weeks. |
| Publishing turnaround | Median time from receipt of exportable class materials to publication in the portal. |
| RSVP email reliability | Share of transactional RSVP emails reported as delivered, with bounces and failures tracked separately. |

Set targets with the fellowship team after the first pilot establishes a baseline.
