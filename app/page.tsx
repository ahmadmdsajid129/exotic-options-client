'use client';

import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Activity, TrendingUp, ShieldAlert, Zap } from 'lucide-react';

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  // Default parameters matching our Python API
  // Added <any> to allow temporary empty strings during typing without TS errors
  const [params, setParams] = useState<any>({
    S0: 100,
    K: 100,
    r: 0.05,
    sigma: 0.2,
    T: 1.0,
    M: 252,
    I: 100000,
    B: 85.0,
  });

  // Safely handles empty inputs so React doesn't crash with NaN
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setParams({
      ...params,
      [e.target.name]: value === '' ? '' : parseFloat(value),
    });
  };

  const runSimulation = async () => {
    setLoading(true);
    try {
      // Ensure no empty strings are sent to the Python API (which expects floats)
      const safeParams = Object.fromEntries(
        Object.entries(params).map(([key, val]) => [key, val === '' ? 0 : val]),
      );

      const response = await fetch('http://127.0.0.1:8000/api/price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(safeParams),
      });
      const data = await response.json();

      // Transform the 2D array of paths into a format Recharts can consume
      const formattedPaths = data.simulation_paths[0].map(
        (_: any, timeStep: number) => {
          const stepData: any = { time: timeStep };
          data.simulation_paths.forEach((path: number[], pathIndex: number) => {
            stepData[`path_${pathIndex}`] = path[timeStep];
          });
          return stepData;
        },
      );

      setResults({ ...data, chartData: formattedPaths });
    } catch (error) {
      console.error('Simulation failed:', error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 p-8 font-sans">
      <header className="mb-8 border-b border-slate-800 pb-4">
        <h1 className="text-3xl font-bold flex items-center gap-3 text-emerald-400">
          <Activity size={32} />
          Quantitative Pricing Engine
        </h1>
        <p className="text-slate-400 mt-2">
          Monte Carlo Exotic Options Simulation
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Controls Sidebar */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 h-fit">
          <h2 className="text-xl font-semibold mb-6 border-b border-slate-700 pb-2">
            Parameters
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Asset Price (S0)
              </label>
              <input
                type="number"
                name="S0"
                value={params.S0}
                onChange={handleInputChange}
                className="w-full bg-slate-800 rounded p-2 text-white border border-slate-700 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Strike Price (K)
              </label>
              <input
                type="number"
                name="K"
                value={params.K}
                onChange={handleInputChange}
                className="w-full bg-slate-800 rounded p-2 text-white border border-slate-700 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Volatility (σ)
              </label>
              <input
                type="number"
                step="0.01"
                name="sigma"
                value={params.sigma}
                onChange={handleInputChange}
                className="w-full bg-slate-800 rounded p-2 text-white border border-slate-700 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Risk-Free Rate (r)
              </label>
              <input
                type="number"
                step="0.01"
                name="r"
                value={params.r}
                onChange={handleInputChange}
                className="w-full bg-slate-800 rounded p-2 text-white border border-slate-700 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Barrier Level (B)
              </label>
              <input
                type="number"
                name="B"
                value={params.B}
                onChange={handleInputChange}
                className="w-full bg-slate-800 rounded p-2 text-white border border-slate-700 focus:border-emerald-500 outline-none"
              />
            </div>
          </div>
          <button
            onClick={runSimulation}
            disabled={loading}
            className="w-full mt-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded transition-colors disabled:opacity-50"
          >
            {loading ? 'Simulating Paths...' : 'Run Simulation'}
          </button>
        </div>

        {/* Results Area */}
        <div className="col-span-1 lg:col-span-3 space-y-8">
          {/* Price Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">European Call</p>
                <p className="text-2xl font-bold text-white">
                  ${results ? results.prices.european.toFixed(4) : '0.0000'}
                </p>
              </div>
              <TrendingUp className="text-blue-400" size={32} />
            </div>
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Asian Call</p>
                <p className="text-2xl font-bold text-white">
                  ${results ? results.prices.asian.toFixed(4) : '0.0000'}
                </p>
              </div>
              <ShieldAlert className="text-emerald-400" size={32} />
            </div>
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">Barrier Call (D&O)</p>
                <p className="text-2xl font-bold text-white">
                  ${results ? results.prices.barrier.toFixed(4) : '0.0000'}
                </p>
              </div>
              <Zap className="text-amber-400" size={32} />
            </div>
          </div>

          {/* Monte Carlo Visualizer */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 h-[500px]">
            <h2 className="text-xl font-semibold mb-4 border-b border-slate-700 pb-2">
              Stochastic Price Paths (Subsample)
            </h2>
            {results ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={results.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#475569" />
                  <YAxis stroke="#475569" domain={['dataMin - 10', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                    }}
                  />
                  {/* Map through the 50 sample paths returned from the API */}
                  {Array.from({ length: 50 }).map((_, i) => (
                    <Line
                      key={i}
                      type="monotone"
                      dataKey={`path_${i}`}
                      stroke="#10b981"
                      strokeWidth={1}
                      dot={false}
                      opacity={0.3}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-600">
                Run simulation to generate Geometric Brownian Motion paths.
              </div>
            )}
          </div>

          {/* Risk Metrics (The Greeks) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 border-l-4 border-l-purple-500">
              <p className="text-slate-400 text-sm">Asian Option Delta (Δ)</p>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-2xl font-bold text-white">
                  {results ? results.greeks.asian_delta.toFixed(4) : '0.0000'}
                </p>
                <span className="text-xs text-slate-500">
                  Option moves this much per $1 stock move
                </span>
              </div>
            </div>
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 border-l-4 border-l-pink-500">
              <p className="text-slate-400 text-sm">Asian Option Vega (ν)</p>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-2xl font-bold text-white">
                  {results ? results.greeks.asian_vega.toFixed(4) : '0.0000'}
                </p>
                <span className="text-xs text-slate-500">
                  Option moves this much per 1% vol spike
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
