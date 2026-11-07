/** @jsxImportSource react */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// What a turn did, as in Syka Code: its web searches in one Web Search card
// and everything else in the steps card.

import type { JSX } from "react";
import type { Item } from "@diffusionstudio/agent-chat";
import { StepsCard } from "./StepsCard";
import { isWebItem, WebSearchBlock } from "../web-search/web-search-items";

export function TurnSteps({ items, running, orb = true }: { items: readonly Item[]; running: boolean; orb?: boolean }): JSX.Element {
  const web = items.filter(isWebItem);
  const rest = items.filter(item => !isWebItem(item));
  const searchingNow = running && web.some(item => item.status === "running");
  return (
    <div className="flex w-full flex-col gap-2">
      {web.length > 0 ? <WebSearchBlock items={web} /> : null}
      {/* While only searching, the Web Search card already says what it does. */}
      {rest.length > 0 || (running && !searchingNow) ? <StepsCard items={rest} running={running} orb={orb} /> : null}
    </div>
  );
}
