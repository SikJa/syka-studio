/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// One dropdown for harness and model: Claude Code's models, then Codex's,
// fed by the host's probes. A harness that is not ready is one disabled row
// that says why, never hidden, so the picker also says what this works with.

import { For, Show, createSignal } from "solid-js";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

import type { HarnessId, HarnessInfo, ModelRef } from "@diffusionstudio/agent-chat";

import { chatState, ensureConnected, modelLabel, refreshHarnesses, authenticateHarness, pickerHarnesses } from "./store";
import { t } from "@/i18n";

/** The icons `lib/agents.ts` used, by harness. */
export const harnessIcon = (harness: HarnessId | null | undefined): string =>
  ({ claude: 'provider.claude', codex: 'codex', antigravity: 'agent.google-antigravity', cursor: 'agent.cursor', grok: 'provider.grok', muse: 'provider.muse', hermes: 'provider.hermes', deepseek: 'provider.deepseek', pi: 'provider.pi', opencode: 'agent.opencode', 'gemini-web': 'provider.gemini' }[harness ?? 'hermes']);

function unavailableLabel(harness: HarnessInfo): string {
  switch (harness.status) {
    case "not-installed":
      return harness.detail ?? "No instalado";
    case "signed-out":
      return harness.detail ? `Sign in: ${harness.detail.replace(/^Run /, "run ")}` : "Signed out";
    case "checking":
      return harness.detail ?? "Comprobando…";
    default:
      return harness.detail ?? "Unavailable";
  }
}

type ModelPickerProps = {
  value: ModelRef | null;
  onSelect(ref: ModelRef): void;
  class?: string;
};

export function ModelPicker(props: ModelPickerProps) {
  ensureConnected();
  const harnesses = pickerHarnesses;
  const [loginError, setLoginError] = createSignal("");

  return (
    <DropdownMenu placement="bottom-start" onOpenChange={(open) => open && refreshHarnesses()}>
      <DropdownMenuTrigger
        as="button"
        type="button"
        aria-label={t("Elegir el asistente y el modelo")}
        data-tour-target="model-picker"
        class={`flex h-7 shrink-0 items-center rounded-md pl-0.5 pr-2 text-xs font-450 text-muted-foreground hover:bg-muted focus-ring ${props.class ?? ""}`}
      >
        <span class="grid size-6 shrink-0 place-items-center overflow-clip">
          <Icon name={harnessIcon(props.value?.harness)} />
        </span>
        <span class="max-w-40 truncate">{modelLabel(props.value)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent class="w-56">
          <Show when={loginError()}><p role="alert" class="px-2 py-1 text-xs text-destructive">{loginError()}</p></Show>
          <Show when={harnesses().length === 0}>
            <DropdownMenuGroup>
              <DropdownMenuItem disabled>
                <span class="min-w-0 flex-1 truncate text-muted-foreground">
                  {chatState.connection === "unavailable" ? "Chat runs in the desktop app" : "Connecting…"}
                </span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </Show>
          <For each={harnesses()}>
            {(harness, index) => (
              <>
                <Show when={index() > 0}>
                  <DropdownMenuSeparator />
                </Show>
                <DropdownMenuGroup>
                  <DropdownMenuGroupLabel>{harness.label}</DropdownMenuGroupLabel>
                  <Show when={harness.status === "ready" && harness.detail}>
                    {/* "Update Claude Code": the harness works, but is older than we test against. */}
                    <p class="px-2 pb-1 text-[10px] leading-3.5 text-muted-foreground">{harness.detail}</p>
                  </Show>
                  <Show
                    when={harness.status === "ready"}
                    fallback={
                      <DropdownMenuItem disabled>
                        <Icon name={harnessIcon(harness.id)} />
                        <span class="min-w-0 flex-1 whitespace-normal break-words text-muted-foreground">{unavailableLabel(harness)}</span>
                      </DropdownMenuItem>
                    }
                  >
                    <For each={harness.models}>
                      {(model) => (
                        <DropdownMenuItem onSelect={() => props.onSelect({ harness: harness.id, model: model.id })}>
                          <Icon name={harnessIcon(harness.id)} />
                          <span class="min-w-0 flex-1 truncate">{model.label}</span>
                          <Show when={props.value?.harness === harness.id && props.value?.model === model.id}>
                            <Icon name="confirm-check" class="size-6" />
                          </Show>
                        </DropdownMenuItem>
                      )}
                    </For>
                  </Show>
                  <Show when={harness.status === "signed-out"}>
                    <For each={harness.authMethods ?? []}>{method => (
                      <DropdownMenuItem onSelect={() => {
                        setLoginError("");
                        void authenticateHarness(harness.id, method.id).catch(() => setLoginError("No se pudo iniciar el login. Revisá el estado y volvé a intentar."));
                      }}>Conectar · {method.label}</DropdownMenuItem>
                    )}</For>
                  </Show>
                </DropdownMenuGroup>
              </>
            )}
          </For>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
}
