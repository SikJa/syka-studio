/** @jsxImportSource react */
/**
 * Copiado de Syka Code (src/renderer/src/features/thread/proximity) el 2026-11-07.
 * En Syka Studio solo cambia el import de `fmt` (./strings) y el color de los
 * marcados (`bg-syka-accent`, el acento del usuario en Studio).
 *
 * Proximity Sidebar de Rare UI (https://www.rareui.com/components/proximitysidebar),
 * copiado de su registro (github.com/swamimalode07/rare-ui, components/ui/proximity-sidebar.tsx).
 * Licencia MIT + Commons Clause + atribución en ./LICENSE; crédito en ./README.md.
 *
 * Cambios para Syka, sin tocar la forma ni el movimiento:
 *  - Colores con los tokens de Syka (`bg-fg`, `bg-fg-secondary/40`) en vez de los de shadcn.
 *  - Cada guion es un botón de 9 px de alto sin hueco entre ellos (antes, 1 px + 8 px de hueco):
 *    se ve igual y se puede apuntar a cada uno.
 *  - `header`: algo de Syka encima de los guiones (el botón de los marcados).
 *  - Sin detectar el tipo por los encabezados de la página: cada mensaje trae el suyo.
 *  - La sección activa se busca a medias (los mensajes van en orden), no midiendo todos en cada scroll.
 *  - Sin `history.replaceState` (la app no navega por hash) ni el `title` nativo: la vista
 *    previa la pinta quien lo usa con `onPreview`; los marcados van con el color de acento.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { fmt } from './strings'

type Side = 'left' | 'right'
type SectionKind = 'title' | 'subtitle' | 'section' | 'body'
type SectionLevel = 1 | 2 | 3 | 4 | 5 | 6

export type ProximitySection = {
  id: string
  label: string
  kind?: SectionKind
  level?: SectionLevel
}

type DashPreset = {
  base: number
  bump: number
  thickness: number
  className: string
}

type DashProps = {
  active: boolean
  marked: boolean
  mouseY: MotionValue<number>
  label: string
  onSelect: (id: string) => void
  onPreview: (id: string, node: HTMLElement) => void
  registerDash: (id: string, node: HTMLButtonElement | null) => void
  section: ProximitySection
  sectionKind: SectionKind
  side: Side
}

type ProximitySidebarProps = {
  activeOffset?: number
  className?: string
  sections: ProximitySection[]
  side?: Side
  /** Rótulo del `nav` y de cada guion («Ir a {label}»). */
  navLabel: string
  dashLabel: string
  /** Guiones con el color de acento (los mensajes marcados). */
  marked?: ReadonlySet<string>
  /** Elemento al que salta cada guion (por defecto, el de su id). */
  resolve?: (id: string) => HTMLElement | null
  /** Syka: al pulsar un guion cuyo mensaje no está pintado (chat largo), lo pinta y lo devuelve. */
  reveal?: (id: string) => HTMLElement | null
  /** El puntero entra en un guion (con su nodo) o sale del riel (null). */
  onPreview?: (id: string | null, node: HTMLElement | null) => void
  /** Encima de los guiones, alineado con ellos. */
  header?: ReactNode
}

const RADIUS = 40
const MAX_DASH_WIDTH = 110
const SCROLL_IDLE_RESET_DELAY = 80
/** El 1 px del guion más los 8 px de hueco del original. */
const DASH_PITCH = 9

const DASH_PRESETS: Record<SectionKind, DashPreset> = {
  title: {
    base: 40,
    bump: 70,
    thickness: 1,
    className: 'bg-fg'
  },
  subtitle: {
    base: 36,
    bump: 64,
    thickness: 1,
    className: 'bg-fg'
  },
  section: {
    base: 30,
    bump: 56,
    thickness: 1,
    className: 'bg-fg-secondary/40'
  },
  body: {
    base: 24,
    bump: 50,
    thickness: 1,
    className: 'bg-fg-secondary/40'
  }
}

const getSectionKind = (section: ProximitySection): SectionKind => {
  if (section.kind) return section.kind
  if (section.level === 1) return 'title'
  if (section.level === 2) return 'subtitle'
  if (section.level === 3) return 'section'
  return 'body'
}

const getScrollParent = (element: HTMLElement): HTMLElement | Window => {
  let parent = element.parentElement

  while (parent) {
    const { overflowY } = window.getComputedStyle(parent)

    if (/(auto|scroll|overlay)/.test(overflowY)) {
      return parent
    }

    parent = parent.parentElement
  }

  return window
}

const Dash = ({ active, marked, mouseY, label, onSelect, onPreview, registerDash, section, sectionKind, side }: DashProps): JSX.Element => {
  const ref = useRef<HTMLButtonElement>(null)
  const preset = DASH_PRESETS[sectionKind]
  const activeWidth = preset.base + preset.bump

  useEffect(() => {
    registerDash(section.id, ref.current)
    return () => {
      registerDash(section.id, null)
    }
  }, [registerDash, section.id])

  const distance = useTransform(mouseY, (y) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return RADIUS
    return y - (rect.top + rect.height / 2)
  })

  const targetScaleX = useTransform(distance, [-RADIUS, 0, RADIUS], [preset.base / MAX_DASH_WIDTH, activeWidth / MAX_DASH_WIDTH, preset.base / MAX_DASH_WIDTH], { clamp: true })

  const scaleX = useSpring(targetScaleX, {
    stiffness: 320,
    damping: 34,
    mass: 0.7
  })

  return (
    <button
      ref={ref}
      type="button"
      aria-current={active ? 'location' : undefined}
      aria-label={label}
      className="group flex w-[110px] shrink-0 items-center border-0 bg-transparent p-0 outline-none"
      style={{ height: DASH_PITCH }}
      onClick={() => {
        onSelect(section.id)
      }}
      onPointerEnter={(event) => {
        onPreview(section.id, event.currentTarget)
      }}
      onFocus={(event) => {
        onPreview(section.id, event.currentTarget)
      }}
    >
      <motion.span
        className={`block transition-colors duration-150 ease-out group-focus-visible:ring-2 group-focus-visible:ring-[var(--at-border-focus)] group-focus-visible:ring-offset-2 ${marked ? 'bg-syka-accent' : preset.className}`}
        style={{
          height: preset.thickness,
          scaleX,
          transformOrigin: side === 'left' ? 'left center' : 'right center',
          width: MAX_DASH_WIDTH
        }}
      />
    </button>
  )
}

const ProximitySidebar = ({ activeOffset = 0.4, className = '', side = 'left', sections, navLabel, dashLabel, marked, resolve, reveal, onPreview, header }: ProximitySidebarProps): JSX.Element => {
  const mouseY = useMotionValue(Infinity)
  const shouldReduceMotion = useReducedMotion()
  const dashRefs = useRef(new Map<string, HTMLButtonElement>())
  const pointerInside = useRef(false)
  const resetTimer = useRef<number | null>(null)
  const [activeId, setActiveId] = useState(sections[0]?.id)
  const find = useCallback((id: string) => (resolve ? resolve(id) : document.getElementById(id)), [resolve])

  const sectionIds = useMemo(() => sections.map((section) => section.id).join('|'), [sections])

  const registerDash = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) {
      dashRefs.current.set(id, node)
      return
    }

    dashRefs.current.delete(id)
  }, [])

  const clearPendingReset = useCallback(() => {
    if (!resetTimer.current) return

    window.clearTimeout(resetTimer.current)
    resetTimer.current = null
  }, [])

  const setMouseToDash = useCallback(
    (id?: string) => {
      if (!id) {
        mouseY.set(Infinity)
        return
      }

      const node = dashRefs.current.get(id)
      if (!node) return

      const rect = node.getBoundingClientRect()
      mouseY.set(rect.top + rect.height / 2)
    },
    [mouseY]
  )

  const pulseDash = useCallback(
    (id?: string) => {
      setMouseToDash(id)
      clearPendingReset()

      if (!id || pointerInside.current) return

      resetTimer.current = window.setTimeout(() => {
        mouseY.set(Infinity)
        resetTimer.current = null
      }, SCROLL_IDLE_RESET_DELAY)
    },
    [clearPendingReset, mouseY, setMouseToDash]
  )

  const selectSection = useCallback(
    (id: string) => {
      const element = find(id) ?? reveal?.(id) ?? null
      if (!element) return

      element.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start'
      })

      setActiveId(id)
      pulseDash(id)
    },
    [find, reveal, pulseDash, shouldReduceMotion]
  )

  useEffect(
    () => () => {
      clearPendingReset()
    },
    [clearPendingReset]
  )

  useEffect(() => {
    if (!sections.length) return undefined

    let frame = 0

    const updateActiveSection = (): void => {
      frame = 0

      const anchorY = window.innerHeight * activeOffset
      let nextActiveId = sections[0]?.id
      let shortestDistance = Number.POSITIVE_INFINITY

      // Syka: los mensajes van en orden en la página, así que se busca a medias (log n
      // medidas por cuadro) en vez de medir todos en cada scroll, que trababa los chats largos.
      const measure = (index: number): DOMRect | null => {
        const id = sections[index]?.id
        const element = id === undefined ? null : find(id)
        return element ? element.getBoundingClientRect() : null
      }
      let low = 0
      let high = sections.length - 1
      while (low < high) {
        const middle = (low + high) >> 1
        const rect = measure(middle)
        // Sin pintar (lo más viejo de un chat largo, arriba): cuenta como ya pasado.
        if (rect === null || rect.bottom < anchorY) low = middle + 1
        else high = middle
      }
      for (const index of [low - 1, low, low + 1]) {
        const section = sections[index]
        const rect = measure(index)
        if (section === undefined || rect === null) continue
        const containsAnchor = rect.top <= anchorY && rect.bottom >= anchorY
        const distance = containsAnchor ? 0 : Math.min(Math.abs(rect.top - anchorY), Math.abs(rect.bottom - anchorY))

        if (distance < shortestDistance) {
          shortestDistance = distance
          nextActiveId = section.id
        }
      }

      setActiveId(nextActiveId)

      if (!pointerInside.current) {
        pulseDash(nextActiveId)
      }
    }

    const scheduleUpdate = (): void => {
      if (frame) return
      frame = window.requestAnimationFrame(updateActiveSection)
    }

    const scrollParents = new Set<HTMLElement | Window>([window])

    for (const section of sections) {
      const element = find(section.id)
      if (element) scrollParents.add(getScrollParent(element))
    }

    frame = window.requestAnimationFrame(updateActiveSection)

    for (const parent of scrollParents) {
      parent.addEventListener('scroll', scheduleUpdate, { passive: true })
    }

    window.addEventListener('resize', scheduleUpdate)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)

      for (const parent of scrollParents) {
        parent.removeEventListener('scroll', scheduleUpdate)
      }

      window.removeEventListener('resize', scheduleUpdate)
    }
    // `sectionIds` cambia con la lista; `sections` puede ser otro array con los mismos ids.
    // eslint-disable-next-line react/exhaustive-effect-dependencies
  }, [activeOffset, find, pulseDash, sectionIds, sections])

  const preview = useCallback(
    (id: string, node: HTMLElement) => {
      onPreview?.(id, node)
    },
    [onPreview]
  )

  return (
    <nav aria-label={navLabel} className={`flex h-full min-h-0 items-center ${side === 'left' ? 'justify-start' : 'justify-end'} ${className}`}>
      <div
        className={`mx-8 flex flex-col ${side === 'right' ? 'items-end' : 'items-start'}`}
        onPointerMove={(event) => {
          clearPendingReset()
          pointerInside.current = true
          mouseY.set(event.clientY)
        }}
        onPointerLeave={() => {
          pointerInside.current = false
          mouseY.set(Infinity)
          onPreview?.(null, null)
        }}
      >
        {header}
        {sections.map((section) => (
          <Dash
            key={section.id}
            active={section.id === activeId}
            marked={marked?.has(section.id) ?? false}
            mouseY={mouseY}
            label={fmt(dashLabel, { label: section.label })}
            onSelect={selectSection}
            onPreview={preview}
            registerDash={registerDash}
            section={section}
            sectionKind={getSectionKind(section)}
            side={side}
          />
        ))}
      </div>
    </nav>
  )
}

export default ProximitySidebar
