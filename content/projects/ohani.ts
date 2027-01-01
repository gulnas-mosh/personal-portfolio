// Ohani, a client project by Tomoji, built at Generate (Northeastern). Case-study template.
// Anything marked DRAFT is Claude's wording from the design phase, to be replaced by Gulnas's own.

export type Page = { src: string; alt: string; lead: string; rest: string };
export type Screen = { src: string; alt: string; width: number; height: number };

export const ohani = {
  slug: "ohani",
  title: "Ohani",
  // Header shows the wordmark only. Tomoji appears as "client" in meta, never in the header.
  // Exported from Figma (file FLwpB0RQPfmo21OoWps4u0, node 1:103021), unedited; rendered pure white with a CSS mask.
  logo: { src: "/projects/ohani/wordmark.svg", width: 377.715, height: 128 },
  cover: {
    screens: [
      { src: "/projects/ohani/cover-creator-dashboard.jpg", alt: "Ohani creator dashboard showing monthly earnings, notifications and assignments", width: 1800, height: 1200 },
      { src: "/projects/ohani/cover-company-dashboard.jpg", alt: "Ohani company dashboard showing spend, performance and live campaigns", width: 1800, height: 1346 },
    ] as Screen[],
  },
  meta: {
    client: "Tomoji",
    studio: "Generate, Northeastern",
    team: "10 engineers",
    season: "Fall 2026",
    role: "Software engineer",
    focus: "Stripe payouts and disputes",
    links: ["[placeholder: link]"],
  },
  tagline: "A marketplace that pays developers to make videos about tech products on X.",
  intro: // DRAFT. "a startup that helps founders grow..." was taken from a teammate's project page; verify.
    "Built at Generate for Tomoji, a startup that helps founders grow their audiences on X and LinkedIn. I owned the Stripe payment, payout and dispute flows, from the backend to the interface.",

  parts: [
    {
      id: "payouts",
      n: "01",
      month: "december",
      title: "Payouts",
      tag: "main case study",
      problem: // From her notes on how payouts work. DRAFT phrasing.
        "Companies pay creators every week, based on how much each video's views grew. Every deliverable has a cap, and when a campaign is cancelled there are no refunds.",
      rules: ["Paid every week, on view growth.", "Capped for each deliverable.", "No refunds when a campaign is cancelled."],
      built: [
        { title: "Stripe customers and accounts", body: "Companies and creators are set up in Stripe, and their Stripe status stays in sync across the settings tabs." },
        { title: "The payment backend", body: "Payments and company payouts, each with its own model." },
        { title: "A weekly scheduled job", body: "Runs the weekly payout cycle." },
        { title: "The company pay out page", body: "See what is owed, release a payment to a creator, and get a receipt." },
        { title: "Declined cards", body: "Payment is blocked while a card is declined." },
      ],
      checked: // From her notes: about 248 file changes under convex/tests, Playwright e2e for payouts and disputes, docs.
        "Rules about money need proof, so most of my changes were tests: about 248 file changes under convex/tests, plus Playwright end-to-end specs for payouts and disputes. I kept docs/STRIPE.md, BACKEND.md and FRONTEND.md up to date as the flows changed.",
      stack: {
        label: "payouts, screen by screen",
        pages: [
          { src: "/projects/ohani/pay-add-card.jpg", alt: "Company settings, Payment tab, with an Add card button", lead: "Add a card.", rest: "A company adds a payment card in settings." },
          { src: "/projects/ohani/pay-connect-stripe.jpg", alt: "Creator settings with a Connect your Stripe account button", lead: "Connect Stripe.", rest: "A creator connects their Stripe account so payouts can reach their bank." },
          { src: "/projects/ohani/pay-overview.jpg", alt: "Company pay out page with total paid and total owed and unpaid creators", lead: "Pay out.", rest: "Total paid and owed, and each creator's unpaid earnings." },
          { src: "/projects/ohani/pay-release.jpg", alt: "Release payment dialog with the recipient and the amount", lead: "Release a payment.", rest: "Confirm who is being paid and how much." },
          { src: "/projects/ohani/pay-receipt.jpg", alt: "Payment receipt dialog", lead: "Receipt.", rest: "Every payment comes with a receipt." },
          { src: "/projects/ohani/pay-held.jpg", alt: "Held payments tab with payments marked Dispute open", lead: "Held payments.", rest: "Payments tied to an open dispute are held." },
          { src: "/projects/ohani/pay-creator-receipt.jpg", alt: "Creator payout information with gross earnings, cleared, pending, Stripe fee and total deposited", lead: "Creator payout.", rest: "Gross earnings, what has cleared, what is pending, the Stripe fee, and the total deposited." },
        ] as Page[],
      },
    },
    {
      id: "disputes",
      n: "02",
      month: "december",
      title: "Disputes",
      tag: "second area",
      // Only items from her own contribution list. Do not add a story until she provides one.
      built: [
        { title: "Dispute payouts and the dispute modal" },
        { title: "A redesign of the disputes backend" },
        { title: "The company disputes page" },
        { title: "The creator disputes screens" },
      ],
      stack: {
        label: "disputes, screen by screen",
        pages: [
          { src: "/projects/ohani/disp-company-list.jpg", alt: "Company disputes list with statuses", lead: "Company disputes.", rest: "Open disputes and which ones need action." },
          { src: "/projects/ohani/disp-company-case.jpg", alt: "A dispute case open on the company side", lead: "Case details.", rest: "What was reported, by whom, and where it stands." },
          { src: "/projects/ohani/disp-company-create.jpg", alt: "Create a dispute dialog, company side", lead: "Open a dispute.", rest: "Pick a creator and an assignment, describe the problem, and add evidence." },
          { src: "/projects/ohani/disp-creator-list.jpg", alt: "Creator disputes list", lead: "Creator disputes.", rest: "Active and past disputes, with a status on each." },
          { src: "/projects/ohani/disp-creator-create.jpg", alt: "Create a dispute dialog, creator side", lead: "Open a dispute.", rest: "A creator picks the company and the work in question, describes it, and attaches evidence." },
          { src: "/projects/ohani/disp-creator-history.jpg", alt: "Creator past disputes", lead: "Past disputes.", rest: "Resolved disputes keep their outcome." },
        ] as Page[],
      },
    },
  ],

  alsoBuilt: [
    { title: "Applications", body: "The application review and accept or decline flow." },
    { title: "Notifications", body: "The notification system." },
  ],
};
