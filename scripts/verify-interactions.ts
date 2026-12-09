/**
 * Post-mount interaction & regression verification.
 *
 * verify-build.ts checks the static/prerendered state; this script proves the
 * React application actually takes over from the prerendered DOM and stays
 * fully interactive:
 *   1) React mount detection (react container key on #root)
 *   2) No duplicate DOM after mount (single h1/title/JSON-LD, one of each section)
 *   3) Prerendered h1 content === mounted h1 content (no content swap/flicker)
 *   4) Navigation clicks scroll (event handlers work — desktop + mobile menu)
 *   5) Hero CTA, resume download link, contact affordances
 *   6) Accessibility basics survive the mount (skip link, alt coverage)
 *   7) Console/page errors after a full interaction session: 0
 *   8) Long-task count during the session (INP proxy, informational)
 *   9) Clean-URL assertions: `window.location.hash` stays empty after every
 *      normal nav click (logo, primary nav, footer, mobile menu), and any
 *      pre-existing hash fragment is stripped via history.replaceState.
 */
import http from "http";
import { existsSync } from "fs";
import path from "path";
import fsp from "fs/promises";
import puppeteer from "puppeteer";

const buildDir = path.resolve(__dirname, "..", "build");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function startServer(): Promise<{ server: http.Server; port: number }> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const safePath = path.normalize(urlPath).replace(/^(\.\.[\/\\])+/, "");
      let filePath = path.join(buildDir, safePath);
      if (safePath === "/" || safePath.endsWith("/") || !existsSync(filePath)) {
        filePath = path.join(buildDir, "index.html");
      }
      if (!existsSync(filePath)) {
        res.writeHead(404).end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      fsp.readFile(filePath).then((data) => {
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        res.end(data);
      });
    });
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, port: (server.address() as { port: number }).port })
    );
  });
}

function getChrome(): string | undefined {
  const env = process.env.PUPPETEER_EXECUTABLE_PATH || process.env.CHROME_PATH;
  if (env && existsSync(env)) return env;
  return [
    "/usr/local/bin/chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
  ]
    .map((p) => (existsSync(p) ? p : undefined))
    .find(Boolean);
}

const SECTION_IDS = ["home", "about", "services", "work", "resume", "skills", "testimonials", "contact", "footer"];

async function main(): Promise<void> {
  const { server, port } = await startServer();
  const base = `http://127.0.0.1:${port}`;
  const results: string[] = [];
  const failures: string[] = [];
  const check = (name: string, ok: boolean, detail: string) => {
    results.push(`${ok ? "PASS" : "FAIL"}  ${name}  ${detail}`);
    if (!ok) failures.push(name);
  };

  const browser = await puppeteer.launch({
    headless: true,
    ...(getChrome() ? { executablePath: getChrome() } : {}),
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    // ---------- Raw (pre-JS) reference values ----------
    const raw = await (await fetch(`${base}/`)).text();
    const rawH1 = raw.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() || "";

    // ---------- Desktop: mount + interactions ----------
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
    page.on("pageerror", (e) => pageErrors.push(String(e)));
    await page.evaluateOnNewDocument(() => {
      (window as unknown as { __longTasks: number }).__longTasks = 0;
      try {
        new PerformanceObserver((list) => {
          (window as unknown as { __longTasks: number }).__longTasks += list.getEntries().length;
        }).observe({ entryTypes: ["longtask"] });
      } catch {
        /* PerformanceObserver support varies */
      }
    });

    await page.goto(base + "/", { waitUntil: "networkidle0", timeout: 60000 });

    // React 18 sets a __reactContainer$… internal key on the container once mounted.
    const mounted = await page.waitForFunction(
      () =>
        !!document.getElementById("root") &&
        Object.keys(document.getElementById("root")!).some((k) => k.startsWith("__reactContainer")),
      { timeout: 15000 }
    );
    check("desktop-react-mounted", !!mounted, "#root carries a React 18 container key (client render took over)");
    await new Promise((r) => setTimeout(r, 500)); // let post-mount effects settle

    // Sections below the fold mount lazily (IntersectionObserver gate in
    // LazySection), so walk the page once — like a real visitor scrolling —
    // and wait until every section has mounted before asserting on the DOM.
    await page.evaluate(() => {
      window.__pendingSections = () => document.querySelectorAll('[aria-busy="true"]').length;
    });
    for (let y = 0; y <= await page.evaluate(() => document.body.scrollHeight); y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await new Promise((r) => setTimeout(r, 120));
    }
    await page.waitForFunction(
      () => document.querySelectorAll('[aria-busy="true"]').length === 0,
      { timeout: 30000, polling: 400 }
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 500));

    const dom = await page.evaluate((ids: string[]) => {
      const h1s = document.querySelectorAll("h1");
      const h1 = h1s[0]?.textContent?.replace(/\s+/g, " ").trim() || "";
      return {
        h1Count: h1s.length,
        h1,
        titleCount: document.querySelectorAll("title").length,
        jsonLdCount: document.querySelectorAll('script[type="application/ld+json"]').length,
        sectionCounts: Object.fromEntries(ids.map((id) => [id, document.querySelectorAll(`#${id}`).length])),
        navLinkCount: document.querySelectorAll('nav a[href^="#"]').length,
        imgsMissingAlt: Array.from(document.images).filter((i) => !i.hasAttribute("alt")).length,
        imgsBroken: Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).length,
        skipLink: !!document.querySelector('a[href="#main-content"]'),
        resumeBtn: !!document.querySelector('nav a[aria-label="Download resume PDF"]'),
        contactMailto: document.querySelectorAll('#contact a[href^="mailto:"]').length,
        contactForm: !!document.querySelector("#contact form"),
      };
    }, SECTION_IDS);

    check("desktop-h1-single", dom.h1Count === 1, `exactly one <h1> after mount (found ${dom.h1Count})`);
    check(
      "desktop-h1-content-stable",
      dom.h1.length > 0 && dom.h1 === rawH1,
      `prerendered and mounted h1 text match: "${dom.h1.slice(0, 60)}"`
    );
    check("desktop-title-single", dom.titleCount === 1, `exactly one <title> after mount (${dom.titleCount})`);
    check("desktop-jsonld-single", dom.jsonLdCount === 1, `exactly one JSON-LD block after mount (${dom.jsonLdCount})`);
    const dupSections = Object.entries(dom.sectionCounts).filter(([, n]) => (n as number) !== 1);
    check(
      "desktop-no-duplicate-sections",
      dupSections.length === 0,
      dupSections.length === 0 ? "all 9 sections present exactly once" : `duplicated: ${dupSections.map(([id, n]) => `${id}×${n}`).join(", ")}`
    );
    check("desktop-nav-links", dom.navLinkCount >= 7, `${dom.navLinkCount} in-page nav anchors rendered`);
    check("desktop-images-alt", dom.imgsMissingAlt === 0, `all <img> have alt (${dom.imgsMissingAlt} missing)`);
    check("desktop-images-loaded", dom.imgsBroken === 0, `${dom.imgsBroken} broken images after load`);
    check("desktop-skip-link", dom.skipLink, "skip-to-content link present after mount");
    check("desktop-resume-button", dom.resumeBtn, "resume download button rendered in nav");
    check(
      "desktop-contact-affordance",
      dom.contactMailto > 0 || dom.contactForm,
      `mailto links: ${dom.contactMailto}, form: ${dom.contactForm}`
    );

    // ---------- Project case-study expansion ----------
    const flagshipButton = 'button[aria-controls="project-case-study-novacart"]';
    const flagshipRegion = "#project-case-study-novacart [data-case-study-panel]";
    const initialCaseStudy = await page.evaluate((selector) => {
      const button = document.querySelector<HTMLButtonElement>(selector);
      const controlledRegion = button?.getAttribute("aria-controls")
        ? document.getElementById(button.getAttribute("aria-controls")!)
        : null;
      const image = document.getElementById("project-title-novacart")
        ?.closest("article")
        ?.querySelector("img");
      const rect = image?.getBoundingClientRect();
      return {
        expanded: button?.getAttribute("aria-expanded"),
        label: button?.textContent?.replace(/\s+/g, " ").trim(),
        regionExists: !!controlledRegion,
        regionHidden: controlledRegion?.getAttribute("aria-hidden") === "true",
        regionInert: controlledRegion?.hasAttribute("inert") ?? false,
        imageWidth: rect?.width ?? 0,
        imageHeight: rect?.height ?? 0,
      };
    }, flagshipButton);
    check(
      "flagship-details-initial-state",
      initialCaseStudy.expanded === "false" &&
        initialCaseStudy.label?.includes("View details") &&
        initialCaseStudy.regionExists &&
        initialCaseStudy.regionHidden &&
        initialCaseStudy.regionInert,
      "case study starts collapsed with a persistent inert region and accurate toggle label"
    );
    check(
      "flagship-image-fit",
      await page.$eval(
        "#project-title-novacart",
        (title) => getComputedStyle(title.closest("article")!.querySelector("img")!).objectFit
      ) === "contain",
      "featured architecture image uses contain without hover scaling"
    );

    await page.$eval(flagshipButton, (button) => button.click());
    await page.waitForFunction(
      (button) => document.querySelector(button)?.getAttribute("aria-expanded") === "true",
      { timeout: 5000 },
      flagshipButton
    );
    await page.waitForSelector(flagshipRegion, { timeout: 5000 });
    await new Promise((r) => setTimeout(r, 300));
    const expandedCaseStudy = await page.evaluate((regionSelector) => {
      const title = document.getElementById("project-title-novacart");
      const article = title?.closest("article");
      const image = article?.querySelector("img");
      const imageRect = image?.getBoundingClientRect();
      const articleRect = article?.getBoundingClientRect();
      const region = document.querySelector(regionSelector);
      const regionRect = region?.getBoundingClientRect();
      const metrics = region?.querySelector<HTMLElement>('[aria-label="Verified engineering metrics"] > div');
      return {
        imageWidth: imageRect?.width ?? 0,
        imageHeight: imageRect?.height ?? 0,
        articleLeft: articleRect?.left ?? 0,
        articleWidth: articleRect?.width ?? 0,
        regionLeft: regionRect?.left ?? 0,
        regionWidth: regionRect?.width ?? 0,
        metricColumns: metrics ? getComputedStyle(metrics).gridTemplateColumns.split(" ").length : 0,
        text: region?.textContent ?? "",
        evidenceLinks: region?.querySelectorAll('a[href^="https://github.com/"]').length ?? 0,
      };
    }, flagshipRegion);
    check(
      "flagship-case-study-full-width",
      expandedCaseStudy.regionWidth >= expandedCaseStudy.articleWidth * 0.95 &&
        Math.abs(expandedCaseStudy.regionLeft - expandedCaseStudy.articleLeft) < 3,
      `case study spans the card width (${Math.round(expandedCaseStudy.regionWidth)}px of ${Math.round(expandedCaseStudy.articleWidth)}px)`
    );
    check(
      "flagship-image-stable-on-expand",
      Math.abs(initialCaseStudy.imageWidth - expandedCaseStudy.imageWidth) < 1 &&
        Math.abs(initialCaseStudy.imageHeight - expandedCaseStudy.imageHeight) < 1,
      `image dimensions unchanged by expansion (${Math.round(expandedCaseStudy.imageWidth)}×${Math.round(expandedCaseStudy.imageHeight)}px)`
    );
    check(
      "flagship-engineering-content-preserved",
      expandedCaseStudy.text.includes("1,380") &&
        expandedCaseStudy.text.includes("6/6") &&
        expandedCaseStudy.evidenceLinks > 0,
      "engineering metrics and GitHub evidence remain in the expanded region"
    );
    check(
      "flagship-details-toggle-label",
      (await page.$eval(flagshipButton, (button) => button.textContent || "")).includes("Hide details"),
      "expanded toggle reads Hide details"
    );

    await page.focus(flagshipButton);
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      (button) => document.querySelector(button)?.getAttribute("aria-expanded") === "false",
      {},
      flagshipButton
    );
    await page.waitForFunction((region) => !document.querySelector(region), {}, flagshipRegion);
    await page.focus(flagshipButton);
    await page.keyboard.press("Space");
    await page.waitForFunction(
      (button, region) =>
        document.querySelector(button)?.getAttribute("aria-expanded") === "true" &&
        !!document.querySelector(region),
      {},
      flagshipButton,
      flagshipRegion
    );
    await page.keyboard.press("Space");
    await page.waitForFunction(
      (button) => document.querySelector(button)?.getAttribute("aria-expanded") === "false",
      {},
      flagshipButton
    );
    await page.waitForFunction((region) => !document.querySelector(region), {}, flagshipRegion);
    check("flagship-details-keyboard", true, "Enter and Space both toggle the case study");

    for (const width of [320, 360, 375, 390, 414, 640, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewport({ width, height: 900 });
      const collapsedLayout = await page.evaluate((buttonSelector) => {
        const title = document.getElementById("project-title-novacart");
        const article = title?.closest("article");
        const imageRect = article?.querySelector("img")?.getBoundingClientRect();
        const button = document.querySelector<HTMLButtonElement>(buttonSelector);
        const liveLink = Array.from(article?.querySelectorAll("a") ?? []).find((a) =>
          a.textContent?.includes("View live")
        );
        const githubLink = Array.from(article?.querySelectorAll("a") ?? []).find((a) =>
          a.textContent?.includes("GitHub")
        );
        return {
          imageWidth: imageRect?.width ?? 0,
          imageHeight: imageRect?.height ?? 0,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          articleWidth: article?.getBoundingClientRect().width ?? 0,
          articleScrollWidth: article?.scrollWidth ?? 0,
          toggleWidth: button?.getBoundingClientRect().width ?? 0,
          actionTopDifference:
            liveLink && githubLink
              ? Math.abs(liveLink.getBoundingClientRect().top - githubLink.getBoundingClientRect().top)
              : 0,
        };
      }, flagshipButton);

      await page.click(flagshipButton);
      await page.waitForFunction(
        (button, region) =>
          document.querySelector(button)?.getAttribute("aria-expanded") === "true" &&
          !!document.querySelector(region),
        {},
        flagshipButton,
        flagshipRegion
      );
      await new Promise((r) => setTimeout(r, 300));
      const responsiveLayout = await page.evaluate((regionSelector) => {
        const title = document.getElementById("project-title-novacart");
        const article = title?.closest("article");
        const imageRect = article?.querySelector("img")?.getBoundingClientRect();
        const region = document.querySelector(regionSelector);
        const regionRect = region?.getBoundingClientRect();
        const metrics = region?.querySelector<HTMLElement>('[aria-label="Verified engineering metrics"] > div');
        return {
          imageWidth: imageRect?.width ?? 0,
          imageHeight: imageRect?.height ?? 0,
          regionWidth: regionRect?.width ?? 0,
          articleWidth: article?.getBoundingClientRect().width ?? 0,
          articleScrollWidth: article?.scrollWidth ?? 0,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
          metricColumns: metrics ? getComputedStyle(metrics).gridTemplateColumns.split(" ").length : 0,
        };
      }, flagshipRegion);
      const expectedMetricColumns = width < 640 ? 1 : width < 1280 ? 2 : 4;
      check(
        `flagship-responsive-${width}-image-stable`,
        Math.abs(collapsedLayout.imageWidth - responsiveLayout.imageWidth) < 1 &&
          Math.abs(collapsedLayout.imageHeight - responsiveLayout.imageHeight) < 1,
        `${width}px image dimensions remain stable during expansion`
      );
      check(
        `flagship-responsive-${width}-metrics`,
        responsiveLayout.metricColumns === expectedMetricColumns,
        `${width}px viewport uses ${responsiveLayout.metricColumns} metric column(s)`
      );
      check(
        `flagship-responsive-${width}-no-overflow`,
        collapsedLayout.pageWidth <= collapsedLayout.viewportWidth &&
          collapsedLayout.articleScrollWidth <= collapsedLayout.articleWidth + 1 &&
          responsiveLayout.articleScrollWidth <= responsiveLayout.articleWidth + 1 &&
          responsiveLayout.pageWidth <= responsiveLayout.viewportWidth,
        `${width}px viewport has no horizontal page or card overflow`
      );
      check(
        `flagship-responsive-${width}-details-width`,
        responsiveLayout.regionWidth >= responsiveLayout.articleWidth * 0.95,
        `${width}px case study spans the card width`
      );
      if (width < 640) {
        check(
          `flagship-responsive-${width}-actions`,
          collapsedLayout.actionTopDifference < 1 &&
            collapsedLayout.toggleWidth >= collapsedLayout.articleWidth * 0.75,
          `${width}px live/GitHub actions share a row and details toggle is full width`
        );
      }

      await page.click(flagshipButton);
      await page.waitForFunction((region) => !document.querySelector(region), {}, flagshipRegion);
    }

    await page.setViewport({ width: 1280, height: 800 });

    const betaCaseStudyId = await page.evaluate(() =>
      document
        .getElementById("beta-heading")
        ?.closest("section")
        ?.querySelector<HTMLButtonElement>('button[aria-controls]')
        ?.getAttribute("aria-controls") ?? ""
    );
    check("nonfeatured-details-found", betaCaseStudyId.length > 0, "a non-featured case-study toggle is present");
    if (betaCaseStudyId) {
      const betaButton = `button[aria-controls="${betaCaseStudyId}"]`;
      const betaRegion = `#${betaCaseStudyId} [data-case-study-panel]`;
      await page.setViewport({ width: 375, height: 812 });
      const betaImageBefore = await page.$eval(betaButton, (button) => {
        const image = button.closest("article")?.querySelector("img");
        return { width: image?.offsetWidth ?? 0, height: image?.offsetHeight ?? 0 };
      });
      await page.click(betaButton);
      await page.waitForFunction(
        (button, region) =>
          document.querySelector(button)?.getAttribute("aria-expanded") === "true" &&
          !!document.querySelector(region),
        {},
        betaButton,
        betaRegion
      );
      await new Promise((r) => setTimeout(r, 300));
      const betaImageAfter = await page.$eval(betaButton, (button) => {
        const article = button.closest("article");
        const overview = article?.firstElementChild;
        const region = article?.querySelector('[role="region"]');
        const image = article?.querySelector("img");
        const articleRect = article?.getBoundingClientRect();
        const overviewRect = overview?.getBoundingClientRect();
        const regionRect = region?.getBoundingClientRect();
        return {
          width: image?.offsetWidth ?? 0,
          height: image?.offsetHeight ?? 0,
          articleWidth: articleRect?.width ?? 0,
          overviewBottom: overviewRect?.bottom ?? 0,
          regionLeft: regionRect?.left ?? 0,
          regionTop: regionRect?.top ?? 0,
          regionWidth: regionRect?.width ?? 0,
          pageWidth: document.documentElement.scrollWidth,
          viewportWidth: window.innerWidth,
        };
      });
      check(
        "nonfeatured-image-and-layout-stable",
        Math.abs(betaImageBefore.width - betaImageAfter.width) < 1 &&
          Math.abs(betaImageBefore.height - betaImageAfter.height) < 1 &&
          betaImageAfter.regionTop >= betaImageAfter.overviewBottom - 1 &&
          betaImageAfter.regionWidth >= betaImageAfter.articleWidth * 0.95 &&
          betaImageAfter.pageWidth <= betaImageAfter.viewportWidth,
        `image ${Math.round(betaImageBefore.width)}×${Math.round(betaImageBefore.height)} → ${Math.round(betaImageAfter.width)}×${Math.round(betaImageAfter.height)}; region ${Math.round(betaImageAfter.regionWidth)}px of ${Math.round(betaImageAfter.articleWidth)}px; region top ${Math.round(betaImageAfter.regionTop)}px / overview bottom ${Math.round(betaImageAfter.overviewBottom)}px; page ${betaImageAfter.pageWidth}px / viewport ${betaImageAfter.viewportWidth}px`
      );
      await page.click(betaButton);
      await page.waitForFunction((region) => !document.querySelector(region), {}, betaRegion);
    }

    // ---------- Mutually exclusive project accordion ----------
    const projectToggleSelector = 'button[aria-controls^="project-case-study-"]';
    const expandedToggleSelector = `${projectToggleSelector}[aria-expanded="true"]`;
    const novaSelector = 'button[aria-controls="project-case-study-novacart"]';
    const skrSelector = 'button[aria-controls="project-case-study-skr-e-commerce"]';
    const betaSelector =
      `section[aria-labelledby="beta-heading"] ${projectToggleSelector}`;

    const scrollProjectButtonIntoView = async (selector: string): Promise<void> => {
      await page.$eval(selector, (button) => {
        const root = document.documentElement;
        const previousScrollBehavior = root.style.scrollBehavior;

        try {
          root.style.scrollBehavior = "auto";
          button.scrollIntoView({ block: "center", behavior: "auto" });
        } finally {
          root.style.scrollBehavior = previousScrollBehavior;
        }
      });
      await new Promise((resolve) => setTimeout(resolve, 450));
    };

    const waitForProjectPanel = async (selector: string): Promise<void> => {
      await page.waitForFunction(
        (buttonSelector) => {
          const button = document.querySelector(buttonSelector);
          const regionId = button?.getAttribute("aria-controls");
          const panel = regionId
            ? document
                .getElementById(regionId)
                ?.querySelector<HTMLElement>("[data-case-study-panel]")
            : null;

          return !!panel && Number(getComputedStyle(panel).opacity) >= 0.99;
        },
        {},
        selector
      );
    };

    const clickProject = async (
      selector: string,
      expanded: boolean
    ): Promise<void> => {
      await scrollProjectButtonIntoView(selector);
      await page.click(selector);
      await page.waitForFunction(
        (buttonSelector, expected) =>
          document
            .querySelector(buttonSelector)
            ?.getAttribute("aria-expanded") === String(expected),
        {},
        selector,
        expanded
      );

      if (expanded) {
        await waitForProjectPanel(selector);
      } else {
        await page.waitForFunction(
          (buttonSelector) => {
            const button = document.querySelector(buttonSelector);
            const regionId = button?.getAttribute("aria-controls");
            return !regionId ||
              !document
                .getElementById(regionId)
                ?.querySelector("[data-case-study-panel]");
          },
          {},
          selector
        );
      }
    };

    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewport({ width, height: 900 });
      await page.waitForFunction(
        (selector) => !document.querySelector(selector),
        {},
        expandedToggleSelector
      );
      await page.waitForFunction(
        () => !document.querySelector("[data-case-study-panel]")
      );

      await clickProject(novaSelector, true);
      await scrollProjectButtonIntoView(skrSelector);
      const beforeTop = await page.$eval(
        skrSelector,
        (button) => button.getBoundingClientRect().top
      );
      await page.click(skrSelector);
      await page.waitForFunction(
        (selector) =>
          document.querySelector(selector)?.getAttribute("aria-expanded") === "true",
        {},
        skrSelector
      );
      await page.waitForFunction(
        () =>
          !document
            .getElementById("project-case-study-novacart")
            ?.querySelector("[data-case-study-panel]")
      );
      await waitForProjectPanel(skrSelector);

      const switched = await page.evaluate((selectors) => {
        const selectedButton = document.querySelector(selectors.skr);
        const novaButton = document.querySelector(selectors.nova);
        const novaRegion = document.getElementById("project-case-study-novacart");
        return {
          novaClosed: novaButton?.getAttribute("aria-expanded") === "false",
          skrOpen: selectedButton?.getAttribute("aria-expanded") === "true",
          expandedCount: document.querySelectorAll(selectors.expanded).length,
          top: selectedButton?.getBoundingClientRect().top ?? 0,
          focused: document.activeElement === selectedButton,
          novaRegionRetained: !!novaRegion,
          novaRegionHidden: novaRegion?.getAttribute("aria-hidden") === "true",
          novaRegionInert: novaRegion?.hasAttribute("inert") ?? false,
          noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
        };
      }, {
        nova: novaSelector,
        skr: skrSelector,
        expanded: expandedToggleSelector,
      });
      check(
        `accordion-${width}-single-open`,
        switched.novaClosed && switched.skrOpen && switched.expandedCount === 1,
        "Previous flagship closed and selected flagship opened"
      );
      check(
        `accordion-${width}-scroll-stable`,
        Math.abs(switched.top - beforeTop) <= 8,
        `Selected toggle moved ${Math.abs(switched.top - beforeTop).toFixed(1)}px after the switch`
      );
      check(
        `accordion-${width}-focus-and-region`,
        switched.focused &&
          switched.novaRegionRetained &&
          switched.novaRegionHidden &&
          switched.novaRegionInert,
        "Selected toggle retains focus and the closed region remains inert"
      );
      check(
        `accordion-${width}-overflow`,
        switched.noOverflow,
        "No horizontal page overflow after switching"
      );

      await clickProject(betaSelector, true);
      const betaSwitch = await page.evaluate((selectors) => ({
        singleOpen: document.querySelectorAll(selectors.expanded).length === 1,
        previousClosed:
          document.querySelector(selectors.skr)?.getAttribute("aria-expanded") === "false",
      }), {
        skr: skrSelector,
        expanded: expandedToggleSelector,
      });
      check(
        `accordion-${width}-cross-category`,
        betaSwitch.singleOpen && betaSwitch.previousClosed,
        "Opening a beta project closes the flagship project"
      );

      await clickProject(novaSelector, true);
      const reverseSwitch = await page.evaluate((selectors) => ({
        singleOpen: document.querySelectorAll(selectors.expanded).length === 1,
        betaClosed:
          document.querySelector(selectors.beta)?.getAttribute("aria-expanded") === "false",
      }), {
        beta: betaSelector,
        expanded: expandedToggleSelector,
      });
      check(
        `accordion-${width}-reverse-switch`,
        reverseSwitch.singleOpen && reverseSwitch.betaClosed,
        "Switching back to the flagship closes the beta project"
      );

      await scrollProjectButtonIntoView(skrSelector);
      const keyboardBeforeTop = await page.$eval(
        skrSelector,
        (button) => button.getBoundingClientRect().top
      );
      await page.$eval(skrSelector, (button) =>
        button.focus({ preventScroll: true })
      );
      await page.keyboard.press("Enter");
      await page.waitForFunction(
        (selector) =>
          document.querySelector(selector)?.getAttribute("aria-expanded") === "true",
        {},
        skrSelector
      );
      await page.waitForFunction(
        () =>
          !document
            .getElementById("project-case-study-novacart")
            ?.querySelector("[data-case-study-panel]")
      );
      await waitForProjectPanel(skrSelector);
      const keyboardSwitch = await page.evaluate((selector) => {
        const button = document.querySelector(selector);
        return {
          focused: document.activeElement === button,
          top: button?.getBoundingClientRect().top ?? 0,
          expandedCount: document.querySelectorAll(
            'button[aria-controls^="project-case-study-"][aria-expanded="true"]'
          ).length,
        };
      }, skrSelector);
      check(
        `accordion-${width}-keyboard-switch`,
        keyboardSwitch.focused &&
          keyboardSwitch.expandedCount === 1 &&
          Math.abs(keyboardSwitch.top - keyboardBeforeTop) <= 8,
        "Enter switches projects without moving focus or the selected toggle"
      );
      await page.keyboard.press("Space");
      await page.waitForFunction(
        (selector) =>
          document.querySelector(selector)?.getAttribute("aria-expanded") === "false",
        {},
        skrSelector
      );
      await page.waitForFunction(
        () => !document.querySelector("[data-case-study-panel]")
      );

      await page.evaluate(() => {
        const root = document.documentElement;
        root.style.scrollBehavior = "auto";
        window.scrollTo({ top: 0, behavior: "auto" });
        root.style.scrollBehavior = "";
      });
      const scrollBeforeRapidClicks = await page.evaluate(() => window.scrollY);
      await page.$eval(novaSelector, (button) => button.click());
      await page.$eval(skrSelector, (button) => button.click());
      await page.$eval(betaSelector, (button) => button.click());
      await page.waitForFunction(
        (selectors) =>
          document.querySelector(selectors.beta)?.getAttribute("aria-expanded") === "true" &&
          document.querySelectorAll(selectors.expanded).length === 1,
        {},
        { beta: betaSelector, expanded: expandedToggleSelector }
      );
      await waitForProjectPanel(betaSelector);
      const rapidSwitch = await page.evaluate((selectors) => ({
        scrollY: window.scrollY,
        focused: document.activeElement === document.querySelector(selectors.beta),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      }), { beta: betaSelector });
      check(
        `accordion-${width}-rapid-offscreen-switch`,
        rapidSwitch.focused &&
          rapidSwitch.noOverflow &&
          Math.abs(rapidSwitch.scrollY - scrollBeforeRapidClicks) < 2,
        "Rapid offscreen switching keeps one project open without scrolling the viewport"
      );
      await page.$eval(betaSelector, (button) => button.click());
      await page.waitForFunction(
        (selectors) =>
          document.querySelector(selectors.beta)?.getAttribute("aria-expanded") === "false" &&
          document.querySelectorAll(selectors.expanded).length === 0,
        {},
        { beta: betaSelector, expanded: expandedToggleSelector }
      );
      await page.waitForFunction(
        () => !document.querySelector("[data-case-study-panel]")
      );
    }

    await page.setViewport({ width: 375, height: 812 });
    await clickProject(novaSelector, true);
    await page.evaluate(() => {
      const root = document.documentElement;
      root.style.scrollBehavior = "auto";
      window.scrollTo({
        top: root.scrollHeight,
        behavior: "auto",
      });
      root.style.scrollBehavior = "";
    });
    const boundaryBefore = await page.evaluate(() => ({
      scrollY: window.scrollY,
      maxScrollY: document.documentElement.scrollHeight - window.innerHeight,
    }));
    await page.$eval(betaSelector, (button) => button.click());
    await page.waitForFunction(
      (selectors) =>
        document.querySelector(selectors.beta)?.getAttribute("aria-expanded") === "true",
      {},
      { beta: betaSelector }
    );
    await waitForProjectPanel(betaSelector);
    const boundaryAfter = await page.evaluate(() => ({
      scrollY: window.scrollY,
      maxScrollY: document.documentElement.scrollHeight - window.innerHeight,
      noOverflow: document.documentElement.scrollWidth <= window.innerWidth,
    }));
    check(
      "accordion-document-boundary",
      boundaryBefore.scrollY <= boundaryBefore.maxScrollY + 1 &&
        boundaryAfter.scrollY >= 0 &&
        boundaryAfter.scrollY <= boundaryAfter.maxScrollY + 1 &&
        boundaryAfter.noOverflow,
      `Scroll remains within document bounds (${Math.round(boundaryBefore.scrollY)}px → ${Math.round(boundaryAfter.scrollY)}px)`
    );
    await page.$eval(betaSelector, (button) => button.click());
    await page.waitForFunction(
      (selectors) =>
        document.querySelector(selectors.beta)?.getAttribute("aria-expanded") === "false",
      {},
      { beta: betaSelector }
    );
    await page.waitForFunction(() => !document.querySelector("[data-case-study-panel]"));
    await page.setViewport({ width: 1280, height: 800 });

    // ---------- Desktop: clean-URL navigation assertions ----------
    // Each nav click must (a) smooth-scroll the target section into view,
    // (b) leave window.location.hash empty, and (c) NOT push a new history
    // entry. We assert scroll position via getBoundingClientRect().top
    // (the section is near the viewport top after the smooth scroll).

    // Helper: assert URL is clean after a click
    const assertCleanUrl = (label: string) => {
      const hash = page.url().split("#")[1] || "";
      check(
        `desktop-url-clean-after-${label}`,
        hash === "",
        `window.location.hash is empty after clicking ${label} (got "${hash || "<empty>"}")`
      );
    };

    // 1) Logo click from the About section — proves the logo scrolls to top
    //    AND strips any pre-existing hash (we simulate a fragment URL by
    //    setting one via history.replaceState before clicking the logo).
    //    First scroll to #about so the click is from a non-top position.
    await page.evaluate(() => document.getElementById("about")?.scrollIntoView());
    await new Promise((r) => setTimeout(r, 500));
    // Simulate a pre-existing hash (as if the user landed on `/#about`)
    await page.evaluate(() => window.history.replaceState(null, "", "#about"));
    const hashBeforeLogo = await page.evaluate(() => window.location.hash);
    const logo = await page.$('nav a[aria-label*="Sravan Polu Developer"]');
    check("desktop-logo-found", !!logo, "Sravan Polu logo anchor present in nav");
    if (logo) {
      await logo.click();
      await new Promise((r) => setTimeout(r, 1400));
      const topAfterLogo = await page.evaluate(() => window.scrollY);
      const hashAfterLogo = await page.evaluate(() => window.location.hash);
      check(
        "desktop-logo-click-scrolls-to-top",
        topAfterLogo < 80,
        `logo click scrolled to top (scrollY=${Math.round(topAfterLogo)}px)`
      );
      check(
        "desktop-logo-click-removes-existing-hash",
        hashBeforeLogo === "#about" && hashAfterLogo === "",
        `logo click stripped existing #about → hash is now "${hashAfterLogo || "<empty>"}"`
      );
      assertCleanUrl("logo");
    }

    // 2) Main navbar navigation — click each nav anchor, assert scroll
    //    position and clean URL.
    const navAnchors = await page.evaluate(() =>
      Array.from(document.querySelectorAll('nav a[href^="#"]'))
        .filter((a) => !a.getAttribute("aria-label")?.includes("Sravan Polu Developer"))
        .map((a) => ({
          href: a.getAttribute("href") || "",
          label: (a.textContent || "").trim(),
        }))
        .filter((a) => a.href !== "#home") // logo handled above
    );

    for (const { href, label } of navAnchors) {
      const sectionId = href.replace(/^#/, "");
      const selector = `nav a[href="${href}"]`;
      const handle = await page.$(selector);
      if (!handle) {
        check(`desktop-nav-${sectionId}-found`, false, `${selector} not found`);
        continue;
      }
      await handle.click();
      await new Promise((r) => setTimeout(r, 1200));
      const top = await page.evaluate(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? 9999,
        sectionId
      );
      const hash = await page.evaluate(() => window.location.hash);
      check(
        `desktop-nav-${sectionId}-scrolls`,
        top < 160,
        `clicking "${label}" scrolled #${sectionId} near top (top=${Math.round(top)}px)`
      );
      check(
        `desktop-nav-${sectionId}-url-clean`,
        hash === "",
        `URL hash empty after clicking "${label}" (got "${hash || "<empty>"}")`
      );
    }

    // 3) Footer section navigation — secondary nav links (Feedback → #testimonials)
    const footerSectionLinks = await page.evaluate(() =>
      Array.from(document.querySelectorAll('footer nav a[href^="#"]')).map((a) => ({
        href: a.getAttribute("href") || "",
        label: (a.textContent || "").trim(),
      }))
    );
    check(
      "desktop-footer-nav-found",
      footerSectionLinks.length > 0,
      `footer section nav anchors found (${footerSectionLinks.length})`
    );
    for (const { href, label } of footerSectionLinks) {
      const sectionId = href.replace(/^#/, "");
      const handle = await page.$(`footer nav a[href="${href}"]`);
      if (!handle) continue;
      await handle.click();
      await new Promise((r) => setTimeout(r, 1200));
      const top = await page.evaluate(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? 9999,
        sectionId
      );
      const hash = await page.evaluate(() => window.location.hash);
      check(
        `desktop-footer-${sectionId}-scrolls`,
        top < 200,
        `footer click "${label}" scrolled #${sectionId} into view (top=${Math.round(top)}px)`
      );
      check(
        `desktop-footer-${sectionId}-url-clean`,
        hash === "",
        `URL hash empty after footer click "${label}" (got "${hash || "<empty>"}")`
      );
    }

    // 4) Hero CTA → #work (find the button by its label — position-independent)
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll<HTMLButtonElement>("main button")).find((b) =>
        b.textContent?.includes("View Featured Work")
      );
      if (!btn) throw new Error('Hero CTA "View Featured Work" not found');
      btn.click();
    });
    await new Promise((r) => setTimeout(r, 1400));
    const workTop = await page.evaluate(() => document.getElementById("work")!.getBoundingClientRect().top);
    check("desktop-hero-cta-scrolls", workTop < 160, `hero CTA scrolled #work near the top (top=${Math.round(workTop)}px)`);
    assertCleanUrl("hero-cta");

    const resumePdf = await fetch(`${base}/Resume.pdf`);
    check("desktop-resume-pdf", resumePdf.status === 200 && (await resumePdf.arrayBuffer()).byteLength > 10000, "/Resume.pdf serves (>10 KB)");

    const longTasks = await page.evaluate(() => (window as unknown as { __longTasks: number }).__longTasks);
    results.push(`INFO  desktop-long-tasks  ${longTasks} long tasks (>50ms) during session (INP proxy)`);
    check(
      "desktop-no-console-errors",
      consoleErrors.length === 0 && pageErrors.length === 0,
      `${consoleErrors.length} console errors, ${pageErrors.length} page errors`
    );
    await page.close();

    // ---------- Mobile: hamburger menu ----------
    const m = await browser.newPage();
    await m.setViewport({ width: 375, height: 667 });
    const mErrors: string[] = [];
    m.on("pageerror", (e) => mErrors.push(String(e)));
    await m.goto(base + "/", { waitUntil: "networkidle0", timeout: 60000 });
    await m.waitForFunction(
      () =>
        !!document.getElementById("root") &&
        Object.keys(document.getElementById("root")!).some((k) => k.startsWith("__reactContainer")),
      { timeout: 15000 }
    );

    const burger = 'nav button[aria-controls="mobile-menu"]';
    await m.click(burger);
    await m.waitForSelector("#mobile-menu", { timeout: 5000 });
    check("mobile-menu-opens", true, "hamburger opens the mobile menu after mount");

    await m.keyboard.press("Escape");
    await new Promise((r) => setTimeout(r, 400));
    const menuAfterEsc = await m.evaluate(() => !document.getElementById("mobile-menu"));
    check("mobile-menu-escape-closes", menuAfterEsc, "Escape closes the mobile menu");

    await m.click(burger);
    await m.waitForSelector("#mobile-menu", { timeout: 5000 });

    // Click each mobile nav link, assert clean URL + scroll position.
    const mobileLinks = await m.evaluate(() =>
      Array.from(document.querySelectorAll('#mobile-menu a[href^="#"]')).map((a) => ({
        href: a.getAttribute("href") || "",
        label: (a.textContent || "").trim(),
      }))
    );
    for (const { href, label } of mobileLinks) {
      const sectionId = href.replace(/^#/, "");
      // Re-open menu (it closes after each click)
      const burgerStillThere = await m.$(burger);
      if (burgerStillThere) {
        await m.click(burger).catch(() => undefined);
        await m.waitForSelector("#mobile-menu", { timeout: 5000 }).catch(() => undefined);
      }
      const handle = await m.$(`#mobile-menu a[href="${href}"]`);
      if (!handle) continue;
      await handle.click();
      await new Promise((r) => setTimeout(r, 1400));
      const top = await m.evaluate(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? 9999,
        sectionId
      );
      const hash = await m.evaluate(() => window.location.hash);
      check(
        `mobile-nav-${sectionId}-scrolls`,
        top < 200,
        `mobile click "${label}" scrolled #${sectionId} into view (top=${Math.round(top)}px)`
      );
      check(
        `mobile-nav-${sectionId}-url-clean`,
        hash === "",
        `URL hash empty after mobile click "${label}" (got "${hash || "<empty>"}")`
      );
    }

    // The existing regression assertion (kept for backward compatibility with
    // historical test reports): menu closes + #work scrolls into view.
    const mobileState = await m.evaluate(() => ({
      menuGone: !document.getElementById("mobile-menu"),
      workTop: document.getElementById("work")!.getBoundingClientRect().top,
    }));
    check(
      "mobile-menu-link-navigates",
      mobileState.menuGone && mobileState.workTop < 200,
      `menu closes and #work scrolled into view (menuGone=${mobileState.menuGone}, top=${Math.round(mobileState.workTop)}px)`
    );
    check("mobile-no-page-errors", mErrors.length === 0, `${mErrors.length} page errors on mobile`);
    await m.close();

    // ---------- Reduced-motion preference ----------
    const reducedMotionPage = await browser.newPage();
    await reducedMotionPage.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    await reducedMotionPage.setViewport({ width: 1280, height: 800 });
    await reducedMotionPage.goto(base + "/", { waitUntil: "networkidle0", timeout: 60000 });
    await reducedMotionPage.waitForFunction(
      () =>
        !!document.getElementById("root") &&
        Object.keys(document.getElementById("root")!).some((k) => k.startsWith("__reactContainer"))
    );
    await reducedMotionPage.evaluate(() => document.getElementById("work")?.scrollIntoView());
    const reducedMotionButton = 'button[aria-controls="project-case-study-novacart"]';
    await reducedMotionPage.waitForSelector(reducedMotionButton, { visible: true, timeout: 15000 });
    await reducedMotionPage.click(reducedMotionButton);
    await reducedMotionPage.waitForFunction(
      (region) => {
        const element = document.querySelector<HTMLElement>(region);
        return !!element && Number(getComputedStyle(element).opacity) >= 0.99;
      },
      { timeout: 150 },
      "#project-case-study-novacart [data-case-study-panel]"
    );
    check("reduced-motion-details", true, "case-study expansion completes without a visible motion transition");
    await reducedMotionPage.close();

    console.log("\n===== INTERACTION RESULTS =====");
    results.forEach((r) => console.log(r));
    console.log(
      `\n${failures.length === 0 ? "ALL INTERACTION CHECKS PASSED" : `${failures.length} FAILURES: ${failures.join(", ")}`}`
    );
    if (failures.length > 0) process.exit(1);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error("Interaction verification failed:", err);
  process.exit(1);
});
