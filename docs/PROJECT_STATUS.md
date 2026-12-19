# AIConnectPro project status and no-cost roadmap

Last reviewed: 2026-12-19 21:59 UTC (Asia/Kolkata)

### Latest production verification (19 December 2026)

- Vercel production is Ready. The current app behavior includes the signup consent-version fix (PR #122); the latest release includes the company review test coverage from PR #124. Render deployment `dep-dcjfs6m7bikc73f2dvlg` is live on commit `f3e5c56f321a37d92d55fdb79f65b146a0d9d44c` on the Free plan. Supabase project `yrjkkmvrmiieqozuvbqp` is ACTIVE_HEALTHY.
- Production `/api/ready` returned HTTP 200 at 21:59 UTC with `{"status":"ready","dependency":"database"}`. Direct checks returned HTTP 200 for all 21 app HTML pages. Render's latest deploy is live. Supabase checks completed with no critical findings; leaked-password protection remains unavailable on the current Free plan.
- The owner confirmed receiving the signup email OTP through temporary Gmail SMTP. The signup-policy mismatch is now fixed in production, and the code input accepts 6–10 digit codes. Code acceptance and completed signup still need confirmation. Do not share OTPs or SMTP credentials in chat.
- Aggregate Auth counts last checked on 19 December were 6 users (5 email-confirmed, 1 awaiting verification); this cannot identify whether the pending account is the OTP test. No organizations, company requests, jobs, or applications were present in the last aggregate snapshot.
- The post-merge production smoke workflow [#50538181051](https://github.com/sricharankolakani-hub/aiconnectpro/actions/runs/50538181051) passed: 17 pages, 24 local JS/CSS assets, and database readiness. GitHub Project checks also passed on the production commit [#50539110558](https://github.com/sricharankolakani-hub/aiconnectpro/actions/runs/50539110558).
- **Release level remains controlled pilot.** Confirm OTP acceptance, then have a genuine employer submit a company request for manual review, publish a real job, and verify member application, employer notification, and resume preview. Verify account deletion/contact operations as well. Do not seed fake accounts or public listings.

## Product direction

AIConnectPro is a professional opportunity and networking workspace. The longer-term plan combines career profiles and resumes, jobs and applications, networking, organization accounts, professional updates and Capsules, learning, and AI career help. Messaging is available. Voice and video calling remain future work.

The live product name remains AIConnectPro. Do not rename the product or change its branding without the owner's direction.

## Production status

- **Frontend:** Vercel production at https://aiconnectpro.vercel.app is Ready. The current application-code baseline is commit `50f22fe93266a702b951e25e779e41775b82a09a` (PR #119; route safeguard tests); the latest deployment also includes a documentation-only status update.
- **Backend:** Render service `aiconnectpro-backend`, Free plan, at https://aiconnectpro-backend.onrender.com. The current application deployment is commit `50f22fe93266a702b951e25e779e41775b82a09a`.
- **Database and authentication:** Supabase project `yrjkkmvrmiieqozuvbqp` is Active/Healthy in ap-southeast-1.
- **Health:** Checked 2026-12-19 21:05 UTC: production `/api/ready` returned HTTP 200 with database readiness. Render application/request logs for the preceding hour contained no error/fatal entries. The post-merge production smoke run [#50538181051](https://github.com/sricharankolakani-hub/aiconnectpro/actions/runs/50538181051) passed on 2026-12-19: 17 pages, 24 local JS/CSS assets, and database readiness. Supabase security, performance, and health checks completed with no critical findings; leaked-password protection remains a Free-plan warning.
- **Automated checks:** CI runs `npm test --prefix backend`, which checks project JavaScript and runs the backend Node tests. The latest check on PR #124 passed JavaScript syntax for 68 files and all 40 tests. Coverage includes aligned privacy-policy versions and manual company review safeguards for pending status, GSTIN fail-closed behavior, invalid inputs, duplicate requests, and rollback. These tests use mocked dependencies and do not write production data. The post-merge production smoke workflow [#50538181051](https://github.com/sricharankolakani-hub/aiconnectpro/actions/runs/50538181051) covers 17 pages, 24 local JS/CSS assets, and backend database readiness.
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

- **Email delivery:** The owner confirmed receiving a signup OTP through temporary Gmail SMTP on 2026-12-19. PR #122 fixed a mismatch between the signup page's current privacy-policy version and the shared signup function. The fix is live; code acceptance and completed signup still need browser confirmation. Aggregate Auth counts cannot identify the test account. Gmail SMTP is a temporary pilot setup. Never share OTPs or SMTP credentials in chat.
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
- Production rechecked on 2026-12-19: Vercel is Ready and includes the signup consent-version fix; Render deploy `dep-dcjfs6m7bikc73f2dvlg` is live on Free at commit `f3e5c56f321a37d92d55fdb79f65b146a0d9d44c`; Supabase is ACTIVE_HEALTHY. `/api/ready` returned HTTP 200 with database readiness at 21:59 UTC. CI passed JavaScript checks for 68 files and all 40 tests; all 21 app HTML pages returned HTTP 200. The owner confirms receiving the signup OTP; acceptance is not yet confirmed.
