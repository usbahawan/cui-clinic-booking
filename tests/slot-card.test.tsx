import { render, screen } from "@testing-library/react";
import { SlotCard } from "@/components/slot-card";
import { slot } from "./fixtures";

describe("SlotCard", () => {
  it("shows that a free slot is available and links to its page", () => {
    render(<SlotCard slot={slot} />);

    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(screen.queryByText("Taken")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Eye test" })).toHaveAttribute("href", "/resources/1");
  });

  it("shows that a booked slot is taken", () => {
    render(<SlotCard slot={{ ...slot, available: false }} />);

    expect(screen.getByText("Taken")).toBeInTheDocument();
    expect(screen.queryByText("Available")).not.toBeInTheDocument();
  });
});
