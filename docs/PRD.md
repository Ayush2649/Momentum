# Momentum Product Requirements Document

Version 1.0 · Draft for review · 2 December 2026

Approved hosting amendment, 5 December 2026: the owner authorized replacing the hosted ASP.NET Core/SQL Server stack with Angular on Vercel and Supabase Auth/PostgreSQL. Secure server-side cookies, owner-only database access, versioned saves and privacy requirements remain. Local .NET data is retained for separate migration, not silently uploaded or erased.

Scope amendment, 3 December 2026: the owner requested in-app account signup. A Create account screen now replaces operator-only provisioning as the normal entry point, using server-side Identity password hashing and isolated ownership. This supersedes the original no-public-registration proposal below. The app remains local-development only until hosting release gates are complete.

Momentum is a private personal operating system for translating long-term intentions into manageable daily actions, recording reflection, and understanding progress. It brings personal goals, creative work, and professional development together while supporting sustainable rest. Its first planning horizon is 2027; dates, data models, and navigation must support any year.

This document establishes the proposed product contract and architecture boundaries. It authorizes no application implementation. Requirements and architectural decisions must be reviewed before implementation begins.

Channel scope amendment, 6 December 2026: the owner corrected Teleorithm spelling and added TeleoTales with the same read-only connection, reporting, journal attribution and workspace capabilities. Preserve existing identifiers and connections.

## 1 Product vision and outcomes

Help the owner answer four questions quickly: What matters now? What should I do next? What have I learned? How am I progressing?

The product should reduce the effort of daily planning and reflection, make creative and professional commitments visible, and connect everyday activity to meaningful outcomes. It must avoid turning personal development into an obligation to produce every day.

### Target user and operating assumptions

- The MVP serves one private account owner with several areas of responsibility. Collaboration, public profiles, and organization accounts are outside MVP scope.
- The primary interaction is a brief daily visit from desktop or mobile, with a longer weekly review.
- Bit by Bit, Teleorithm and TeleoTales are separate channel workspaces using the same channel-management capabilities. They are user-created records, not hardcoded production entities.
- The owner controls their information. Employer-confidential information is excluded; professional records contain personal learning, public work, and sanitized accomplishments only.
- The initial timezone defaults to the device timezone and remains editable. Calendar dates follow the configured timezone.
- MVP is online-first. Installability and a useful offline notice are included; offline personal-data editing is deferred.

### Success measures

These are product targets to validate through owner testing, not existing results or compulsory behavior.

| Outcome | Initial target | Measurement |
| --- | --- | --- |
| Fast reflection | A short journal entry saved in 60 seconds or less | Timed usability task after onboarding |
| Clear daily focus | Find today's priorities in 10 seconds or less | Owner usability test |
| Reliable retention of work | No acknowledged save lost during failure tests | Persistence and recovery testing |
| Useful reviews | Complete a weekly review in 10 minutes or less | Owner feedback and timed trial |
| Sustainable engagement | Rest and missing entries are distinguishable and neutrally presented | Acceptance review of all calendar and reporting states |

Product-use telemetry is off by default. These targets can be evaluated manually without collecting journal content or introducing an analytics service.

## 2 Scope and prioritization

MVP means a usable end-to-end system, including operational safeguards. A module need not include every future capability to be present in MVP.

| Module | MVP must include | Later capability |
| --- | --- | --- |
| Dashboard | Today's focus, due milestones, recent journal, channel next actions, progress summary | Custom widget layouts and contextual suggestions |
| Annual calendar | Year selection, activity grid, filters, day detail, rest planning, keyboard access | Additional calendar layouts and richer scheduling |
| Journal | One entry per local date, optional prompts, editing, search, save status | Custom templates and offline editing |
| Channel management | Independent workspaces, content pipeline, planned dates, checklists, published links | Authorized YouTube sync and advanced channel analytics |
| Professional growth | Skills, learning activities, sanitized achievements, linked goals | Portfolio export and development-plan templates |
| Goals | Goals, milestones, actions, progress, pause and archive | Recurring plans and richer dependencies |
| Reporting | Date-filtered summaries, trends, metric definitions, accessible tables | Comparative reports and custom dashboards |
| Platform | Authentication, theme, timezone, PWA shell, export, deletion, backups | Notifications and cross-device offline synchronization |

Explicit MVP exclusions: AI coaching, automatic publishing, YouTube account integration, social sharing, team collaboration, billing, microservices, a general plugin marketplace, gamified penalties, and fitness or medical tracking.

## 3 Information architecture and screens

Desktop uses a restrained navigation rail or sidebar with a persistent quick-entry action. Mobile provides primary navigation and an accessible menu for secondary modules. Every module has a consistent page title, primary action, loading state, empty state, and recovery action.

| Screen | Primary contents and actions |
| --- | --- |
| Sign in and recovery | Authenticate, recover access, meaningful generic errors |
| First-run setup | Choose timezone, theme and start-of-week; optionally create goals and channel workspaces |
| Dashboard | Today, selected priorities, next actions, upcoming milestones, summary, quick journal |
| Calendar | Year picker, legend, module filter, activity grid, day-detail panel |
| Journal list | Date and text search, entry previews, create/open entry |
| Journal editor | Optional prompts, free text, tags, related goals, explicit save and save status |
| Goals list | Active, paused, completed, archived filters; create goal |
| Goal detail | Outcome, dates, progress method, milestones, linked actions and reflections |
| Channels overview | Workspace summaries and create/edit channel |
| Channel workspace | Board/list, status and date filters, next actions |
| Content detail | Idea, notes, checklist, target date, publication date, URL, linked goal |
| Growth overview | Skill focus, active learning, recent achievements |
| Growth detail | Skill or learning record, evidence links, notes, related goal |
| Reports | Date/module filters, explanatory metrics, charts, data tables |
| Settings | Profile, timezone, theme, week start, data export, deletion, session controls |

On small screens, the annual calendar supports an explicitly labeled horizontal scroller and an equivalent day list. Essential controls remain visible without horizontal page overflow.

## 4 Core functional requirements

### 4.1 Dashboard

- DASH-01: Show the current local date and a user-selected set of up to three focus actions. Priorities are selected manually in MVP.
- DASH-02: Surface incomplete actions and milestones due today or within the next seven days. Overdue items are labeled factually and can be rescheduled, completed, or dismissed from focus.
- DASH-03: Show whether today's journal exists and offer one-step access to its editor.
- DASH-04: Display the next planned content item for each active channel and selected goal progress.
- DASH-05: Empty accounts show clear setup actions without fabricated activity or example results.

### 4.2 Annual calendar

- CAL-01: Render every date in the selected year correctly, including leap days, year boundaries, and the chosen week start.
- CAL-02: Support a GitHub-style contribution grid. Color intensity represents recorded activity, not personal worth or an overall success score.
- CAL-03: Distinguish future dates, no recorded activity, recorded activity, and planned rest. A journal alone counts as recorded activity.
- CAL-04: Let the user mark or unmark a date as planned rest, including retrospectively. An activity on a rest day preserves both facts.
- CAL-05: Selecting a day opens its journal, completed actions, learning activity, and content publications, subject to module filters.
- CAL-06: A keyboard user can navigate dates and open day details. Accessible labels include date, activity count, and rest state. Information must not depend on color alone.
- CAL-07: Date navigation supports years before and after 2027 without code changes. Future dates permit planning but are excluded from retrospective metrics.

### 4.3 Daily journal and reflection

- JOUR-01: Maintain at most one journal entry per owner and local calendar date. Reopening a date edits its existing entry.
- JOUR-02: Provide optional prompts for focus, what happened, learning, and next steps alongside free text. No mood field or prompt is mandatory.
- JOUR-03: Support past entries, edits, tags, and optional goal links. Future dates open planning, not a completed retrospective entry.
- JOUR-04: Provide explicit Save plus debounced autosave while online. Show unsaved, saving, saved, and failed states; only server acknowledgment permits the saved state.
- JOUR-05: Preserve the current in-memory draft on network failure and allow retry. Warn before navigating away from unsaved changes. MVP does not promise recovery after closing the browser with an unsaved draft.
- JOUR-06: Search the owner's saved entries by text, date range, and tags. Empty results offer filter reset.
- JOUR-07: Deleting an entry requires confirmation. Reports and calendar counts update after deletion; the confirmation explains backup retention.

### 4.4 Goals, milestones, and actions

- GOAL-01: Create a goal with title, desired outcome, optional category, optional start/target dates, and progress method.
- GOAL-02: Support not started, active, paused, completed, and archived states. Pausing or archiving preserves history and removes the goal from active focus.
- GOAL-03: A goal contains independently completable milestones and small actions, optionally due on specific dates. An action can also exist without a goal.
- GOAL-04: MVP progress methods are manual percentage or completed-milestone percentage. The selected method and inputs are visible. No milestones means progress is unavailable, not 100%.
- GOAL-05: Completing a goal is an explicit action; reaching 100% does not silently change its state. Reopening is supported.
- GOAL-06: Changes to due dates do not count as failed attempts. Overdue goals support rescheduling and pausing.
- GOAL-07: Linking a record to a goal does not duplicate that record's activity. Removing a link preserves both records.

### 4.5 Channel workspaces

- CHAN-01: Create, rename, archive, and switch between independent channel workspaces. Bit by Bit, Teleorithm and TeleoTales can be created during setup.
- CHAN-02: Every content item belongs to exactly one channel and has a title and pipeline status. Optional fields include concept, audience, format, script notes, checklist, target publication date, actual publication date, public URL, and related goal.
- CHAN-03: Default stages are Idea, Research, Script, Recording, Editing, Scheduled, Published, and Archived. Moves may skip or reverse stages; a keyboard-accessible status control accompanies any drag-and-drop board.
- CHAN-04: Planned publication dates can change without penalty. Published state requires an actual publication date; a URL is optional. Future actual publication dates are invalid.
- CHAN-05: Published counts derive from publication records rather than every status change. Reverting Published removes the item from current publication totals while retaining change metadata.
- CHAN-06: MVP tracks production and published output only. Subscriber, view, and engagement metrics are unavailable unless a later manual-snapshot or authorized integration feature is implemented.
- CHAN-07: Archive preserves content history. Destructive channel deletion requires a clear dependent-record warning and confirmation.

### 4.6 Professional growth

- GROW-01: Maintain skill areas with a current self-assessment, desired outcome, and optional goal links. Assessments are explicitly subjective.
- GROW-02: Record learning activities with title, date, optional duration, notes, public resource URL, and completion state.
- GROW-03: Record personal achievements with date, summary, skill links, and optional public evidence.
- GROW-04: Entry forms remind the owner to omit confidential employer information. No employer-system integration or document upload is included in MVP.
- GROW-05: Display learning history and active development goals without claiming that time spent equals proficiency.

### 4.7 Analytics and reporting

- REP-01: Filter reports by inclusive date range and module. Default to the current month through today; offer week and year presets.
- REP-02: Show journal coverage, recorded active days, planned rest, completed milestones/actions, published items by channel, and recorded learning duration.
- REP-03: Expose metric definitions, denominator, and reporting period near the report. Missing measurements remain unavailable; recorded zero is a valid value.
- REP-04: Charts have readable legends and equivalent tables. Incomplete periods must be labeled; MVP makes no automatic period-comparison claims.
- REP-05: Reports recompute from underlying records after edits or deletions and remain consistent with calendar details.

### 4.8 Settings and data ownership

- SET-01: Support light, dark, and system themes; persist the owner's preference.
- SET-02: Allow timezone and week-start changes with a preview of the effect on future date attribution. Existing date-only journal and planning records retain their dates.
- SET-03: Export all owner data as versioned JSON with relationships and ISO dates; export report tables as CSV with safe handling of spreadsheet formula prefixes. Import is deferred and must not be implied by export availability.
- SET-04: Account deletion requires reauthentication and explicit confirmation, invalidates sessions, and removes live personal data. The policy must disclose how long encrypted backups may retain deleted records.
- SET-05: Sign-out clears private client caches. Sensitive records must not remain available in the PWA after sign-out.

## 5 Calendar and metric semantics

One activity event is produced by a saved journal date, an action completion, a milestone completion, a completed learning record, or a content publication. Goal completion and achievement notes are visible context but do not add activity counts in MVP. Repeated edits do not create extra events. Each event has a stable source identity; reversing or deleting its source removes its contribution.

The unfiltered heatmap counts eligible events per day: 0, 1, 2–3, 4–5, and 6 or more. These are display bands, not targets. Filters count only selected event types. Rest has an independent visual marker, including when activity is present.

| Metric | Definition |
| --- | --- |
| Active days | Number of elapsed dates with at least one eligible event |
| Planned rest days | Elapsed dates marked as rest within the selected range |
| Journal coverage | Elapsed dates with an entry divided by all elapsed dates in range; show numerator and denominator and never label uncovered dates as failures |
| Planned-day activity coverage | Active non-rest dates divided by elapsed non-rest dates; optional secondary metric, unavailable when denominator is zero |
| Milestone goal progress | Completed milestones divided by all current milestones for that goal |
| Learning duration | Sum of explicitly recorded durations on completed learning records; missing durations are excluded and disclosed |
| Published output | Distinct currently published content items by actual publication date and channel |

No streaks, punitive alerts, negative points, or automatic failure states are included. Rest days do not reduce planned-day activity coverage. A missing entry means unknown activity, not an unsuccessful day. Reports before the account's tracking start date are excluded by default; backdated data can extend that start date explicitly.

Journal dates and planned due dates are date-only values. Technical timestamps are stored in UTC. Event records retain an attributed local date and timezone at recording; later timezone changes do not silently move historical activity. Users can correct an event date explicitly.

## 6 Principal user flows

### First use

Sign in → confirm timezone and display preferences → optionally create a goal and channel workspaces → dashboard. All setup steps except account access are skippable and revisitable. An empty dashboard explains the next available action.

### Daily planning and reflection

Open dashboard → choose up to three focus actions → complete or reschedule work → open today's journal → write any amount → receive server-confirmed save → see updated calendar. A blank entry is not saved as activity; deleting all text requires confirmation to remove the existing entry.

### Weekly review

Open reports for the week → inspect completed work and rest days → open relevant calendar dates → review reflections → adjust goals and next actions. A partial week is labeled. Nothing is automatically marked failed.

### Create and pursue a goal

Create an outcome → choose progress method → add milestones and actions → select a daily action → record completion → review progress → explicitly complete, pause, or reschedule the goal.

### Publish a channel item

Choose channel → capture idea → advance through relevant stages → set target date → mark Published with actual date → optionally add public URL → view publication on calendar and report. Changing channels in the UI must never move an item between workspaces implicitly.

### Record professional development

Select skill → add learning activity or sanitized achievement → optionally link goal → save → review history and recorded learning duration.

### Recover from interrupted save

Edit entry → connection fails → unsaved warning remains → reconnect and retry → resolve a version conflict if another device changed the record → save confirmed. Neither conflicting version may be silently overwritten.

### Export or delete

Settings → choose export → download an owner-only package. For deletion: view consequences → reauthenticate → confirm → revoke access and remove live data → show completion. A failed deletion must show a recoverable status, never a false success.

## 7 Non-functional requirements

Targets apply to a representative production-like environment and realistic test data; establish the exact benchmark device and hosting profile before implementation.

| Area | Requirement and verification |
| --- | --- |
| Responsiveness | Support 360 px mobile through large desktop widths, portrait/landscape, and 200% zoom; verify core flows without clipped controls |
| Accessibility | Target WCAG 2.2 AA; keyboard navigation, visible focus, semantic labels, adequate contrast, non-color status, accessible dialogs; combine automated checks with manual keyboard and screen-reader testing |
| Performance | Target p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 on an agreed mobile profile; ordinary API reads/writes p95 ≤500 ms excluding network, exports, and cold starts |
| Scale | Validate with 10 years of daily journals, 20,000 actions, and 5,000 content items using synthetic data; paginate lists and aggregate calendar data server-side |
| Security | HTTPS, server-side authorization for every owner record, protected session cookies, CSRF protection where applicable, rate-limited authentication and recovery, safe rendering of user text |
| Privacy | No public records by default; no journal or note content in logs, analytics, URLs, or error reports; no third-party tracking by default |
| Data protection | Encrypt production storage and backups through the hosting platform; store secrets outside source control; least-privilege database access |
| Integrity | Transactions for related writes, server validation, unique owner/date journal constraint, optimistic concurrency and duplicate-request protection |
| Reliability | Target 99.5% monthly service availability excluding declared maintenance; clearly surface failed operations and support retry |
| Recovery | Proposed daily encrypted backup, recovery point ≤24 hours, recovery time ≤8 hours; prove restore before release and periodically afterward; proposed backup retention 30 days |
| Maintainability | Feature-based modules, shared UI primitives, documented boundaries, migrations in version control, consistent formatting and focused automated tests |
| PWA | Installable app shell, update notification, offline notice; cache static assets only in MVP and bypass authenticated API responses |
| Motion | Respect reduced-motion preferences; animations communicate state without delaying actions |
| Compatibility | Test current stable Chrome, Edge, Firefox and Safari plus Android Chrome and iOS Safari at release; install capabilities may vary and need fallback instructions |

Input length limits, supported date ranges, and export size limits must be specified in the API contract before implementation and communicated through validation. User-entered content is plain text in MVP; avoid unsafe HTML and unnecessary rich-text complexity.

## 8 Proposed architecture

### Application shape

Use an Angular frontend, one ASP.NET Core Web API deployment, and one SQL Server database accessed through Entity Framework Core. Organize backend and frontend by product capability inside a modular monolith. This keeps deployment and transactional consistency simple while preserving boundaries for future fitness and wellbeing modules.

The preferred Angular 20 baseline is recorded as a user preference, not an approved production version. Before implementation, verify its support window and select a supported Angular, .NET, EF Core, SQL Server, Tailwind CSS, and Chart.js combination. No version compatibility or current support claim is made by this PRD.

### Frontend responsibilities

- Feature routes for dashboard, calendar, journal, goals, channels, growth, reports, and settings.
- Lazy-load substantial feature screens; use typed API models, reactive forms, and a small shared component system.
- Tailwind CSS expresses reusable design tokens and responsive layouts. Chart.js renders reports alongside accessible tables.
- Keep local UI state near its feature; introduce a global state library only when a demonstrated cross-feature need warrants it.
- The API owns business validation and calculated metrics. Client checks provide immediate feedback without replacing server checks.

### Backend responsibilities

- Thin HTTP endpoints delegate use cases to feature services; EF Core handles persistence with explicit ownership filters and constraints.
- Shared platform services cover identity, clock/timezone handling, auditing metadata, export, and errors.
- Use a consistent error contract, pagination, validation responses, and version/concurrency tokens. Generate and maintain an OpenAPI contract.
- Use relational queries for MVP reports; avoid an event bus, distributed cache, warehouse, and separate analytics service until justified.
- A common activity projection maps module records to calendar events. Prefer a derived query initially; any later cached projection must support deterministic rebuilds.

### Identity and deployment decision

Propose a private authenticated web application served under one origin with a mature identity implementation and secure cookie sessions. Do not build custom password cryptography or store long-lived credentials in browser storage. Choose managed identity versus ASP.NET Core Identity before implementation, based on hosting, cost, and recovery needs. Public self-registration is unnecessary for the single-owner MVP.

Hosting remains undecided. Select a provider that supports the chosen .NET version, SQL Server, HTTPS, secret storage, encrypted backups, and practical restoration. Document cost and operational responsibility before launch.

### Core data model

| Entity | Key responsibility and relationships |
| --- | --- |
| Owner and Preferences | Identity reference, timezone, theme, week start, tracking start date |
| JournalEntry | Owner, unique local date, text/prompt values, tags, version, timestamps |
| DayPlan | Unique owner/date, rest flag, selected focus actions |
| Goal | Outcome, state, dates, progress method, optional manual progress |
| Milestone | Parent goal, title, completion state and date |
| ActionItem | Optional goal/milestone, title, due date, completion state and date |
| Channel | Owner-defined name, optional public URL, archive state |
| ContentItem | Channel, stage, planning fields, publication date and URL |
| ChecklistItem | Content item, description, completion state, order |
| Skill | Personal skill area and subjective assessment |
| LearningActivity | Date, optional duration, skill links, completion state |
| Achievement | Date, sanitized summary, optional public evidence |
| GoalLink | Explicit supported relationships from journal, content, and growth records |

All personal records are scoped to an owner and carry appropriate creation/update metadata. Enforce foreign keys and intentional delete behavior. Archiving goals/channels preserves related records; deleting a goal should detach optional links without deleting journals or learning history. Any destructive cascade requires an explicit preview. Avoid a generic entity-attribute-value model or arbitrary plugin execution.

### Important trade-offs

- Online-first avoids synchronization complexity, but saving requires connectivity and unsaved drafts cannot survive every browser interruption.
- A modular monolith reduces deployment overhead, but boundaries need review to prevent tightly coupled features.
- Relationally derived reports favor correctness and simplicity; performance should be measured before adding materialized summaries.
- Plain-text journaling lowers editing and security complexity, with rich formatting deferred.
- Manual channel planning avoids external authorization and API dependencies; automated audience analytics are deferred.
- Export provides data portability, but encrypted-at-rest hosting is not end-to-end encryption. Server operators can technically access plaintext; document the chosen hosting trust boundary.

## 9 MVP acceptance criteria

The following scenarios are release gates in addition to the individual requirements above.

| ID | Scenario and expected result |
| --- | --- |
| AC-01 | Given a new owner, completing or skipping optional setup opens a usable empty dashboard with no fabricated records |
| AC-02 | Given two saves for the same journal date, exactly one entry exists; concurrent conflicting edits produce a conflict response and recovery UI |
| AC-03 | Given a network failure while saving, the UI never says Saved, retains the open draft, and successfully retries after recovery |
| AC-04 | Given a leap year or year crossing, every valid day appears once and day details open the correct local date |
| AC-05 | Given rest with no activity, the calendar shows rest; given rest with activity, it shows both; neither produces failure messaging |
| AC-06 | Given a range containing only rest days, planned-day coverage is unavailable with an explanation and no divide-by-zero error |
| AC-07 | Given a milestone-based goal with three of four milestones complete, progress is 75%; an explicit completion action remains necessary |
| AC-08 | Given an item in Bit by Bit, filtering Teleorithm does not display it; publishing once contributes exactly once to the correct channel/date |
| AC-09 | Given a learning record without duration, it appears in history and does not manufacture a zero-minute measurement |
| AC-10 | Given a journal edit, completion reversal, or deletion, calendar and report aggregates reflect the current records after refresh |
| AC-11 | Given a timezone change, existing journal dates remain unchanged and newly recorded events use the new timezone |
| AC-12 | Given an unauthenticated request or another owner's identifier in a test fixture, the API exposes no private data; server authorization is tested independently of UI routing |
| AC-13 | Given exported data, every supported record and relationship is represented; CSV values cannot execute formulas when opened in common spreadsheet tools |
| AC-14 | Given confirmed account deletion, active sessions cease working and live records are removed; backup retention is disclosed and restore procedures prevent deleted data reappearing |
| AC-15 | Given keyboard-only use, the owner can journal, select a date, change a content stage, and complete an action; charts have table equivalents |
| AC-16 | Given 360 px width, dark mode, reduced motion, or 200% zoom, core controls remain readable and operable |
| AC-17 | Given an installed PWA without a connection, it shows an offline explanation and does not claim edits were saved; sign-out removes private cached state |
| AC-18 | Given a database backup, a restore rehearsal meets recovery targets and restores record relationships correctly |
| AC-19 | Given representative load and data volume, agreed performance targets pass; failed targets are resolved or explicitly revised before release |

Verification combines unit tests for calculations/date rules, integration tests against SQL Server for persistence/ownership/concurrency, and end-to-end tests for core flows. Add manual accessibility, mobile, privacy, and restore checks. Do not use real private journals or confidential work material as fixtures.

## 10 Development roadmap

Sequence is dependency-based; calendar commitments should follow effort estimates and owner availability.

| Phase | Deliverables | Exit condition |
| --- | --- | --- |
| 0 Requirements and architecture | Review this PRD; resolve identity/hosting/version decisions; approve data model, metric rules, API conventions, and screen wireframes | Requirements and architecture established; implementation may begin |
| 1 Foundation | Authenticated app shell, design system, theme, responsive navigation, database migrations, CI, settings, operational baseline | Owner can sign in securely; empty app works across devices |
| 2 Daily execution | Goals, milestones/actions, journal, rest planning, annual calendar, dashboard | Daily planning and reflection flows pass acceptance checks |
| 3 Creative and professional work | Channel pipeline, growth records, cross-module goal links | Independent channel and growth flows work end to end |
| 4 MVP release | Reporting, export/deletion, PWA shell, accessibility and performance work, backup/restore verification | All MVP release gates pass and owner accepts the product |
| 5 Refinement | Search refinements, templates, optional recurring actions, reminders, review improvements | Owner feedback validates priorities; notifications remain opt-in |
| 6 Integrations | Authorized YouTube synchronization, manual metric snapshots if useful, richer analytics | Consent, credential storage, quotas, provenance, and stale-data behavior defined |
| 7 Expansion | Optional fitness and wellbeing modules, offline editing, deeper planning | Each capability has its own reviewed requirements and privacy model |

Fitness and wellbeing should emphasize chosen routines, rest, and reflection. They must not introduce punitive tracking, body-comparison features, or medical claims. New modules should reuse goals, calendar projection, navigation, and permissions without forcing unrelated fields into existing records.

## 11 Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Too many modules delay daily usefulness | Deliver the daily execution flow before advanced integrations and reports |
| Tracking becomes burdensome | Optional prompts, fast entry, neutral gaps, pause/reschedule actions, no streak penalties |
| Inconsistent progress calculations | Central definitions, one authoritative calculation path, fixture-based tests |
| Data leakage from personal notes | Owner authorization, safe logs, private caching policy, secret management, tested export/deletion |
| Silent conflicting saves | Version tokens, explicit conflict recovery, server-acknowledged saved state |
| Technology support expires during development | Verify support windows before locking versions and plan routine upgrades |
| Hosting or backup operations become neglected | Document ownership, cost, monitoring, restore procedure, and recovery rehearsals |
| Scope grows through “extensibility” | Add feature boundaries now; defer generic frameworks until a concrete need exists |

## 12 Decisions required before implementation

The following proposed defaults make the draft reviewable without implying approval.

| Decision | Proposed default | Why it matters |
| --- | --- | --- |
| Audience | One private owner, no public registration | Determines identity and authorization scope |
| Availability | Internet-accessible authenticated deployment | Determines hosting and security operations |
| Identity | Mature identity provider or ASP.NET Core Identity, chosen with hosting | Determines recovery, sessions, and ongoing maintenance |
| Runtime versions | Verify preferred Angular 20 against supported alternatives; choose compatible supported .NET/EF versions | Avoids committing to an unsupported release |
| Offline behavior | App shell and offline notice only | Avoids promising unimplemented synchronization |
| Journal structure | Optional prompts plus plain text; one entry per date | Keeps daily capture fast |
| Progress | Manual or milestone-based; neutral calendar coverage | Makes reports understandable and sustainable |
| Recovery | Daily backups, 30-day retention, 24-hour RPO, 8-hour RTO | Must fit hosting capability, privacy expectations, and budget |
| Hosting budget | To be established before provider selection | Prevents unreviewed operating expense |

Phase 0 should produce a short architecture decision record for identity/deployment, selected versions, date semantics, and offline behavior; a reviewed relational schema; API conventions; and wireframes for dashboard, journal, calendar, and channel workspace. These are design artifacts, not application implementation.

## 13 Documentation and release definition

Keep this PRD, architecture decisions, setup instructions, environment-variable inventory without secret values, API contract, migration instructions, test guide, and backup/restore runbook in version control. Record meaningful scope changes and why they were accepted.

MVP is complete when all required modules are usable with real owner-entered data, acceptance criteria pass, privacy and recovery behavior are demonstrated, documentation supports operating the application, and the owner accepts the release. A working interface with mock data alone does not meet completion.
