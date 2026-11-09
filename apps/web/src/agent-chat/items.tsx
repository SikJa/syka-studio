/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// One component per item kind. Small enough to live together: what they
// share is the 12 px body text and the muted 11 px chrome.

import { For, Show, createResource, createSignal, useContext } from "solid-js";

import { Icon } from "@/components/ui/icon";

import type { Item } from "@diffusionstudio/agent-chat";

import { SentAttachment } from "./sent-attachment";
import { ImageGenerationItem } from './image-generation-item';

import "./activity.css";
import {ChatActionsContext,MirelMessage,MirelTrace,MirelUserText,MirelToolMark} from "./mirel-messages";
import { chatImageUrl } from "./connection";

type Of<K extends Item["kind"]> = Extract<Item, { kind: K }>;

export function UserItem(props: { item: Of<"user"> }) {
  return (
    <div data-chat-message="user" class="syka-user-message flex flex-col items-end gap-1">
      <Show when={props.item.attachments?.length}>
        <div class="syka-sent-attachments">
          <For each={props.item.attachments}>{(path) => <SentAttachment path={path} />}</For>
        </div>
      </Show>
      <Show when={props.item.text.trim()}>
        <div class="syka-user-bubble whitespace-pre-wrap break-words text-[12px] leading-5 text-foreground">
          <MirelUserText text={props.item.text}/>
        </div>
      </Show>
      <Show when={props.item.createdAt}><time class="syka-message-time" dateTime={new Date(props.item.createdAt!).toISOString()}>{new Date(props.item.createdAt!).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})}</time></Show>
    </div>
  );
}

export function AssistantItem(props: { item: Of<"assistant"> }) { return <MirelMessage item={props.item}/>; }

/** Only explicitly identified public provider summaries reach this component. */
export function ReasoningItem(props: { item: Of<"reasoning"> }) {
  const [open, setOpen] = createSignal(true);
  const expandable = () => props.item.text.trim().length > 0;
  return (
    <div class="pr-0.5">
      <button
        type="button"
        class="flex h-6 items-center text-[11px] text-muted-foreground focus-ring rounded-sm"
        classList={{ "hover:text-foreground": expandable(), "cursor-default": !expandable() }}
        aria-expanded={open()}
        onClick={() => expandable() && setOpen(!open())}
      >
        <Icon name={open() ? "chevron-down" : "chevron-right"} class="size-6" />
        <span>Resumen del razonamiento</span>
      </button>
      <Show when={open()}>
        <div class="mt-0.5 whitespace-pre-wrap break-words border-l border-border pl-2 text-[11px] leading-4 text-muted-foreground">
          {props.item.text}
        </div>
      </Show>
    </div>
  );
}

export function WebSearchItem(props: { item: Of<'tool'> }) {
  const url = () => /^https?:\/\/\S+$/i.test(props.item.detail ?? '') ? props.item.detail : undefined;
  return <section class="syka-web-search" aria-label={props.item.title}>
    <div><MirelToolMark item={props.item}/><span>{props.item.title}</span><small>{props.item.status === 'running' ? 'En curso' : props.item.status === 'failed' ? 'Falló' : ''}</small></div>
    <Show when={props.item.detail}>
      <Show when={url()} fallback={<p>{props.item.detail}</p>}>
        <a href={url()} target="_blank" rel="noopener noreferrer">{props.item.detail}</a>
      </Show>
    </Show>
  </section>;
}

/** Stored images load from the chat's folder; images of a still-running tool are inline. */
function ToolImageView(props: { image: NonNullable<Of<"tool">["images"]>[number]; title: string }) {
  const actions = useContext(ChatActionsContext);
  const [src] = createResource(() => props.image.ref && actions ? { chatId: actions.chatKey(), ref: props.image.ref } : false,
    ({ chatId, ref }) => chatImageUrl(chatId, ref));
  const source = () => props.image.ref ? src() : `data:${props.image.mediaType};base64,${props.image.data}`;
  return <Show when={source()} fallback={<div class="h-24 w-40 animate-pulse rounded-md bg-input" aria-label="Cargando imagen"/>}>
    <img src={source()!} alt={`${props.title} result`} class="max-h-60 max-w-full self-start rounded-md border border-border object-contain" loading="lazy" decoding="async"/>
  </Show>;
}

export function ToolItem(props: { item: Of<"tool"> }) {
  const [open, setOpen] = createSignal(false);
  const expandable = () => !!(props.item.detail || props.item.output || props.item.images?.length);
  return (
    <div class="pr-0.5">
      <MirelTrace item={props.item}/>
      <Show when={expandable()}>
        <button type="button" class="flex h-6 items-center rounded-sm text-[11px] text-muted-foreground hover:text-foreground focus-ring" aria-expanded={open()} onClick={() => setOpen(!open())}>
          <Icon name={open() ? "chevron-down" : "chevron-right"} class="size-5"/>
          Ver resultado de {props.item.title}
        </button>
      </Show>      <Show when={open()}>
        <div class="mt-0.5 flex flex-col gap-1 border-l border-border pl-2">
          <Show when={props.item.detail}>
            <pre class="overflow-x-auto whitespace-pre-wrap break-words text-[11px] leading-4 text-muted-foreground">{props.item.detail}</pre>
          </Show>
          <Show when={props.item.output}>
            <pre class="max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-md bg-input p-1.5 text-[11px] leading-4 text-foreground">
              {props.item.output}
            </pre>
          </Show>
          <For each={props.item.images}>
            {(image) => <ToolImageView image={image} title={props.item.title}/>}
          </For>
        </div>
      </Show>
    </div>
  );
}

/** The compact record of what was asked and answered: "Format → 9:16", or "Skipped". */
export function QuestionItem(props: { item: Of<"question"> }) {
  return (
    <div class="flex flex-col gap-0.5 px-0.5 text-[11px] text-muted-foreground">
      <For each={props.item.questions}>
        {(question) => (
          <div class="flex min-w-0 items-center gap-1">
            <span class="shrink-0 rounded bg-input px-1 py-px text-[10px] font-450">{question.header || "Question"}</span>
            <span class="shrink-0">→</span>
            <span class="min-w-0 whitespace-normal break-words text-foreground" title={question.question}>
              {props.item.answers === null ? "Skipped" : props.item.answers[question.id]?.join(", ") || "Skipped"}
            </span>
          </div>
        )}
      </For>
    </div>
  );
}

export function NoticeItem(props: { item: Of<"notice"> }) {
  return (
    <div
      class="px-0.5 text-[11px] leading-4 break-words"
      classList={{ "text-muted-foreground": props.item.level === "info", "text-destructive": props.item.level === "error" }}
    >
      {props.item.text}
    </div>
  );
}

/**
 * The app's offer after a delivered video: keep it as a recipe, or feed the
 * corrections the person asked for back into theirs. Choosing sends the agent
 * a plain request; "Ahora no" only hides the card on this device.
 */
export function RecipeOfferItem(props: { item: Of<"recipe"> }) {
  const actions = useContext(ChatActionsContext);
  const hiddenKey = () => `syka.recipeOffer.hidden.${props.item.id}`;
  const [hidden, setHidden] = createSignal((() => { try { return localStorage.getItem(hiddenKey()) === '1'; } catch { return false; } })());
  const [chosen, setChosen] = createSignal(props.item.mejoras.map(() => true));
  const ambito = (index: number) => props.item.ambitos?.[index] ?? null;
  const picked = (global: boolean) => props.item.mejoras.filter((_, index) => chosen()[index] && (ambito(index) === 'global') === global);
  const hide = () => { setHidden(true); try { localStorage.setItem(hiddenKey(), '1'); } catch { /* Shown again next time. */ } };
  const request = () => {
    const list = picked(false).map(mejora => `- ${mejora}`).join('\n');
    const globales = picked(true).map(mejora => `- ${mejora}`).join('\n');
    const recipe = props.item.mode === 'crear'
      ? `Creá una receta mía a partir de este video. Partí de la receta «${props.item.receta.nombre}» que usamos y del plan aprobado (00 Plan/plan.json)${list ? `, sumando lo que fuimos corrigiendo:\n${list}\n` : '. '}Proponeme un nombre corto, mostrame en pocas líneas qué queda fijo y qué cambia, y guardala con syka_receta guardar (revisión 1, origen video-aprobado) cuando te diga que sí.`
      : list ? `Guardá estas mejoras en mi receta «${props.item.receta.nombre}»:\n${list}\nLeela con syka_receta leer, aplicá solo estos cambios, subí la revisión y anotá en la nota que salen de este video. Mostrame el cambio antes de guardar.` : '';
    const rules = globales ? `Guardá esto como regla para todos mis videos, una por una con syka_reglas agregar y la nota de este video:\n${globales}` : '';
    return [recipe, rules].filter(Boolean).join('\n\n');
  };
  return (
    <Show when={!hidden()}>
      <section class="syka-recipe-offer" aria-label={props.item.mode === 'crear' ? 'Crear receta' : 'Mejorar receta'}>
        <header>
          <Icon name="sparkles" class="size-4" />
          <strong>{props.item.mode === 'crear' ? '¿Guardamos este video como tu receta?' : `¿Mejoramos «${props.item.receta.nombre}»?`}</strong>
        </header>
        <p>{props.item.mode === 'crear'
          ? `Para que el próximo video salga así, partiendo de «${props.item.receta.nombre}» con lo que ajustamos.`
          : 'Lo que corregiste en este video puede quedar en la receta para los próximos.'}</p>
        <Show when={props.item.mejoras.length}>
          <ul>
            <For each={props.item.mejoras}>{(mejora, index) => (
              <li><label>
                <input type="checkbox" checked={chosen()[index()]} onChange={event => setChosen(list => list.map((value, i) => i === index() ? event.currentTarget.checked : value))} />
                <span>{mejora}</span>
                <Show when={ambito(index())}>{value => <em class="syka-recipe-offer-scope">{value() === 'global' ? 'todos los videos' : value()}</em>}</Show>
              </label></li>
            )}</For>
          </ul>
        </Show>
        <div class="syka-recipe-offer-actions">
          <button type="button" class="syka-recipe-offer-primary" disabled={!actions || actions.running() || (props.item.mode === 'mejorar' && !picked(false).length && !picked(true).length)}
            onClick={() => { actions?.onSend(request()); hide(); }}>
            {props.item.mode === 'crear' ? 'Crear receta' : 'Guardar mejoras'}
          </button>
          <button type="button" class="syka-recipe-offer-secondary" onClick={hide}>Ahora no</button>
        </div>
      </section>
    </Show>
  );
}

/** Dispatches on kind. */
export function ChatItem(props: { item: Item }) {
  const item = () => props.item;
  return (
    <>
      <Show when={item().kind === "user"}>
        <UserItem item={item() as Of<"user">} />
      </Show>
      <Show when={item().kind === "assistant"}>
        <Show when={(item() as Of<'assistant'>).phase === 'commentary'} fallback={<AssistantItem item={item() as Of<'assistant'>}/>}>
          <p class="syka-public-progress">{(item() as Of<'assistant'>).text}</p>
        </Show>
      </Show>
      {/* Thinking the model keeps to itself arrives as an empty block: nothing to show. */}
      <Show when={item().kind === "reasoning" && (item() as Of<"reasoning">).summary && (item() as Of<"reasoning">).text.trim()}>
        <ReasoningItem item={item() as Of<"reasoning">} />
      </Show>
      <Show when={item().kind === "tool"}>
        <Show when={(item() as Of<'tool'>).name === 'imageGeneration'} fallback={<Show when={(item() as Of<'tool'>).name === 'webSearch'} fallback={<ToolItem item={item() as Of<'tool'>}/>}><WebSearchItem item={item() as Of<'tool'>}/></Show>}><ImageGenerationItem item={item() as Of<'tool'>}/></Show>
      </Show>
      {/* A permission already answered says nothing new: it stays in the log, not in the chat. */}
      <Show when={item().kind === "question" && !(item() as Of<"question">).questions.every(question => question.id === 'permission')}>
        <QuestionItem item={item() as Of<"question">} />
      </Show>
      <Show when={item().kind === "notice"}>
        <NoticeItem item={item() as Of<"notice">} />
      </Show>
      <Show when={item().kind === "recipe"}>
        <RecipeOfferItem item={item() as Of<"recipe">} />
      </Show>
    </>
  );
}
