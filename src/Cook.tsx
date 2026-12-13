import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { art, frame, lift, pad, placed, reduced, ScrollTrigger, useStored } from './lib'
import { plated, recipes, total, type Recipe } from './recipes'
import { sound } from './sound'
import Particles, { still } from './Particles'
import Stage from './Stage'

export default function Cook({ recipe }: { recipe: Recipe }) {
  const track = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), pct = useRef<HTMLSpanElement>(null)
  const [step, setStep] = useState(0)
  const [cooking, setCooking] = useState(false)
  const N = recipe.steps.length, s = recipe.steps[step]

  useEffect(() => {
    document.title = `${recipe.name} | Harpra's Kitchen`
    const t = ScrollTrigger.create({ trigger: track.current, start: 'top 60%', end: 'bottom 60%', onToggle: (st) => setCooking(st.isActive) })
    // The whole page, navigation included, takes on the dish's colours.
    const page = document.documentElement
    page.style.setProperty('--bg', recipe.tone[0]); page.style.setProperty('--ink', recipe.tone[1])
    return () => { t.kill(); sound.step(null); page.style.removeProperty('--bg'); page.style.removeProperty('--ink') }
  }, [recipe])
  const oven = cooking && s.frames.some((n) => lift(recipe.id, n).oven)
  useEffect(() => {
    document.documentElement.classList.toggle('in-oven', oven)
    return () => document.documentElement.classList.remove('in-oven')
  }, [oven])
  useEffect(() => { sound.step(cooking ? s.sound ?? null : null) }, [cooking, s])

  const onProgress = useCallback((p: number) => {
    bar.current?.style.setProperty('--p', String(p))
    if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`
  }, [])
  const go = (i: number) => {
    const el = track.current!, room = el.offsetHeight - innerHeight
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (room * (i + (i ? 0.2 : 0))) / N, behavior: reduced() ? 'auto' : 'smooth' })
  }

  return (
    <main className="cook">
      <Intro recipe={recipe} onStart={() => go(0)} />
      <section className="track" ref={track} aria-label={`Cook ${recipe.name}`} style={{ '--n': N } as React.CSSProperties}>
        <div className="scene">
          <Stage recipe={recipe} onStep={setStep} onProgress={onProgress} />
          {recipe.steps.map((x, i) => (
            <article key={i} className={`step ${i % 2 ? 'right' : ''} ${i === step ? 'on' : ''}`}>
              <h2>{x.title}</h2>
              <p>{x.text}</p>
              {x.uses && <p className="uses"><b>You need</b> {x.uses}</p>}
              {x.tip && <p className="tip">{x.tip}</p>}
            </article>
          ))}
          <p className={`count ${step % 2 ? 'right' : ''}`}><b key={step}>{pad(step + 1)}</b><span>of {pad(N)}</span></p>
          <div className="progress" ref={bar}>
            <span className="sr" ref={pct}>0%</span>
            <ol>
              {recipe.steps.map((x, i) => (
                <li key={i}><button type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}: ${x.title}`} aria-current={i === step ? 'step' : undefined} style={{ '--i': i } as React.CSSProperties} /></li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <Finale recipe={recipe} onRestart={() => scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })} />
    </main>
  )
}

function Intro({ recipe, onStart }: { recipe: Recipe; onStart: () => void }) {
  const [have, setHave] = useStored<string[]>(`hk-have-${recipe.id}`, [])
  const all = have.length === recipe.ingredients.length
  return (
    <>
      <section className="intro">
        <div className="intro-dish">
          <Plated recipe={recipe} transition />
          {recipe.ingredients.slice(0, 5).map(([id], n) => <img key={id} className="float" style={{ '--a': `${[-128, -82, -36, 14, 52][n]}deg`, '--d': `${-n * 1.3}s` } as React.CSSProperties} src={art(`sprites/${id}.webp`)} alt="" />)}
        </div>
        <div className="intro-text">
          <a className="back" href="#/recipes">All recipes</a>
          <h1>{recipe.name}</h1>
          <p className="lede">{recipe.blurb}</p>
          <button type="button" className="btn" onClick={onStart}>Start cooking</button>
        </div>
        <dl className="facts">
          <div><dt>Prep</dt><dd>{recipe.prep} min</dd></div>
          <div><dt>Cook</dt><dd>{recipe.cook} min</dd></div>
          <div><dt>Serves</dt><dd>{recipe.serves}</dd></div>
          <div><dt>Level</dt><dd>{recipe.level}</dd></div>
          <div><dt>Diet</dt><dd>{recipe.diet}</dd></div>
        </dl>
      </section>
      <section className="pantry">
        <div><h2>Before you light the stove</h2><button type="button" className="btn" onClick={onStart}>{all ? 'Everything is ready. Start cooking' : 'Start cooking'}</button></div>
        <fieldset className="checklist">
          <legend>Tick off what you have <span>{have.length} of {recipe.ingredients.length}</span></legend>
          {recipe.ingredients.map(([id, qty, name]) => (
            <label key={id}>
              <input type="checkbox" checked={have.includes(id)} onChange={(e) => setHave(e.target.checked ? [...have, id] : have.filter((x) => x !== id))} />
              <img src={art(`sprites/${id}.webp`)} alt="" loading="lazy" />
              <span><b>{qty}</b> {name}</span>
            </label>
          ))}
        </fieldset>
      </section>
    </>
  )
}

/** The finished dish, lifted off its background, centred in whatever holds it. */
export function Plated({ recipe, transition, lazy }: { recipe: Recipe; transition?: boolean; lazy?: boolean }) {
  const n = plated(recipe)
  return <div className="plated"><i className="shade" /><img {...frame(recipe.id, n)} sizes="(max-width: 820px) 92vw, 52vw" loading={lazy ? 'lazy' : undefined} alt={`${recipe.name}, ready to eat`} style={{ ...placed(lift(recipe.id, n)), viewTransitionName: transition ? 'dish' : undefined }} /></div>
}

function Finale({ recipe, onRestart }: { recipe: Recipe; onRestart: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { amount: 0.45 })
  const [done, setDone] = useStored<string[]>('hk-cooked', [])
  useEffect(() => {
    if (!seen) return
    sound.cheer()
    setDone((d) => (d.includes(recipe.id) ? d : [...d, recipe.id]))
  }, [seen, recipe.id, setDone])
  const gold = useRef({ ...still(), tint: '#e3bd72', spot: [0.5, 0.75, 0.62] as [number, number, number] })
  gold.current.sprinkle = seen ? 0.35 : 0
  const next = recipes[(recipes.indexOf(recipe) + 1) % recipes.length]
  return (
    <section ref={ref} className={`finale ${seen ? 'on' : ''}`}>
      <motion.div className="finale-dish" initial={{ scale: 0.7, rotate: -14 }} whileInView={{ scale: 1, rotate: 0 }} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}><Plated recipe={recipe} lazy /></motion.div>
      <Particles mix={gold} />
      <div className="finale-text">
        <p className="shout">Magnifique!</p>
        <h2>You did it, Chef!</h2>
        <p>{recipe.name}, {total(recipe)} minutes from start to finish. That is {done.length} of {recipes.length} recipes cooked.</p>
        <div className="row">
          <a className="btn" href="#/recipes">Explore other recipes</a>
          <button type="button" className="btn ghost" onClick={onRestart}>Cook it again</button>
        </div>
        <a className="next" href={`#/cook/${next.id}`}>Next up: {next.name}</a>
      </div>
    </section>
  )
}
