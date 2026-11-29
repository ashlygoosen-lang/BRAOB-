import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

type PageTransition = { finished: Promise<void>; skipTransition: () => void }
let activeTransition: PageTransition | undefined

/** Progressive enhancement: navigation stays immediate when snapshots are unsupported. */
export function transitionPage(update: () => void) {
  const documentWithTransitions = document as Document & {
    startViewTransition?: (callback: () => void) => PageTransition
  }
  if (
    !documentWithTransitions.startViewTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update()
    return
  }
  activeTransition?.skipTransition()
  const transition = documentWithTransitions.startViewTransition(() => flushSync(update))
  activeTransition = transition
  void transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (activeTransition === transition) activeTransition = undefined
    })
}

const ease = 'cubic-bezier(.22, 1, .36, 1)'
const revealTargets = [
  '.section-heading',
  '.center-heading',
  '.intro-visual',
  '.intro-copy',
  '.service-card',
  '.project-card',
  '.why-intro',
  '.benefit',
  '.industry-preview > button',
  '.process-grid > div',
  '.value-grid > div',
  '.industry-list article',
  '.about-intro > div',
  '.two-columns > div',
  '.cta-section > div',
  '.footer-main > div',
  '.contact-layout > div',
  '.stat-card',
  '.dashboard-columns > .panel',
].join(',')

/** One observer for the whole application, including content added by filters and portals. */
export function usePremiumMotion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const seen = new WeakSet<Element>()
    const animations = new Set<Animation>()
    let observer: IntersectionObserver | undefined
    let magnetic: HTMLElement | null = null
    let pointerFrame = 0
    let pointerX = 0
    let pointerY = 0

    const scan = (root: ParentNode) => {
      if (!observer || preference.matches) return
      const targets = [...root.querySelectorAll<HTMLElement>(revealTargets)]
      if (root instanceof HTMLElement && root.matches(revealTargets)) targets.push(root)
      targets.forEach((element) => {
        if (seen.has(element)) return
        seen.add(element)
        observer!.observe(element)
      })
    }
    const resetMagnet = () => {
      magnetic?.style.removeProperty('--magnet-x')
      magnetic?.style.removeProperty('--magnet-y')
      magnetic = null
    }
    const configure = () => {
      observer?.disconnect()
      animations.forEach((animation) => animation.cancel())
      animations.clear()
      resetMagnet()
      if (preference.matches || !('IntersectionObserver' in window)) return
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return
            observer!.unobserve(target)
            const siblings = target.parentElement
              ? Array.from(target.parentElement.children).filter((node) =>
                  node.matches(revealTargets),
                )
              : []
            const delay = Math.min(Math.max(0, siblings.indexOf(target)), 4) * 65
            const animation = target.animate(
              [
                { opacity: 0, translate: '0 24px' },
                { opacity: 1, translate: '0 0' },
              ],
              { duration: finePointer.matches ? 850 : 500, delay, easing: ease, fill: 'backwards' },
            )
            animations.add(animation)
            animation.onfinish = () => animations.delete(animation)
          })
        },
        { threshold: 0, rootMargin: '0px 0px -32px 0px' },
      )
      scan(document)
    }
    configure()
    const mutation = new MutationObserver((records) => {
      records.forEach(({ addedNodes }) =>
        addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) scan(node)
        }),
      )
    })
    mutation.observe(document.body, { childList: true, subtree: true })
    const onPointer = (event: PointerEvent) => {
      if (preference.matches || !finePointer.matches) return
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('.hero-buttons .btn, .cta-buttons .btn')
          : null
      if (target !== magnetic) resetMagnet()
      if (!target) return
      magnetic = target
      pointerX = event.clientX
      pointerY = event.clientY
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0
        if (!magnetic?.isConnected) return
        const bounds = magnetic.getBoundingClientRect()
        magnetic.style.setProperty(
          '--magnet-x',
          `${(pointerX - bounds.left - bounds.width / 2) * 0.07}px`,
        )
        magnetic.style.setProperty(
          '--magnet-y',
          `${(pointerY - bounds.top - bounds.height / 2) * 0.12}px`,
        )
      })
    }
    document.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', resetMagnet)
    preference.addEventListener('change', configure)
    return () => {
      observer?.disconnect()
      mutation.disconnect()
      animations.forEach((animation) => animation.cancel())
      cancelAnimationFrame(pointerFrame)
      resetMagnet()
      document.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', resetMagnet)
      preference.removeEventListener('change', configure)
    }
  }, [])
}

export function AnimatedStat({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)
  useEffect(() => {
    const element = ref.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    // Appointment times and formatted amounts remain literal; only simple totals count up.
    if (
      !element ||
      !/^\d+$/.test(value) ||
      preference.matches ||
      !('IntersectionObserver' in window)
    ) {
      setDisplay(value)
      return
    }
    let frame = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      setDisplay(value)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1000, 1)
        const number = Math.round(Number(value) * (1 - (1 - progress) ** 3))
        setDisplay(String(number).padStart(value.startsWith('0') ? value.length : 1, '0'))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(element)
    preference.addEventListener('change', stop)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      preference.removeEventListener('change', stop)
    }
  }, [value])
  return (
    <span ref={ref} className="animated-stat" aria-label={value}>
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
