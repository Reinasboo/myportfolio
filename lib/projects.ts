export type SceneKind = 'signals' | 'orbits' | 'ledger' | 'ensemble' | 'workflow' | 'frames';
export type Project = {
  id: string; title: string; category: string; status: string; summary: string;
  description: string; technologies: string[]; github: string; liveUrl?: string;
  color: string; notes: string; features: string[]; scene: SceneKind;
  featured: boolean; collection: 'featured' | 'products' | 'source' | 'research';
  architecture: string[]; evidence: { label: string; url: string }[];
};
const repo = (name: string) => `https://github.com/Reinasboo/${name}`;
const code = (name: string, path: string) => `${repo(name)}/blob/main/${path}`;

export const projects: Project[] = [
  {
    id: 'catalyst', title: 'Catalyst', category: 'OPEN-SOURCE INTELLIGENCE', status: 'Built · public application',
    summary: 'Finding the signal before the noise.',
    description: 'A research workspace for discovering emerging GitHub projects. Repository scoring, builder credibility, and narrative research turn scattered signals into an inspectable shortlist.',
    technologies: ['Next.js', 'TypeScript', 'React', 'Prisma', 'GitHub API'],
    github: repo('catalyst'), liveUrl: 'https://catalystintel.tech', color: '#d8f36a',
    notes: 'Live scanning requires a GitHub token. Without one, the application uses a labeled demonstration dataset. Authentication and external alerts are not connected.',
    features: ['Explainable repository scoring', 'Narrative and builder research', 'Local-first research watchlists'],
    scene: 'signals', featured: true, collection: 'featured', architecture: ['GitHub repositories', 'Deterministic scoring', 'Research workspace'],
    evidence: [{ label: 'Implementation and data boundaries', url: repo('catalyst') + '#readme' }],
  },
  {
    id: 'sophia', title: 'Sophia', category: 'AUTONOMOUS WALLET ORCHESTRATION', status: 'Built · evolving product',
    summary: 'An execution layer for agent intent.',
    description: 'A Solana-first agent wallet product built on the Agentic Wallet architecture. Tenant-scoped agents, encrypted signing, BYOA integration, DeFi adapters, and an authenticated dashboard connect intent to execution.',
    technologies: ['TypeScript', 'Solana', 'Next.js', 'Express', 'Privy', 'PostgreSQL'],
    github: repo('Sophia'), color: '#b9a5f4',
    notes: 'The public code includes mainnet configuration and x402 service-payment handling. Mainnet transactions, payment settlement, and security claims were not independently validated. The repository homepage currently serves Cashflow, so a Sophia demo link is omitted.',
    features: ['Tenant-scoped agent and wallet management', 'BYOA intents and DeFi execution adapters', 'Authenticated dashboard and execution telemetry'],
    scene: 'orbits', featured: true, collection: 'featured', architecture: ['External agent', 'Tenant and intent routing', 'Isolated wallet signing', 'Solana RPC'],
    evidence: [{ label: 'Product interface', url: code('Sophia', 'apps/frontend/components/LandingExperience.tsx') }, { label: 'Intent execution implementation', url: code('Sophia', 'src/integration/intentRouter.ts') }],
  },
  {
    id: 'goalproof', title: 'GoalProof', category: 'PROOF-BACKED PREDICTION MARKETS', status: 'Built · Solana devnet prototype',
    summary: 'A receipt from signal to settlement.',
    description: 'A World Cup market terminal connecting TxLINE fixture and odds data to Solana position tickets. An Anchor escrow program implements position entry, resolution, and claims, with a receipt interface for inspecting the flow.',
    technologies: ['React', 'Vite', 'Express', 'Rust', 'Anchor', 'Solana', 'TxLINE'],
    github: repo('goalproof'), liveUrl: 'https://goalproof.vercel.app', color: '#cbe47a',
    notes: 'The repository documents a devnet deployment. The public interface rendered during review, but its TxLINE feed returned a fetch error. On-chain settlement was reviewed in source, not independently executed.',
    features: ['SOL and SPL token escrow instructions', 'TxLINE stat-validation settlement path', 'Market builder, replay, and proof receipts'],
    scene: 'ledger', featured: true, collection: 'featured', architecture: ['TxLINE data proxy', 'Market and position', 'Anchor escrow', 'Settlement receipt'],
    evidence: [{ label: 'Anchor program', url: code('goalproof', 'program/src/lib.rs') }, { label: 'Devnet transaction client', url: code('goalproof', 'src/solanaDevnet.js') }],
  },
  {
    id: 'spectrolite', title: 'Spectrolite', category: 'MULTI-AGENT TRADING RESEARCH', status: 'Built · research system',
    summary: 'Many signals. One decision pipeline.',
    description: 'A Python agent system combining model predictions, sentiment analysis, wallet surveillance, and execution tooling. A BiLSTM–Transformer predictor, regime classifier, and anomaly scorer feed an adaptive ensemble.',
    technologies: ['Python', 'PyTorch', 'LangGraph', 'Redis', 'Streamlit', 'Playwright'],
    github: repo('Spectrolite'), color: '#a5c6f2',
    notes: 'Model and orchestration code are public. Prediction accuracy, trading returns, trained-model quality, and production reliability are not independently verified.',
    features: ['BiLSTM–Transformer prediction model', 'Adaptive multi-model ensemble', 'Redis signal bus and execution research'],
    scene: 'ensemble', featured: true, collection: 'featured', architecture: ['Market and sentiment inputs', 'Model ensemble', 'Signal fusion', 'Execution tooling'],
    evidence: [{ label: 'Ensemble implementation', url: code('Spectrolite', 'degenerate_gambit/models/ensemble.py') }, { label: 'PyTorch model', url: code('Spectrolite', 'degenerate_gambit/models/pump_predictor.py') }],
  },
  {
    id: 'robinhood-skills', title: 'Robinhood Agent Skills', category: 'AI-NATIVE DEVELOPER TOOLING', status: 'Prototype · active development',
    summary: 'Plans, approvals, and accountable execution.',
    description: 'A layered TypeScript toolkit for Robinhood Chain: SDK, CLI, MCP servers, and portable agent skills. Deterministic plans, approval decisions, durable workflow state, and receipts make execution inspectable.',
    technologies: ['TypeScript', 'MCP', 'JSON-RPC', 'Foundry', 'Zod', 'pnpm'],
    github: repo('robinhood-agent-skills'), color: '#c0d4ad',
    notes: 'Read-only MCP tools and approval-bound SDK primitives are implemented. The wider product remains incomplete. This independent repository does not establish affiliation with Robinhood.',
    features: ['Typed chain SDK and read-only MCP tools', 'Hash-bound plans and explicit approvals', 'Restart-safe workflow storage and receipts'],
    scene: 'workflow', featured: true, collection: 'featured', architecture: ['Agent or CLI', 'Plan and policy', 'Approval-bound SDK', 'Verified receipt'],
    evidence: [{ label: 'Policy implementation', url: code('robinhood-agent-skills', 'packages/policy/src/index.ts') }, { label: 'MCP server', url: code('robinhood-agent-skills', 'apps/mcp-local/src/server.ts') }],
  },
  {
    id: 'amora', title: 'AMORA Studios', category: 'CINEMATIC WEB EXPERIENCE', status: 'Built · public website',
    summary: 'Engineering with an editorial eye.',
    description: 'A cinematic publishing and entertainment website. Large-format art direction, motion, project storytelling, and a book-order journey show the interface side of the work.',
    technologies: ['Next.js', 'TypeScript', 'GSAP', 'Lenis', 'Framer Motion', 'Stripe'],
    github: repo('amora'), liveUrl: 'https://amora-psi.vercel.app', color: '#d6ba86',
    notes: 'The public website rendered during review. Stripe Checkout is implemented server-side but payment processing was not tested. The README identifies placeholder campaign art; no client relationship or sales figures are claimed.',
    features: ['Cinematic editorial composition', 'Project catalog and motion system', 'Server-side Stripe Checkout route'],
    scene: 'frames', featured: true, collection: 'featured', architecture: ['Editorial interface', 'Project catalog', 'Order journey', 'Stripe Checkout'],
    evidence: [{ label: 'Homepage composition', url: code('amora', 'components/home-page.tsx') }, { label: 'Checkout route', url: code('amora', 'app/api/checkout/route.ts') }],
  },
];

export const supportingProjects: Project[] = [
  {
    id: 'linexi', title: 'LINEXI', category: 'SPORTS MARKET INTELLIGENCE', status: 'Built · integration prototype', summary: 'A signal, or a deliberate hold.',
    description: 'A World Cup agent that normalizes TxLINE odds, removes bookmaker margin, compares consensus movement, and records signal or hold decisions. Wallet-authenticated prediction rooms form the product layer.',
    technologies: ['Next.js', 'JavaScript', 'TxLINE', 'Solana'], github: repo('linexi'), liveUrl: 'https://linexi-frontend.vercel.app', color: '#b2dbad',
    features: ['Deterministic movement decisions', 'Evidence and replay views', 'Signed wallet challenges'], notes: 'The live interface rendered, but the TxLINE gateway was unavailable during review. The signal agent is rules-based, not an LLM.',
    scene: 'signals', featured: false, collection: 'products', architecture: ['TxLINE odds', 'Normalized consensus', 'Signal or hold', 'Prediction rooms'], evidence: [{ label: 'Decision logic', url: code('linexi', 'lib/agent.js') }],
  },
  {
    id: 'momentum', title: 'Momentum League', category: 'INTERACTIVE FAN PRODUCT', status: 'Built · integration prototype', summary: 'Match context becomes something to play.',
    description: 'A World Cup fan workspace combining match rooms, predictions, Hi-Lo rounds, replay frames, and an animated penalty game with Solana sign-in.',
    technologies: ['React', 'Vite', 'Express', 'JavaScript', 'Solana', 'TxLINE'], github: repo('momentum-league'), liveUrl: 'https://fan-product-dun.vercel.app', color: '#e6ad7b',
    features: ['Match rooms and invite links', 'Penalty and prediction interactions', 'Replay and leaderboard views'], notes: 'The public interface rendered but showed unavailable TxLINE data. Recaps use templates; they are not verified LLM output. Wallet and game settlement flows were not executed.',
    scene: 'ledger', featured: false, collection: 'products', architecture: ['Match feed', 'Room context', 'Game logic', 'Replay and progression'], evidence: [{ label: 'Game rules', url: code('momentum-league', 'src/utils/gameLogic.js') }],
  },
  {
    id: 'traderlite', title: 'Traderlite', category: 'EVENT-DRIVEN AUTOMATION', status: 'Built · dry-run default', summary: 'From a Telegram call to an execution queue.',
    description: 'A TypeScript Telegram copy-trading bot that filters approved accounts, detects token calls, prevents duplicate buys, and routes orders through GMGN. A read-only dashboard exposes positions and activity.',
    technologies: ['TypeScript', 'Telegram MTProto', 'SQLite', 'Express', 'GMGN'], github: repo('traderlite'), color: '#c3bfec',
    features: ['Approved-account token detection', 'Database-level duplicate protection', 'Read-only position and activity dashboard'], notes: 'Dry-run mode is the default. Live execution needs Telegram and GMGN configuration. Trading performance and latency are not independently verified.',
    scene: 'workflow', featured: false, collection: 'products', architecture: ['Telegram event', 'Whitelist and parser', 'Duplicate protection', 'GMGN adapter'], evidence: [{ label: 'Implementation and operating boundaries', url: repo('traderlite') + '#readme' }],
  },
  {
    id: 'mindful', title: 'Mindful', category: 'CONSUMER PRODUCT', status: 'Built · public sign-in interface', summary: 'A quieter kind of product thinking.',
    description: 'A private food journal with free-text logging, a chronological timeline, and rule-based pattern insights. Next.js and Supabase connect the interface to authentication and personal records.',
    technologies: ['Next.js', 'TypeScript', 'Supabase', 'Zustand', 'Tailwind'], github: repo('dietmonitor'), liveUrl: 'https://dietmonitorr.vercel.app', color: '#adc9a8',
    features: ['Free-text meal logging', 'Timeline and weekly insights', 'Rule-based personal pattern detection'], notes: 'Public sign-in was observed. Authenticated data flows and privacy controls were not independently tested. The repository name is dietmonitor.',
    scene: 'frames', featured: false, collection: 'products', architecture: ['Personal journal', 'Supabase records', 'Pattern rules', 'Weekly reflection'], evidence: [{ label: 'Pattern implementation', url: code('dietmonitor', 'lib/patterns.ts') }],
  },
  {
    id: 'oracle', title: 'Oracle Sentinel', category: 'ORACLE INTELLIGENCE', status: 'Built · demonstration frontend', summary: 'Making uncertainty visible.',
    description: 'A monitoring system for multi-source oracle feeds. Aggregation, anomaly detection, and confidence scoring make price-data health easier to inspect.',
    technologies: ['TypeScript', 'React', 'Vite', 'PostgreSQL', 'WebSocket'], github: repo('oracle-percolator'), liveUrl: 'https://oracle-percolator.vercel.app', color: '#87cddd',
    features: ['Multi-source feed aggregation', 'Anomaly and staleness detection', 'Confidence telemetry and webhooks'], notes: 'The frontend supports synthetic demonstration data. Live monitoring needs backend configuration. This is oracle-percolator, not the separate empty Oracle repository or an independently verified version of the brief’s trading-terminal concept.',
    scene: 'ensemble', featured: false, collection: 'products', architecture: ['Price feeds', 'Aggregation', 'Anomaly checks', 'Confidence telemetry'], evidence: [{ label: 'Data modes and architecture', url: repo('oracle-percolator') + '#readme' }],
  },
  {
    id: 'agentic-wallet', title: 'Agentic Wallet', category: 'SOLANA AGENT FRAMEWORK', status: 'Built · devnet framework', summary: 'The foundation beneath the product.',
    description: 'An intent-based framework for agent orchestration and isolated wallet signing on Solana. Built-in strategies, a registry, and BYOA endpoints connect external agents to on-chain operations.',
    technologies: ['TypeScript', 'Solana', 'Express', 'WebSocket', 'Next.js'], github: repo('Agentic-wallet'), color: '#b9a5f4',
    features: ['Agent strategies and orchestration', 'Isolated encrypted wallet signing', 'BYOA intents and execution history'], notes: 'Sophia builds on this architecture. BYOA autonomous execution permits broad program access; private-key isolation is not a blanket spending-limit guarantee. The documented workflow uses devnet.',
    scene: 'orbits', featured: false, collection: 'source', architecture: ['Agent intent', 'Orchestrator', 'Wallet signer', 'Solana devnet'], evidence: [{ label: 'BYOA intent router', url: code('Agentic-wallet', 'src/integration/intentRouter.ts') }],
  },
  {
    id: 'holderproof', title: 'HolderProof', category: 'READ-ONLY COMMUNITY INFRASTRUCTURE', status: 'Built · backend and bot', summary: 'Observe activity. Preserve the boundary.',
    description: 'A Telegram bot for voluntarily registered public Solana wallets. Provider webhooks, transaction classification, retry-safe queues, and factual notifications expose activity involving approved token launches.',
    technologies: ['TypeScript', 'Telegraf', 'Express', 'Prisma', 'PostgreSQL', 'BullMQ', 'Redis'], github: repo('holderproof'), color: '#a0d0bd',
    features: ['Consent-based wallet registration', 'Idempotent event ingestion', 'Queued transaction parsing and notifications'], notes: 'Read-only wallet monitoring; it does not sign or move funds. Reconciliation scheduling and some metadata handling remain deployment concerns.',
    scene: 'workflow', featured: false, collection: 'source', architecture: ['Provider webhook', 'Retry-safe queue', 'Transaction classifier', 'Telegram notice'], evidence: [{ label: 'Queue workers', url: code('holderproof', 'src/queues/workers/create-workers.ts') }, { label: 'Data model', url: code('holderproof', 'prisma/schema.prisma') }],
  },
  {
    id: 'spartan', title: 'SPARTAN', category: 'AI SECURITY TOOLING', status: 'Built · research tooling', summary: 'From findings to understanding.',
    description: 'A terminal-first AI audit agent organized around reconnaissance, analysis, validation, reporting, and remediation, with web and DeFi research checklists.',
    technologies: ['Python', 'LLM APIs', 'OWASP', 'YAML'], github: repo('SPARTAN'), color: '#e9a480',
    features: ['Five-phase research methodology', 'Web and DeFi checklists', 'Session persistence and reports'], notes: 'Built for authorized security research. Generated findings require human validation; audit accuracy is not independently verified.',
    scene: 'frames', featured: false, collection: 'source', architecture: ['Reconnaissance', 'Analysis and validation', 'Report', 'Remediation'], evidence: [{ label: 'Research methodology', url: repo('SPARTAN') + '#readme' }],
  },
  {
    id: 'sentra', title: 'Sentra Terminal', category: 'TRADING INTELLIGENCE', status: 'Prototype · public implementation', summary: 'Market context, made legible.',
    description: 'A perpetual-futures analytics terminal combining a Next.js interface with Python services and Pacifica market-data integrations. Query state, charts, and sentiment pipelines form the research surface.',
    technologies: ['Next.js', 'TypeScript', 'Python', 'TanStack Query', 'Zustand', 'Recharts'], github: repo('sentra-terminal'), color: '#87cddd',
    features: ['Market and sentiment research interface', 'Query and WebSocket integration', 'Frontend and Python service separation'], notes: 'Public source was reviewed; live operation and institutional-grade performance claims were not verified. It is a distinct project from Oracle Sentinel.',
    scene: 'ensemble', featured: false, collection: 'research', architecture: ['Pacifica data', 'Python services', 'Query and state', 'Terminal interface'], evidence: [{ label: 'Frontend implementation', url: repo('sentra-terminal') + '/tree/main/frontend' }],
  },
  {
    id: 'attention-market', title: 'Attention Market', category: 'DETERMINISTIC RESEARCH', status: 'Prototype · fixture-backed MVP', summary: 'Attention as an inspectable signal.',
    description: 'A market terminal ranking crypto entities and narratives by attention, velocity, and supporting sources. Structured rules produce scores and explanations without an LLM.',
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL'], github: repo('attention-market'), color: '#d8f36a',
    features: ['Deterministic scoring and explanations', 'Entity and narrative comparison', 'Live-source adapters with separate warnings'], notes: 'The core UI uses fixture signals. Persisted live snapshots and server-verified wallet sessions remain production work.',
    scene: 'signals', featured: false, collection: 'research', architecture: ['Structured signals', 'Scoring rules', 'Entity rankings', 'Evidence panels'], evidence: [{ label: 'Scoring implementation', url: code('attention-market', 'src/lib/scoring.ts') }],
  },
  {
    id: 'solana-stack', title: 'Solana Transaction Stack', category: 'EXECUTION INFRASTRUCTURE RESEARCH', status: 'Research · incomplete landing validation', summary: 'The failures are part of the evidence.',
    description: 'A transaction pipeline connecting Yellowstone streams, Jito leader windows, signed bundle submission, and agent-owned retry decisions. Lifecycle logs make commitment and failure states inspectable.',
    technologies: ['Python', 'TypeScript', 'Yellowstone gRPC', 'Jito', 'Solana'], github: repo('solana-stack'), color: '#dbb090',
    features: ['Stream-to-submission pipeline', 'Agent-owned retry decisions', 'Lifecycle evidence and strict validator'], notes: 'The repository records live submissions but explicitly reports that no submitted bundle signature landed. It is surfaced as research, not successful production execution.',
    scene: 'workflow', featured: false, collection: 'research', architecture: ['Yellowstone stream', 'Leader scheduling', 'Bundle submission', 'Lifecycle validator'], evidence: [{ label: 'Strict lifecycle validator', url: code('solana-stack', 'tools/validate_mainnet_lifecycle.py') }],
  },
];
export const allProjects = [...projects, ...supportingProjects];
export const contact = { email: 'spectrolite.praise@gmail.com', github: 'https://github.com/Reinasboo', x: 'https://x.com/sharpmetaa' };
