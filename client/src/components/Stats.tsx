import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'

gsap.registerPlugin(ScrollTrigger)

const stats = [
  { value: 120, suffix: '+', label: 'Verified venues' },
  { value: 15000, suffix: '+', label: 'Slots booked' },
  { value: 4.9, suffix: '', label: 'Average rating', decimals: 1 },
  { value: 12, suffix: 'k+', label: 'Active players' },
]

const areas = [
  'Andheri West',
  'Indiranagar',
  'HSR Layout',
  'Bandra',
  'Viman Nagar',
  'Koramangala',
  'Powai',
  'Whitefield',
  'Juhu',
  'BTM Layout',
]

export default function Stats() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const counters = gsap.utils.toArray<HTMLElement>('.qc-counter')
      counters.forEach((el) => {
        const target = parseFloat(el.dataset.value ?? '0')
        const decimals = Number(el.dataset.decimals ?? '0')
        const obj = { n: 0 }
        gsap.to(obj, {
          n: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            el.textContent = obj.n.toFixed(decimals)
          },
        })
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="border-y border-ink/5 bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                <span
                  className="qc-counter"
                  data-value={s.value}
                  data-decimals={s.decimals ?? 0}
                >
                  0
                </span>
                <span className="text-court-600">{s.suffix}</span>
              </p>
              <p className="mt-2 text-sm font-medium text-ink-soft">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
          <div className="flex w-max animate-marquee gap-4">
            {[...areas, ...areas].map((area, i) => (
              <span
                key={`${area}-${i}`}
                className="rounded-full border border-ink/8 bg-white px-5 py-2 text-sm font-semibold text-ink-soft"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}