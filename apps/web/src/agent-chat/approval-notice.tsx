import {createEffect,onMount,onCleanup} from 'solid-js';
import {createRoot,type Root} from '@/lib/react-root';
import {createElement} from 'react';
import type {Question} from '@diffusionstudio/agent-chat';
import {ApprovalCard} from '@/mirel-chat/features/agents/approval-card';

/** The permission card (React) above the composer; the conversation stays visible. */
export function ApprovalNotice(props:{question:Question;busy:boolean;onAnswer(label:string):void}) {
  let element!:HTMLDivElement,root:Root;
  onMount(()=>{root=createRoot(element);createEffect(()=>root.render(createElement(ApprovalCard,{question:props.question,busy:props.busy,onAnswer:props.onAnswer})));});
  onCleanup(()=>root?.unmount());
  return <div ref={element} class="contents"/>;
}
