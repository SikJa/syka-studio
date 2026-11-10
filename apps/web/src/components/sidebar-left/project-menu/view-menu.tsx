/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { useWorld } from "@diffusionstudio/koota-solid";
import { useLayout } from "@/context/layout";
import { useSelection, zoomBy, zoomTo, zoomToFit, zoomToSelection, zoomToStageContent } from "@/engine";
import { stepUiScale } from '@/lib/appearance-prefs';

export function ViewMenu() {
  const world = useWorld();
  const layout = useLayout();
  const { nodes } = useSelection();

  const hasSelection = () => nodes().length > 0;

  return (
    <>
      {/* The whole app, chat included: the same scale as Settings › Apariencia. */}
      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => stepUiScale(1)}>
          Agrandar interfaz
          <DropdownMenuShortcut>Ctrl +</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => stepUiScale(-1)}>
          Reducir interfaz
          <DropdownMenuShortcut>Ctrl −</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => stepUiScale(0)}>
          Interfaz al 100%
          <DropdownMenuShortcut>Ctrl 0</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={() => zoomBy(world, 1.25)}>
          Acercar lienzo
          <DropdownMenuShortcut>Ctrl + rueda</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => zoomBy(world, 0.8)}>
          Alejar lienzo
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => zoomTo(world, 1)}>
          Lienzo al 100%
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => zoomToFit(world)}>
          Ajustar a escena activa
          <DropdownMenuShortcut>Ctrl+1</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => zoomToStageContent(world)}>
          Ver todo el lienzo
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!hasSelection()}
          onSelect={() => zoomToSelection(world)}
        >
          Zoom a la selección
          <DropdownMenuShortcut>Ctrl+2</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuGroup>

      <DropdownMenuSeparator />

      <DropdownMenuGroup>
        <DropdownMenuItem onSelect={layout.toggleUI}>
          Toggle UI
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={layout.toggleTimeline}>
          Toggle timeline
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </>
  );
}
