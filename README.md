<p align="center">
  <img src="web/logo.svg" width="128" alt="Rattle Mind logo: colorful branches around an AI spark">
</p>

<h1 align="center">Rattle Mind</h1>

<p align="center">
  <b>English</b> | <a href="README.vi.md">Tiếng Việt</a>
</p>

A mind map app in the style of Xmind that runs on your own computer. Its core is written in [Rattle](https://github.com/anthropics/rattle), and its interface is in English and Vietnamese.

## Features

- **Eight structures**: logic chart, brace map, org chart, tree chart, timeline, fishbone, tree table and matrix. Each branch can have its own.
- **Styling**: nine topic shapes, seven branch line shapes, five color themes, and fonts, colors, borders and widths for each topic.
- **Editing**: drag and drop, floating topics, relationships, boundaries, notes, markers, copy and paste, and undo.
- **AI chat**: the **AI** button opens a chat box that asks an AI (Claude by default) for new branches and adds them under the selected topic. Copy `.env.example` to `.env` and set `AI_API_KEY`, plus `AI_BASE_URL` and `AI_MODEL` if you use another service with the Anthropic Messages API. Each request sends the open sheet to that service and may be billed to your account.
- **All Maps**: the start page. Makes a map from a template for each structure, and finds, renames, stars and deletes maps.
- **Views**: several sheets in a map, and an outliner.
- **Files**: saves by itself. Exports PNG, SVG, Markdown and JSON, and imports JSON, Markdown and indented text.

## Requirements

- Windows with WSL 2 and the `Ubuntu-24.04` distribution
- An x86-64 processor with AVX2
- The Rattle toolchain in `/opt/rattle` inside WSL (see [Toolchain](#toolchain))
- Node.js, only to run the tests

## Run

```powershell
git clone https://github.com/takecoffee/rattle-mind.git
cd rattle-mind
powershell -ExecutionPolicy Bypass -File .\run.ps1
```

This builds the server if its source has changed, starts it in WSL, and opens <http://localhost:4870>. Press Ctrl+C to stop it. Use `-Port` for another port, `-Distro` for another WSL distribution, and `-NoBrowser` to leave the browser closed.

Maps are saved in `data/`, and deleted ones move to `data/trash/`.

To change the language, use the flag button at the top right. The first run is in English. The names of new maps and topics follow the language, and what you have written is never translated.

## Shortcuts

| Keys | Action |
|---|---|
| Tab / Enter / Shift+Enter | Add a subtopic / a sibling after / a sibling before |
| Ctrl+Enter | Add a parent topic |
| Typing, F2, Space or double-click | Edit the text (Shift+Enter for a new line) |
| Delete | Delete |
| Arrow keys, Alt+↑/↓ | Move the selection, reorder topics |
| Ctrl+C / X / V / D | Copy / cut / paste / duplicate (indented text can be pasted too) |
| Ctrl+B / I / U | Bold / italic / underline |
| Ctrl+L, Ctrl+Shift+B, F4 | Relationship, boundary, notes |
| Ctrl+/ | Collapse or expand a branch |
| Ctrl+Z / Y | Undo / redo |
| Ctrl+wheel, Ctrl+0 | Zoom, fit to the screen |

Drop a topic on the middle of another to make it a subtopic, on its top or bottom edge to place it before or after, or on the background to make it float.

## Source

| File | Contents |
|---|---|
| `src/main.rt` | The HTTP server |
| `src/model.rt`, `src/ops.rt` | The document, and every change to it |
| `src/layout.rt`, `src/style.rt` | Structures, branch lines and themes |
| `src/store.rt`, `src/json.rt`, `src/outline.rt` | Files, undo, JSON and Markdown |
| `src/sample.rt` | The map that a first run starts with |
| `web/app.js` | The browser's side: measures and draws text, and handles the mouse and keyboard |
| `web/home.js` | The All Maps page and its templates |
| `web/lang.js` | The English translation and the flags |

Rattle only targets x86-64 Linux, so the part that runs in the browser is JavaScript.

## Tests

```powershell
node --test tests/api.test.mjs tests/lang.test.mjs
```

The first file runs the built server on port 4899 with a temporary data folder. The second fails if any text has no English translation.

## Toolchain

`build.sh` looks in `/opt/rattle` inside WSL, or in `RATTLE_HOME` if that is set, for:

- `bin/rattle`: the compiler, with SHA-256 `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`. It comes from [Abreto's unofficial build](https://github.com/Abreto/rattle-prebuilt/releases/tag/build-3237c1496). Check the hash before you run it.
- `src/`: a checkout of `anthropics/rattle` at commit `3237c1496bb7566637d2bacf51c67d8c984d4e56`.

## Limitations

- The build uses `--unproved`, so Rattle guarantees nothing about the program, not even memory safety. Rattle itself is a research preview.
- The server listens only on `127.0.0.1` and has no login. Don't expose it to the Internet.
- It can't open `.xmind` files, and has no online sharing or collaboration.
