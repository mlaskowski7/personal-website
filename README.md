# Personal website

Mateusz Laskowski's portfolio, built as a code explorer. Live at [mlaskowski7-personal-website.vercel.app](https://mlaskowski7-personal-website.vercel.app).

## Run it

```bash
npm install
npm run dev
```

Node.js 24 is required, because Vercel builds with it.

## Where things are

| Path | What it holds |
| --- | --- |
| `lib/constants.ts` | All content: jobs, projects, certificates, contact details |
| `lib/files.ts` | The file tree, and which page each file opens |
| `lib/source.ts` | The code shown in the Source view of each file |
| `lib/snippets.ts` | The code used by the typing test |
| `components/editor` | The explorer: tabs, side panel, search, status bar |
| `components/scene` | The three.js rocket and code planet |
| `design/DESIGN.md` | Design decisions |

## Update the content

Edit `lib/constants.ts`. The home page, the git graph, the skill references, search, the Source views and the sitemap follow from it. In the git graph, anything with a start and an end is a branch, and a single event is a commit on main. A job with `current: true` stays open.
