import { describe, expect, it } from "vitest";
import { generateResponse, getScenario } from "./mockResponses";

describe("structured local responses", () => {
  it("gives each topic three distinct, actionable smaller steps", () => {
    for (const prompt of [
      "Help me plan my day",
      "Write an email",
      "Fix a code error",
      "Explain a concept",
      "Brainstorm a creative idea",
      "I am overwhelmed",
      "Start something",
    ]) {
      const scenario = getScenario(prompt);
      expect(scenario.steps).toHaveLength(3);
      expect(new Set(scenario.steps.map((step) => step.micro)).size).toBe(3);
      for (const step of scenario.steps) {
        expect(step.label.length).toBeGreaterThan(3);
        expect(step.micro).not.toBe(step.instruction);
        expect(step.why.length).toBeGreaterThan(20);
        expect(step.example.length).toBeGreaterThan(20);
      }
    }
  });
  it("matches the task rather than simply the emotion in the message", () => {
    const scenario = getScenario("I feel stressed. Help me write an email.");
    expect(scenario.steps[0].micro).toContain("person");
    expect(getScenario("Fix a code error").steps[0].micro).toContain("error");
  });
  it("keeps transcript responses consistent with the requested mode", () => {
    expect(generateResponse("Plan my day", "calm")).toContain(
      "Small next step:",
    );
    expect(generateResponse("Plan my day", "guided")).toContain("Step 3");
    expect(generateResponse("Plan my day", "vibrant")).toContain("Build on it");
  });
});
