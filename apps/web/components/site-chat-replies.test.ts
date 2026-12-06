import { describe, expect, it } from "vitest";
import { getMockReply } from "./site-chat-replies";

describe("getMockReply", () => {
  it("answers full-time role inquiries", () => {
    const reply = getMockReply("What full-time roles is Oscar open to?");
    expect(reply).toContain("full-time leadership");
  });

  it("answers consulting inquiries", () => {
    const reply = getMockReply("Are you available for consulting advisory?");
    expect(reply).toContain("consulting and advisory");
  });

  it("answers work approach questions", () => {
    const reply = getMockReply("How does Oscar approach product work?");
    expect(reply).toContain("plain language");
  });

  it("answers contact inquiries", () => {
    const reply = getMockReply("How can I email Oscar?");
    expect(reply).toContain("contact section");
  });

  it("returns a grounded preview fallback for unrecognized prompts", () => {
    const reply = getMockReply("Tell me about penguins in Antarctica");
    expect(reply).toContain("mock preview");
  });
});
