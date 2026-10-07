'use client';

import { CSSProperties } from 'react';
import { allProjects, Project } from '../lib/projects';

export default function PortfolioCollection({ collection, onSelect, compact = false }: {
  collection: Project['collection']; onSelect: (index: number, origin?: HTMLElement) => void; compact?: boolean;
}) {
  return <div className={`repository-list ${compact ? 'repository-list-compact' : ''}`}>
    {allProjects.filter(project => project.collection === collection).map(project => <button
      key={project.id} className="repository-row" onClick={event => onSelect(allProjects.indexOf(project), event.currentTarget)}
      style={{ '--project-color': project.color } as CSSProperties}>
      <span className="repository-mark" aria-hidden="true">{collection === 'source' ? '{ }' : collection === 'research' ? '↳' : '+'}</span>
      <span className="repository-copy"><small>{project.category}</small><strong>{project.title}</strong><span>{project.summary}</span></span>
      <span className="repository-meta"><small>{project.status}</small><span aria-hidden="true">↗</span></span>
    </button>)}
  </div>;
}
