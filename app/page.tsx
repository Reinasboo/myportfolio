import Experience from '../components/Experience';
import { allProjects, contact } from '../lib/projects';

export default function Page() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Praise Ajayi', jobTitle: 'Software Engineer', sameAs: ['https://github.com/Reinasboo', 'https://x.com/sharpmetaa'] }) }} /><Experience /><noscript><div className="no-script"><h1>Praise Ajayi</h1><p>Software engineer and creative technologist building AI, Web3, and digital products.</p><h2>Selected work</h2>{allProjects.map(project => <article key={project.id}><h3>{project.title}</h3><p>{project.description}</p><a href={project.github}>View source ↗</a></article>)}<h2>Let’s build something.</h2><a href={`mailto:${contact.email}`}>Write an email ↗</a><br /><a href="https://x.com/sharpmetaa">Start a conversation ↗</a></div><style>{`.loader,.world,.header,.chapter-nav,.persistent-footer,main,.prologue{display:none}`}</style></noscript></>;
}
