import { createConfigSchematics } from "@lmstudio/sdk";

export function buildConfigSchematics() {
  return createConfigSchematics()
    .field(
      "remindInterval",
      "numeric",
      { min: 1, max: 100, int: true },
      10,
    )
    .field("style", "select", {
      options: [
        { displayName: "Concise reminder", value: "concise" },
        { displayName: "Detailed instructions", value: "detailed" },
        { displayName: "System prompt update", value: "system" },
      ],
    }, "concise")
    .field("maxTokens", "numeric", {
      min: 1024,
      max: 128000,
      int: true,
    }, 4096)
    .build();
}
