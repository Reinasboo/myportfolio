'use client';

import { forwardRef } from 'react';
import type { Project } from '../lib/projects';
import Thumb from './Thumb';

type Props = { project: Project | null; label: string; onClose: () => void; onPrev: () => void; onNext: () => void };

const ExhibitDialog = forwardRef<HTMLDialogElement, Props>(function ExhibitDialog({ project, label, onClose, onPrev, onNext }, ref) {
  return (
    <dialog ref={ref} className="exhibit-dialog" aria-labelledby="exhibit-title" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {project && (
        <article>
          <header className="dlg-top">
            <span className="eyebrow">{label}</span>
            <button className="dlg-close" onClick={onClose} aria-label="Close exhibit">Close <span aria-hidden>×</span></button>
          </header>
          <div className="dlg-grid">
            <div className="dlg-visual"><Thumb project={project} scale={1.5} /></div>
            <div className="dlg-body">
              <span className="eyebrow accent">{project.category}</span>
              <h2 id="exhibit-title">{project.title}</h2>
              <p className="dlg-summary">{project.summary}</p>
              <p className="dlg-status"><span className="dot" />{project.status}</p>
              <p className="dlg-desc">{project.description}</p>
              <div className="dlg-links">
                <a className="btn btn-solid" href={project.github} target="_blank" rel="noreferrer">View source <span aria-hidden>↗</span></a>
                {project.liveUrl && <a className="btn btn-ghost" href={project.liveUrl} target="_blank" rel="noreferrer">Visit live <span aria-hidden>↗</span></a>}
              </div>
            </div>
          </div>
          <div className="dlg-cols">
            <section>
              <h3 className="eyebrow">How it fits together</h3>
              <ol className="dlg-arch">{project.architecture.map(a => <li key={a}>{a}</li>)}</ol>
            </section>
            <section>
              <h3 className="eyebrow">What it does</h3>
              <ul className="dlg-features">{project.features.map((f, i) => <li key={f}><span>0{i + 1}</span>{f}</li>)}</ul>
            </section>
            <section>
              <h3 className="eyebrow">Built with</h3>
              <div className="chips">{project.technologies.map(t => <span key={t}>{t}</span>)}</div>
              <h3 className="eyebrow" style={{ marginTop: 28 }}>Evidence</h3>
              {project.evidence.map(e => <a className="dlg-evidence" key={e.url} href={e.url} target="_blank" rel="noreferrer">{e.label} <span aria-hidden>↗</span></a>)}
            </section>
          </div>
          <p className="dlg-notes"><strong>Curator’s note.</strong> {project.notes}</p>
          <footer className="dlg-nav">
            <button onClick={onPrev}>← Previous exhibit</button>
            <button onClick={onNext}>Next exhibit →</button>
          </footer>
        </article>
      )}
    </dialog>
  );
});

export default ExhibitDialog;
