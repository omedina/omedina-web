import { describe, expect, it } from "vitest";
import { getMockReply } from "./site-chat-replies";

describe("getMockReply", () => {
  it("answers job description fit checks", () => {
    const reply = getMockReply("Can I paste a job description to check fit?");
    expect(reply).toContain("Record of Truth");
  });

  it("answers resume requests", () => {
    const reply = getMockReply("Can you share Oscar's resume?");
    expect(reply).toContain("PDF resume");
  });

  it("answers full-time role inquiries", () => {
    const reply = getMockReply("What full-time roles is Oscar open to?");
    expect(reply).toContain("full-time senior");
  });

  it("answers consulting inquiries", () => {
    const reply = getMockReply("Are you available for consulting advisory?");
    expect(reply).toContain("short sprints");
  });

  it("answers work approach questions", () => {
    const reply = getMockReply("How does Oscar approach product work?");
    expect(reply).toContain("Record of Truth");
  });

  it("returns a grounded preview fallback for unrecognized prompts", () => {
    const reply = getMockReply("Tell me about penguins in Antarctica");
    expect(reply).toContain("mock preview");
  });
});
