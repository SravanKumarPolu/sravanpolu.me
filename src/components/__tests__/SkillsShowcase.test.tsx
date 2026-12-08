import React from "react";
import { render, screen } from "@testing-library/react";
import SkillsShowcase from "../SkillsShowcase";

jest.mock("../../hooks/useAccessibility", () => ({
  useAccessibility: () => ({ shouldReduceMotion: false }),
}));

describe("SkillsShowcase", () => {
  test("distinguishes client, independent project, and learning experience", () => {
    render(<SkillsShowcase />);

    expect(screen.getByRole("heading", { name: "Freelance and client projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Independent engineering projects" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hands-on labs and active learning" })).toBeInTheDocument();
    expect(screen.getByText(/GCP networking labs/)).toBeInTheDocument();
    expect(screen.getByText(/Jenkins pipeline exercises/)).toBeInTheDocument();
    expect(screen.getByText(/not client production experience/)).toBeInTheDocument();
  });

  test("links applied skills to their project evidence and retains portfolio stats", () => {
    render(<SkillsShowcase />);

    expect(
      screen.getAllByRole("link", { name: "SKR E-Commerce source" }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("link", { name: "NovaCart source" }).length
    ).toBeGreaterThan(0);
    expect(screen.getByText("Projects shipped & maintained")).toBeInTheDocument();
    expect(screen.getByText("Years building")).toBeInTheDocument();
    expect(screen.getByText("3+")).toBeInTheDocument();
  });
});
