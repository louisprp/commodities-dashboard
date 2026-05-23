# Commodities Refining Monitor

This application is a market-monitoring dashboard designed for commodities. It provides tools for tracking refining margins, crude benchmark curves, and product term structures in energy markets.

## Key Features

- Overview Dashboard: Key performance indicators, day-over-day changes, historical percentiles, and market-state summaries.
- Crack Spreads Analysis: Multi-year historical overlays, statistical distribution rankings, and small-multiple charts for key energy products.
- Term Structure Monitor: Forward curves, calendar spreads, forward crack spreads, roll yields, and term-structure heatmaps.
- Data Integration: DuckDB-powered data processing for parquet analytics files from LSEG Refinitiv.

## Screenshots

### Overview

<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 34 28" src="https://github.com/user-attachments/assets/3add2eca-9a0d-433b-8f8a-2cc71217d853" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 34 31" src="https://github.com/user-attachments/assets/5e74a7a3-ad01-4371-a891-441b47fa08d7" />

### Crack Spreads

<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 34 52" src="https://github.com/user-attachments/assets/7dc15432-54be-40bf-958e-7add93b8bce7" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 34 43" src="https://github.com/user-attachments/assets/b0483c74-79ad-43a4-a5a6-fefaecdb9f0f" />

### Forward Curves and Term Structure

<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 35 26" src="https://github.com/user-attachments/assets/ca7a987e-e488-4ced-a143-43d711ca5141" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 35 23" src="https://github.com/user-attachments/assets/86f4374d-c865-48bb-add0-5038a5a7f970" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 35 19" src="https://github.com/user-attachments/assets/8de7fbf9-0750-4d67-aae3-612b254941b2" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 35 16" src="https://github.com/user-attachments/assets/53e122cf-9525-4af5-aa76-9f088a3552ef" />
<img width="1822" height="1092" alt="Screenshot 2026-05-23 at 18 35 06" src="https://github.com/user-attachments/assets/c5daf789-a4ef-4f76-a3ba-eb29795ae468" />

## Technology Stack

- Core Framework: Next.js with App Router
- Language: TypeScript
- Database: DuckDB (using @duckdb/node-api)
- UI Components: Tailwind CSS, shadcn/ui, Radix UI, and Phosphor Icons
- Data Visualization: Recharts

## Getting Started

### Prerequisites

Ensure you have Node.js and pnpm installed on your system.

### Installation

Clone the repository and install dependencies:

```bash
pnpm install
```

### Running the Application

To run the application locally in development mode:

```bash
pnpm dev
```

Open http://localhost:3000/dashboard in your browser to view the application.

### Building for Production

To create an optimized production build:

```bash
pnpm build
```

To run the production server:

```bash
pnpm start
```
