# Validation — 7 October 2026

- Final production build: passed (`npm run build`).
- Strict TypeScript check: passed (`npm run typecheck`).
- 18 distinct integration checks passed across six profiles: desktop Chromium, Firefox, WebKit, iPhone viewport/touch emulation, Android viewport/touch emulation, and WebKit tablet emulation. Targeted reruns resolved test-budget limits in the long tablet flow.
- The three workflows per profile cover interactive exploration/source links/dialog navigation/focus/contact; every surfaced project’s evidence and keyboard return with unavailable WebGL; and JavaScript-disabled project/contact content.
- Final mobile render-resolution changes receive a targeted iPhone/Android navigation recheck.
- Visual inspection: final six-layer desktop opening and work index; Sophia and GoalProof destinations; product and open-source collections; mobile opening, product lab, project detail, and contact ending. Screenshots use the `audit-` prefix in `screenshots`.
- Mobile horizontal overflow check: viewport and document width both 390 px. Selected mobile project scene uses fixed positioning and remains in view. WebGL rendered in visual inspection.
- Manual motion-off check: document mode becomes `reduced`; CSS transition duration becomes 0.00001 seconds. System-reduced motion is also exercised in browser tests.
- Unavailable WebGL: fallback rendered; every surfaced project retained its details, evidence, and keyboard return path.
- Simulated constrained environment: 150 ms latency, 200,000 bytes/s download, 4× CPU throttling. First project dialog became usable in 20,167 ms in the final local run. This includes the unskipped cinematic introduction and navigation, not only initial page loading. It is a single simulated measurement, not a production performance guarantee or Core Web Vitals result.
- Mobile rendering uses DPR 1, environment resolution 64, and reduced geometry segments. Offscreen rendering pauses. Fonts are self-hosted; no third-party request is needed to render.

Physical iPhone/Android hardware was not tested. WebKit coverage is browser-engine testing, not a claim of testing the Safari application. Reference-site access limits and unresolved project attribution are documented in `REFERENCE-RESEARCH.md`, `GITHUB-COVERAGE.md`, and `PROMPT-CROSSCHECK.md`.
