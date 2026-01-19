
import React, { useState, useMemo } from 'react';
import { calculatePED, generateDemandCurve } from './utils/calculations.ts';
import { getMarketInsights } from './services/geminiService.ts';
import { Product, AIInsights } from './types.ts';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const App: React.FC = () => {
  const [product, setProduct] = useState<Product>({
    id: '1',
    name: 'Artisan Coffee Beans (500g)',
    category: 'Premium Grocery',
    basePrice: 18.50,
    baseQuantity: 120,
    testPrice: 21.00,
    testQuantity: 95
  });

  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analysis = useMemo(() => {
    return calculatePED(
      product.basePrice,
      product.baseQuantity,
      product.testPrice,
      product.testQuantity
    );
  }, [product]);

  const chartData = useMemo(() => {
    return generateDemandCurve(
      product.basePrice,
      product.baseQuantity,
      analysis.ped
    );
  }, [product, analysis]);

  const handleFetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMarketInsights(
        product.name,
        product.category,
        analysis.ped,
        product.basePrice
      );
      setInsights(data);
    } catch (err) {
      setError("Failed to fetch market insights. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = (field: keyof Product, value: string | number) => {
    setProduct(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <i className="fas fa-chart-line text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">PriceElastic-AI</h1>
              <p className="text-xs text-slate-500 font-medium">Retail Demand Analytics</p>
            </div>
          </div>
          <button 
            onClick={handleFetchInsights}
            disabled={loading}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-sm"
          >
            {loading ? (
              <i className="fas fa-circle-notch fa-spin"></i>
            ) : (
              <i className="fas fa-wand-magic-sparkles"></i>
            )}
            <span>Generate AI Strategy</span>
          </button>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar - Controls */}
        <aside className="lg:col-span-4 space-y-6">
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
              <i className="fas fa-edit text-indigo-500 mr-2"></i> Product Parameters
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={product.name}
                  onChange={(e) => updateProduct('name', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <input 
                  type="text" 
                  value={product.category}
                  onChange={(e) => updateProduct('category', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Base Price ($)</label>
                  <input 
                    type="number" 
                    value={product.basePrice}
                    onChange={(e) => updateProduct('basePrice', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Base Qty (Units)</label>
                  <input 
                    type="number" 
                    value={product.baseQuantity}
                    onChange={(e) => updateProduct('baseQuantity', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Test Price ($)</label>
                  <input 
                    type="number" 
                    value={product.testPrice}
                    onChange={(e) => updateProduct('testPrice', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Test Qty (Units)</label>
                  <input 
                    type="number" 
                    value={product.testQuantity}
                    onChange={(e) => updateProduct('testQuantity', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Key Metrics */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
              <i className="fas fa-calculator text-indigo-500 mr-2"></i> Elasticity Index
            </h2>
            <div className="text-center py-4">
              <span className={`text-4xl font-bold ${Math.abs(analysis.ped) > 1 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {Math.abs(analysis.ped).toFixed(3)}
              </span>
              <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest font-semibold">{analysis.classification}</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-600">Price Change</span>
                <span className="text-sm font-bold text-slate-900">
                  {product.basePrice !== 0 ? (((product.testPrice - product.basePrice) / product.basePrice) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-600">Quantity Change</span>
                <span className="text-sm font-bold text-slate-900">
                  {product.baseQuantity !== 0 ? (((product.testQuantity - product.baseQuantity) / product.baseQuantity) * 100).toFixed(1) : '0'}%
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-600">Revenue Impact</span>
                <span className={`text-sm font-bold ${analysis.revenueChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {analysis.revenueChange >= 0 ? '+' : ''}${analysis.revenueChange.toFixed(2)}
                </span>
              </div>
            </div>
          </section>
        </aside>

        {/* Dashboard Main Content */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Visualizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[400px]">
              <h3 className="text-md font-semibold text-slate-800 mb-6 flex items-center justify-between">
                <span>Demand Curve</span>
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">Price vs Qty</span>
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="price" stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: any, name: string) => [name === 'price' ? `$${value}` : value, name.charAt(0).toUpperCase() + name.slice(1)]}
                    />
                    <Line type="monotone" dataKey="quantity" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4, fill: '#4f46e5' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[400px]">
              <h3 className="text-md font-semibold text-slate-800 mb-6 flex items-center justify-between">
                <span>Revenue Optimization</span>
                <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded">Projected Sales</span>
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="price" stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: any) => [`$${value}`, 'Projected Revenue']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* AI Insights Section */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
            <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
              <h2 className="text-white font-semibold flex items-center">
                <i className="fas fa-robot mr-2"></i> AI Strategic Analysis
              </h2>
              {insights && (
                <span className="text-indigo-100 text-xs">Analysis Updated: {new RegExp(/\d{2}:\d{2}/).exec(new Date().toTimeString())?.[0]}</span>
              )}
            </div>
            
            <div className="p-8">
              {!insights && !loading && !error && (
                <div className="text-center py-12">
                  <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-sparkles text-indigo-500 text-2xl"></i>
                  </div>
                  <h3 className="text-slate-900 font-semibold mb-2">No active analysis</h3>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
                    Configure your product price points and click "Generate AI Strategy" to receive a comprehensive market analysis.
                  </p>
                  <button 
                    onClick={handleFetchInsights}
                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center justify-center mx-auto"
                  >
                    Start Analysis <i className="fas fa-chevron-right ml-2 text-xs"></i>
                  </button>
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-slate-600 font-medium animate-pulse">Gemini 3 Pro is analyzing market data...</p>
                  <p className="text-slate-400 text-xs mt-2">Correlating elasticity indices with retail trends</p>
                </div>
              )}

              {error && (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-6 text-center">
                  <i className="fas fa-exclamation-circle text-rose-500 text-3xl mb-4"></i>
                  <p className="text-rose-900 font-medium mb-4">{error}</p>
                  <button 
                    onClick={handleFetchInsights}
                    className="bg-rose-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-rose-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {insights && !loading && (
                <div className="space-y-8 animate-fadeIn">
                  {/* Summary Card */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-4">
                      <h4 className="text-slate-900 font-bold text-lg">Analysis Summary</h4>
                      <p className="text-slate-600 leading-relaxed">{insights.summary}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <h4 className="text-slate-900 font-semibold text-sm mb-4 uppercase tracking-wider">Optimal Price Range</h4>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-500">Floor</span>
                        <span className="font-bold text-slate-900">${insights.optimalPriceRange.min.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-slate-500">Ceiling</span>
                        <span className="font-bold text-slate-900">${insights.optimalPriceRange.max.toFixed(2)}</span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden relative">
                        <div 
                          className="absolute h-full bg-indigo-500" 
                          style={{ 
                            left: `${Math.max(0, Math.min(100, (insights.optimalPriceRange.min / (insights.optimalPriceRange.max * 1.5 || 1)) * 100))}%`, 
                            width: `${Math.max(0, Math.min(100, ((insights.optimalPriceRange.max - insights.optimalPriceRange.min) / (insights.optimalPriceRange.max * 1.5 || 1)) * 100))}%` 
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Market & Competitor Context */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <h4 className="text-slate-900 font-semibold flex items-center">
                        <i className="fas fa-globe-americas text-indigo-400 mr-2"></i> Market Dynamics
                      </h4>
                      <p className="text-slate-600 text-sm leading-relaxed">{insights.marketContext}</p>
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-slate-900 font-semibold flex items-center">
                        <i className="fas fa-users text-indigo-400 mr-2"></i> Competitor Landscape
                      </h4>
                      <p className="text-slate-600 text-sm leading-relaxed">{insights.competitorBenchmarks}</p>
                    </div>
                  </div>

                  {/* Actionable Recommendations */}
                  <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
                    <h4 className="text-indigo-900 font-bold mb-4 flex items-center">
                      <i className="fas fa-list-check mr-2"></i> Action Plan
                    </h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {insights.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start bg-white p-3 rounded-xl border border-indigo-100 shadow-sm">
                          <span className="bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mr-3 mt-0.5 shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-slate-700 text-sm font-medium">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-slate-400 text-xs font-medium">
          <p>&copy; 2024 PriceElastic-AI Analysis Platform</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-indigo-500 transition-colors">Documentation</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Methodology</a>
            <a href="#" className="hover:text-indigo-500 transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
