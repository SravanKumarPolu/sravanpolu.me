import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { getAllProjects } from "../../constants/portfolio";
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
});
