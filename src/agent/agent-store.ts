import type { HyperAgent } from "@hyperbrowser/agent";
import type { Page } from "playwright-core";

const store = new Map<
  string,
  { agent: HyperAgent; page: Page }
>();

export function setActiveAgent(applicationId: string, agent: HyperAgent, page: Page) {
  store.set(applicationId, { agent, page });
}

export function getActiveAgent(applicationId: string) {
  return store.get(applicationId);
}

export function removeActiveAgent(applicationId: string) {
  store.delete(applicationId);
}
