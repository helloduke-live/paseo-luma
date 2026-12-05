import { Platform } from "react-native";
import { DraftBackground, NewWorkspaceBackground } from "./client/draft-background";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { makeLumaButton } from "./client/luma-button";

import { MobileWorkspaceLight } from "./client/mobile-light";
import { messages } from "./client/messages";
import { AppearanceSettings } from "./client/settings";

export default function contribute(client: PluginClientContext) {
  client.addSettingsScreen({
    id: "appearance",
    title: messages.message("appearance"),
    icon: "SlidersHorizontal",
    Component: AppearanceSettings,
  });
  if (Platform.OS === "web") {
    client.addComposerItem({ id: "draft-background", Component: DraftBackground });
    client.addNewWorkspaceItem({ id: "workspace-background", Component: NewWorkspaceBackground });
  } else {
    client.addNewWorkspaceItem({ id: "workspace-background", Component: MobileWorkspaceLight });
  }
  const lifetime = new AbortController();
  const pills = new Map<string, { workspaceId: string; remove: () => void }>();
  const sort = [{ key: "created_at", direction: "desc" } as const];
  let snapshotIds: Set<string> | null = null;

  function remove(id: string) {
    pills.get(id)?.remove();
    pills.delete(id);
  }

  function reconcile(agent: {
    id: string;
    workspaceId?: string | null;
    archivedAt?: string | null;
  }) {
    const { id, workspaceId } = agent;
    if (!workspaceId || agent.archivedAt) {
      remove(id);
      return;
    }
    if (pills.get(id)?.workspaceId === workspaceId) return;
    remove(id);
    const pill = client.addComposerPill({
      id: "luma",
      workspaceId,
      agentId: id,
      button: makeLumaButton(id, () => client.openSettings("appearance")),
    });
    pills.set(id, { workspaceId, remove: () => pill.remove() });
  }

  async function applySnapshot(firstPage: Awaited<ReturnType<typeof client.paseo.agents.list>>) {
    const seen = new Set<string>();
    snapshotIds = seen;
    const cursors = new Set<string>();
    let page = firstPage;
    try {
      for (;;) {
        for (const { agent } of page.entries) {
          // A live change received during pagination wins over older page data.
          if (seen.has(agent.id)) continue;
          seen.add(agent.id);
          reconcile(agent);
        }
        if (!page.pageInfo.hasMore) break;
        const cursor = page.pageInfo.nextCursor;
        if (!cursor || cursors.has(cursor))
          throw new Error("Agent directory cursor did not advance");
        cursors.add(cursor);
        const options = { sort, page: { cursor, limit: 200 }, signal: lifetime.signal };
        try {
          page = await client.paseo.agents.list(options);
        } catch {
          if (snapshotIds !== seen) return;
          // A transient page failure must not discard existing registrations.
          page = await client.paseo.agents.list(options);
        }
        if (snapshotIds !== seen) return;
      }
      for (const id of pills.keys()) if (!seen.has(id)) remove(id);
    } catch (error) {
      if (snapshotIds === seen) console.error("[Luma] Agent directory refresh failed", error);
    } finally {
      if (snapshotIds === seen) snapshotIds = null;
    }
  }

  void client.paseo.agents
    .list({ subscribe: {}, sort, signal: lifetime.signal })
    .then(({ subscription }) => {
      if (lifetime.signal.aborted) return undefined;
      subscription.subscribe({
        snapshot(page) {
          void applySnapshot(page);
        },
        update(message) {
          if (message.type !== "agent_update") return;
          const update = message.payload;
          snapshotIds?.add(update.kind === "remove" ? update.agentId : update.agent.id);
          if (update.kind === "remove") remove(update.agentId);
          else reconcile(update.agent);
        },
      });
      return undefined;
    })
    .catch((error: unknown) => {
      if (!lifetime.signal.aborted) console.error("[Luma] Agent subscription failed", error);
    });

  return () => {
    snapshotIds = null;
    lifetime.abort();
    for (const id of pills.keys()) remove(id);
  };
}
