# MICSS — Manufacturing Intelligence & Corporate Simulation System

A modern frontend web reconstruction of the **Management Interactive Case Study Simulator (MICSS)** (`adv200.mcb`), built with React, TypeScript, Vite, Tailwind CSS v4, and Recharts.

## Project Structure

```text
micss/
├── index.html                        # App HTML entry point and fonts
├── metadata.json                     # App metadata
├── package.json                      # Dependencies and npm scripts
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite + Tailwind CSS configuration
├── .env.example                      # Environment variable template (optional)
├── README.md                         # Setup and run guide
└── src/
    ├── main.tsx                      # React root mount
    ├── App.tsx                       # Main application router & layout shell
    ├── index.css                     # Tailwind CSS v4 theme & typography tokens
    ├── types/
    │   └── micss.ts                  # TypeScript domain types
    ├── data/
    │   ├── adv200Baseline.ts         # Exact ADV200 (adv200.mcb) baseline dataset
    │   ├── scenarios.ts              # Baseline + 6 demonstration scenarios
    │   └── helpContent.ts            # Context-sensitive MICSS help topics
    ├── utils/
    │   ├── calculations.ts           # Pure financial, throughput, and simulation math
    │   └── calculations.test.ts      # Node test runner unit tests
    ├── state/
    │   └── MicssContext.tsx          # Centralized simulation, policy & scenario state
    ├── components/
    │   ├── common/                   # ModalShell, FidelityNote, HelpModal, SessionModals
    │   └── layout/                   # TopHeader, MenuBar, StatusRail, StatusBand, NotificationTray
    ├── views/
    │   ├── marketing/                # Marketing Dashboard, 10 Info screens, 2 Policy screens
    │   ├── production/               # Shop Floor, Machine Details, 9 Info & 5 Policy screens
    │   ├── purchasing/               # Raw Materials W1–W3, 7 Info screens, Orders & Suppliers
    │   ├── finance/                  # P&L Statement & 8 Financial/Throughput/EVA reports
    │   └── shared/                   # Shared Master Production Schedule (MPS) view
    └── workspace/                    # Enhanced Simulation Overview, Scenarios, Policies & Analytics
```

## Prerequisites

- **Node.js** `18+` (recommended `20 LTS` or `22 LTS`) — https://nodejs.org
- **npm** (bundled with Node.js)

## Running Locally

1. **Extract the ZIP archive** into a folder (e.g. `micss-app/`).
2. **Open a terminal** inside that folder and install dependencies:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Other Useful Commands

- **Type-check (`tsc --noEmit`)**:
  ```bash
  npm run lint
  ```
- **Run unit tests**:
  ```bash
  npx tsx --test src/utils/calculations.test.ts
  ```
- **Build for production**:
  ```bash
  npm run build
  ```
- **Preview production build locally**:
  ```bash
  npm run preview -- --port 3000
  ```

> Note: This is a pure frontend application (`adv200.mcb` baseline data, deterministic local demo simulation, and `localStorage` policy preset persistence). No backend server, database, or API key is required to run locally.
