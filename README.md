# Flowdash - B2B SaaS Analytics Dashboard

Flowdash is a high-fidelity standalone B2B project management SaaS analytics dashboard. It serves as a portfolio project showcasing real-world data visualization skills using raw D3.js, global state management with Zustand, and a polished developer-aesthetic user interface.

Live demo static output is configured for hosting on Vercel or similar providers.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (v18+) installed.

### Installation
Clone this repository to your local machine and run:
```bash
npm install
```

### Run Local Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173` (or the port specified in terminal).

### Build for Production
To build the static application files for deployment:
```bash
npm run build
```
The output files will be built in the `dist/` directory.

---

## 📊 How the Demo Data Was Generated

All charts and tables read from static JSON files generated via ES Modules in `src/data/generators/`. To re-generate the data, you can execute:
```bash
node src/data/generators/generateMRR.js
node src/data/generators/generateUsers.js
node src/data/generators/generateCohorts.js
node src/data/generators/generateEvents.js
node src/data/generators/generateFunnel.js
```

### Generation Rules
1. **`mrr.json`**: Simulates 24 months of SaaS growth (Jan 2023 – Dec 2024). It starts at $38,000, grows to ~$105,000, and incorporates seasonality (Dec/Jan dips, Mar/Sep spikes). Exactly 3 months feature negative net new MRR due to high mock churn.
2. **`users.json`**: Populates a database of 500 users with realistic plans (Free 30%, Pro 45%, Enterprise 20%, Trial 5%), channels, countries, signup dates, and NPS scores. Enterprise users correlate to 10-50 seats and $500-$2000 MRR; Pro users correlate to 1-10 seats and $49-$299 MRR.
3. **`cohorts.json`**: Contains weekly retention ratios for 12 monthly cohorts (Jan 2024 – Dec 2024). Models a steep Week 1 drop-off (15-22%) followed by a 3-7% gradual decline. Later cohorts are left incomplete (`null` values) since they occur near the cutoff date.
4. **`events.json`**: Tracks weekly active users across 12 weeks for 8 product modules (Task Management, Automations, API, etc.) showing organic variations.
5. **`funnel.json`**: Defines a conversion funnel from Visitors to Retained customers for current and previous periods to allow side-by-side comparison.

---

## 🛠️ Technical Decisions

### 1. React + D3.js Integration (`useD3.js`)
Rather than utilizing high-level wrapper libraries (like Recharts or Chart.js), Flowdash builds all visualizations using **raw D3.js (v7)**. React manages the layout and the SVG elements container via refs, and D3 receives complete ownership of the internal SVG DOM inside our custom `useD3` hook.
To ensure responsiveness, we developed a `useResizeObserver` hook inside `src/hooks/useD3.js` that tracks container sizes and triggers D3 updates on window resizing. All chart updates employ D3 transitions (`.transition().duration(750).ease(d3.easeQuadInOut)`).

### 2. State Management with Zustand
All date-filters, search strings, page routers, and acquisition parameters reside in a single global Zustand store (`src/store/dashboardStore.js`). Derived selectors, such as `getFilteredMRR` and `getKPIs`, compute values on-the-fly using `date-fns` functions (like `isWithinInterval` and `parseISO`). This ensures all charts and metric cards update synchronously on filter changes.

### 3. Tailwind CSS Theme Variables
A custom CSS variable design system in `src/index.css` acts as the single source of truth for dashboard styling. Standard Tailwind CSS utilities (like `bg-surface`, `border-border`, and `text-accent`) are mapped directly to these CSS variables in `tailwind.config.js`. This architecture enables a fluid transition between dark mode and light mode without writing redundant CSS rules.

---

## 🎨 Visual Visualizations & Dashboards

1. **Overview Page**: Includes a smooth Catmull-Rom MRR line chart combined with Net New MRR bars in the background, a horizontal acquisition bar chart, and a feature usage progress panel.
2. **User Directory**: A sortable, paginated data grid showing NPS indicators, plan badges, and seat capacities alongside a full-filter row.
3. **Revenue Insights**: Contains an MRR waterfall chart showing expansion/contraction items, a stacked area chart showing MRR by plan over time (derived from the active user database), and a list of the top 10 highest-value customers.
4. **Cohort Retention**: Features a cohort heatmap displaying retention grids with striped blocks representing incomplete weeks, alongside an average retention curve showing performance relative to industry benchmarks.
5. **Conversion Funnels**: A custom D3-rendered symmetric trapezoid funnel chart mapping drop-off. Compares current vs. previous periods side-by-side with difference badges.

---

## ☁️ Vercel Deployment Instructions

Flowdash compiles into a set of optimized static files. To deploy to **Vercel**:
1. Connect your GitHub repository to Vercel.
2. Create a new project.
3. Configure the following settings:
   - **Framework Preset**: `Vite` (Vercel automatically detects this).
   - **Build Command**: `npm run build`.
   - **Output Directory**: `dist`.
   - **Base Directory**: `./` (Root directory of the repo).
4. Click **Deploy**. Vercel will build the React bundles and serve them via its global CDN.
