import Museum from '../components/Museum';
import { allProjects, contact } from '../lib/projects';

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Praise Ajayi', jobTitle: 'Product Designer & Full-Stack Developer', sameAs: [contact.github, contact.x] }) }} />
      <Museum />
      <noscript>
        <div className="no-script">
          <h1>Praise Ajayi</h1>
          <p>Product designer and full-stack developer building AI, Web3, and digital products.</p>
          <h2>Selected work</h2>
          {allProjects.map(p => <article key={p.id}><h3>{p.title}</h3><p>{p.description}</p><a href={p.github}>View source ↗</a></article>)}
          <h2>Let’s build something.</h2>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
        <style>{'.loader,.stage,.site-header,.chapter-index,.hall-progress,.skip-exp,main{display:none!important}'}</style>
      </noscript>
    </>
  );
}
