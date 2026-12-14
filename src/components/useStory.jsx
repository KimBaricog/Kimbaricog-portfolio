import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Story timer: auto-advances through `count` slides every `duration` ms.
 * Returns the current index, the 0–1 progress of the current slide, and controls.
 * `resetKey` restarts from slide `start` when it changes (e.g. a new case study).
 */
export default function useStory(count, { duration = 6000, onEnd, resetKey, start = 0 } = {}) {
  const [index, setIndex] = useState(start)
  const [progress, setProgress] = useState(0)
  const [paused, setPaused] = useState(false)
  const elapsed = useRef(0)
  const onEndRef = useRef(onEnd)
  onEndRef.current = onEnd

  useEffect(() => {
    setIndex(start)
    elapsed.current = 0
    setProgress(0)
  }, [resetKey, start])

  const go = useCallback(
    (i) => {
      elapsed.current = 0
      setProgress(0)
      if (i < 0) return setIndex(0)
      if (i >= count) {
        setIndex(Math.max(0, count - 1))
        setProgress(1)
        onEndRef.current?.()
        return
      }
      setIndex(i)
    },
    [count],
  )

  useEffect(() => {
    if (paused || count === 0) return
    let raf
    let last = performance.now()
    const tick = (now) => {
      elapsed.current += now - last
      last = now
      const p = Math.min(1, elapsed.current / duration)
      setProgress(p)
      if (p >= 1) {
        if (index < count - 1) go(index + 1)
        else {
          onEndRef.current?.()
          return
        }
      } else raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, index, count, duration, go])

  return {
    index,
    progress,
    paused,
    setPaused,
    go,
    next: () => go(index + 1),
    prev: () => go(index - 1),
  }
}

/** Pointer handlers for a story card: tap left/right third to move, hold to pause. */
export function useTapHold({ next, prev, setPaused }) {
  const down = useRef(0)
  return {
    onPointerDown: () => {
      down.current = Date.now()
      setPaused(true)
    },
    onPointerUp: (e) => {
      const held = Date.now() - down.current > 250
      setPaused(false)
      if (held) return
      if (e.target.closest('a,button,input,textarea')) return
      const r = e.currentTarget.getBoundingClientRect()
      if (e.clientX - r.left < r.width / 3) prev()
      else next()
    },
    onPointerLeave: () => setPaused(false),
  }
}

export function StoryBars({ count, index, progress }) {
  return (
    <div className="prog" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <i key={i}>
          <span style={{ width: i < index ? '100%' : i === index ? `${progress * 100}%` : '0%' }} />
        </i>
      ))}
    </div>
  )
}
