import type { PromptPreprocessor } from "@lmstudio/sdk";

import { buildConfigSchematics } from "./configSchematics.js";

const configSchematics = buildConfigSchematics();

// ---------------------------------------------------------------------------
// Volatile message counter
//
// Resets when LM Studio restarts the plugin. The SDK gives us one message
// at a time with no conversation history, so we estimate progress via a
// simple per-session counter.
// ---------------------------------------------------------------------------

let userMessageCount = 0;
let lastSessionKey = "";

function makeSessionKey(msg: string): string {
  // Heuristic: take first 40 chars as a session fingerprint.
  // A brand-new conversation starts fresh, so this is good enough.
  return msg.slice(0, 40);
}

// ---------------------------------------------------------------------------
// Reminder messages by style
// ---------------------------------------------------------------------------

const REMINDERS: Record<string, string> = {
  concise:
    "[Reminder: This conversation is getting long. Be concise, prioritize recent context, and avoid repeating information already established.]",
  detailed: [
    "[Conversation Management]",
    "This conversation has been going on for a while. Please follow these guidelines:",
    "1. Prioritize the most recent exchanges when answering.",
    "2. If important context from earlier is needed, reference it briefly.",
    "3. Keep responses focused and avoid repetition.",
    "4. If asked to summarize, do so succinctly.",
    "[/Conversation Management]",
  ].join("\n"),
  system: [
    "[System: Context Notice]",
    `The conversation is long. Focus on recent messages.`,
    `Key earlier points should be summarized rather than repeated.`,
  ].join("\n"),
};

// ---------------------------------------------------------------------------
// Prompt preprocessor
// ---------------------------------------------------------------------------

export const promptPreprocessor: PromptPreprocessor = async (ctl, userMessage) => {
  const config = ctl.getPluginConfig(configSchematics);
  const remindInterval: number = config.get("remindInterval");
  const style: string = config.get("style");
  const maxTokens: number = config.get("maxTokens");

  const userText = userMessage.getText();

  // Session tracking — reset counter if we detect a new conversation
  const sessionKey = makeSessionKey(userText);
  if (sessionKey !== lastSessionKey) {
    userMessageCount = 0;
    lastSessionKey = sessionKey;
  }

  userMessageCount++;

  // Estimate message length in tokens (rough: 4 chars ≈ 1 token)
  const estimatedTokens = userText.length / 4;

  // Inject reminder if:
  // 1. We've hit the remind interval, OR
  // 2. The user message alone is very long (near maxTokens)
  const shouldRemind =
    userMessageCount > 0 &&
    userMessageCount % remindInterval === 0;

  const isVeryLong = estimatedTokens > maxTokens * 0.8;

  if (!shouldRemind && !isVeryLong) {
    return userMessage;
  }

  const reminder = REMINDERS[style] ?? REMINDERS.concise;
  return `${reminder}\n\n${userText}`;
};
