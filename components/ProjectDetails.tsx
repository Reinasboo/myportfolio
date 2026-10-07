'use client';

import { CSSProperties } from 'react';
import { Project } from '../lib/projects';

export default function ProjectDetails({ project, index, onClose, onPrevious, onNext }: {
  project: Project; index: number; onClose: () => void; onPrevious: () => void; onNext: () => void;
}) {
  return <article style={{ '--project-color': project.color } as CSSProperties}>
    <div className="dialog-top"><span className="micro">{project.featured ? 'FEATURED DESTINATION' : project.collection === 'research' ? 'ON THE RESEARCH BENCH' : 'INSIDE THE WORKSHOP'} / {String(index + 1).padStart(2, '0')}</span><button onClick={onClose} aria-label="Close project">Return ×</button></div>
    <span className="project-category">{project.category}</span><h2 id="project-title">{project.title}</h2>
    <p className="project-summary">{project.summary}</p><div className="project-status"><span className="status-dot" />{project.status}</div>
    <p className="project-description">{project.description}</p>
    <div className="architecture"><span className="micro">HOW THE SYSTEM FITS TOGETHER</span><ol>{project.architecture.map(step => <li key={step}>{step}</li>)}</ol></div>
    <div className="project-features">{project.features.map((feature, i) => <div key={feature}><span>0{i + 1}</span>{feature}</div>)}</div>
    <div className="technology-list">{project.technologies.map(technology => <span key={technology}>{technology}</span>)}</div>
    <p className="project-notes">{project.notes}</p>
    <div className="implementation-evidence"><span className="micro">LOOK INTO THE IMPLEMENTATION</span>{project.evidence.map(evidence => <a key={evidence.url} href={evidence.url} target="_blank" rel="noreferrer">{evidence.label} <span>↗</span></a>)}</div>
    <div className="project-links"><a href={project.github} target="_blank" rel="noreferrer">View source ↗</a>{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Visit project ↗</a>}</div>
    <div className="dialog-pagination"><button onClick={onPrevious}>← Previous</button><button onClick={onNext}>Next system →</button></div>
  </article>;
}
