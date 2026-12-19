# AIConnectPro project status and no-cost roadmap

Last reviewed: 2026-12-19 (Asia/Kolkata)

### Latest production verification (19 December 2026)

- Vercel production is Ready on commit `36c50cff37c929308e48462d7d9a933e685fb293`, which includes the smoke-route expansion in PR #116. The latest application feature commit is `c21d48729b8f839b99cc216dc633675f2076f500` (PR #113, employer onboarding link). The Render backend is live on `c88d4d6c2f27f03fa8098ef32552063db064fe64`; the frontend-only PR did not change backend code. Supabase project `yrjkkmvrmiieqozuvbqp` is ACTIVE_HEALTHY as of 20:45 UTC on 19 December.
- Direct production checks at 20:41 UTC returned HTTP 200 for `jobs.html`, `jobs.js`, `signup.html`, `company-access.html`, and `/api/ready` (database dependency ready). Unauthenticated `/api/jobs` returned 401 as expected for this protected endpoint. The production deploy for PR #113 is marked Ready.
- The owner confirms receiving the signup email OTP after configuring temporary Gmail SMTP. This confirms delivery only; code acceptance and completed signup are not yet confirmed. Do not send OTPs or SMTP credentials in chat.
- Last aggregate database snapshot (14 December): 6 Auth users (5 email-confirmed), 4 profiles, 1 conversation, 20 messages, 3 Capsules, 0 professional updates, 0 organizations, 0 company-access requests, 0 jobs, and 0 applications. Counts contain no identifying information; the pending Auth user cannot be attributed to the OTP test.
- **Release level remains controlled pilot.** Before broad promotion, confirm the OTP flow reaches a signed-in account, then have a genuine employer submit a company request and complete manual review, publish a real job, and verify the application, employer notification, and resume preview. Verify deletion/contact operations as well. These production flows require real owner/employer participation; do not seed fake users or public listings.

## Product direction

AIConnectPro is a professional opportunity and networking workspace. The longer-term plan combines career profiles and resumes, jobs and applications, networking, organization accounts, professional updates and Capsules, learning, and AI career help. Messaging is available. Voice and video calling remain future work.

The live product name remains AIConnectPro. Do not rename the product or change its branding without the owner's direction.

## Production status

- **Frontend:** Vercel production at https://aiconnectpro.vercel.app. The latest production code release is Ready at commit `c21d48729b8f839b99cc216dc633675f2076f500` (employer registration action in empty job results). The Render backend remains live at `c88d4d6c2f27f03fa8098ef32552063db064fe64`.
- **Backend:** Render service `aiconnectpro-backend`, Free plan, at https://aiconnectpro-backend.onrender.com. The currently live application deployment is commit `c88d4d6c2f27f03fa8098ef32552063db064fe64`.
- **Database and authentication:** Supabase project `yrjkkmvrmiieqozuvbqp` is Active/Healthy in ap-southeast-1.
- **Health:** Checked 2026-12-19 20:41 UTC: production `jobs.html`, `jobs.js`, `signup.html`, and `company-access.html` returned HTTP 200; `/api/ready` returned HTTP 200 with database readiness; unauthenticated `/api/jobs` returned 401 as expected. The post-merge production smoke run [#50538181051](https://github.com/sricharankolakani-hub/aiconnectpro/actions/runs/50538181051) passed on 2026-12-19: 17 pages, 24 local JS/CSS assets, and database readiness. The 24-hour production log check ending 20:46 UTC on 19 December found no Vercel runtime errors, no Render application errors, and no Render 5xx requests.
- **Automated checks:** CI runs `npm test --prefix backend`, which checks project JavaScript and runs the backend Node tests. The latest workflow on PR #105 passed JavaScript checks for 65 files and all 31 backend tests; the same workflow passed on PRs #94, #96, #98, #100, #101, and #103. Coverage includes canonical resume PDF path checks for signing/export/deletion, owner-scoped profile/Capsule media paths, account export, deletion safeguards, readiness, messaging receipts, 6–10 digit email OTP input, employer resume access, employer application-notification recipients, and company review-notification events. The deletion tests cover policy guards; they do not execute a destructive deletion against production data.
- **Notifications:** New applications notify active members of the verified organization and link to the relevant job in its protected applicant inbox. Company request approval and rejection also notify the requester and link to the company access page. Migrations for these events are applied.
- **Release evidence:** See [MVP release readiness snapshot](MVP-RELEASE-READINESS-2026-11-17.md) for current deployment, test, production data, and launch-gate evidence.

Two older Render services (`aiconnectpro` and `aiconnectpro-1`) remain in the same workspace. Their recent deploy records show update failures and recent request-log checks found no traffic. They were left untouched because someone may still use their URLs. Confirm URL usage before suspending or deleting them.

## Implemented capabilities

The current application includes:

- Email/password signup and login, email verification flow, Google sign-in, and optional authenticator-app MFA.
- Member profile intents for professional, student, and founder accounts. Profile settings include profile details, visibility, appearance, and photo.
- Resume creation with templates and PDF download.
- Jobs and applications; employer access is separate from member profiles and depends on active membership in a verified organization. The applicant inbox provides a protected preview of resumes attached to applications and receives application alerts for active members of the verified organization.
- Manual company review. GST/address evidence can be collected, but submitting it does not automatically verify a company. Requesters are notified when an admin approves or rejects their request.
- Profile discovery, connection requests, direct messages, sent/delivered/seen indicators, and in-app notifications.
- Professional updates with privacy controls, editing, reactions, comments, and account export/deletion support.
- Capsules with media, likes, comments, shares, member reports, and administrator review. Members can browse posts shared with all members, accepted connections, or keep their own posts private; authors can change their post audience.
- Account export and account deletion flows.

Admin roles are managed through Supabase `app_metadata.roles` and server-side authorization. Never grant admin through browser-editable `user_metadata`.

## Production data and readiness

The read-only production snapshot on 2026-11-23 contained 6 auth users (5 email-confirmed and 1 awaiting email confirmation), 3 profiles, 0 organizations, 0 employer requests, 0 jobs, 0 applications, 1 conversation, 20 messages, and 3 Capsules.

A limited aggregate recheck on 2026-11-26 confirmed 6 Auth users (5 email-confirmed, 1 awaiting confirmation), 0 organizations, 0 employer requests, 0 jobs, 0 applications, and 3 Capsules. It returned no personal identifiers and cannot establish whether the pending account is the owner's OTP test; counts for profiles, conversations, and messages above remain the 23 November snapshot.

This is enough to confirm that the product has real accounts and some member activity, but the jobs marketplace currently has no employer or job inventory. Do not create synthetic public companies or listings.

**Current release level: controlled pilot.** Production pages and health checks are available, but this is not a fully stocked public marketplace and has not had every user journey independently verified end to end.

## Known limits and owner checks

- **Email delivery:** The owner reports saving temporary Gmail SMTP settings in Supabase and confirmed receiving a signup OTP on 2026-12-19. Delivery is confirmed for that test; acceptance of the code and completion of signup still need browser confirmation. The production database snapshot captured one account awaiting email confirmation, but aggregate counts cannot tie it to this test. Gmail SMTP is a temporary pilot setup. Never share OTPs or SMTP credentials in chat.
- **Phone OTP:** Not configured because no SMS provider is connected and no paid subscription is authorized.
- **Automated company verification:** No GST verification provider is configured; review remains manual.
- **Calls:** No reliable calling service or TURN relay is configured.
- **AI assistance:** The assistant endpoint now requires a verified signed-in user, enforces prompt-size limits, avoids echoing prompts in the free fallback, and suppresses provider details in errors. Live AI still requires a provider key; without it, the backend uses its fallback response.
- **First employer and job:** Production currently has no organization requests or jobs. A real employer must submit company evidence, receive manual review, and publish a genuine listing before testing the complete employer-to-application flow and notifications.
- **Deletion/contact operations:** The privacy policy is deployed. Before broad promotion, the owner should confirm the published retention/deletion process and the working user contact/deletion route.
- **Free-tier availability:** Supabase previously paused after inactivity, then was restored and verified healthy. Free tiers can pause or impose limits; check `/api/ready` if data-backed pages stop loading.

## Security and maintenance

- **API route audit (26 Nov):** All inspected user-data routes require sign-in; admin routes also require the server-managed admin role. The unauthenticated legacy company-list endpoint was unused by current app pages and removed in PR #96. PR #103 validates owner paths before signing Capsule media, restricts account-media cleanup to the account owner, and checks ownership before deleting Capsule media. PR #105 restricts signed resume PDFs, export downloads, and deletion cleanup to the canonical path for each resume ID. Signup/login and health/readiness routes remain intentionally public.
- Supabase security advisor rechecked on 2026-11-26 reports 19 public tables with RLS enabled but no policies; `profile_private_details` has four policies. A read-only catalog query confirms `anon` and `authenticated` have no SELECT, INSERT, UPDATE, or DELETE table privileges, so app data access remains through the protected backend. All three media buckets (`profile-photos`, `reel-media`, `resumes`) are private; profile-photo and Reel storage policies restrict authenticated direct operations to the matching `auth.uid()` folder, while resume PDFs are accessed by backend routes. Do not add direct browser table access without designing and testing owner-specific RLS policies. A catalog review confirmed member-owned profile, connection, messaging, post, and report rows cascade on Auth user deletion; reviewed organizations block deletion and attribution fields are set null. No destructive account deletion was run in production.
- Leaked-password protection remains disabled because it is reported unavailable on the current Supabase Free plan.
- Supabase's performance advisor rechecked on 2026-11-26 reports 16 unindexed foreign keys and 13 unused indexes. At current low data volume these are informational; do not drop indexes or change production schema without query-plan review and a tested migration.
- Keep the Supabase service-role key on the backend only. Never paste credentials or secret values into chat.

## No-cost operating rule

Keep work within the existing free allowances. Do not upgrade plans or add a paid provider without the owner's explicit approval. SMS OTP, automated GST verification, reliable TURN calling, paid AI generation, and Supabase leaked-password screening are deferred until a free option or budget is approved.

## Recommended order to reach a broader launch

1. Submit the received email OTP in the signup page and confirm that the account reaches its signed-in state. Before broad public launch, test delivery to an address outside the owner's team. Keep Gmail SMTP as a temporary pilot setup and do not share credentials in chat.
2. Have one genuine employer submit a company request; review evidence manually and approve only when appropriate.
3. Publish a genuine job and complete the employer listing and member application flows, including the new application notification and resume preview.
4. Verify account deletion/contact operations and privacy wording from a member account.
5. Decide whether the two older Render service URLs are still used. Keep them until that is confirmed.
6. Continue free-tier monitoring; defer SMS, automated verification, calls, and paid AI without budget approval.

## Review evidence

- [README](../README.md).
- [Employer and organization verification process](employer-organization-verification.md).
- [MVP release readiness snapshot, 2026-11-17](MVP-RELEASE-READINESS-2026-11-17.md).
- Production rechecked on 2026-12-19: Vercel's latest deployment is Ready at `36c50cff37c929308e48462d7d9a933e685fb293`; latest application feature commit is `c21d48729b8f839b99cc216dc633675f2076f500`; Render backend is live at `c88d4d6c2f27f03fa8098ef32552063db064fe64`; Supabase is ACTIVE_HEALTHY as of 2026-12-19 20:45 UTC. Production readiness returned HTTP 200 with database dependency; Jobs, Signup, and Organization registration pages/assets returned HTTP 200; unauthenticated protected jobs returned 401 as expected. PR #113 passed project checks (31 backend tests) and was merged. The post-merge smoke workflow in PR #116 passed: 17 pages, 24 local JS/CSS assets, and database readiness. GitHub Actions on PR #105 passed the full `npm test --prefix backend` workflow: JavaScript checks for 65 files and all 31 backend tests, including canonical resume PDF path and owner-scoped profile/Capsule media regressions.
