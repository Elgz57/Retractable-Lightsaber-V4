import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import Lightsaber from './components/Lightsaber.jsx'

const COLORS = [
  { name: 'Kyber Blue', value: '#34c3ff' },
  { name: 'Sith Red', value: '#ff3b3b' },
  { name: 'Jedi Green', value: '#39ff88' },
  { name: 'Mace Purple', value: '#a45cff' },
]

const FEATURES = [
  {
    k: '38',
    title: 'Printed components',
    body: 'A complete set of STL parts — chassis, gear train, blade tip, stabilizers and cane hardware — ready for your printer.',
  },
  {
    k: '1M',
    title: 'Custom gear modules',
    body: 'Purpose-designed 1M gear train with a one-way clutch drives smooth, repeatable blade extension and retraction.',
  },
  {
    k: 'V4',
    title: 'Cane-integrated hilt',
    body: 'The fourth-generation design hides a full retractable blade assembly inside a walking-cane form factor.',
  },
]

const STEPS = [
  {
    title: 'Print the chassis & gear train',
    body: 'Work through the 3D Printing Instructions PDF. The parametric blade stabilizers let you dial in the exact blade tube diameter you have on hand.',
  },
  {
    title: 'Assemble the retraction mechanism',
    body: 'Mount the retraction and spin motors, seat the clutch and gear stack, then route the LED strip onto the spool rollers.',
  },
  {
    title: 'Wire & flash the electronics',
    body: 'Follow the Electronics & Software Instructions to wire the driver boards, magnet switch and battery, then flash the controller firmware.',
  },
  {
    title: 'Ignite',
    body: 'Press the activation switch — the blade spools out of the hilt, the LED strip lights, and the tip locks into place.',
  },
]

export default function App() {
  const [manualIgnite, setManualIgnite] = useState(true)
  const [color, setColor] = useState(COLORS[0].value)
  const [scrollIgnition, setScrollIgnition] = useState(1)

  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll()

  // For the first ~18% of the page the blade tracks scroll; after the user
  // scrolls into content we just honor the manual toggle so it never fights.
  const scrollBlade = useTransform(scrollYProgress, [0, 0.16], [1, 0])
  useMotionValueEvent(scrollBlade, 'change', (v) => setScrollIgnition(v))

  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setScrolledPastHero(v > 0.16)
  })

  const ignition = scrolledPastHero
    ? manualIgnite
      ? 1
      : 0
    : Math.max(manualIgnite ? scrollIgnition : 0, 0)

  return (
    <div className="app" ref={containerRef}>
      <Nav />

      {/* Sticky 3D stage */}
      <div className="stage">
        <Suspense fallback={<div className="loader">Powering kyber crystal…</div>}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.3, 6], fov: 42 }}
            gl={{ antialias: true }}
          >
            <color attach="background" args={['#050509']} />
            <fog attach="fog" args={['#050509', 8, 16]} />

            <ambientLight intensity={0.25} />
            <spotLight
              position={[5, 8, 5]}
              angle={0.3}
              penumbra={0.8}
              intensity={40}
              castShadow
            />
            <spotLight position={[-6, 2, -4]} intensity={12} color="#4a6cff" />
            <hemisphereLight
              args={['#8090ff', '#0a0a14', 0.4]}
              position={[0, 5, 0]}
            />
            <pointLight position={[0, -3, 4]} intensity={6} color="#1a2340" />

            {/* Inline environment (no external HDR fetch) so the metal hilt
                catches reflections. */}
            <Environment resolution={256}>
              <Lightformer
                intensity={2}
                position={[0, 2, 4]}
                scale={[6, 6, 1]}
                color="#aab8ff"
              />
              <Lightformer
                intensity={1.4}
                position={[-4, 1, -2]}
                scale={[4, 6, 1]}
                color="#3a4a8a"
              />
              <Lightformer
                intensity={1.2}
                position={[4, 0, -2]}
                scale={[4, 6, 1]}
                color="#556"
              />
            </Environment>

            <Lightsaber ignition={ignition} color={color} />

            <ContactShadows
              position={[0, -1.6, 0]}
              opacity={0.5}
              scale={8}
              blur={2.6}
              far={3}
            />
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              minPolarAngle={Math.PI / 3}
              maxPolarAngle={Math.PI / 1.7}
            />
          </Canvas>
        </Suspense>
      </div>

      {/* Hero overlay */}
      <header className="hero">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="eyebrow">Open-source build · Generation 4</div>
          <h1>
            The <span className="glow">Retractable</span> Lightsaber
          </h1>
          <p className="sub">
            A fully 3D-printable lightsaber whose blade motors out of a
            walking-cane hilt and retracts on command. Explore the build in 3D —
            drag to orbit, ignite, and pick your crystal.
          </p>

          <div className="cta-row">
            <button
              className="btn btn-primary"
              onClick={() => setManualIgnite((v) => !v)}
            >
              {manualIgnite ? 'Retract blade' : 'Ignite blade'}
            </button>
            <a className="btn btn-ghost" href="#build">
              Explore the build
            </a>
          </div>

          <div className="chips" role="group" aria-label="Blade color">
            {COLORS.map((c) => (
              <button
                key={c.value}
                className="chip"
                title={c.name}
                aria-label={c.name}
                aria-pressed={color === c.value}
                style={{
                  background: c.value,
                  boxShadow: `0 0 16px ${c.value}`,
                }}
                onClick={() => setColor(c.value)}
              />
            ))}
          </div>
        </motion.div>

        <div className="hint">Scroll to retract · Drag to orbit</div>
      </header>

      {/* Content */}
      <main className="content">
        <Section
          id="build"
          tag="The build"
          title="A lightsaber that actually retracts"
          lead="Retractable Lightsaber V4 packs a motorized blade, a custom gear train and an addressable LED strip into a hilt disguised as a walking cane. Every part in this repository is print-ready."
        >
          <div className="grid">
            {FEATURES.map((f, i) => (
              <FadeCard key={f.title} delay={i * 0.08}>
                <div className="card">
                  <div className="k">{f.k}</div>
                  <h3>{f.title}</h3>
                  <p>{f.body}</p>
                </div>
              </FadeCard>
            ))}
          </div>
        </Section>

        <Section
          id="how"
          tag="How it works"
          title="From flat spool to full blade in one press"
          lead="A one-way clutch lets the retraction motor drive the blade out while a spin motor keeps the LED strip taut. Four stages take you from printed parts to an ignited saber."
        >
          <div className="steps">
            {STEPS.map((s, i) => (
              <FadeCard key={s.title} delay={i * 0.06}>
                <div className="step">
                  <div className="num">{String(i + 1).padStart(2, '0')}</div>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                </div>
              </FadeCard>
            ))}
          </div>
        </Section>

        <div className="band">
          <FadeCard>
            <div className="band-inner">
              <div className="section-tag" style={{ marginBottom: 14 }}>
                Get the files
              </div>
              <h2>Everything you need to build V4 is in this repo</h2>
              <p>
                38 STL files, the parametric blade stabilizers, the 3D printing
                guide, and the full electronics &amp; software instructions —
                plus a tutorial video walkthrough.
              </p>
              <div className="cta-row">
                <a
                  className="btn btn-primary"
                  href="https://github.com/elgz57/retractable-lightsaber-v4"
                  target="_blank"
                  rel="noreferrer"
                >
                  View on GitHub
                </a>
                <a
                  className="btn btn-ghost"
                  href="#build"
                >
                  Back to top
                </a>
              </div>
            </div>
          </FadeCard>
        </div>

        <footer className="footer">
          <div>Retractable Lightsaber V4 · Open-source fabrication project</div>
          <div>Built with React · Three.js · Framer Motion</div>
        </footer>
      </main>
    </div>
  )
}

function Nav() {
  return (
    <nav className="nav">
      <div className="brand">
        <span className="dot" />
        LIGHTSABER&nbsp;V4
      </div>
      <div className="nav-links">
        <a href="#build">Build</a>
        <a href="#how">How it works</a>
        <a
          href="https://github.com/elgz57/retractable-lightsaber-v4"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </div>
    </nav>
  )
}

function Section({ id, tag, title, lead, children }) {
  return (
    <section className="section" id={id}>
      <FadeCard>
        <div className="section-tag">{tag}</div>
        <h2>{title}</h2>
        <p className="lead">{lead}</p>
      </FadeCard>
      {children}
    </section>
  )
}

function FadeCard({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}
