/**
 * User-configurable connection to the locally deployed model server.
 * Read at request time by `api.ts`; edited in the Settings modal.
 */

import { storageGet, storageSet } from "./storage";

export type ModelConfig = {
  url: string;
  model: string;
};

export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  url: "http://localhost:8000",
  model: "Qwen3.5-4B-Dici",
};

const URL_KEY = "dici-model-url";
const MODEL_KEY = "dici-model-name";

export function getModelConfig(): ModelConfig {
  const url = storageGet(URL_KEY)?.trim().replace(/\/+$/, "");
  const model = storageGet(MODEL_KEY)?.trim();
  return {
    url: url || DEFAULT_MODEL_CONFIG.url,
    model: model || DEFAULT_MODEL_CONFIG.model,
  };
}

/** Empty values fall back to the defaults on read. */
export function setModelConfig(config: Partial<ModelConfig>): void {
  if (config.url !== undefined) storageSet(URL_KEY, config.url.trim());
  if (config.model !== undefined) storageSet(MODEL_KEY, config.model.trim());
}
