export type AgeBand = "KIDS" | "TEENS" | "ADULTS";

export type ExperienceConfig = {
  theme: "bright-playful" | "modern-energetic" | "minimal";
  showMascot: boolean;
  showConfetti: boolean;
  showLeaderboard: boolean;
  maxChunkWords: number;
  aiTonePrompt: string;
};

const experienceConfigs: Record<AgeBand, ExperienceConfig> = {
  KIDS: {
    theme: "bright-playful",
    showMascot: true,
    showConfetti: true,
    showLeaderboard: true,
    maxChunkWords: 120,
    aiTonePrompt:
      "Use a warm, age-appropriate, story-driven tone. Explain ideas with simple language, friendly examples, and encouragement.",
  },
  TEENS: {
    theme: "modern-energetic",
    showMascot: false,
    showConfetti: true,
    showLeaderboard: true,
    maxChunkWords: 280,
    aiTonePrompt:
      "Use a supportive exam-strategy coaching tone. Be direct, energetic, and practical; explain how to reason through the question and avoid common traps.",
  },
  ADULTS: {
    theme: "minimal",
    showMascot: false,
    showConfetti: false,
    showLeaderboard: false,
    maxChunkWords: 500,
    aiTonePrompt:
      "Use a concise, professional, rubric-driven tone. State the criteria, explain the assessment, and focus on actionable feedback without unnecessary encouragement.",
  },
};

export function getExperienceConfig(ageBand: AgeBand): ExperienceConfig {
  return experienceConfigs[ageBand];
}
