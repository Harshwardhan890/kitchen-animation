import { useEffect, useLayoutEffect, useState } from 'react'
import { ScrollTrigger, useRoute } from './lib'
import { recipes } from './recipes'
import { sound } from './sound'
import Cook from './Cook'
import Home from './Home'

export default function App() {
  const id = useRoute()
  const recipe = recipes.find((r) => r.id === id)
  const [loud, setLoud] = useState(false)
  useLayoutEffect(() => { scrollTo(0, 0) }, [recipe])
  // Fonts, pictures and filters change the page height, and every scroll position with it.
  useEffect(() => {
    let t = 0
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 120) })
    ro.observe(document.body)
    return () => { clearTimeout(t); ro.disconnect() }
  }, [])
  return (
    <>
      <nav className={`nav ${recipe ? 'nav-cook' : ''}`}>
        <a className="logo" href="#/">Harpra’s Kitchen</a>
        <a href="#/recipes" onClick={() => document.getElementById('recipes')?.scrollIntoView({ behavior: 'smooth' })}>Recipes</a>
        <button type="button" aria-pressed={loud} onClick={() => { sound.toggle(!loud); setLoud(!loud) }}>Sound {loud ? 'on' : 'off'}</button>
      </nav>
      {recipe ? <Cook key={recipe.id} recipe={recipe} /> : <Home />}
    </>
  )
}
