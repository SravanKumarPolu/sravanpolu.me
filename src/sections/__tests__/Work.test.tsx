import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  getAllProjects,
  getBetaProjects,
  getFlagshipProjects,
} from "../../constants/portfolio";
import Work from "../Work";

jest.mock("../../hooks/useScrollAnimation", () => ({
  useScrollAnimation: () => ({
    ref: { current: null },
    inView: true,
  }),
}));

describe("Work Section", () => {
  test("renders work section with title", () => {
    render(<Work />);
    expect(screen.getByText("Selected")).toBeInTheDocument();
    expect(screen.getAllByText("projects").length).toBeGreaterThan(0);
  });

  test("renders flagship projects section", () => {
    render(<Work />);
    expect(screen.getByRole("heading", { name: "Flagship projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "More products" })).toBeInTheDocument();
  });

  test("does not render a request-case-studies CTA", () => {
    render(<Work />);
    expect(screen.queryByText(/request case studies/i)).not.toBeInTheDocument();
  });

  test("renders flagship SKR E-Commerce card with GitHub link", () => {
    render(<Work />);
    expect(screen.getByText("SKR E-Commerce")).toBeInTheDocument();
    const githubLink = screen
      .getAllByRole("link", { name: /github/i })
      .find((link) => link.getAttribute("href")?.startsWith("https://github.com/"));
    expect(githubLink).toBeInTheDocument();
  });

  test("renders NovaCart first with expandable metrics and engineering evidence", () => {
    render(<Work />);

    expect(
      screen.getByRole("heading", {
        name: "Full-Stack E-Commerce, Application Reliability & Cloud Engineering",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("Independent Engineering Project")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /view live/i })[0]).toHaveAttribute(
      "href",
      "https://novakart.xyz"
    );
    expect(screen.getAllByRole("link", { name: /github/i })[0]).toHaveAttribute(
      "href",
      "https://github.com/SravanKumarPolu/AppleOnlineStore"
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: /view details/i })[0]
    );

    expect(screen.getByText("1,380")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Verified engineering metrics · December 7, 2026",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Automated tests passed locally/ })
    ).toHaveAttribute(
      "href",
      "https://github.com/SravanKumarPolu/AppleOnlineStore/blob/main/docs/10-FINAL-STABILIZATION-REPORT.md"
    );
    expect(
      screen.getByText(/This is not a CI test total/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Customer storefront (Netlify) → Cloudflare Tunnel → AWS EC2 / Docker backend → MongoDB Atlas. The admin interface is implemented; its current hosting is unverified."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Cross-browser header reliability · PR #29" })
    ).toHaveAttribute(
      "href",
      "https://github.com/SravanKumarPolu/AppleOnlineStore/pull/29"
    );
    expect(screen.getByText(/EKS is a historical deployment/)).toBeInTheDocument();
    expect(screen.getByText(/live backend has not been matched to that source revision/)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /PR #28/ })).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: "Test results · PR #28" })
    ).not.toBeInTheDocument();
  });

  test("uses the deployed React and Vite stack for DebiasDaily", () => {
    render(<Work />);
    const debias = getAllProjects().find((project) => project.name === "DebiasDaily");

    expect(debias?.tags).toEqual(["React", "Vite", "PWA"]);
    expect(screen.getByText("Vite")).toBeInTheDocument();
  });

  test("renders collapsible learning projects", () => {
    render(<Work />);
    expect(screen.getByText("Learning projects")).toBeInTheDocument();
  });

  test("renders flagship Smart Training & School Management demo card with honest demo labelling", () => {
    render(<Work />);
    expect(
      screen.getByText("Smart Training & School Management")
    ).toBeInTheDocument();
    expect(screen.getByText("Client Demo · In Development")).toBeInTheDocument();

    const liveLink = screen
      .getAllByRole("link", { name: /view live/i })
      .find(
        (link) =>
          link.getAttribute("href") ===
          "https://smart-training-school-management-de.vercel.app/"
      );
    expect(liveLink).toBeInTheDocument();
    expect(liveLink).toHaveAttribute("target", "_blank");
    expect(liveLink).toHaveAttribute("rel", "noopener noreferrer");

    const detailsButton = screen
      .getAllByRole("button", { name: /view details/i })
      .find(() => true);
    expect(detailsButton).toBeInTheDocument();

    expect(
      screen.getByAltText("Smart Training and School Management dashboard")
    ).toBeInTheDocument();
  });

  test("starts with every project case study collapsed and controlled by an accessible toggle", () => {
    render(<Work />);
    const projectsWithDetails = getAllProjects().filter((project) => project.details);
    const toggles = screen.getAllByRole("button", {
      name: /^(View|Hide) details for /,
    });

    expect(toggles).toHaveLength(projectsWithDetails.length);

    projectsWithDetails.forEach((project) => {
      const toggle = screen.getByRole("button", {
        name: `View details for ${project.title}`,
      });
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).toHaveAttribute("aria-controls");
      expect(toggle).toHaveTextContent("View details");
    });
  });

  test("allows only one flagship case study and closes the selected project on repeat", () => {
    render(<Work />);
    const [novaCartProject, skrProject] = getFlagshipProjects();
    const novaCart = screen.getByRole("button", {
      name: `View details for ${novaCartProject.title}`,
    });
    const skr = screen.getByRole("button", {
      name: `View details for ${skrProject.title}`,
    });

    fireEvent.click(novaCart);
    expect(novaCart).toHaveAttribute("aria-expanded", "true");
    expect(novaCart).toHaveAccessibleName(`Hide details for ${novaCartProject.title}`);
    expect(screen.getByText(/Verified engineering metrics/)).toBeInTheDocument();

    fireEvent.click(skr);
    expect(novaCart).toHaveAttribute("aria-expanded", "false");
    expect(novaCart).toHaveTextContent("View details");
    expect(screen.queryByText("Automated tests passed locally")).not.toBeInTheDocument();
    expect(skr).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getAllByRole("button", { name: /^Hide details for / })
    ).toHaveLength(1);

    fireEvent.click(skr);
    expect(skr).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryAllByRole("button", { name: /^Hide details for / })
    ).toHaveLength(0);
  });

  test("switches between flagship and beta projects in either direction", () => {
    render(<Work />);
    const [novaCartProject] = getFlagshipProjects();
    const betaProject = getBetaProjects().find((project) => project.details)!;
    const novaCart = screen.getByRole("button", {
      name: `View details for ${novaCartProject.title}`,
    });
    const beta = screen.getByRole("button", {
      name: `View details for ${betaProject.title}`,
    });
    const openToggles = () =>
      screen.getAllByRole("button", { name: /^Hide details for / });

    fireEvent.click(novaCart);
    fireEvent.click(beta);
    expect(novaCart).toHaveAttribute("aria-expanded", "false");
    expect(beta).toHaveAttribute("aria-expanded", "true");
    expect(openToggles()).toHaveLength(1);

    fireEvent.click(novaCart);
    expect(beta).toHaveAttribute("aria-expanded", "false");
    expect(novaCart).toHaveAttribute("aria-expanded", "true");
    expect(openToggles()).toHaveLength(1);
  });
});
