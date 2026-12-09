import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Insights from './components/Insights'
import Pipeline from './components/Pipeline'
import Predictor from './components/Predictor'
import Results from './components/Results'
import Architecture from './components/Architecture'
import Footer from './components/Footer'

function initialTheme() {
  try {
    const s = localStorage.getItem('theme')
    if (s) return s
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function App() {
  const [theme, setTheme] = useState(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch {}
  }, [theme])
  return (
    <>
      <Nav theme={theme} setTheme={setTheme} />
      <main>
        <Hero />
        <Insights />
        <Pipeline />
        <Predictor />
        <Results />
        <Architecture />
      </main>
      <Footer />
    </>
  )
}
