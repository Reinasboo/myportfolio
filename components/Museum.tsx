'use client';

import dynamic from 'next/dynamic';
import { Component, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { allProjects, contact, projects, supportingProjects } from '../lib/projects';
import { Fonts, loadFonts } from '../lib/paint';
import type { HallSignal } from './Hall';
import ExhibitDialog from './ExhibitDialog';
import Thumb from './Thumb';

const Hall = dynamic(() => import('./Hall'), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

const CHAPTERS = [
  { label: 'Ideas', target: 'top' },
  { label: 'Systems', target: 'exhibit-1' },
  { label: 'People', target: 'about' },
  { label: 'Impact', target: 'work' },
];
const ARCHIVE: { key: 'products' | 'source' | 'research'; title: string; note: string }[] = [
  { key: 'products', title: 'The product lab', note: 'Shipped interfaces and integration prototypes.' },
  { key: 'source', title: 'Open-source workshop', note: 'Frameworks and infrastructure underneath the products.' },
  { key: 'research', title: 'The research bench', note: 'Experiments where the failures are part of the evidence.' },
];
const pad = (n: number) => String(n).padStart(2, '0');

export default function Museum() {
  const signal = useRef<HallSignal>({ t: 0, px: 0, py: 0 });
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [beyond, setBeyond] = useState(false);
  const [fonts, setFonts] = useState<Fonts | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) { setFallback(true); setReady(true); }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener('change', onMq);
    loadFonts().then(setFonts);
    const failsafe = setTimeout(() => setReady(true), 7000);
    return () => { mq.removeEventListener('change', onMq); clearTimeout(failsafe); };
  }, []);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = track.current; if (!el) return;
      const vh = window.innerHeight;
      const t = (window.scrollY - el.offsetTop) / vh;
      signal.current.t = Math.max(0, t);
      setActive(Math.max(0, Math.min(projects.length + 1, Math.round(t))));
      setBeyond(window.scrollY > el.offsetTop + el.offsetHeight - vh * 0.35);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    const onMove = (e: PointerEvent) => {
      signal.current.px = (e.clientX / window.innerWidth) * 2 - 1;
      signal.current.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);

  const go = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }, [reduced]);

  const openProject = useCallback((i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const close = useCallback(() => {
    if (dialog.current?.open) dialog.current.close();
    setOpen(-1);
    lastFocus.current?.focus?.();
  }, []);
  const step = (d: number) => setOpen(o => (o + d + allProjects.length) % allProjects.length);
  useEffect(() => { dialog.current?.scrollTo?.(0, 0); }, [open]);

  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const lost = (e: Event) => { e.preventDefault(); setFallback(true); setReady(true); };
    el.addEventListener('webglcontextlost', lost, true);
    return () => el.removeEventListener('webglcontextlost', lost, true);
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => { setFallback(true); setReady(true); }, []);
  const chapter = beyond ? 3 : active === 0 ? 0 : active <= projects.length ? 1 : 2;
  const openedProject = open >= 0 ? allProjects[open] : null;
  const openLabel = open < 0 ? '' : open < projects.length ? `Exhibit ${pad(open + 1)} / ${pad(projects.length)}` : `From the archive / ${pad(open - projects.length + 1)}`;

  return (
    <>
      <a className="skip-link" href="#work">Skip to the collection</a>

      <div ref={stage} className={`stage${beyond ? ' is-dim' : ''}${fallback ? ' is-fallback' : ''}`} aria-hidden="true">
        {!fallback && fonts && (
          <SceneBoundary onError={onError}>
            <Hall projects={projects} fonts={fonts} signal={signal} onOpen={openProject} active={active}
              reduced={reduced} paused={beyond && ready} onReady={onReady} />
          </SceneBoundary>
        )}
        <div className="grain" />
      </div>

      <div className={`loader${ready ? ' is-done' : ''}`} aria-hidden={ready}>
        <div className="loader-mark">PA</div>
        <div className="loader-line"><span /></div>
        <p className="eyebrow">Opening the museum</p>
      </div>

      <header className={`site-header${beyond ? ' is-solid' : ''}`}>
        <button className="brand" onClick={() => go('top')} aria-label="Praise Ajayi — back to the entrance">
          <span className="monogram">PA</span><span className="wordmark">Praise Ajayi</span>
        </button>
        <nav aria-label="Primary">
          <a href="#work" className={chapter === 3 ? 'is-on' : ''}>Work</a>
          <a href="#about" className={chapter === 2 ? 'is-on' : ''}>About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <nav className={`chapter-index${beyond ? ' is-hidden' : ''}`} aria-label="Chapters">
        {CHAPTERS.map((c, i) => (
          <button key={c.label} className={i === chapter ? 'is-on' : ''} onClick={() => go(c.target)} aria-current={i === chapter ? 'step' : undefined}>{c.label}</button>
        ))}
      </nav>

      <div className={`hall-progress${beyond ? ' is-hidden' : ''}`} aria-hidden="true">
        <span className="eyebrow">{active === 0 ? 'Scroll to explore' : active <= projects.length ? `Exhibit ${pad(active)} / ${pad(projects.length)}` : 'The atrium'}</span>
        <i style={{ transform: `scaleY(${Math.min(1, active / (projects.length + 1))})` }} />
      </div>
      <button className={`skip-exp${beyond ? ' is-hidden' : ''}`} onClick={() => go('work')}>Skip the experience <span aria-hidden>→</span></button>

      <main>
        <div ref={track} className="track">
          <section id="top" className="panel hero">
            <p className="eyebrow">Product designer <span>/</span> Full-stack developer</p>
            <h1>Products are more<br />than <em>pixels</em>.</h1>
            <p className="lede">I design the experience, engineer the system,<br className="br-d" /> and bring ideas to life.</p>
            <button className="btn btn-outline" onClick={() => go('exhibit-1')}>Explore the museum <span aria-hidden>→</span></button>
          </section>

          {projects.map((p, i) => {
            const right = i % 2 === 0;
            return (
              <section key={p.id} id={`exhibit-${i + 1}`} className={`panel exhibit ${right ? 'at-right' : 'at-left'}${active === i + 1 ? ' is-active' : ''}`} aria-labelledby={`ex-${p.id}`}>
                <div className="caption">
                  {fallback && <Thumb project={p} />}
                  <p className="eyebrow"><span className="num">{pad(i + 1)}</span>{p.category}</p>
                  <h2 id={`ex-${p.id}`}>{p.title}</h2>
                  <p className="caption-summary">{p.summary}</p>
                  <p className="caption-desc">{p.description}</p>
                  <div className="chips">{p.technologies.slice(0, 5).map(t => <span key={t}>{t}</span>)}</div>
                  <p className="caption-status"><span className="dot" />{p.status}</p>
                  <div className="caption-actions">
                    <button className="btn btn-solid" onClick={() => openProject(i)}>Enter exhibit <span aria-hidden>→</span></button>
                    <a className="btn btn-text" href={p.github} target="_blank" rel="noreferrer">Source <span aria-hidden>↗</span></a>
                  </div>
                </div>
              </section>
            );
          })}

          <section id="about" className="panel about">
            <div className="about-copy">
              <p className="eyebrow"><span className="dot" />Product design × Engineering</p>
              <h2>I turn complex ideas into products people can use.</h2>
              <p className="lede">Praise Ajayi — a builder working where interface and infrastructure meet. AI agents, Solana systems, market intelligence and editorial web experiences, designed end to end and engineered to be inspected.</p>
              <div className="caption-actions">
                <button className="btn btn-solid" onClick={() => go('work')}>Enter the collection <span aria-hidden>→</span></button>
                <button className="btn btn-ghost" onClick={() => go('archive')}>View the archive <span aria-hidden>→</span></button>
              </div>
            </div>
          </section>
        </div>

        <section id="work" className="collection">
          <div className="collection-head">
            <div>
              <p className="eyebrow rule">Featured exhibitions</p>
              <h2>Real products.<br />Design. Code. Impact.</h2>
            </div>
            <p className="lede">A curated collection of digital products, Web3 tools, AI systems and full-stack applications. Each one answers a real problem with thoughtful design and engineering you can inspect.</p>
          </div>
          <ul className="cards">
            {projects.map((p, i) => (
              <li key={p.id}>
                <button className="card" onClick={() => openProject(i)}>
                  <Thumb project={p} />
                  <span className="card-meta">
                    <span><strong>{p.title}</strong><small>{p.category}</small></span>
                    <span className="arrow" aria-hidden>→</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="archive" className="archive">
          <p className="eyebrow rule">The archive</p>
          <h2>Beyond the main hall.</h2>
          <div className="archive-groups">
            {ARCHIVE.map(g => (
              <div key={g.key} className="archive-group">
                <h3>{g.title}</h3>
                <p>{g.note}</p>
                <ul>
                  {supportingProjects.filter(p => p.collection === g.key).map(p => {
                    const idx = allProjects.indexOf(p);
                    return (
                      <li key={p.id}>
                        <button onClick={() => openProject(idx)}>
                          <span className="a-title">{p.title}</span>
                          <span className="a-sum">{p.summary}</span>
                          <span className="a-status">{p.status}</span>
                          <span className="arrow" aria-hidden>→</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="contact">
          <p className="eyebrow"><span className="dot" />Let’s build something great</p>
          <h2>Have an idea worth<br /><em>exhibiting</em>?</h2>
          <a className="contact-mail" href={`mailto:${contact.email}`}>{contact.email} <span aria-hidden>↗</span></a>
          <div className="contact-links">
            <a href={contact.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={contact.x} target="_blank" rel="noreferrer">X / Twitter ↗</a>
          </div>
          <footer className="site-footer">
            <span>© {new Date().getFullYear()} Praise Ajayi</span>
            <button onClick={() => go('top')}>Back to the entrance ↑</button>
          </footer>
        </section>
      </main>

      <ExhibitDialog ref={dialog} project={openedProject} label={openLabel} onClose={close} onPrev={() => step(-1)} onNext={() => step(1)} />
    </>
  );
}
