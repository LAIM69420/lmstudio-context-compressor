import type { PluginContext } from "@lmstudio/sdk";

import { buildConfigSchematics } from "./configSchematics.js";
import { promptPreprocessor } from "./promptPreprocessor.js";

export async function main(ctx: PluginContext) {
  const configSchematics = buildConfigSchematics();

  ctx
    .withConfigSchematics(configSchematics)
    .withPromptPreprocessor(promptPreprocessor);
}
