import React, { useState } from "react";
import { flushSync } from "react-dom";
import { motion } from "framer-motion";
import { getFlagshipProjects, getBetaProjects } from "../constants/portfolio";
import ProjectCard from "./ProjectCard";

const FeaturedWork: React.FC = () => {
  const flagship = getFlagshipProjects();
  const beta = getBetaProjects();
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const handleToggle = (projectId: string, button: HTMLButtonElement): void => {
    button.focus({ preventScroll: true });

    const isSwitching =
      expandedProjectId !== null && expandedProjectId !== projectId;

    if (!isSwitching) {
      setExpandedProjectId((current) =>
        current === projectId ? null : projectId
      );
      return;
    }

    const before = button.getBoundingClientRect();
    const headerBottom = Math.max(
      0,
      document.querySelector("nav")?.getBoundingClientRect().bottom ?? 0
    );
    const wasVisible =
      before.bottom > headerBottom && before.top < window.innerHeight;

    flushSync(() => {
      setExpandedProjectId(projectId);
    });

    if (!button.isConnected || !wasVisible) {
      return;
    }

    const after = button.getBoundingClientRect();
    const desiredTop = Math.max(
      headerBottom + 8,
      Math.min(before.top, window.innerHeight - before.height - 8)
    );
    const adjustment = after.top - desiredTop;

    if (Math.abs(adjustment) < 2) {
      return;
    }

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;

    try {
      root.style.scrollBehavior = "auto";
      window.scrollTo({
        top: window.scrollY + adjustment,
        behavior: "auto",
      });
    } finally {
      root.style.scrollBehavior = previousScrollBehavior;
    }
  };

  return (
    <div className="space-y-16">
      <section aria-labelledby="flagship-heading">
        <motion.div
          initial={{ opacity: 1, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <h3 id="flagship-heading" className="text-2xl sm:text-3xl font-bold text-white mb-2">
            Flagship projects
          </h3>
          <p className="text-neutral-400 text-base sm:text-lg max-w-2xl">
            The strongest work in this portfolio — full-stack, production and mobile builds with
            the engineering story behind each one.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 gap-6">
          {flagship.map((project, index) => (
            <ProjectCard
              key={project.link}
              project={project}
              index={index}
              featured
              isExpanded={expandedProjectId === project.link}
              anotherProjectExpanded={
                expandedProjectId !== null &&
                expandedProjectId !== project.link
              }
              onToggle={(button) => handleToggle(project.link, button)}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="beta-heading">
        <motion.div
          initial={{ opacity: 1, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <h3 id="beta-heading" className="text-2xl sm:text-3xl font-bold text-white mb-2">
            More products
          </h3>
          <p className="text-neutral-400 text-base sm:text-lg max-w-2xl">
            Independent beta products — working today, labelled honestly about where they stand.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {beta.map((project, index) => (
            <ProjectCard
              key={project.link}
              project={project}
              index={index}
              isExpanded={expandedProjectId === project.link}
              anotherProjectExpanded={
                expandedProjectId !== null &&
                expandedProjectId !== project.link
              }
              onToggle={(button) => handleToggle(project.link, button)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default FeaturedWork;
