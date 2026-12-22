# Moses Handoyo's portfolio

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, three.js and Lenis. The layout takes after wellspin.design. The text, pictures and data come from the first version of this site.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

| To change | Edit |
|---|---|
| Projects, smaller builds and the "My 2026" chart | `src/data/projects.ts` |
| Jobs, skills and education | `src/data/work.ts` |
| Research papers | `src/data/articles.tsx` |
| Email, CV and social links | `src/data/site.ts` |
| Each project's panel color | `src/data/panels.ts` |
| Drawings for projects, and for smaller builds | `src/components/visuals.tsx`, `src/components/home/sketches.tsx` |
| Colors, type and layout | `src/app/globals.css` |
| Header links | `src/components/Nav.tsx` |

`/llms.txt` is the whole site as plain text, made from the same data.

## How the water works

One fixed canvas sits behind the home page. `src/components/sky/Sky.tsx` reads the scroll position and decides what the water does. `scene.ts` picks one final shader per frame. Calm scenes combine the particles and sky directly. Ripples and the drain add distortion. Only scenes with a visible boundary need `surface()` in `shaders.ts`, which measures the distance to the edge.

- The headline is redrawn into the canvas (`headline.ts`), so it can ripple and go down the drain.
- The intro spans 3.8 screen heights. It opens on a farmer in a rice field (`field.ts`, `farmer.ts`, `fieldShaders.ts`). Scrolling flies over him into the sun, which overlaps with the galaxy. Reduced motion and browsers without WebGL use a single screen.
- `Sky.tsx` lowers the canvas resolution when frames arrive late. It waits to load the gallery images until the intro is visible, so a direct visit to Projects can skip them.
- `src/components/home/CaseStack.tsx` scales and fades cards as they overlap. Covered slideshows pause. Short screens and reduced motion use a regular list.
- `src/components/PageFlow.tsx` draws the wave between pages. Each half takes 460 ms, with the route change in between.
- With reduced motion on, the scene stands still and navigation skips the wave. If WebGL drops out, the headline, flat emblem and gradient backgrounds remain visible until graphics recover.

## Sound

The entrance and navigation share one opt-in Web Audio mix. `src/components/field.ts` generates stereo brown noise locally. It softens during reading, deepens at the whirlpool and swells gently with movement. `src/components/sound.ts` handles activation, fades and suspending the audio device after mute.
