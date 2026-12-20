# AIConnectPro project status and no-cost roadmap

Last reviewed: 2026-12-20 20:00 UTC (Asia/Kolkata)

### Latest production verification (20 December 2026)

- At 19:50 UTC, Vercel production deployment `dpl_G988avuyCHDGKDuS7aQ5tPHcBzra` was Ready on `bedfabc8a7eda6519f795434267fdc758883fc43` (PR #135). Render deploy `dep-dck32n67bikc73fmadug` is live on the same commit and remains on the Free plan.
- At 19:50 UTC, a direct production smoke check passed for 17 HTML pages, 24 referenced local JS/CSS assets, and `/api/ready` with database readiness. Vercel's recent runtime-error check found no errors.
- PR #135 upgraded Puppeteer and UUID, added a Yarn v1 lockfile matching Render's install, and fixed CI to install from that lockfile. GitHub Actions passed syntax checks and all 46 backend tests, including real headless Chrome PDF rendering. Production dependency audit found no known vulnerabilities.
- The owner confirmed receiving a signup OTP after saving temporary Gmail SMTP settings. OTP acceptance and completed signup still need confirmation; never share OTPs or SMTP credentials in chat.
- Last aggregate production count query on 20 December: 6 Auth users (5 email-confirmed), 4 profiles, 0 organizations, 0 company access requests, 0 jobs, and 0 applications. Counts cannot identify which account received or accepted the OTP.
- **Release level remains controlled pilot.** Confirm OTP acceptance, then have a genuine employer submit a company request for manual review, publish a real job, and verify member application, employer notification, and resume preview. Verify account deletion/contact operations as well. Do not seed fake accounts or public listings.

## Product direction

AIConnectPro is a professional opportunity and networking workspace. The longer-term plan combines career profiles and resumes, jobs and applications, networking, organization accounts, professional updates and Capsules, learning, and AI career help. Messaging is available. Voice and video calling remain future work.

The live product name remains AIConnectPro. Do not rename the product or change its branding without the owner's direction.

## Production status

- **Frontend:** Vercel production at https://aiconnectpro.vercel.app is Ready; latest production deployment is `dpl_G988avuyCHDGKDuS7aQ5tPHcBzra` on application commit `bedfabc8a7eda6519f795434267fdc758883fc43` (PR #135).
- **Backend:** Render service `aiconnectpro-backend`, Free plan, at https://aiconnectpro-backend.onrender.com. The latest live deployment is commit `bedfabc8a7eda6519f795434267fdc758883fc43` (PR #135).
- **Database and authentication:** Supabase project `yrjkkmvrmiieqozuvbqp` is Active/Healthy in ap-southeast-1.
- **Health:** At 19:50 UTC, `/api/ready` returned HTTP 200 with database readiness; 17 application HTML pages and 24 referenced local JS/CSS assets passed the live smoke check. Vercel reported no runtime errors in the recent window. Supabase remains ACTIVE_HEALTHY.
- **Automated checks:** CI runs JavaScript checks and backend Node tests. PR #135 passed syntax checks and all 46 tests, including real Chromium PDF rendering. The production dependency audit found no known vulnerabilities.
- **Notifications:** New applications notify active members of the verified organization and link to the relevant job in its protected applicant inbox. Company request approval and rejection also notify the requester and link to the company access page. Migrations for these events are applied.
- **Release evidence:** See [MVP release readiness snapshot](MVP-RELEASE-READINESS-2026-11-17.md) for current deployment, test, production data, and launch-gate evidence; PR #135 is merged and live.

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

- **Email delivery:** The owner confirmed receiving a signup OTP through temporary Gmail SMTP on 2026-12-20. PR #122 fixed a mismatch between the signup page's current privacy-policy version and the shared signup function. The fix is live; code acceptance and completed signup still need browser confirmation. Aggregate Auth counts cannot identify the test account. Gmail SMTP is a temporary pilot setup. Never share OTPs or SMTP credentials in chat.
- **Phone OTP:** Not configured because no SMS provider is connected and no paid subscription is authorized.
- **Automated company verification:** No GST verification provider is configured; review remains manual.
- **Calls:** No reliable calling service or TURN relay is configured.
- **AI assistance:** The assistant endpoint now requires a verified signed-in user, enforces prompt-size limits, avoids echoing prompts in the free fallback, and suppresses provider details in errors. Live AI still requires a provider key; without it, the backend uses its fallback response.
- **First employer and job:** Production currently has no organization requests or jobs. A real employer must submit company evidence, receive manual review, and publish a genuine listing before testing the complete employer-to-application flow and notifications.
- **Deletion/contact operations:** The privacy policy is deployed. Before broad promotion, the owner should confirm the published retention/deletion process and the working user contact/deletion route.
- **Free-tier availability:** Supabase previously paused after inactivity, then was restored and verified healthy. Free tiers can pause or impose limits; check `/api/ready` if data-backed pages stop loading.

## Security and maintenance

- **API route audit (26 Nov):** All inspected user-data routes require sign-in; admin routes also require the server-managed admin role. The unauthenticated legacy company-list endpoint was unused by current app pages and removed in PR #96. PR #103 validates owner paths before signing Capsule media, restricts account-media cleanup to the account owner, and checks ownership before deleting Capsule media. PR #105 restricts signed resume PDFs, export downloads, and deletion cleanup to the canonical path for each resume ID. Signup/login and health/readiness routes remain intentionally public.
- Supabase's security advisor reports 19 public tables with RLS enabled but no policies. A fresh read-only catalog query on 20 December confirmed RLS on all 20 public tables and grants only to `service_role`; `anon` and `authenticated` have no table privileges, so app data access remains through the protected backend. The no-policy advisories fit this backend-only access model.
- Leaked-password protection remains disabled because it is reported unavailable on the current Supabase Free plan.
- Supabase's performance advisor rechecked on 20 December reports 16 unindexed foreign keys and 13 unused indexes.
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
- Production rechecked on 2026-12-20 at 19:50 UTC: Vercel deployment `dpl_G988avuyCHDGKDuS7aQ5tPHcBzra` is Ready and Render deploy `dep-dck32n67bikc73fmadug` is live on commit `bedfabc8a7eda6519f795434267fdc758883fc43`. Smoke check passed for 17 pages, 24 assets, and backend database readiness. PR #135 CI passed JavaScript checks and all 46 backend tests. Aggregate counts: 6 Auth users (5 confirmed), 4 profiles, and 0 organizations, requests, jobs, or applications. The owner confirmed OTP delivery; acceptance remains unconfirmed.
