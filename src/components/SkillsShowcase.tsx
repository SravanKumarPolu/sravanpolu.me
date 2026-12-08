import React from "react";
import type { ComponentType, SVGProps } from "react";
import { motion } from "framer-motion";
import SectionShell from "./SectionShell";
import { useAccessibility } from "../hooks/useAccessibility";
import { portfolioStats } from "../constants/portfolio";
import {
  FiBarChart2,
  FiCloud,
  FiSmartphone,
  FiServer,
  FiZap,
} from "react-icons/fi";
import { TbBrain } from "react-icons/tb";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

type SkillGroup = {
  title: string;
  description: string;
  icon: Icon;
  skills: string[];
  evidence: { label: string; href: string }[];
};

type ExperienceContext = {
  title: string;
  description: string;
  evidence?: { label: string; href: string }[];
};

const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Frontend",
    description: "Responsive customer and admin experiences, with accessibility and PWA work.",
    icon: FiSmartphone,
    skills: [
      "React",
      "TypeScript",
      "JavaScript",
      "Next.js",
      "Vite",
      "Tailwind CSS",
      "Zustand",
      "React Hook Form",
      "Responsive design",
      "Accessibility",
      "PWA",
    ],
    evidence: [
      { label: "NovaCart source", href: "https://github.com/SravanKumarPolu/AppleOnlineStore" },
      { label: "DebiasDaily live app", href: "https://debiasdaily.com/" },
      { label: "SKR E-Commerce source", href: "https://github.com/SravanKumarPolu/E-commerce-MERN-" },
    ],
  },
  {
    title: "Backend",
    description: "API design, authentication, payment integrations and realtime communication.",
    icon: FiServer,
    skills: [
      "Node.js",
      "Express",
      "Python",
      "FastAPI",
      "REST APIs",
      "JWT",
      "Socket.IO",
      "PayPal and webhooks",
    ],
    evidence: [
      { label: "NovaCart source", href: "https://github.com/SravanKumarPolu/AppleOnlineStore" },
      { label: "SKR E-Commerce source", href: "https://github.com/SravanKumarPolu/E-commerce-MERN-" },
      {
        label: "Backend CI · PR #28",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/28",
      },
    ],
  },
  {
    title: "Databases",
    description: "Document and relational data modelling, query work and consistency controls.",
    icon: FiBarChart2,
    skills: ["MongoDB", "PostgreSQL", "SQL"],
    evidence: [
      { label: "NovaCart source", href: "https://github.com/SravanKumarPolu/AppleOnlineStore" },
      { label: "SKR E-Commerce source", href: "https://github.com/SravanKumarPolu/E-commerce-MERN-" },
    ],
  },
  {
    title: "Cloud & DevOps",
    description:
      "Practical project experience. EC2 is the current NovaCart host; EKS is a historical deployment, not currently running.",
    icon: FiCloud,
    skills: [
      "AWS EC2",
      "EKS (historical)",
      "ECR",
      "VPC",
      "IAM",
      "S3",
      "SSM",
      "CloudWatch",
      "SNS",
      "KMS",
      "Docker",
      "Docker Compose",
      "Kubernetes",
      "Terraform",
      "GitHub Actions",
      "Linux",
      "Nginx",
      "Cloudflare Tunnel",
    ],
    evidence: [
      {
        label: "Infrastructure and security · PR #27",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/27",
      },
      {
        label: "Main CI/CD run",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
      },
    ],
  },
  {
    title: "Testing & Security",
    description: "Automated regression, browser validation and container security checks.",
    icon: FiZap,
    skills: [
      "Jest",
      "Vitest",
      "Playwright",
      "Postman",
      "SonarCloud",
      "Trivy",
      "Automated regression testing",
      "Secure application development",
    ],
    evidence: [
      {
        label: "Cross-browser validation · PR #29",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/29",
      },
      {
        label: "CI/CD verification",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/actions/runs/47873662295",
      },
      {
        label: "SonarCloud quality gate · PR #28",
        href: "https://sonarcloud.io/dashboard?id=SravanKumarPolu_AppleOnlineStore2&pullRequest=28",
      },
    ],
  },
  {
    title: "Engineering practices",
    description: "Reliability patterns applied in checkout, infrastructure and deployment workflows.",
    icon: TbBrain,
    skills: [
      "Checkout idempotency",
      "Atomic inventory reservation",
      "Payment and webhook reliability",
      "Monitoring and alerting",
      "Backup and restore testing",
      "Health-gated deployment and rollback",
    ],
    evidence: [
      {
        label: "NovaCart engineering case study",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md",
      },
    ],
  },
];

const EXPERIENCE_CONTEXTS: ExperienceContext[] = [
  {
    title: "Freelance and client projects",
    description:
      "Applied React, TypeScript, Next.js, Node.js/Express, MongoDB, PostgreSQL, Python/FastAPI, PayPal and Stripe across client delivery. Examples include CareerConnect billing workflows, Manufacturing Analytics dashboards and SKR E-Commerce.",
    evidence: [
      { label: "SKR E-Commerce source", href: "https://github.com/SravanKumarPolu/E-commerce-MERN-" },
      {
        label: "Freelance project portfolio",
        href: "https://www.fiverr.com/users/sravankumarpolu/portfolio",
      },
    ],
  },
  {
    title: "Independent engineering projects",
    description:
      "NovaCart applies React, TypeScript, Node.js/Express, MongoDB, Socket.IO, Docker, AWS, Terraform, Kubernetes, CI/CD, testing and operational recovery. EKS is historical; EC2 is the current backend host. DebiasDaily is a deployed React/Vite PWA; its public repository contains a README only.",
    evidence: [
      {
        label: "NovaCart source and case study",
        href: "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md",
      },
      { label: "DebiasDaily live app", href: "https://debiasdaily.com/" },
    ],
  },
  {
    title: "Hands-on labs and active learning",
    description:
      "GCP networking labs (VPCs, subnetting, Cloud NAT and managed services) and Jenkins pipeline exercises. AWS and Terraform fundamentals also include lab practice alongside NovaCart project work. Lab experience is learning-stage, not client production experience.",
  },
];

const SkillsShowcase: React.FC = () => {
  const { shouldReduceMotion } = useAccessibility();
  const technologyCount =
    new Set(
      SKILL_GROUPS.filter((group) => group.title !== "Engineering practices").flatMap(
        (group) => group.skills
      )
    ).size + 2;

  return (
    <SectionShell variant="elevated">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 1, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Technical skills
          </h2>
          <p className="text-base sm:text-lg text-neutral-300 max-w-3xl mx-auto leading-relaxed">
            Grouped by engineering area, with project evidence and clear distinctions between
            client delivery, independent builds and learning-stage work.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {SKILL_GROUPS.map((group, index) => {
            const IconComponent = group.icon;
            return (
              <motion.article
                key={group.title}
                initial={{ opacity: 1, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.04,
                }}
                className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 sm:p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 text-cyan-300 shrink-0"
                    aria-hidden
                  >
                    <IconComponent className="w-5 h-5" />
                  </span>
                  <h3 className="text-lg font-bold text-white">{group.title}</h3>
                </div>
                <p className="text-sm text-neutral-400 leading-relaxed mb-4">
                  {group.description}
                </p>
                <ul className="flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
                  {group.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-neutral-200"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-x-4 gap-y-2">
                  {group.evidence.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-cyan-300 underline underline-offset-2 decoration-cyan-500/40 hover:text-cyan-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>

        <section className="mt-10 sm:mt-12" aria-labelledby="experience-context-heading">
          <div className="mb-5">
            <h3
              id="experience-context-heading"
              className="text-xl sm:text-2xl font-bold text-white"
            >
              How I have applied these skills
            </h3>
            <p className="mt-2 text-sm text-neutral-400">
              Cloud and DevOps are complementary practical experience, not an enterprise SRE or
              security-specialist claim.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EXPERIENCE_CONTEXTS.map((context, index) => (
              <motion.article
                key={context.title}
                initial={{ opacity: 1, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.04,
                }}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <h4 className="text-base font-bold text-white">{context.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  {context.description}
                </p>
                {context.evidence && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                    {context.evidence.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-cyan-300 underline underline-offset-2 decoration-cyan-500/40 hover:text-cyan-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        </section>

        <motion.div
          initial={{ opacity: 1, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
          className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto"
          aria-label="Portfolio statistics"
        >
          {[
            { label: "Technologies", value: technologyCount },
            { label: "Years building", value: portfolioStats.yearsExperience },
            { label: "Projects shipped & maintained", value: portfolioStats.shippedCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="text-center rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
              <div className="mt-1 text-xs sm:text-sm text-neutral-400">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </SectionShell>
  );
};

export default SkillsShowcase;
