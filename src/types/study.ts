export const EMOTIONS = ["Stressed", "Confused", "Happy"] as const;
export type Emotion = (typeof EMOTIONS)[number];
export type Variant = "calm" | "guided" | "vibrant";
export type ChatAction = "one-step" | "summary" | "explore" | "example";
export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}
