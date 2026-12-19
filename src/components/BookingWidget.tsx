import { useEffect, useRef, useState } from 'react'
import { m, useInView, useReducedMotion } from 'framer-motion'
import { ExternalLink, Phone } from 'lucide-react'
import { ADDRESS, HOURS_GROUPED, PHONE, TREATWELL_URL, isOpenNow } from '../data/business'

const ease = [0.19, 1, 0.22, 1] as const

const EMBED_URL = `${TREATWELL_URL}?utm_source=widget&utm_medium=partners&utm_campaign=website_embed`

const STEPS = [
  { n: '01', title: 'Choose a service', body: 'Browse the full menu in the booking panel.' },
  { n: '02', title: 'Pick a time',      body: 'Live availability from our booking calendar.' },
  { n: '03', title: 'Confirm',          body: 'Finish your details with Treatwell, our booking partner.' },
]

// How long the branded skeleton waits before admitting the panel may be blocked
// (ad-blockers and strict privacy settings can stop a third-party frame loading).
const SLOW_LOAD_MS = 10_000

export default function BookingWidget() {
  const ref    = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const reduce = useReducedMotion()
  const [loaded, setLoaded] = useState(false)
  const [slow, setSlow]     = useState(false)

  // Treatwell's embed pulls ~2.5MB of third-party script. Mount it once the page is idle
  // (hero painted and playing) or as soon as the visitor scrolls near it, whichever is first,
  // so it never competes with the first paint.
  const near = useInView(ref, { once: true })
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setIdle(true), 2500)
    return () => clearTimeout(t)
  }, [])
  const mountIframe = near || idle

  useEffect(() => {
    if (!mountIframe || loaded) return
    const t = setTimeout(() => setSlow(true), SLOW_LOAD_MS)
    return () => clearTimeout(t)
  }, [mountIframe, loaded])

  const [status, setStatus] = useState(() => isOpenNow())
  useEffect(() => {
    const t = setInterval(() => setStatus(isOpenNow()), 60_000)
    return () => clearInterval(t)
  }, [])

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0 },
    animate: inView ? { opacity: 1 } : {},
    transition: { duration: 0.5, delay },
  } as const)

  return (
    <section id="booking-widget" className="bg-cream py-20 md:py-32 px-5 md:px-12 scroll-mt-4">
      <div
        ref={ref}
        className="max-w-7xl mx-auto grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-10 lg:gap-16 items-start"
      >

        {/* ── LEFT — the front desk ── */}
        <div className="contents lg:block">
          <div className="order-1 lg:order-none">
          <m.p
            className="font-geist text-terracotta text-[0.6rem] tracking-[0.35em] uppercase mb-5"
            {...fade(0)}
          >
            Browse &amp; Book
          </m.p>

          <div className="overflow-hidden pb-1 mb-6">
            <m.h2
              className="font-heading text-charcoal text-[clamp(2.4rem,5.2vw,4.25rem)] font-light italic leading-[1.02] tracking-[-0.02em] text-balance"
              initial={reduce ? false : { y: '110%' }}
              animate={inView ? { y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.05, ease }}
            >
              Choose a service, pick a&nbsp;time
            </m.h2>
          </div>

          <m.div
            className="inline-flex items-center gap-2.5 border border-charcoal/12 bg-ivory px-4 py-2 mb-2 lg:mb-12"
            {...fade(0.12)}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${status.open ? 'bg-sage motion-safe:animate-pulse' : 'bg-charcoal/35'}`}
              aria-hidden="true"
            />
            <span className="font-geist text-charcoal/80 text-[0.58rem] tracking-[0.28em] uppercase" role="status">
              {status.label}
            </span>
          </m.div>

          {/* three-step ledger — same numbered-row rhythm as the Services page */}
          <ol className="hidden lg:block border-t border-charcoal/12">
            {STEPS.map((s, i) => (
              <m.li
                key={s.n}
                className="grid grid-cols-[3.25rem_1fr] items-baseline py-5 border-b border-charcoal/12"
                {...fade(0.2 + i * 0.07)}
              >
                <span className="font-heading text-charcoal/30 text-xl italic tabular-nums">{s.n}</span>
                <span>
                  <span className="block font-heading text-charcoal text-xl italic leading-tight">{s.title}</span>
                  <span className="block font-geist text-charcoal/55 text-[0.8rem] leading-[1.65] font-light mt-1">{s.body}</span>
                </span>
              </m.li>
            ))}
          </ol>
          </div>

          <div className="order-3 lg:order-none">
          <m.dl
            className="grid grid-cols-2 gap-x-6 gap-y-5 lg:mt-10 font-geist"
            {...fade(0.4)}
          >
            <div>
              <dt className="text-charcoal/45 text-[0.55rem] tracking-[0.3em] uppercase mb-1.5">Open</dt>
              <dd className="text-charcoal/85 text-[0.82rem] leading-[1.55]">{HOURS_GROUPED[0].day}<br />{HOURS_GROUPED[0].time}</dd>
            </div>
            <div>
              <dt className="text-charcoal/45 text-[0.55rem] tracking-[0.3em] uppercase mb-1.5">Find us</dt>
              <dd className="text-charcoal/85 text-[0.82rem] leading-[1.55]">{ADDRESS.line}<br />{ADDRESS.city} {ADDRESS.postcode}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-charcoal/45 text-[0.55rem] tracking-[0.3em] uppercase mb-1.5">Good to know</dt>
              <dd className="text-charcoal/60 text-[0.8rem] leading-[1.65] font-light max-w-[38ch]">
                Walk-ins are welcome, but a booking guarantees your time and your barber. We ask for 24 hours&rsquo; notice to cancel or reschedule.
              </dd>
            </div>
          </m.dl>

          <m.div className="flex flex-wrap items-center gap-x-8 gap-y-4 mt-9" {...fade(0.48)}>
            <a
              href={`tel:${PHONE.tel}`}
              className="group inline-flex items-center gap-3 font-geist text-[0.65rem] tracking-[0.28em] uppercase text-charcoal/70 hover:text-charcoal transition-colors duration-200 py-2"
            >
              <Phone className="w-3.5 h-3.5 text-terracotta" strokeWidth={1.5} aria-hidden="true" />
              Prefer to call? {PHONE.display}
            </a>
          </m.div>
          </div>
        </div>

        {/* ── RIGHT — the booking panel ── */}
        <m.div
          className="relative min-w-0 order-2 lg:order-none"
          initial={reduce ? false : { opacity: 0, clipPath: 'inset(0 0 12% 0)' }}
          animate={inView ? { opacity: 1, clipPath: 'inset(0 0 0% 0)' } : {}}
          transition={{ duration: 0.72, delay: 0.07, ease: [0.76, 0, 0.24, 1] }}
        >
          <a
            href="#booking-widget-end"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:bg-charcoal focus:text-cream focus:px-4 focus:py-2 font-geist text-xs"
          >
            Skip the booking panel
          </a>

          <div className="border border-charcoal/12 bg-ivory shadow-[0_24px_60px_-24px_rgba(26,20,19,0.28)] border-t-2 border-t-terracotta">
            {/* panel header — ours, so the third-party frame below reads as a drawer of the site */}
            <div className="flex items-center justify-between gap-4 px-4 md:px-5 py-3 border-b border-charcoal/10 bg-cream">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-sage shrink-0" aria-hidden="true" />
                <span className="font-geist text-charcoal/80 text-[0.55rem] tracking-[0.3em] uppercase truncate">Live availability</span>
              </div>
              <a
                href={EMBED_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-geist text-charcoal/55 hover:text-terracotta text-[0.55rem] tracking-[0.24em] uppercase transition-colors duration-200 shrink-0 py-1"
              >
                Open in a new tab <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <div className="relative h-[clamp(560px,82svh,820px)] bg-ivory overflow-hidden">
              {mountIframe && (
                <iframe
                  src={EMBED_URL}
                  title="Book an appointment with Texture Lounge"
                  className="absolute inset-0 w-full h-full border-0"
                  allow="payment"
                  onLoad={() => setLoaded(true)}
                />
              )}

              {/* warms the widget's white ground to the site's cream; dark text and accents pass through */}
              <div className="absolute inset-0 pointer-events-none bg-cream mix-blend-multiply z-10" aria-hidden="true" />

              {/* branded skeleton — shaped like the menu it is waiting for, fades away on load */}
              <div
                className={`absolute inset-0 z-20 bg-ivory transition-[opacity,visibility] duration-300 ease-out ${loaded ? 'opacity-0 invisible pointer-events-none' : 'opacity-100'}`}
                aria-hidden={loaded}
              >
                <div className="skeleton-sheen absolute inset-0 overflow-hidden p-5 md:p-7">
                  <div className="h-3 w-40 bg-charcoal/[0.11]" />
                  <div className="h-2.5 w-64 max-w-full bg-charcoal/[0.07] mt-3" />
                  <div className="flex gap-3 mt-8">
                    {[0, 1, 2].map(i => <div key={i} className="h-20 w-24 md:w-32 bg-charcoal/[0.07]" />)}
                  </div>
                  <div className="mt-8 grid grid-cols-[30%_1fr] gap-5">
                    <div className="space-y-3">
                      {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-9 bg-charcoal/[0.07]" />)}
                    </div>
                    <div className="space-y-6">
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} className="flex items-start justify-between gap-6">
                          <div className="flex-1 space-y-2.5">
                            <div className="h-3 w-3/4 bg-charcoal/[0.11]" />
                            <div className="h-2.5 w-1/3 bg-charcoal/[0.07]" />
                          </div>
                          <div className="h-8 w-16 bg-charcoal/[0.09]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="absolute bottom-5 left-5 right-5 md:left-7 font-geist text-charcoal/55 text-[0.72rem] leading-relaxed" role="status">
                  {slow ? (
                    <>
                      Taking longer than usual — a browser privacy setting may be blocking the panel.{' '}
                      <a href={EMBED_URL} target="_blank" rel="noopener noreferrer" className="text-terracotta underline underline-offset-2">Open booking in a new tab</a>
                      {' '}or call <a href={`tel:${PHONE.tel}`} className="text-terracotta underline underline-offset-2">{PHONE.display}</a>.
                    </>
                  ) : (
                    'Loading live availability…'
                  )}
                </p>
              </div>
            </div>

            <div className="px-4 md:px-5 py-3 border-t border-charcoal/10 bg-cream">
              <p className="font-geist text-charcoal/45 text-[0.55rem] tracking-[0.24em] uppercase">
                Bookings handled by Treatwell
              </p>
            </div>
          </div>
          <span id="booking-widget-end" tabIndex={-1} className="block h-px" aria-hidden="true" />
        </m.div>
      </div>
    </section>
  )
}
