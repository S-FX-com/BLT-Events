# Changelog

All notable changes to BLT Events. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

### Added

- **Fallback image** (Settings > General): choose one image from the media library and it is used on the grid and list for every event without a featured image, so cards no longer look empty. It applies straight away to all existing and future events, never overrides an event's own featured image, and can be changed or removed at any time.

### Fixed

- **Grid card date badge** was clipped by the card and unreadable. It now sits in the top-right corner of the card image with proper spacing, and fades in smoothly on hover or keyboard focus (always visible on touch screens, and for cards without an image).

## 2.5.0

### Added

- **Stripe transactions now carry the event and tickets.** Each payment is sent to Stripe with a description like `Annual Conference — 2 × Member, 1 × Guest`, plus `event_name` and `tickets` metadata, so a payment can be matched to its event straight from the Stripe dashboard. Filter the text with `blt_events_stripe_description`.
- **Label Past Stripe Payments** (Settings > Payments): adds the same description and metadata (including the registration ID) to payments that were already sent to Stripe without one. It works through them in small batches with a progress bar, skips payments that already have a description unless "Replace existing descriptions" is on, and is safe to re-run.

## 2.4.12

### Changed

- Speakers in the event card no longer show a bio preview, only a "Read full bio" link that opens the bio in its dialog, so an event with several speakers keeps a compact card. The link now shows for every speaker with a bio.

## 2.4.11

### Added

- **Read full bio**: when a speaker's bio is cut off by the four-line clamp in the event card, a "Read full bio" link appears under it and opens the whole bio in a dialog with the speaker's photo, name and role. Short bios that fit don't show the link.

## 2.4.9

### Fixed

- Speaker bios entered in the event editor (or mapped from a connected speaker CPT) show again on the single event page, under the speaker's role and clamped to four lines in the event card. They were dropped when the page was rebuilt to the Bricks layout.

## 2.4.8

### Added

- **Page builder dynamic tags** (Bricks Builder): `{blt_event_date}` prints the event's start date, and `{blt_event_location}` prints the full address of an in-person event but only `Online` or `Hybrid` for those event types, so a long join URL can't overflow the element. Both appear under a **BLT Events** group in the dynamic data picker.

## 2.4.7

### Added

- **External Registration URL**: an optional field on the event editor's Registration box. When set, the single event's Register button links straight to it, the plugin's own registration panel/form and price info row are hidden, and the Registration Open toggle still controls whether registration shows as open or closed.

### Fixed

- Names and other text containing non-ASCII characters (e.g. `Agustín`) were corrupted to escaped unicode (`Agustu00edn`) after saving an event, across every JSON-encoded meta field (event days, ticket types, agenda, presenters, group discount, meeting room, and legacy-event migration data).
- Event Calendar List Display: the Previous/Next pagination buttons no longer go stale after an AJAX page change — Next correctly disables at the last page, and Previous now works at all.
- The Event Category taxonomy is now publicly queryable, so it can be targeted by a theme or page builder's own taxonomy archive template.

### Changed

- Event Calendar List Display's date-range dropdown now defaults to "All Upcoming Events" (paged using the shortcode's own Maximum Events setting), alongside "Events Today", "Events This Week" and "Events This Month".
- Event Calendar List Display: rows get a minimum height on larger screens, expand to full width with no reserved image column when an event has no featured image, drop the featured image's fixed aspect ratio, and use a transparent top border plus a consistent 0.3s transition on every hover-state change; the Featured chip's styling was refined, the hover underline moved from the location to the title, and the event-card hover shadow was removed.
- "Registration Closed" notice no longer has a max-width, uses the small border-radius token, and balances its message text.
- Single event description: bold text now reads in a neutral color, while a link inside bold text keeps its own link styling.

## 2.4.6

### Added

- **Events admin list table**: a Status column (solid "Upcoming"/"Expired" badge), plus Event Categories, Type and Status filter dropdowns. The native "All dates" dropdown now filters — and the list sorts — by the event's own start date instead of the post's publish date, and the default sort (no column explicitly clicked) is soonest-upcoming-first.
- **SureCart checkout**: ticket types sync to real, published SureCart products and prices automatically. A "SureCart ticket sync failed" notice on the event edit screen surfaces the actual API error for hosts without server or debug-log access. Removing or trashing a ticket type archives (never deletes) its SureCart product and price.
- **Event Calendar List Display** restyled to match the approved Bricks Builder design: toolbar, range dropdown, search field, month headers and event rows, with full mobile layout parity.

### Fixed

- SureCart checkout never actually completed a sync: prices were sent unwrapped (SureCart's API requires every resource nested under a key named after it), referenced the product under the wrong field name (`product` instead of `product_id`), and included a `currency` field SureCart's API rejects outright (a price always takes the connected account's own currency).
- A ticket type's SureCart product could be silently reused for an unrelated, later ticket type at the same list position after the original was deleted — array position was the only identity a ticket type had. Sync now verifies a stored product ID still exists before trusting it.
- New paid ticket types created their SureCart product as a Draft, so checkout failed until it was manually published.
- Sale Start/End Date silently auto-filled from the event's own date when there was exactly one ticket type, contradicting the "leave blank to keep on sale whenever registration is open" hint text.
- A new event's Ticket Types box defaulted to a "General Admission, $0" row instead of the actual empty state.
- Currency Display's "Show currency symbol" and "Show currency code" toggles could both be switched on (or both off) at once; exactly one is now enforced.
- The Settings screen's unsaved-changes warning stayed stuck after reverting a field to its saved value, instead of clearing once the form matched its original state again.
- Several places where a theme's own default styling silently overrode this plugin's (registration/checkout paragraph margins, ticket quantity input margin and border, a disabled checkout button's text color changing on hover) due to a specificity mismatch.

### Changed

- Heading weight standardized across the plugin: only `<h1>` may be 700; `<h2>`–`<h6>` are 600 (two intentional exceptions kept at 700: the calendar list's event title, the ticket selection heading).
- SureCart/FluentCart checkout buttons now use the same `.blt-reg__btn--primary` style as the rest of the registration flow, instead of the older `.blt-submit-btn` look.
- "Define ticket types…" help text updated to reflect that a free event no longer needs a ticket type at all (it uses the plain RSVP flow).
- Token scale extended: `--blt-e-space-xl`/`-xxl`, `--blt-e-section-space-*`, `--blt-e-section-padding-x`, `--blt-e-gutter`, and Skeleton-mode background/border tints for the success/danger/warning status colors, for parity with the already-remapped foreground colors.

## 2.4.5

### Fixed

- **Release zip missing the update checker's vendor folder.** The build's `--exclude 'vendor'` matched at any depth, silently stripping `includes/lib/plugin-update-checker/vendor/` along with the intended root-level dev dependency folder. Anchored to the root with `--exclude '/vendor'`.
- **Settings notices jumped to the top of the page after a delay.** Missing `.wp-header-end` marker on the Settings screen; WordPress now positions notices right after the page header like every other admin screen.
- **Free events with a $0 ticket type could be routed to an unconfigured payment processor.** Routing now checks whether any ticket actually has a price, not just whether ticket rows exist.
- **A cancelled/refunded/trashed registration's checked-in attendees could push the check-in percentage over 100%.** `count_checked_in()` now applies the same seat-holding-status filter as the attendee total it's shown as a percentage of.
- A duplicate-registration check now also excludes trashed registrations, so a legitimately re-registering attendee isn't blocked by their own trashed row.

### Added

- **Registrations Trash.** Registrations can be moved to Trash, restored, or permanently deleted from the Registrations screen, matching WordPress's native post-trash pattern (status views with counts, context-aware bulk actions, per-row actions). New hooks `blt_registration_trashed`, `blt_registration_restored`, `blt_registration_deleted`, and filter `blt_events_registration_bulk_actions_trash`.
- **Reactive Appearance settings.** Switching styling mode, or editing the primary colour/radius, now updates the live preview immediately and triggers the native "unsaved changes" browser warning if you navigate away without saving.
- **Drag-to-reorder** for Agenda, Presenters and Sponsors in the event editor, with a consistent handle across all three.
- Semantic HTML pass on the single event page: the event wrapper is now an `<article>`, and the Registration section is a properly labelled `<section>` matching its siblings (Agenda, Sponsors, Location).

### Changed

- Single Event Display and the registration checkout were audited against Automatic.css: type scale, spacing scale and corner radii now use ACSS's own values in Skeleton mode (and as Styled mode's defaults), instead of independently-tuned approximations. Fixes several places where a framework default was unexpectedly overriding this plugin's own styling due to a specificity mismatch (`<section>` padding, the checkout's submit button, paragraph margins).
- `--blt-e-content-width` default changed from 960px to 1350px to match Automatic.css's own default content width.

## 2.4.4

### Changed

- **Event editor layout.** The main column now reads Event Details, Event Description, Event Type, Registration Configuration, Ticket Types, then everything else. The content editor sits in its own **Event Description** card. Each user's saved drag-and-drop box order is cleared once so the new order shows; boxes can be rearranged again afterwards.
- **No Excerpt box.** Events no longer support excerpts. Excerpts saved on existing events are still stored and still shown in listings and structured data, but can no longer be edited.
- **Registration is a three-step checkout** (Stripe and free events): Registration (ticket table with per-row and running totals), Attendee details (a card per attendee with the ticket type, price and a "Remove attendee" action, beside an event summary), and Review & payment (ticket and attendee summaries with edit links, then the card form). When the order total is zero the payment step is skipped and the order completes from Attendee details. Events without ticket types open straight on the details step.
- The Stripe card is collected as separate cardholder name, card number, expiry and CVC fields. Theme overrides that still print `#blt-card-element` keep the single combined field.
- Tickets whose sale window has closed or not yet opened are listed disabled ("Sales ended", "On sale …") instead of being hidden. Remove them with `blt_events_registration_ticket_rows`.
- Additional attendees are asked for first and last name (joined into the attendee name) instead of a single full-name field.
- The checkout summary includes the event's group discount, so the total shown matches what is charged.
- `templates/registration/form.php` and `attendee.php` were rewritten. Theme overrides of them need updating to the new markup.

- **Event page redesigned** to the new layout: the featured image at 16:9 with rounded corners and a "Back to events" button over it; category chips, title, description (715px measure), an **Agenda** accordion (one item per session, time as the title, first item open), **Sponsors** and a **Location** map in the main column, with a divider above each section; and one sticky event card beside them, lifted over the hero image, holding the date box, event facts (time, venue, online attendance and join link, price, add-to-calendar links), the speakers and the register button. Below 992px the card moves up under the title.
- The card only overlaps the hero when a featured image is shown (the old sidebar overlapped even without one).
- The register button in the card points at the form itself when the form is placed inside the description.
- Presenters are titled "Speakers" on the event page and show photo, name and role; bios are no longer printed there.
- The four `blt_events_single_*` actions still fire; `blt_events_single_before_sidebar` and `blt_events_single_sidebar` now run inside the event card.
- New design tokens for the event page (`--blt-e-space-xs/s/m`, `--blt-e-content-gap`, `--blt-e-grid-gap`, `--blt-e-section-space-m`, `--blt-e-text-s/m/l`, `--blt-e-radius-xs`, `--blt-e-neutral*`, `--blt-e-divider`, `--blt-e-chip-*`, `--blt-e-prose-width`, `--blt-e-sponsor-*`). Skeleton mode maps them to the matching Automatic.css variables, and Settings > Appearance > Corner radius now reaches the event card, hero and buttons.
- Theme overrides of `single-event.php` or of the `single/` parts need reviewing: every part name still resolves, but `address.php` is now the main-column Location section, `virtual.php` renders inside the card's facts list, and `datebox.php` / `cta.php` no longer print their own cards. New parts: `single/info.php`, `single/excerpt.php`, `single/sponsors.php`.

### Added

- **Sponsors.** A new Sponsors box in the event editor: pick logos from the media library, drag to reorder, optionally link each to the sponsor's site. They show as square tiles under the agenda; a logo without a link opens larger in a lightbox. Filter with `blt_events_sponsors`.
- **Log in for Member Rates.** Logged-out visitors see a prompt, and locked "Members only" rows, when a role-restricted ticket type is on sale; logging in returns them to the form. SureCart and FluentCart checkouts show the prompt too. Filter the link with `blt_events_member_login_url`.
- New templates `registration/summary.php` and `registration/member-login.php`; new filters `blt_events_registration_ticket_rows`, `blt_events_member_login_url`, `blt_events_registration_summary` and `blt_events_registration_help_email`.
- The "Need help?" box in the checkout shows the Reply-To (or From) address from Settings > Emails, and is hidden when neither is set.

## 2.4.0

### Fixed

- **Stripe: a PaymentIntent could confirm more than one registration.** The confirm endpoint now refuses an intent that already produced a registration and returns the existing one, so a single payment can never be replayed with different attendee details.
- **Stripe: payments could complete without a registration.** The submitted form is stashed against the intent; if the browser never returns, the `payment_intent.succeeded` webhook creates the registration from the stash. Paid orders that still cannot be turned into a registration fire `blt_events_payment_orphaned`.
- **Free registration on paid events.** Submitting the direct-registration endpoint without ticket quantities on an event that sells tickets used to create a confirmed free registration. Events with ticket types now require a selection, and the endpoint refuses any total above zero.
- **Manual confirmation sent nothing.** Every status change goes through `update_status()`, which fires `blt_registration_confirmed` / `blt_registration_cancelled` / `blt_registration_refunded` exactly once per transition. Confirming from the Registrations screen or the REST API now sends the confirmation email, tags the FluentCRM contact and cross-registers attendees into meeting rooms.
- **Calendar invites and Google Calendar links were off by the site's UTC offset.** All date math uses the site timezone.
- **Rate limit behind Cloudflare / proxies.** The client IP is read from forwarding headers (filterable), and a per-email limit was added, so one busy site no longer locks everyone out after ten registrations.
- **Refunded registrations no longer count towards capacity**; refunded and cancelled emails may register again.
- Admin styles loaded on other BLT plugins' screens because of a `blt-` prefix match.
- Database, roles and cron are installed or upgraded on sites updated without re-activation (`BLT_EVENTS_DB_VERSION`).
- Coupon validation is rate-limited.

### Added

- **Reminder emails** (24 hours and 1 hour before) are actually sent, by a WP-Cron task every 15 minutes, once per event, with per-reminder toggles.
- **Email overhaul.** From name / address / Reply-To, admin notification of new registrations, pending-approval emails, optional branded HTML wrapper (overridable template), formatted dates in placeholders, and new placeholders (`{tickets}`, `{total}`, `{ics_url}`, `{event_online_url}`, `{site_name}`, ...). Every email passes through filters for recipient, subject, body, headers and attachments.
- **Multi-attendee details.** Per event, collect name/email/phone (filterable) for each additional ticket; attendee rows are stored per seat with their ticket type.
- **Fieldset builder:** new field types (radio, checkbox group, country, hidden, text block), validation rules (length, pattern, min/max, custom message), conditional logic (show a field when another has a value), default values and help text, presets for new fieldsets, duplicate, set default. Server-side and client-side enforcement.
- **Templates.** All front-end HTML lives in `templates/` and can be overridden from `your-theme/blt-events/`.
- **Blocks.** "Events Calendar" and "Event Registration Form" blocks (server-rendered wrappers of the shortcodes) with inspector controls.
- **Event archive.** `/event/` and category archives are rendered by the plugin (classic template or a registered block template), redirected to the Events page, or left to the theme.
- **Structured data.** schema.org `Event` JSON-LD on single event pages.
- **REST.** Event meta is registered for the REST API and a computed `blt_event` field exposes formatted data.
- **Roles.** The event post type has its own capabilities; an "Event Manager" role bundles them with the plugin's screens.
- **Exports.** Attendees CSV (one row per seat), fieldset columns in the registrations CSV, filters for columns and rows.
- **Featured events**: `featured="yes"` on the shortcode/block, badge in listings.
- "Add to calendar" links on the event page; `uninstall.php` with an opt-in data purge; multisite activation; PHPUnit tests, phpcs config and CI; a POT file and translatable JavaScript.

### Changed

- The default fieldset on **new installs** is generic (name, email, phone) and links to the site's privacy policy. Existing fieldsets are untouched.
- Prices show the `$` symbol by default when the setting was never saved.
- On **new installs** the plugin does not print its own H1 on event pages (themes already do) and renders the event archive itself. **Upgrades keep the previous behaviour**; switch these on under Settings > Appearance and Settings > General. Likewise reminders, admin notifications and the HTML email wrapper are on for new installs and off on upgrades until enabled.
- `BLT_Events_Registrations::send_confirmation_email()` is deprecated in favour of `BLT_Events_Emails::send()`.
- Plugin headers declare `Requires at least`, `Requires PHP`, `Domain Path` and `Update URI`.

## 2.3.x

See the GitHub releases for earlier history.
