/**
 * Source data for the resume PDF. Keep project details and evidence aligned
 * with src/constants/portfolio.ts.
 */
import { SITE_URL, SOCIAL_PROFILES } from "./site";

export type ResumeExperience = {
  company: string;
  role: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
};

export type ResumeEducation = {
  school: string;
  degree: string;
  year: string;
  details?: string;
};

export type ResumeProjectLink = {
  label: string;
  href: string;
};

export type ResumeProject = {
  name: string;
  heading: string;
  link?: string;
  description?: string;
  tags?: string[];
  bullets: string[];
  links?: ResumeProjectLink[];
};

export type ResumeCertification = {
  provider: string;
  name: string;
  date: string;
  id: string;
  verifyUrl: string;
};

export const resumeProfile = {
  name: "Sravan Kumar Polu",
  title: "Full-Stack Engineer",
  tagline: "Cloud & DevOps",
  location: "Hyderabad, India",
  email: "sravanpolu.me@gmail.com",
  website: SITE_URL,
  linkedIn: SOCIAL_PROFILES.linkedIn,
  github: SOCIAL_PROFILES.github,
  leetcode: "https://leetcode.com/u/sravankumarpolu/",
  fiverr: "https://www.fiverr.com/users/sravankumarpolu/portfolio",
  availability: "Immediate availability",
  lastUpdated: "December 2026",
} as const;

export const resumeSummary =
  "Full-Stack Engineer delivering freelance software projects since 2022 (9 projects, 6 clients). Build React/Next.js interfaces, Node.js/Express and FastAPI APIs, and MongoDB/PostgreSQL systems. Independently implemented checkout reliability, Docker-based CI/CD and Terraform infrastructure, from historical AWS EKS deployment to a current cost-controlled EC2 backend with monitoring and recovery.";

export const resumeSkillGroups = [
  {
    label: "Frontend",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Zustand",
      "React Hook Form",
      "Responsive UI",
      "PWAs",
    ],
  },
  {
    label: "Backend & databases",
    skills: [
      "Node.js",
      "Express",
      "Python",
      "FastAPI",
      "REST APIs",
      "JWT",
      "Socket.IO",
      "MongoDB",
      "PostgreSQL",
      "SQL",
    ],
  },
  {
    label: "Cloud & DevOps",
    skills: [
      "AWS (EC2, historical EKS, ECR, VPC, IAM, S3, SSM, CloudWatch, SNS, KMS)",
      "Docker",
      "Docker Compose",
      "Kubernetes",
      "Terraform",
      "GitHub Actions CI/CD",
      "Linux",
      "Nginx",
      "Cloudflare Tunnel",
      "Trivy",
      "SonarCloud",
    ],
  },
  {
    label: "Testing & reliability",
    skills: [
      "Jest",
      "Vitest",
      "Playwright",
      "Postman",
      "Idempotency",
      "Webhook processing",
      "Health checks",
      "Monitoring",
      "Backup and restore",
      "Deployment rollback",
    ],
  },
] as const;

export const resumeExperience: ResumeExperience[] = [
  {
    company: "Freelance, Fiverr & Direct Clients",
    role: "Full-Stack Developer",
    location: "Remote",
    start: "2022",
    end: "Present",
    bullets: [
      "Delivered 9 projects for 6 clients, implementing React/Next.js interfaces, REST APIs, relational/document database integrations and payment workflows.",
      "Owned requirements clarification, application debugging, client demos and delivery iterations; received verified five-star Fiverr feedback.",
    ],
  },
];

export const resumeNovaCart: ResumeProject = {
  name: "NovaCart",
  heading: "Full-Stack Engineering, EC2 Cloud & DevOps",
  bullets: [
    "Built the React customer storefront and admin interface with Node.js/Express APIs and MongoDB; implemented checkout idempotency, atomic stock reservations, PayPal capture validation and deduplicated webhooks.",
    "A December 7, 2026 local regression report recorded 1,380 passing checks (1,068 backend, 170 storefront, 85 admin and 57 Playwright E2E); these local results are not a CI test total.",
    "Main-branch CI passed all 6 verification and image jobs, including 3/3 container builds and scans; the production EC2 deployment job was skipped.",
    "Current architecture: customer storefront on Netlify and Docker backend on cost-controlled EC2 behind Cloudflare Tunnel. Admin hosting is unverified; EKS was a historical deployment.",
    "Automated Terraform infrastructure, SSM deployment/rollback, CloudWatch/SNS monitoring and integrity-checked S3 backups; validated the header fix in Chromium, Firefox and WebKit.",
    "The latest GitHub source has not been matched to the live backend; a complete live PayPal lifecycle and commercial-scale production readiness are not claimed.",
  ],
  links: [
    { label: "Live product", href: "https://novakart.xyz" },
    { label: "GitHub source", href: "https://github.com/SravanKumarPolu/AppleOnlineStore" },
    {
      label: "Engineering case study",
      href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md",
    },
    {
      label: "Dated test record",
      href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/07-TESTING_PLAN.md",
    },
    {
      label: "CI results",
      href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
    },
    {
      label: "PR #29",
      href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/29",
    },
  ],
};

export const resumeClientProjects: ResumeProject[] = [
  {
    name: "CareerConnect",
    heading: "Payment Services & Scheduled Billing · Freelance",
    tags: ["React", "Node.js/Express", "MongoDB", "PayPal", "Stripe", "Node-Cron"],
    bullets: [
      "Implemented PayPal recurring-subscription checkout and backend records, with separate one-time payment initiation.",
      "Developed wallet-first billing logic to account for wallet credits and initiate PayPal Orders or Stripe PaymentIntents for remaining amounts.",
      "Added renewal scheduler, manual debugging triggers, webhook handlers and PayPal/Stripe signature-verification code; exercised API-driven billing scenarios.",
    ],
  },
  {
    name: "Manufacturing Analytics & Trim Optimization",
    heading: "Full-Stack Client Work",
    tags: ["Next.js", "TypeScript", "Python/FastAPI", "PostgreSQL"],
    bullets: [
      "Contributed to interactive manufacturing dashboards, filterable job/order data and configurable scatter/bubble chart layers.",
      "Integrated FastAPI API boundaries and PostgreSQL query-backed reporting with client-reviewed UI changes.",
    ],
  },
];

export const resumeAdditionalProject: ResumeProject = {
  name: "DebiasDaily",
  heading: "Accessible Learning PWA",
  link: "https://debiasdaily.com/",
  tags: ["React", "Vite"],
  bullets: [
    "Built quizzes, bookmarks, progress tracking, text-to-speech controls and weekly reviews; implemented keyboard/focus accessibility, PWA support and regression tests.",
  ],
};

export const resumeCertifications: ResumeCertification[] = [
  {
    provider: "HackerRank",
    name: "Node.js (Intermediate)",
    date: "Dec 2026",
    id: "082FA28B7B6E",
    verifyUrl: "https://www.hackerrank.com/certificates/082FA28B7B6E",
  },
  {
    provider: "HackerRank",
    name: "Frontend Developer (React)",
    date: "Dec 2026",
    id: "CFA6B00EAC79",
    verifyUrl: "https://www.hackerrank.com/certificates/CFA6B00EAC79",
  },
  {
    provider: "HackerRank",
    name: "SQL (Intermediate)",
    date: "Dec 2026",
    id: "187759D20AF9",
    verifyUrl: "https://www.hackerrank.com/certificates/187759D20AF9",
  },
  {
    provider: "HackerRank",
    name: "SQL (Basic)",
    date: "Sep 2020",
    id: "A811388B8122",
    verifyUrl: "https://www.hackerrank.com/certificates/A811388B8122",
  },
];

export const resumeEducation: ResumeEducation[] = [
  {
    school: "Lovely Professional University",
    degree: "Bachelor of Technology (B.Tech)",
    year: "2019",
  },
];
