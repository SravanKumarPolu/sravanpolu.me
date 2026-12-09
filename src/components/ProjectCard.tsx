import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { DETAILS_PLACEHOLDER, type FlatProject } from "../constants/portfolio";
import ProjectStatusBadge from "./ProjectStatusBadge";
import ProjectImage from "./ProjectImage";
import { FiBookOpen, FiChevronDown, FiExternalLink, FiGithub } from "react-icons/fi";

interface ProjectCardProps {
  project: FlatProject;
  index?: number;
  featured?: boolean;
  isExpanded: boolean;
  anotherProjectExpanded: boolean;
  onToggle: (button: HTMLButtonElement) => void;
}

const toSlug = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const CaseStudyField: React.FC<{
  label: string;
  value?: string;
  items?: string[];
}> = ({ label, value, items }) => {
  const isPlaceholder =
    value === DETAILS_PLACEHOLDER.challenges ||
    value === DETAILS_PLACEHOLDER.results;

  if (isPlaceholder) return null;

  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
        {label}
      </dt>
      {items ? (
        <ul className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <li
              key={item}
              className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-neutral-200"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <dd className="text-sm leading-relaxed text-neutral-300">{value}</dd>
      )}
    </div>
  );
};

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index = 0,
  featured = false,
  isExpanded,
  anotherProjectExpanded,
  onToggle,
}) => {
  const showCaseStudy = isExpanded;
  const prefersReducedMotion = useReducedMotion();
  const hasDetails = Boolean(project.details);
  const slug = toSlug(project.name);
  const titleId = `project-title-${slug}`;
  const caseStudyId = `project-case-study-${slug}`;

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: index * 0.05 }}
      className="group min-w-0 rounded-2xl border border-white/10 bg-white/5 overflow-hidden hover:border-cyan-400/40 transition-colors"
    >
      <div className={featured ? "grid grid-cols-1 lg:grid-cols-2" : "flex flex-col"}>
        <div
          className={`relative overflow-hidden border-b border-white/10 ${
            featured ? "lg:border-b-0 lg:border-r lg:self-start" : ""
          }`}
        >
          <div className="aspect-[16/10]">
            <ProjectImage
              src={project.src}
              alt={project.alt ?? `${project.title} screenshot`}
              title={project.title}
              className={`w-full h-full ${
                featured
                  ? "object-contain"
                  : "object-cover object-top motion-safe:group-hover:scale-[1.02] motion-safe:transition-transform motion-safe:duration-300"
              }`}
              loading="lazy"
              width={640}
              height={400}
            />
          </div>
          <div className="absolute top-3 left-3">
            <ProjectStatusBadge status={project.status} />
          </div>
        </div>

        <div className={`p-5 flex flex-col ${featured ? "lg:p-8 lg:justify-center" : ""}`}>
          <h4 id={titleId} className="text-lg font-bold text-white mb-2">
            {project.title}
          </h4>
          {project.category && (
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300/80 mb-2">
              {project.category}
            </p>
          )}
          <p className="text-sm text-neutral-400 mb-4 flex-1 leading-relaxed">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-cyan-300/90"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {project.link && !project.link.startsWith("#") && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 min-h-[40px]"
              >
                <FiExternalLink className="w-4 h-4" aria-hidden />
                View live
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-neutral-200 hover:border-cyan-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 min-h-[40px]"
              >
                <FiGithub className="w-4 h-4" aria-hidden />
                GitHub
              </a>
            )}
            {hasDetails && (
              <button
                type="button"
                onClick={(event) => onToggle(event.currentTarget)}
                aria-label={`${showCaseStudy ? "Hide" : "View"} details for ${project.title}`}
                aria-expanded={showCaseStudy}
                aria-controls={caseStudyId}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-semibold text-neutral-200 hover:border-cyan-400/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 min-h-[40px]"
              >
                <FiBookOpen className="w-4 h-4" aria-hidden />
                {showCaseStudy ? "Hide details" : "View details"}
                <FiChevronDown
                  className={`w-4 h-4 motion-safe:transition-transform ${
                    showCaseStudy ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {project.details && (
        <div
          id={caseStudyId}
          role="region"
          aria-labelledby={titleId}
          aria-hidden={!showCaseStudy}
          className="w-full min-w-0"
          ref={(node) => {
            node?.toggleAttribute(
              "inert",
              !showCaseStudy || anotherProjectExpanded
            );
          }}
        >
          {!anotherProjectExpanded && (
            <AnimatePresence initial={false}>
              {showCaseStudy && (
                <motion.div
                  data-case-study-panel
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                  className="w-full min-w-0 overflow-hidden"
                >
                  <div className="p-5 lg:p-8">
                    {project.details.metrics && (
                      <section
                        className="mt-5 pt-5 border-t border-white/10"
                        aria-label="Verified engineering metrics"
                      >
                        <h5 className="text-sm font-bold text-white mb-3">
                          Verified engineering metrics
                          {project.details.metricsDate ? ` · ${project.details.metricsDate}` : ""}
                        </h5>
                        <div
                          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
                            featured ? "xl:grid-cols-4" : ""
                          }`}
                        >
                          {project.details.metrics.map((metric) => {
                            const card = (
                              <div
                                aria-label={`${metric.value}: ${metric.label}. ${metric.note}`}
                                className="h-full rounded-xl border border-white/10 bg-white/5 p-3 sm:p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                              >
                                <p className="text-xl sm:text-2xl font-bold text-white">{metric.value}</p>
                                <p className="mt-1 text-xs font-medium text-neutral-200">{metric.label}</p>
                                <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                                  {metric.note}
                                </p>
                              </div>
                            );

                            return metric.href ? (
                              <a
                                key={metric.label}
                                href={metric.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                              >
                                {card}
                              </a>
                            ) : (
                              <div key={metric.label}>{card}</div>
                            );
                          })}
                        </div>
                      </section>
                    )}
                    <dl className="mt-5 pt-5 border-t border-white/10 grid gap-4 sm:grid-cols-2">
                      {project.details.contribution ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                            My contribution
                          </dt>
                          <dd className="text-sm leading-relaxed text-neutral-300">
                            {project.details.contribution}
                          </dd>
                        </div>
                      ) : (
                        <CaseStudyField label="Role" value={project.details.role} />
                      )}
                      <CaseStudyField label="Problem solved" value={project.details.problemSolved} />
                      {project.details.solution && (
                        <CaseStudyField
                          label="Solution"
                          value={project.details.solution}
                        />
                      )}
                      <CaseStudyField label="Features" items={project.details.features} />
                      <CaseStudyField
                        label="Technical decisions"
                        items={project.details.technicalDecisions}
                      />
                      <CaseStudyField
                        label="Challenges"
                        value={project.details.challenges}
                      />
                      <CaseStudyField label="Results" value={project.details.results} />
                      {project.details.architecture && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                            Current architecture
                          </dt>
                          <dd className="text-sm leading-relaxed text-neutral-200 font-mono break-words">
                            {project.details.architecture}
                          </dd>
                        </div>
                      )}
                      {project.details.operationalServices && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                            Supporting operations
                          </dt>
                          <dd className="text-sm leading-relaxed text-neutral-300">
                            {project.details.operationalServices}
                          </dd>
                        </div>
                      )}
                      {project.details.limitations && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                            Known limitations
                          </dt>
                          <dd>
                            <ul className="space-y-1">
                              {project.details.limitations.map((limitation) => (
                                <li key={limitation} className="text-sm leading-relaxed text-neutral-300">
                                  {limitation}
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                      )}
                      {project.details.evidence && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">
                            Engineering evidence
                          </dt>
                          <dd className="flex flex-wrap gap-x-4 gap-y-2">
                            {project.details.evidence.map((item) => (
                              <a
                                key={item.label}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-cyan-300 underline underline-offset-2 decoration-cyan-500/40 hover:text-cyan-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
                              >
                                {item.label}
                              </a>
                            ))}
                          </dd>
                        </div>
                      )}
                      {project.details.note && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                            Scope and evidence notes
                          </dt>
                          <dd className="text-sm leading-relaxed text-neutral-300">
                            {project.details.note}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      )}
    </motion.article>
  );
};

export default ProjectCard;
