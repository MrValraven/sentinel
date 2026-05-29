import { useState } from 'react'
import { useScrollReveal } from './sentinel/reveal'
import {
  Nav,
  Hero,
  Problem,
  HowItWorks,
  Capabilities,
  Safeguards,
  Transparency,
  WhoFor,
  CTABand,
  Footer,
  RequestModal,
} from './sentinel/sections'
import { WalkthroughSection } from './sentinel/walkthrough'

// Product surface direction. The design tool exposed this as a tweakable knob;
// the design landed on "editorial" with a #2f7d82 accent (baked into base.css).
const SURFACE_STYLE = 'editorial'

function App() {
  const [modal, setModal] = useState(false)
  const open = () => setModal(true)

  useScrollReveal(true, SURFACE_STYLE)

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav onRequest={open} />
      <main id="main">
        <Hero variant={SURFACE_STYLE} onRequest={open} />
        <Problem />
        <HowItWorks />
        <WalkthroughSection />
        <Capabilities />
        <Safeguards />
        <Transparency />
        <WhoFor />
        <CTABand onRequest={open} />
      </main>
      <Footer />
      <RequestModal open={modal} onClose={() => setModal(false)} />
    </>
  )
}

export default App
