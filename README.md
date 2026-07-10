# Anime Anikator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

A React + Vite web app where users think of an anime character and the app guesses it with a weighted Anikator-style engine.

## Features

- Large built-in dataset plus imported Python CSV dataset support.
- Question-based elimination flow with `Yes`, `No`, and `Don't Know` answers.
- Entropy-based question selection in a reusable engine module.
- Confidence and candidate-pool tracking during gameplay.

## Tech Stack

- React 19
- Vite 8
- ESLint 9

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build production bundle:

```bash
npm run build
```

4. Lint source:

```bash
npm run lint
```

## Import Bigger Dataset From `akinator_python`

This project can import the larger CSV dataset from the sibling folder `../akinator_python` and generate a React module automatically.

1. Make sure these files exist:
	- `../akinator_python/data/characters.csv`
	- `../akinator_python/data/questions.csv`
2. Run:

```bash
npm run import:python-data
```

This creates `src/data/generated_dataset.js` (auto-generated) and the app will include those characters/questions on next run.

## Project Structure

- `src/App.jsx`: Top-level game state machine and phase orchestration.
- `src/components/`
  - `AppChrome.jsx`: Top nav, stats strip, and phase lane (presentational).
  - `overlays.jsx`: Boot/entry loading cards, cinematic transition, confetti.
  - `ui.jsx`: Reusable primitives (`Btn`, `Card`, `Chip`, `Orb`, `Tag`, `HR`).
  - `screens.jsx`: Barrel re-exporting the phase screens in `screens/`.
  - `screens/`: One file per screen (Intro, Settings, Playing, Guess, Win, Lose, Learn) plus shared helpers.
- `src/hooks/useSoundEffects.js`: WebAudio UI clicks and reveal stingers.
- `src/engine/`
  - `akinator.js`: Core engine (`pickBestQuestion`, filtering, confidence).
  - `theme.js`: Theme presets, colour helpers, phase background, oracle mood.
  - `scoring.js`: Ranked score and end-of-run recap.
  - `question_learning.js`: Dynamic/learned/custom question generation.
  - `storage.js`: localStorage persistence and memory snapshots.
  - `character_image.js`: Avatar URL resolution.
- `src/data/`
  - `schema.js`: Shared trait/feature/story keys, labels, and the learned-character builder.
  - `characters.js`: Built-in character dataset.
  - `questions.js`: Question bank and predicates.
  - `generated_dataset.js`: Auto-generated data imported from `akinator_python` CSV files.
- `src/styles/oracle.css`: Liquid Glass UI styles (animations and component classes).

## How The Engine Works

1. Start with all characters as candidates.
2. Pick the next unanswered question that best splits candidates.
3. Filter candidates based on answer.
4. Repeat until:
	- one candidate remains, or
	- maximum question limit is reached.

## Adding New Characters

Add a new object to `src/data/characters.js` with the same schema used by existing entries:

- `name`, `series`, `gender`, `hair`, `eyes`, `role`, `era`
- `traits` object
- `features` object
- `story` object

Keep fields consistent so every question predicate in `src/data/questions.js` continues to work.
