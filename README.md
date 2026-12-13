# kid-keyboard-mouse-trainer

A training playground for young kids to learn keyboard and mouse mechanics: 8 progressive mini-games, from moving the cursor to typing words. Spec: [`docs/PRD.md`](docs/PRD.md).

Built with Vite, React, TypeScript and Tailwind. Deployed as a static site on Vercel.

```sh
npm install
npm run dev     # dev server
npm run check   # type check
npm run test:e2e  # Playwright smoke tests
npm run build   # production build into dist/
```

## Vercel settings

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`
