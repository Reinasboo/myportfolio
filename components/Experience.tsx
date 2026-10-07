'use client';

import dynamic from 'next/dynamic';
import { Component, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { allProjects, contact, projects } from '../lib/projects';
import { useSound } from './useSound';
import PortfolioCollection from './PortfolioCollection';
import ProjectDetails from './ProjectDetails';

const Assembly = dynamic(() => import('./Assembly'), { ssr: false });
const chapters = ['The assembly', 'Selected work', 'Product lab', 'The builder', 'Open source', 'Make contact'];

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Experience() {
  const [chapter, setChapter] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const [sceneVisible, setSceneVisible] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [menu, setMenu] = useState(false);
  const sound = useSound();
  const detailRef = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const worldRef = useRef<HTMLDivElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => { setFallback(true); setReady(true); }, []);
  useEffect(() => {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2');
    if (!gl) { setFallback(true); setReady(true); }
    else gl.getExtension('WEBGL_lose_context')?.loseContext();
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches); sync(); preference.addEventListener('change', sync);
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) setChapter(Number((entry.target as HTMLElement).dataset.chapter)); }); }, { threshold: 0, rootMargin: '-15% 0px -70% 0px' });
    sections.current.forEach(section => { if (section) observer.observe(section); });
    const timer = setTimeout(() => setReady(true), 4500);
    return () => { observer.disconnect(); clearTimeout(timer); preference.removeEventListener('change', sync); };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSceneVisible(entry.isIntersecting));
    if (worldRef.current) observer.observe(worldRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (reduced) { setIntro(false); return; }
    const timer = setTimeout(() => setIntro(false), 4600);
    return () => clearTimeout(timer);
  }, [ready, reduced]);
  useEffect(() => {
    if (selected >= 0) {
      if (!detailRef.current?.open) detailRef.current?.showModal();
    } else if (detailRef.current?.open) { detailRef.current.close(); previousFocus.current?.focus({ preventScroll: true }); }
  }, [selected]);
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
    return () => { delete document.documentElement.dataset.motion; };
  }, [reduced]);
  const go = (index: number) => { setMenu(false); sections.current[index]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); sound.play(); };
  const select = (index: number, origin?: HTMLElement) => {
    if (!detailRef.current?.open) previousFocus.current = origin || document.activeElement as HTMLElement;
    setSelected(index); sound.play();
  };
  const project = selected >= 0 ? allProjects[selected] : null;
  return <>
    <a className="skip-link" href="#work">Skip to selected work</a>
    <div className={`loader ${ready ? 'loaded' : ''}`} aria-hidden={ready} inert={ready}><span className="monogram">pa<span>↗</span></span><p>ASSEMBLING THE POSSIBLE</p><div className="loading-line" /><span className="micro">PREPARING THE INTERACTIVE SCENE</span><button onClick={() => { setReady(true); setIntro(false); }}>Skip introduction ↗</button></div>
    {ready && intro && <div className="prologue"><span className="micro">AN INDEPENDENT MIND</span><p>PRAISE AJAYI</p><span className="micro">IDEAS ARE ONLY THE BEGINNING.</span><button onClick={() => setIntro(false)}>Enter the assembly ↗</button></div>}
    <div className="atmosphere" aria-hidden="true" />
    <div ref={worldRef} className={`world ${intro ? 'world-intro' : ''} ${selected >= 0 ? 'world-project' : ''} ${chapter === 3 ? 'world-about' : ''} ${chapter === 5 ? 'world-contact' : ''} ${fallback ? 'world-fallback' : ''}`}>
      <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="world-glow" />
      {fallback ? <div className="fallback-sculpture" aria-hidden="true">{projects.map(p => <i key={p.id} style={{ borderColor: p.color }} />)}</div> : <SceneBoundary onError={onError}><Assembly selected={selected} chapter={chapter} reduced={reduced} intro={intro} visible={sceneVisible || selected >= 0} onSelect={select} onReady={onReady} /></SceneBoundary>}
    </div>
    <header className={`header ${intro ? 'intro-hidden' : ''}`} inert={intro}>
      <button className="wordmark" onClick={() => go(0)} aria-label="Praise Ajayi, return to opening">pa<span>↗</span></button>
      <div className="header-caption"><span>PRAISE AJAYI</span><span>ENGINEER / CREATIVE TECHNOLOGIST</span></div>
      <button className="menu-toggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(v => !v)}>{menu ? 'Close −' : 'Index +'}</button>
    </header>
    {menu && <nav className="menu-panel" id="navigation" aria-label="Main navigation">{chapters.map((name, i) => <button key={name} onClick={() => go(i)}><span>0{i + 1}</span>{name}<span>↗</span></button>)}<a href="https://github.com/Reinasboo" target="_blank" rel="noreferrer">GitHub ↗</a></nav>}
    <aside className={`chapter-nav ${intro ? 'intro-hidden' : ''}`} aria-label="Chapters" inert={intro}>{chapters.map((name, i) => <button key={name} aria-label={name} aria-current={chapter === i ? 'location' : undefined} onClick={() => go(i)}><span className="chapter-label">{name}</span><i /></button>)}</aside>
    <main className={intro ? 'intro-hidden' : ''} inert={intro}>
      <section className="scene opening" data-chapter="0" ref={el => { sections.current[0] = el; }} aria-labelledby="opening-title">
        <div className="eyebrow"><span className="status-dot" /> PRAISE AJAYI / INDEPENDENT MIND. CONNECTED SYSTEMS.</div>
        <div className="opening-type"><div className="micro scene-number">01 / THE ASSEMBLY</div><h1 id="opening-title">Ideas into<br />systems<span className="lime">.</span></h1><p>Software engineer. Product thinker.<br />Building at the edge of what’s possible.</p><button className="round-link" onClick={() => go(1)}><span className="round-icon">↗</span>Explore the work</button></div>
        <div className="artifact-label"><span className="crosshair">+</span><span>THE ASSEMBLY<br /><small>EVERY IDEA HAS A PLACE.</small></span></div>
        <div className="hero-bottom"><span className="micro">AI SYSTEMS / WEB3 / DIGITAL PRODUCTS</span><button onClick={() => go(1)} className="scroll-prompt">SCROLL TO DISCOVER <span>↓</span></button><span className="micro desktop-only">DRAG THE OBJECT TO ROTATE</span></div>
      </section>
      <section className="scene work-scene" id="work" data-chapter="1" ref={el => { sections.current[1] = el; }} aria-labelledby="work-title">
        <div className="section-heading"><span className="micro">02 / SELECTED WORK</span><h2 id="work-title">Different ideas.<br />Same intent.</h2><p>Build something that moves things forward.<br />Select a system to look inside.</p></div>
        <div className="micro project-legend">{projects.length} FEATURED DESTINATIONS / SELECT A LAYER OR A NAME</div><div className="project-list">{projects.map((p, i) => <button key={p.id} className="project-row" onClick={event => select(i, event.currentTarget)} style={{ '--project-color': p.color } as React.CSSProperties}><span className="project-index">{String(i + 1).padStart(2, '0')}</span><span><small>{p.category}</small><strong>{p.title}</strong><em>{p.summary}</em></span><span className="project-arrow">↗</span></button>)}</div>
      </section>
      <section className="scene collection-scene" data-chapter="2" ref={el => { sections.current[2] = el; }} aria-labelledby="lab-title">
        <div className="section-heading"><span className="micro">03 / THE PRODUCT LAB</span><h2 id="lab-title">Beyond the<br />main assembly.</h2><p>Different audiences. Different problems.<br />The same care in the underlying system.</p></div>
        <PortfolioCollection collection="products" onSelect={select} />
        <div className="research-heading"><span className="micro">ON THE BENCH / PROTOTYPES & RESEARCH</span><p>Working code, with the unfinished parts in view.</p></div>
        <PortfolioCollection collection="research" onSelect={select} compact />
      </section>
      <section className="scene about-scene" data-chapter="3" ref={el => { sections.current[3] = el; }} aria-labelledby="about-title">
        <div className="micro">04 / THE MIND BEHIND THE MACHINE</div><h2 id="about-title">The interesting part<br />is making it <span>real.</span></h2>
        <div className="about-content"><p>I’m Praise Ajayi, a software engineer and creative technologist. I turn ambitious ideas into working products across AI, Web3, and the web.</p><p>My work lives in the hard middle: orchestration, signals, execution, and making complex systems feel clear.</p><div className="capabilities"><div><span>01</span><strong>Intelligent systems</strong><small>Agents, orchestration, research tooling</small></div><div><span>02</span><strong>On-chain infrastructure</strong><small>Solana, intent-driven wallet systems</small></div><div><span>03</span><strong>Product interfaces</strong><small>React, Next.js, motion, Supabase</small></div><div><span>04</span><strong>Backend & infrastructure</strong><small>Python, PostgreSQL, queues, RPC pipelines</small></div></div><a className="text-link" href="https://github.com/Reinasboo" target="_blank" rel="noreferrer">The code tells the rest of the story ↗</a></div>
      </section>
      <section className="scene source-scene" data-chapter="4" ref={el => { sections.current[4] = el; }} aria-labelledby="source-title">
        <div className="section-heading"><span className="micro">05 / OPEN SOURCE</span><h2 id="source-title">Open the<br />mechanism.</h2><p>The framework, the worker, the research tool.<br />Source is where the decisions become visible.</p></div>
        <PortfolioCollection collection="source" onSelect={select} />
        <a className="text-link source-link" href="https://github.com/Reinasboo?tab=repositories" target="_blank" rel="noreferrer">Explore the full repository collection ↗</a>
      </section>
      <section className="scene contact-scene" data-chapter="5" ref={el => { sections.current[5] = el; }} aria-labelledby="contact-title"><span className="micro">06 / THE NEXT ASSEMBLY</span><h2 id="contact-title">Let’s build<br />something<span className="lime">.</span></h2><p>A good conversation is where it starts.</p><div className="contact-links"><a href={`mailto:${contact.email}`}>Write an email <span>↗</span></a><a href="https://x.com/sharpmetaa" target="_blank" rel="noreferrer">Start a conversation <span>↗</span></a><a href="https://github.com/Reinasboo" target="_blank" rel="noreferrer">Explore GitHub <span>↗</span></a></div><div className="final-line"><span>PRAISE AJAYI</span><button onClick={() => go(0)}>BACK TO THE ASSEMBLY ↑</button></div></section>
    </main>
    <footer className={`persistent-footer ${intro ? 'intro-hidden' : ''}`} inert={intro}><span className="micro">EXPLORATION {String(chapter + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</span><div><button onClick={() => setReduced(v => !v)} aria-pressed={reduced}>Motion {reduced ? 'off' : 'on'}</button><button onClick={sound.toggle} aria-pressed={sound.enabled}>Sound {sound.enabled ? 'on' : 'off'} <span>{sound.enabled ? '≋' : '⌁'}</span></button></div></footer>
    <dialog className="project-dialog" ref={detailRef} onCancel={e => { e.preventDefault(); setSelected(-1); }} onClick={e => { if (e.target === e.currentTarget) setSelected(-1); }} aria-labelledby="project-title">
      {project && <ProjectDetails key={project.id} project={project} index={selected} onClose={() => setSelected(-1)} onPrevious={() => select((selected + allProjects.length - 1) % allProjects.length)} onNext={() => select((selected + 1) % allProjects.length)} />}

    </dialog>
  </>;
}
