# Praise Ajayi — The Assembly

An original cinematic portfolio built from the supplied 32-page brief. Next.js App Router, React, TypeScript, Three.js, React Three Fiber, and Drei. The 3D geometry, environment lighting, and project sculptures are procedural; there are no downloaded reference assets in the website.

## Run

```sh
npm install
npm run dev
```

Open http://localhost:3000. Production:

```sh
npm run build
npm run start
```

## Experience

- A skippable cinematic introduction reveals Praise and the assembly.
- Drag the sculpture to rotate. Select a layer or a project row to enter its destination.
- Six featured destinations have distinct architecture sculptures. Product, open-source, and research collections expose smaller work with status, implementation evidence, and explicit limitations.
- Index navigation and chapter markers provide direct access. Escape closes project details and restores focus.
- Motion honors system preferences and can be switched off. Sound is off by default; enabling it adds quiet, generated interaction tones.
- Small screens retain an adapted 3D opening and a readable project index.
- WebGL errors preserve a geometric fallback. JavaScript-disabled visitors receive plain project and contact content.

## Content and verification

Edit `lib/projects.ts` to update projects, status, source links, technology, and current limitations. Do not treat repository README performance or audit claims as independent verification. Contact uses the public GitHub and X profile and the email verified in the earlier `praise` repository source and README. Sophia’s outdated homepage link is deliberately omitted because it currently displays Cashflow.

The requirement audit is [research/PROMPT-CROSSCHECK.md](research/PROMPT-CROSSCHECK.md), and the full repository selection audit is [research/GITHUB-COVERAGE.md](research/GITHUB-COVERAGE.md). The reference research log is [research/REFERENCE-RESEARCH.md](research/REFERENCE-RESEARCH.md). It distinguishes direct browser inspection from published imagery and documents unsupported-browser, loading, and security-verification limits. Earlier implementation was premature; it was revised after the visual research pass. Research screenshots and saved project READMEs are evidence only and are not served as site assets.

## Validation

```sh
npx playwright install chromium firefox webkit
npm run typecheck
npm run build
npm test
```

The integration suite checks project navigation, verified source links, keyboard dismissal and focus restoration, contact navigation, default-muted sound, mobile overflow, reduced motion, and no-JavaScript content. The suite covers Chromium, Firefox, WebKit, iPhone and Android viewport/touch emulation, and a WebKit tablet viewport. Browser engine tests and emulated viewports are not claims of physical iPhone/Android device testing.

## Deployment

Deploy the repository as a Next.js project on a compatible host. On Vercel, metadata, Open Graph URLs, robots, and sitemap automatically use the project?s production hostname. Set `NEXT_PUBLIC_SITE_URL` to override it for a custom domain or another host. No secret, database, token, or runtime GitHub API call is needed by the portfolio.

Fonts are self-hosted as compressed WOFF2 files with their SIL Open Font Licenses in `public/fonts`. No third-party request is required to render the site. Scene loading never blocks access indefinitely; offscreen mobile rendering pauses to conserve resources. Mobile uses a pixel ratio of 1, lower-resolution environment maps, and fewer geometry segments.

## Structure

- `components/Experience.tsx`: semantic content, navigation, intro state, accessible project dialogs.
- `components/Assembly.tsx`: procedural sculpture, lighting, pointer interaction.
- `components/CameraRig.tsx`: chapter and project camera states.
- `components/ProjectWorld.tsx`: conceptual project-specific data sculptures.
- `components/ProjectDetails.tsx`: destination details, architecture, evidence, and return controls.
- `components/PortfolioCollection.tsx`: product, source, and research hierarchy.
- `components/useSound.ts`: opt-in synthesized interaction audio.
- `lib/projects.ts`: typed featured/collection/scene configuration and source-grounded content.
- `app/globals.css`: typography, responsive composition, focus and motion states.
- `tests/experience.spec.ts`: meaningful browser flows and fallback checks.

The abstract project sculptures are conceptual illustrations. They do not display fabricated product metrics or pretend to be actual product screenshots.
