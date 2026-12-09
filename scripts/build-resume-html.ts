import type {
  ResumeCertification,
  ResumeEducation,
  ResumeExperience,
  ResumeProject,
} from "../src/constants/resume-data";
import {
  resumeAdditionalProject,
  resumeCertifications,
  resumeClientProjects,
  resumeEducation,
  resumeExperience,
  resumeNovaCart,
  resumeProfile,
  resumeSkillGroups,
  resumeSummary,
} from "../src/constants/resume-data";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLink(label: string, href: string): string {
  return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

function renderLinks(links: { label: string; href: string }[]): string {
  return links.map(({ label, href }) => renderLink(label, href)).join(" <span class=\"sep\">|</span> ");
}

function renderSkillGroups(): string {
  return resumeSkillGroups
    .map(
      (group) =>
        `<p class="skill-line"><strong>${escapeHtml(group.label)}:</strong> ${group.skills
          .map(escapeHtml)
          .join(", ")}</p>`
    )
    .join("");
}

function renderExperience(items: ResumeExperience[]): string {
  return items
    .map(
      (job) => `
        <article class="entry">
          <p class="entry-head"><strong>${escapeHtml(job.role)}</strong> <span class="sep">|</span>
            ${escapeHtml(job.company)} <span class="sep">|</span>
            ${escapeHtml(job.start)}–${escapeHtml(job.end)} <span class="sep">|</span>
            ${escapeHtml(job.location)}</p>
          <ul>${job.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
        </article>`
    )
    .join("");
}

function renderProject(project: ResumeProject): string {
  const projectLink = project.link
    ? `<p class="project-links">${renderLink(
        new URL(project.link).hostname.replace(/^www\./, ""),
        project.link
      )}${project.tags?.length ? ` <span class="sep">|</span> ` : ""}${project.tags
        ?.map(escapeHtml)
        .join(" <span class=\"sep\">|</span> ") ?? ""}</p>`
    : project.tags?.length
      ? `<p class="project-links">${project.tags.map(escapeHtml).join(" <span class=\"sep\">|</span> ")}</p>`
      : "";

  return `
    <article class="entry project">
      <p class="entry-head"><strong>${escapeHtml(project.name)}</strong> <span class="sep">|</span>
        ${escapeHtml(project.heading)}</p>
      ${project.description ? `<p class="project-description">${escapeHtml(project.description)}</p>` : ""}
      ${projectLink}
      ${
        project.links?.length
          ? `<p class="project-evidence">${renderLinks(project.links)}</p>`
          : ""
      }
      <ul>${project.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
    </article>`;
}

function renderCertifications(items: ResumeCertification[]): string {
  return items
    .map(
      (certificate) =>
        `<p class="certification">${escapeHtml(certificate.provider)} — ${escapeHtml(
          certificate.name
        )} <span class="sep">|</span> ${escapeHtml(certificate.date)} <span class="sep">|</span>
          ${renderLink("Verify certificate", certificate.verifyUrl)} <span class="sep">|</span>
          ID: ${escapeHtml(certificate.id)}</p>`
    )
    .join("");
}

function renderEducation(items: ResumeEducation[]): string {
  return items
    .map(
      (item) =>
        `<p class="education-line">${escapeHtml(item.degree)} <span class="sep">|</span>
          ${escapeHtml(item.school)} <span class="sep">|</span> ${escapeHtml(item.year)}</p>`
    )
    .join("");
}

export function buildResumeHtml(): string {
  const { name, title, tagline, location, email, website, github, linkedIn, leetcode, fiverr } =
    resumeProfile;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="robots" content="noindex" />
  <title>${escapeHtml(name)} — Resume</title>
  <style>
    @page { size: A4; margin: 0.53in 0.6in 0.55in; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: #303b48;
      background: #fff;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 10pt;
      line-height: 1.36;
    }
    header { text-align: center; margin-bottom: 20pt; }
    h1 { margin: 0; color: #17364b; font-size: 22pt; line-height: 1.2; }
    .title-line { margin: 5pt 0 0; color: #245c7e; font-size: 11pt; font-weight: 700; }
    .contact-line { margin: 5pt 0 0; }
    .profile-links { margin: 4pt 0 0; }
    a { color: #245c7e; text-decoration: underline; text-underline-offset: 1px; }
    .sep { color: #526170; padding: 0 2pt; }
    section { margin: 0 0 13pt; }
    h2 {
      margin: 0 0 5pt;
      padding-bottom: 3pt;
      color: #245c7e;
      border-bottom: 0.7pt solid #bfd0dc;
      font-size: 10.5pt;
      line-height: 1.25;
      text-transform: uppercase;
    }
    .summary { margin: 0; }
    .skill-line { margin: 0 0 3pt; }
    .skill-line:last-child { margin-bottom: 0; }
    .entry { margin: 0 0 9pt; }
    .entry:last-child { margin-bottom: 0; }
    .entry-head { margin: 0 0 3pt; font-weight: 600; }
    .entry-head strong { color: #17364b; font-size: 10.5pt; }
    ul { margin: 2pt 0 0; padding-left: 17pt; }
    li { margin: 0 0 2pt; padding-left: 1pt; }
    .project-description { margin: 2pt 0 0; }
    .project-links, .project-evidence { margin: 2pt 0 0; }
    .project ul { margin-top: 3pt; }
    .certification, .education-line { margin: 0 0 4pt; }
    .resume-page {
      display: flex;
      min-height: 10.5in;
      flex-direction: column;
      break-after: page;
      page-break-after: always;
    }
    .resume-page:last-child { break-after: auto; page-break-after: auto; }
    .page-footer {
      margin-top: auto;
      padding-top: 18pt;
      color: #687485;
      font-size: 8.5pt;
      text-align: center;
    }
    @media screen {
      body { max-width: 760px; margin: 32px auto; padding: 34px 42px; box-shadow: 0 2px 18px #0002; }
      .resume-page { min-height: 0; margin-bottom: 36px; padding-bottom: 24px; border-bottom: 1px dashed #cbd5e1; }
      .page-footer { margin-top: 40px; }
    }
  </style>
</head>
<body>
  <div class="resume-page">
  <header>
    <h1>${escapeHtml(name.toUpperCase())}</h1>
    <p class="title-line">${escapeHtml(title.toUpperCase())} <span class="sep">|</span>
      ${escapeHtml(tagline.toUpperCase())}</p>
    <p class="contact-line">${escapeHtml(location)} <span class="sep">|</span>
      ${renderLink(email, `mailto:${email}`)} <span class="sep">|</span>
      ${escapeHtml(resumeProfile.availability)}</p>
    <p class="profile-links">${renderLinks([
      { label: "Portfolio", href: website },
      { label: "GitHub", href: github },
      { label: "LinkedIn", href: linkedIn },
      { label: "LeetCode", href: leetcode },
      { label: "Fiverr", href: fiverr },
    ])}</p>
  </header>

  <section>
    <h2>Profile</h2>
    <p class="summary">${escapeHtml(resumeSummary)}</p>
  </section>

  <section>
    <h2>Technical Skills</h2>
    ${renderSkillGroups()}
  </section>

  <section>
    <h2>Professional Experience</h2>
    ${renderExperience(resumeExperience)}
  </section>

  <section class="featured-project">
    <h2>Featured Full-Stack &amp; Infrastructure Project</h2>
    ${renderProject(resumeNovaCart)}
  </section>
  <footer class="page-footer">${escapeHtml(name.toUpperCase())} <span class="sep">|</span> Full-Stack + Cloud &amp; DevOps</footer>
  </div>

  <div class="resume-page">
    <section>
      <h2>Selected Client Engineering Projects</h2>
      ${resumeClientProjects.map(renderProject).join("")}
    </section>

    <section>
      <h2>Additional Product</h2>
      ${renderProject(resumeAdditionalProject)}
    </section>

    <section>
      <h2>Certifications</h2>
      ${renderCertifications(resumeCertifications)}
    </section>

    <section>
      <h2>Education</h2>
      ${renderEducation(resumeEducation)}
    </section>
    <footer class="page-footer">${escapeHtml(name.toUpperCase())} <span class="sep">|</span> Full-Stack + Cloud &amp; DevOps</footer>
  </div>
</body>
</html>`;
}
