import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { flushSync } from 'react-dom'
import { art, gsap, pointer, reduced, useGSAP, useStored } from './lib'
import { filters, recipes, total, type Recipe } from './recipes'
import Chef from './Chef'
import { Plated } from './Cook'
import Particles, { still } from './Particles'

const toRecipes = () => document.getElementById('recipes')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })

export default function Home() {
  useEffect(() => {
    document.title = "Harpra's Kitchen. A little magic in every recipe."
    if (location.hash === '#/recipes') document.getElementById('recipes')?.scrollIntoView()
  }, [])
  return (
    <main>
      <Hero />
      <Collection />
      <footer className="footer">
        <img src={art('kitchen/room.webp')} alt="" loading="lazy" />
        <div>
          <p className="footer-line">The kitchen is always open.</p>
          <p>Every picture here, the chef included, was made with Nano Banana in Google Flow.</p>
          <a className="btn" href="#/cook/pasta">Cook your first dish</a>
        </div>
      </footer>
    </main>
  )
}

const night = { src: art('kitchen/night.webp'), srcSet: `${art('kitchen/night-sm.webp')} 1100w, ${art('kitchen/night.webp')} 2400w`, sizes: '110vw' }

function Hero() {
  const root = useRef<HTMLElement>(null)
  const steam = useRef({ ...still(), steam: 0.3, spot: [0.8, 0.46, 0.02] as [number, number, number] }), dust = useRef({ ...still(), dust: 1 })
  const [met, setMet] = useStored('hk-met', false)
  const [hello] = useState(met ? 'Ah, you came back.' : 'Oh! Welcome. I’m Luc.')
  useEffect(() => { const t = setTimeout(() => setMet(true), 3000); return () => clearTimeout(t) }, [setMet])

  useGSAP(() => {
    if (reduced()) return
    const q = gsap.utils.selector(root)
    // Walk in: the room settles, then the cast arrives.
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo(q('.room'), { scale: 1.16 }, { scale: 1.04, duration: 3.2 }, 0)
      .fromTo(q('.hero-veil'), { opacity: 1 }, { opacity: 0, duration: 1.5, ease: 'power1.out' }, 0)
      .from(q('.hero-title span'), { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.7)
      .from(q('.chef-hero'), { y: '34%', opacity: 0, duration: 1.5 }, 0.9)
      .from(q('.hero-fade'), { opacity: 0, y: 18, duration: 0.9, stagger: 0.12 }, 1.5)
    // Scroll: lean in past the counter.
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 }, defaults: { ease: 'none' } })
      .fromTo(q('.hero-zoom'), { scale: 1 }, { scale: 1.22 }, 0)
      .to(q('.hero-copy'), { opacity: 0, y: -80, duration: 0.3 }, 0)
    // Cursor parallax by depth.
    const layers = q('[data-depth]').map((el) => ({ d: Number((el as HTMLElement).dataset.depth), x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }) }))
    const tick = () => {
      if (!pointer.moved || scrollY > innerHeight) return
      const x = pointer.x / innerWidth - 0.5
      layers.forEach((l) => l.x(-x * 22 * l.d))
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, { scope: root })

  // Enter: lean over the counter and start with Luc's favourite.
  const enter = () => {
    const go = () => { location.hash = '#/cook/pasta' }
    if (reduced()) return go()
    gsap.timeline({ onComplete: go }).to(root.current!.querySelector('.hero-zoom'), { scale: 1.7, duration: 0.9, ease: 'power2.in' }, 0)
      .to(root.current!.querySelector('.hero-copy'), { opacity: 0, duration: 0.35 }, 0).to(root.current!.querySelector('.hero-veil'), { opacity: 1, duration: 0.45 }, 0.45)
  }

  return (
    <header className="hero" ref={root}>
      <div className="hero-zoom">
        <div className="room" data-depth="0.6"><img {...night} alt="" fetchPriority="high" /></div>
        <Particles mix={steam} size={0.5} />
        <div className="room" data-depth="0.9"><div className="chef-hero"><Chef pose="wave" hold={3200} say={hello} sayFor={7000} bubble="right" /></div></div>
        {/* The same picture again, only its marble pass, so he stands behind it. */}
        <div className="room pass" data-depth="0.6" aria-hidden="true"><img {...night} alt="" /></div>
        <div className="hero-light" />
        <Particles mix={dust} />
      </div>
      <div className="hero-shade" />
      <div className="hero-copy">
        <h1 className="hero-title"><i><span>Harpra’s</span></i> <i><span>Kitchen</span></i></h1>
        <p className="hero-tag hero-fade">A little magic in every recipe.</p>
        <div className="hero-foot hero-fade">
        <p>Good food takes patience, a little creativity, and a pinch of magic.</p>
        <div className="row">
          <button type="button" className="btn" onClick={enter}>Enter the Kitchen</button>
          <button type="button" className="btn ghost" onClick={toRecipes}>Explore Recipes</button>
        </div>
        </div>
      </div>
      <div className="hero-veil" />
    </header>
  )
}

function Collection() {
  const [f, setF] = useState(0)
  const [cooked] = useStored<string[]>('hk-cooked', [])
  const shown = recipes.filter(filters[f][1])

  // The clicked photo grows into the recipe page where the browser supports it.
  const open = (e: React.MouseEvent<HTMLAnchorElement>, r: Recipe) => {
    history.replaceState(null, '', '#/recipes') // so Back lands on the list, not the hero
    if (!document.startViewTransition || reduced() || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    const img = e.currentTarget.querySelector<HTMLImageElement>('.plated img')!
    img.style.viewTransitionName = 'dish'
    document.startViewTransition(() => {
      img.style.viewTransitionName = ''
      flushSync(() => { history.pushState(null, '', `#/cook/${r.id}`); dispatchEvent(new HashChangeEvent('hashchange')) })
    })
  }

  return (
    <section className="collection" id="recipes">
      <div className="collection-head">
        <h2>The menu</h2>
        <p>Ten dishes. Choose one, and it cooks in front of you as you scroll.</p>
      </div>
      <div className="filters" role="group" aria-label="Filter recipes">
        {filters.map(([label, test], i) => (
          <button key={label} type="button" aria-pressed={i === f} onClick={() => setF(i)}>{label}<sup>{recipes.filter(test).length}</sup></button>
        ))}
      </div>
      <motion.ul layout className="table">
        <AnimatePresence mode="popLayout">
          {shown.map((r, i) => (
            <motion.li key={r.id} layout className={`seat seat-${shown.length > 4 ? i % 10 : 'few'}`} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
              <a className="card" href={`#/cook/${r.id}`} onClick={(e) => open(e, r)}>
                <div className="card-photo" style={{ '--bg': r.tone[0] } as React.CSSProperties}>
                  {r.ingredients.slice(0, 4).map(([id], n) => <img key={id} className="float" style={{ '--a': `${n * 90 - 50}deg` } as React.CSSProperties} src={art(`sprites/${id}.webp`)} loading="lazy" alt="" />)}
                  <Plated recipe={r} lazy />
                </div>
                <h3>{r.name}</h3>
                <p>{r.blurb}</p>
                <p className="meta"><span>{total(r)} min</span><span>{r.level}</span><span>{r.diet}</span>{cooked.includes(r.id) && <span className="cooked">Cooked</span>}</p>
              </a>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  )
}
