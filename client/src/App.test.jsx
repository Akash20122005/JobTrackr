import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App";
import { api } from "./lib/api";

vi.mock("./lib/api", () => ({
  api: {
    currentUser: vi.fn(),
    listApplications: vi.fn(),
    dashboard: vi.fn(),
    createApplication: vi.fn(),
    updateApplication: vi.fn(),
    deleteApplication: vi.fn(),
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}));

const user = { id: "user-1", email: "person@example.com" };
const summary = {
  total: 1,
  byStatus: { Applied: 1, Shortlisted: 0, Interview: 0, Selected: 0, Rejected: 0 },
};
const application = {
  id: "application-1",
  company: "Example Corp",
  role: "Frontend Developer",
  status: "Applied",
  interviewDate: null,
  notes: "",
};

beforeEach(() => {
  vi.clearAllMocks();
  api.currentUser.mockResolvedValue({ user });
  api.listApplications.mockResolvedValue({ applications: [application] });
  api.dashboard.mockResolvedValue({ summary });
});

describe("JobTrackr application UI", () => {
  it("shows user applications and filters by search", async () => {
    render(<App />);

    expect(await screen.findByText("Frontend Developer")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox", { name: /search applications/i }), {
      target: { value: "Example" },
    });

    await waitFor(() => {
      expect(api.listApplications).toHaveBeenLastCalledWith({ search: "Example", status: "" });
    });
  });

  it("validates and creates an application", async () => {
    api.createApplication.mockResolvedValue({});
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /add application/i }));

    const dialog = within(await screen.findByRole("dialog"));
    fireEvent.click(dialog.getByRole("button", { name: /add application/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Company and role are required.");

    fireEvent.change(dialog.getByLabelText("Company"), { target: { value: "New Company" } });
    fireEvent.change(dialog.getByLabelText("Role"), { target: { value: "Engineer" } });
    fireEvent.click(dialog.getByRole("button", { name: /add application/i }));

    await waitFor(() => {
      expect(api.createApplication).toHaveBeenCalledWith(
        expect.objectContaining({ company: "New Company", role: "Engineer" }),
      );
    });
  });
});
