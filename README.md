# Quantitative Options Pricing Dashboard (Web Client)

🔗 **Powered by the Python Monte Carlo API Engine:** [Insert Your Backend GitHub URL Here]

A modern, responsive Next.js web application designed to visualize stochastic calculus models and exotic options risk metrics in real-time. 

## 🚀 Architecture
This repository represents the presentation layer of a decoupled quantitative finance application. It communicates via HTTP POST requests to a separate Python FastAPI backend. The interface allows users to input mathematical market parameters (such as Strike Price, Risk-Free Rate, and Volatility) and dynamically renders the simulation results.

## 📈 Key Features
* **Stochastic Path Rendering:** Visualizes a subsample of Geometric Brownian Motion paths using Recharts, handling high-density SVG data cleanly.
* **Dynamic Risk Metrics:** Displays real-time pricing for European, Asian, and Barrier options.
* **Greeks Visualization:** Maps calculated risk sensitivities (Delta and Vega) directly to the dashboard for hedging analysis.
* **Modern UI:** Built with Tailwind CSS and Lucide icons for a clean, dark-mode terminal aesthetic common on trading desks.

## 🛠️ Tech Stack
* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Data Visualization:** Recharts

## ⚙️ Local Setup
To run the dashboard locally, ensure the Python backend server is running, then execute:
```bash
npm install
npm run dev
```
Navigate to `http://localhost:3000` to interact with the pricing engine.