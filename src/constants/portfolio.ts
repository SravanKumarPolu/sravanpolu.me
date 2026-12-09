import { courses, footerLinks, socialMedia } from "./index";

export type ProjectStatus =
  | "production"
  | "beta"
  | "client"
  | "client-demo"
  | "mobile"
  | "learning";

export type ProjectDetails = {
  role: string;
  /** First-person description of what I personally designed, built and shipped */
  contribution?: string;
  problemSolved: string;
  solution?: string;
  features: string[];
  technicalDecisions: string[];
  challenges: string;
  results: string;
  metrics?: { value: string; label: string; href?: string; note: string }[];
  architecture?: string;
  operationalServices?: string;
  metricsDate?: string;
  limitations?: string[];
  evidence?: { label: string; href: string }[];
  note?: string;
};

/** Hero quick links — flagship projects with live URLs */
export const featuredProjectOrder = [
  { name: "NovaCart", link: "https://novakart.xyz" },
  { name: "SKR E-Commerce", link: "https://skr-e-commerce.netlify.app/" },
  { name: "DebiasDaily", link: "https://debiasdaily.com/" },
  {
    name: "School Management",
    link: "https://smart-training-school-management-de.vercel.app/",
  },
] as const;

export type FlatProject = {
  src: string;
  title: string;
  name: string;
  link: string;
  courseName: string;
  summary: string;
  description: string;
  tags: string[];
  status: ProjectStatus;
  category?: string;
  language?: { src: string; alt: string; name: string };
  github?: string;
  alt?: string;
  details?: ProjectDetails;
};

/** Placeholders used wherever a detail is not yet verified. */
export const DETAILS_PLACEHOLDER = {
  challenges: "Detailed notes to be added.",
  results: "Metrics to be added once verified.",
} as const;

const PROJECT_META: Record<
  string,
  {
    description: string;
    tags: string[];
    status: ProjectStatus;
    category?: string;
    alt?: string;
    github?: string;
    details?: ProjectDetails;
  }
> = {
  "https://novakart.xyz": {
    description:
      "An independently built e-commerce platform spanning the customer storefront, administration dashboard, Node.js API, reliable checkout and cloud deployment.",
    tags: ["React", "TypeScript", "Node.js", "Express", "MongoDB"],
    status: "production",
    category: "Independent Engineering Project",
    alt: "NovaCart architecture illustration showing storefront, administration, API and cloud hosting",
    github: "https://github.com/SravanKumarPolu/AppleOnlineStore",
    details: {
      role: "Independent full-stack engineer — product, implementation and operations",
      contribution:
        "Built the customer storefront, separate administration dashboard and Node.js backend, then added automated testing, containerized deployment, infrastructure automation, monitoring and recovery workflows.",
      problemSolved:
        "E-commerce checkout must remain correct when requests retry, stock changes concurrently, payment notifications arrive more than once, or realtime clients reconnect.",
      solution:
        "Implemented backend-enforced idempotency, atomic inventory reservations, validated and deduplicated payment webhooks, recoverable order workflows, and deployment checks with health-gated rollback.",
      features: [
        "Responsive React + TypeScript storefront and separate admin dashboard",
        "Node.js / Express REST APIs with MongoDB",
        "JWT authentication, role-based authorization and session revocation",
        "Product search and filtering, cart and checkout",
        "Idempotent checkout and atomic inventory reservation",
        "PayPal capture validation, webhook processing and refund reconciliation",
        "Recoverable order workflows and Socket.IO reconnect/state recovery",
        "PWA support and cross-browser navigation reliability",
      ],
      technicalDecisions: [
        "Enforce checkout idempotency in the API so retries do not depend on frontend button state",
        "Use atomic database operations to protect inventory under concurrent checkout",
        "Validate and deduplicate webhook events to make payment processing retry-safe",
        "Use automated regression tests for payment, inventory, security and browser behavior",
        "Containerize the backend, storefront and admin app for reproducible builds",
        "Keep Kubernetes manifests and Terraform as repeatable infrastructure experience; EKS was historical and is not currently running",
        "Use cost-controlled EC2 for current hosting instead of continuously running EKS",
        "Gate deployments on health checks and preserve rollback, monitoring and verified backup workflows",
      ],
      challenges:
        "The main engineering challenges were duplicate checkout submissions, concurrent stock changes, payment/webhook consistency, Socket.IO reconnects and missed events, security regression coverage, AWS recovery and rollback, infrastructure cost, and cross-browser header layout stability.",
      results:
        "On 2026-12-07, a local regression report recorded 1,380 passing automated tests; separately, the linked main-branch CI run passed all six verification and container build/scan jobs. Three container builds/scans passed, and the header regression was validated in Chromium, Firefox and WebKit. PR #28 passed its SonarCloud Quality Gate. A separate local security run recorded 275 passing distribution security tests across 14 suites; 524 security regression tests had been added during the initial remediation.",
      metrics: [
        {
          value: "1,380",
          label: "Automated tests passed locally",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md",
          note: "December 7 local regression report: 1,068 backend tests / 74 suites, 170 storefront tests / 26 files, 85 admin tests / 15 files, and 57 Playwright E2E tests. This is not a CI test total.",
        },
        {
          value: "6/6",
          label: "Main CI/CD jobs passed",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
          note: "GitHub Actions verification and container build/scan jobs on the main branch.",
        },
        {
          value: "3/3",
          label: "Container builds and scans passed",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
          note: "Backend, storefront and admin images built and scanned successfully.",
        },
        {
          value: "3",
          label: "Browser engines validated",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/29",
          note: "Chromium, Firefox and WebKit validation for the header layout regression.",
        },
      ],
      metricsDate: "December 7, 2026",
      architecture:
        "Customer storefront (Netlify) → Cloudflare Tunnel → AWS EC2 / Docker backend → MongoDB Atlas. The admin interface is implemented; its current hosting is unverified.",
      operationalServices:
        "GitHub Actions builds and scans images; ECR stores images; SSM supports deployment and rollback workflows; CloudWatch and SNS provide monitoring and alerts; MongoDB backups are stored in S3 with integrity checks and isolated restore testing.",
      limitations: [
        "EKS is a historical deployment, not the current hosting architecture.",
        "The linked main-branch CI run's EC2 deployment job was skipped; the live backend has not been matched to that source revision.",
        "The customer storefront is confirmed live on Netlify; separate live hosting for the admin interface is unverified.",
        "PayPal capture and webhook code is implemented, but a complete live PayPal lifecycle is not claimed as independently verified.",
        "Test and deployment evidence does not establish commercial-scale production readiness.",
      ],
      evidence: [
        { label: "Backend health", href: "https://api.novakart.xyz/health/ready" },
        {
          label: "CI/CD evidence",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
        },
        {
          label: "Engineering case study",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md",
        },
        {
          label: "Infrastructure and security · PR #27",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/27",
        },
        {
          label: "Final backend CI validation · PR #28",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/28",
        },
        {
          label: "SonarCloud quality gate · PR #28",
          href: "https://sonarcloud.io/dashboard?id=SravanKumarPolu_AppleOnlineStore2&pullRequest=28",
        },
        {
          label: "Cross-browser header reliability · PR #29",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/29",
        },
        {
          label: "Implementation checkpoint",
          href: "https://github.com/SravanKumarPolu/AppleOnlineStore/commit/dc2905ed5f133bde669380ef06760c3269d5e3be",
        },
      ],
      note:
        "The linked stabilization report is a dated engineering record, not a declaration of production readiness. Local test counts and GitHub Actions results are separate runs and are labelled separately.",
    },
  },
  "https://debiasdaily.com/": {
    description:
      "A React microlearning product built with Vite that teaches one cognitive bias per day in about two minutes.",
    tags: ["React", "Vite", "PWA"],
    status: "production",
    category: "Independent Product",
    alt: "DebiasDaily cognitive bias learning application",
    github: "https://github.com/SravanKumarPolu/debias",
    details: {
      role: "Solo developer — product, design and engineering",
      contribution:
        "Designed and built the entire product myself: the 83-bias curriculum and daily rotation, Today / Explore / Quiz / Review / Saved flows, text-to-speech playback, offline PWA behaviour, consent-gated analytics and deployment.",
      problemSolved:
        "Learning about cognitive biases usually means dense, overwhelming material. DebiasDaily turns it into a two-minute daily habit with spaced repetition instead of a firehose.",
      features: [
        "83-bias curriculum with daily rotation and streaks",
        "Quiz, review and saved-bias flows",
        "Text-to-speech audio for every entry",
        "Installable, offline-capable PWA",
        "Privacy-first: no account, progress stays on-device",
      ],
      technicalDecisions: [
        "React app bundled with Vite, as indicated by the live site's production assets",
        "Local-first progress state — no accounts, so the privacy promise is structural, not a policy",
        "Web Speech API for TTS instead of pre-rendered audio",
        "Error boundaries around each section so one failing widget never blanks the page",
      ],
      challenges:
        "Keeping the daily rotation, streaks and review state consistent without a backend: all progression logic had to survive reloads and offline use on-device, which pushed most complexity into careful local state design and storage handling.",
      results:
        "Shipped live on debiasdaily.com. Its public GitHub repository currently exposes a README only, with no package manifest; React and Vite are identified from the deployed app assets, while TypeScript and Tailwind are not claimed here.",
    },
  },
  "https://bloommind-tracker.netlify.app/": {
    description: "Wellness tracker (beta) — habits, mood, and progress in one dashboard.",
    tags: ["Next.js", "TypeScript", "Netlify"],
    status: "beta",
    category: "Independent Product",
    details: {
      role: "Developer",
      problemSolved: "Tracks habits, mood, and progress in one dashboard.",
      features: ["Habit tracking", "Mood logging", "Progress dashboard"],
      technicalDecisions: ["Next.js + TypeScript", "Static deployment on Netlify"],
      challenges: DETAILS_PLACEHOLDER.challenges,
      results: DETAILS_PLACEHOLDER.results,
    },
  },
  "https://nextcartis.netlify.app/": {
    description: "E-commerce style storefront (beta) with cart and product flows.",
    tags: ["Next.js", "React", "Tailwind"],
    status: "beta",
    category: "Independent Product",
    details: {
      role: "Developer",
      problemSolved: "Demonstrates e-commerce storefront flows — catalog and cart.",
      features: ["Product catalog", "Cart flows", "Responsive storefront"],
      technicalDecisions: ["Next.js + React", "Tailwind CSS"],
      challenges: DETAILS_PLACEHOLDER.challenges,
      results: DETAILS_PLACEHOLDER.results,
    },
  },
  "https://chronobloom.netlify.app/": {
    description: "Time and focus companion app with a calm, product-style UI.",
    tags: ["Next.js", "TypeScript"],
    status: "beta",
    category: "Independent Product",
    details: {
      role: "Developer",
      problemSolved: "Provides a calm companion for time and focus management.",
      features: ["Time management", "Focus sessions"],
      technicalDecisions: ["Next.js + TypeScript"],
      challenges: DETAILS_PLACEHOLDER.challenges,
      results: DETAILS_PLACEHOLDER.results,
    },
  },
  "https://boostlly.netlify.app/": {
    description: "Productivity companion (beta) for goals and lightweight tracking.",
    tags: ["Next.js", "React"],
    status: "beta",
    category: "Independent Product",
    github: "https://github.com/SravanKumarPolu/Boostlly",
    details: {
      role: "Developer",
      problemSolved: "Offers lightweight goal and productivity tracking.",
      features: ["Goal tracking", "Lightweight progress tracking"],
      technicalDecisions: ["Next.js + React"],
      challenges: DETAILS_PLACEHOLDER.challenges,
      results: DETAILS_PLACEHOLDER.results,
    },
  },
  "https://smart-training-school-management-de.vercel.app/": {
    alt: "Smart Training and School Management dashboard",
    description:
      "Multi-role school management SaaS demo using sample data — admissions, attendance, fees, homework, timetables, communication and reports across five user roles.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Role-based access"],
    status: "client-demo",
    category: "Client Demo",
    github: "https://github.com/SravanKumarPolu/Smart-Training-School-Management-demo",
    details: {
      role: "Full-stack build — requirements, architecture, UI, data model and deployment",
      contribution:
        "I designed the multi-role architecture and built the application end-to-end: five role-specific dashboards, branch-scoped data access, the admissions-to-fees workflow, responsive UI, and deployment to Vercel.",
      problemSolved:
        "Schools manage admissions, attendance, fees, homework and communication across disconnected spreadsheets and manual processes. This demo shows what a single centralized platform would look like.",
      solution:
        "A centralized multi-role platform giving Admin, Branch Admin, Teacher, Parent and Student role-specific access to school operations, scoped per branch.",
      features: [
        "5 roles: Admin, Branch Admin, Teacher, Parent, Student",
        "School and branch management",
        "Student admissions and profiles",
        "Attendance (daily and monthly)",
        "Homework and timetables",
        "Fee-management workflows",
        "Parent communication",
        "Reports and dashboards",
        "Audit logging",
      ],
      technicalDecisions: [
        "Role-aware views and sign-in flows instead of one generic admin panel",
        "Branch-scoped data model so records never leak between branches",
        "Next.js + TypeScript + Tailwind CSS, deployed on Vercel",
        "Simulated data layer behind the same interfaces a real backend would implement",
      ],
      challenges:
        "Modelling overlapping permissions across five roles without leaking data across branches: every view and action had to be scoped by both role and branch, which shaped the routing and data-access design more than any single feature did.",
      results:
        "Deployed demo covering 5 role-based dashboards and the core admissions-to-fees workflow in one build.",
      note: "Demo application using sample data — sign-in flows are simulated and no real school data is used.",
    },
  },
  "https://skr-e-commerce.netlify.app/": {
    description:
      "Full-stack MERN e-commerce application — React/TypeScript storefront, Node.js/Express API and MongoDB, with retry-safe order processing.",
    tags: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "Auth"],
    status: "client",
    category: "Client Project",
    github: "https://github.com/SravanKumarPolu/E-commerce-MERN-",
    details: {
      role: "Solo full-stack developer — frontend, API, database and deployment",
      contribution:
        "I built the entire stack myself: the React/TypeScript storefront, the Node.js/Express REST API, the MongoDB data model, authentication, the product catalog, cart, checkout and order flows, and the deployment.",
      problemSolved:
        "Small stores need a working online shop without heavyweight platforms — this project delivers the complete catalog-to-order flow as a self-contained MERN application, and doubles as proof I can own both frontend and backend.",
      features: [
        "Authentication and session handling",
        "Product catalog with product detail pages",
        "Cart and checkout flow",
        "Order creation with order history",
        "REST API behind the storefront",
      ],
      technicalDecisions: [
        "Idempotency keys on order creation: retried checkout requests reuse the original order instead of creating a duplicate",
        "Request payload hashing/validation so a re-submitted cart can't silently become a second order",
        "MongoDB unique constraints as a final database-level guard against duplicate orders",
        "MongoDB sessions/transactions where supported, so multi-step order writes commit or roll back together",
        "Retry-safe order processing — the client can safely retry failed submissions",
      ],
      challenges:
        "Duplicate orders from network retries: a slow checkout response followed by a retry would create two identical orders. Solved it in layers — idempotency keys and payload hashing at the API layer, unique constraints at the database layer — so a duplicate is impossible even if one layer is bypassed.",
      results:
        "Deployed end-to-end at skr-e-commerce.netlify.app with catalog, cart, authentication and duplicate-order prevention active in the order flow.",
    },
  },
  "#airsense": {
    alt: "AirSense air-quality companion app cover",
    description:
      "AirSense tells users not only what the air quality is, but how trustworthy the reading is and what they can practically do next.",
    tags: ["React Native", "Expo", "TypeScript", "REST APIs"],
    status: "mobile",
    category: "Independent Mobile Project",
    details: {
      role: "Solo developer — product, data layer and mobile engineering",
      contribution:
        "I designed and built the app end-to-end: the environmental data layer with multiple providers, the recommendation engine, the confidence/provenance UI, and the EAS build pipeline.",
      problemSolved:
        "Most AQI apps show a single number with no context. AirSense adds what actually matters for a decision: how fresh and how trustworthy the reading is, and what you can realistically do right now.",
      features: [
        "Environmental data from multiple providers with automatic fallback",
        "Freshness handling — stale readings are labelled, not shown as current",
        "Provenance per reading: measured / predicted / estimated",
        "Confidence levels on every data point",
        "Air-quality forecast integration",
        "Recommendation engine: Best Outdoor Window and Daily Mission",
        "Real location handling",
      ],
      technicalDecisions: [
        "Expo / React Native with EAS builds for installable Android builds",
        "Provider fallback chain — when one environmental data source fails or returns stale data, the next takes over instead of the UI failing",
        "Every reading carries provenance and confidence, so the UI can be honest about uncertainty",
        "Recommendations are computed from forecast + confidence, not hardcoded thresholds alone",
      ],
      challenges:
        "Unreliable third-party environmental data: providers disagree, go down, and serve stale readings. I designed a fallback chain with freshness checks and provenance labelling so the app degrades honestly — showing 'estimated, 3 hours old' instead of pretending data is current.",
      results:
        "Working Expo app with EAS builds, automated tests for the core data logic, and a multi-provider data layer that survives provider outages.",
      note: "Mobile build — repository and install details available on request.",
    },
  },
  "https://sravan-gym.netlify.app": {
    description: "Gym landing experience built with TypeScript and responsive layout.",
    tags: ["TypeScript", "React"],
    status: "learning",
  },
  "https://sravan-quizlet-landingpage.netlify.app/": {
    description: "Quizlet-style marketing page — layout and typography practice.",
    tags: ["TypeScript", "CSS"],
    status: "learning",
  },
  "https://task-breaks.netlify.app/": {
    description: "Pomodoro-style task and break timer.",
    tags: ["TypeScript", "React"],
    status: "learning",
  },
  "https://fanciful-kitten-112003.netlify.app/": {
    description: "UI clone exercise — component structure and styling.",
    tags: ["React", "CSS"],
    status: "learning",
  },
  "https://van-life2.netlify.app/": {
    description: "Van life marketing layout — responsive React + CSS.",
    tags: ["React", "CSS"],
    status: "learning",
  },
  "https://sravan-nike.netlify.app": {
    description: "Nike-style landing page with Tailwind utility patterns.",
    tags: ["Tailwind", "React"],
    status: "learning",
  },
  "https://stripedemo1.netlify.app/": {
    description: "Stripe-style layout using CSS Grid.",
    tags: ["CSS", "Grid"],
    status: "learning",
  },
  "https://sravan-cubedemo.netlify.app/": {
    description: "3D cube CSS animation demo.",
    tags: ["CSS", "Animation"],
    status: "learning",
  },
  "https://sravan-solarsystemdemo.netlify.app/": {
    description: "Solar system CSS animation study.",
    tags: ["CSS", "Animation"],
    status: "learning",
  },
  "https://jsfiddle.net/pvskr/pnfjt029/20/": {
    description: "Bootstrap card layout experiment.",
    tags: ["Bootstrap"],
    status: "learning",
  },
  "https://new-buy-me.netlify.app/": {
    description: "JavaScript DOM and UI interaction practice.",
    tags: ["JavaScript"],
    status: "learning",
  },
  "https://jsfiddle.net/pvskr/4ygntpoq/28/": {
    description: "Netflix landing page clone in vanilla JS.",
    tags: ["JavaScript", "HTML"],
    status: "learning",
  },
  "https://sravanotp-project.netlify.app/": {
    description: "OTP input UI built with semantic HTML.",
    tags: ["HTML", "CSS"],
    status: "learning",
  },
};

const defaultMeta = (courseName: string): {
  description: string;
  tags: string[];
  status: ProjectStatus;
} => ({
  description: `${courseName} project — UI and implementation practice.`,
  tags: [courseName],
  status: "learning",
});

function enrichProject(
  project: { src: string; title: string; name: string; link: string },
  courseName: string,
  summary: string,
  language?: { src: string; alt: string; name: string }
): FlatProject {
  const meta = PROJECT_META[project.link] ?? defaultMeta(courseName);

  return {
    ...project,
    courseName,
    summary,
    description: meta.description,
    tags: meta.tags,
    status: meta.status,
    category: meta.category,
    alt: meta.alt,
    github: meta.github,
    details: meta.details,
    language,
  };
}

/** Every project from courses */
export function getAllProjects(): FlatProject[] {
  return courses.flatMap((course) =>
    course.projects.map((project) =>
      enrichProject(project, course.courseName, course.summary, course.language?.[0])
    )
  );
}

export function getProductionProjects(): FlatProject[] {
  return getAllProjects().filter((p) => p.status === "production");
}

export function getBetaProjects(): FlatProject[] {
  return getAllProjects().filter((p) => p.status === "beta");
}

export function getClientProjects(): FlatProject[] {
  return getAllProjects().filter(
    (p) => p.status === "client" || p.status === "client-demo"
  );
}

export function getLearningProjects(): FlatProject[] {
  return getAllProjects().filter((p) => p.status === "learning");
}

/** Flagship case studies — strongest full-stack, production, mobile and demo work, explicit order */
const FLAGSHIP_ORDER = [
  "https://novakart.xyz",
  "https://skr-e-commerce.netlify.app/",
  "https://debiasdaily.com/",
  "https://smart-training-school-management-de.vercel.app/",
  "#airsense",
] as const;

export function getFlagshipProjects(): FlatProject[] {
  const all = getAllProjects();
  return FLAGSHIP_ORDER.flatMap((link) => all.filter((p) => p.link === link));
}

export const portfolioStats = {
  projectCount: getAllProjects().length,
  productionCount: getProductionProjects().length,
  betaCount: getBetaProjects().length,
  /** Existing shipped/maintained count plus the independently built NovaCart flagship. */
  shippedCount: 8,
  /** SKR E-Commerce, School Management demo and NovaCart. */
  fullStackCount: 3,
  technologyStacks: courses.length,
  yearsExperience: "3+",
} as const;

export const aboutContent = {
  badge: "About me",
  headline: "Full-stack engineering, from idea to reliable release",
  paragraphs: [
    "I'm a Full-Stack Engineer focused on React, TypeScript, Node.js and end-to-end web product delivery. I build responsive interfaces, APIs, integrations, tests and cloud deployments.",
    "Since 2022, I've delivered freelance and contract software and built independent products, including NovaCart, where my work covers reliable checkout, automated testing, CI/CD, cloud infrastructure and operational recovery.",
    "I bring practical Cloud and DevOps experience from Docker, Kubernetes and Terraform project work, historical AWS EKS deployments, and NovaCart's current cost-controlled EC2 architecture. EKS is not currently running.",
  ],
  highlights: [
    { label: "Products shipped & maintained", value: String(portfolioStats.shippedCount) },
    { label: "Full-stack builds", value: String(portfolioStats.fullStackCount) },
    { label: "Years building", value: portfolioStats.yearsExperience },
  ],
  practices: [
    "CI/CD & regression testing",
    "Checkout and payment reliability",
    "Docker, AWS & infrastructure as code",
    "Monitoring, backup & recovery",
    "Accessible, responsive UI",
  ],
  location: "India · Remote-friendly",
} as const;

export const careerTimeline = [
  {
    period: "2023 – Present",
    title: "Independent engineering projects",
    org: "Personal projects",
    description:
      "Built and maintained independent products including NovaCart, DebiasDaily, BloomMind Tracker, NexCartis, ChronoBloom, and Boostlly. NovaCart spans storefront, admin, API, testing, cloud deployment and operational recovery.",
  },
  {
    period: "2022 – Present",
    title: "Freelance & contract",
    org: "Fiverr and direct clients",
    description:
      "Delivered responsive React and Next.js applications from scoped requirements through deployment, iterating quickly on UI and performance feedback.",
  },
] as const;

export const contactLinks = {
  email: footerLinks[0].links.find((l) => l.link.startsWith("mailto:"))!,
  linkedIn: socialMedia.find((s) => s.name === "LinkedIn")!,
  github: socialMedia.find((s) => s.name === "GitHub")!,
  fiverr: socialMedia.find((s) => s.name === "Fiverr")!,
  x: socialMedia.find((s) => s.name === "X")!,
};
