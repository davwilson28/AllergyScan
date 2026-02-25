import { useState, useEffect } from 'react';
import { Scan, Info, History as HistoryIcon, AlertCircle, CheckCircle2, Loader2, PackageSearch, ArrowRight, ShieldAlert, ShieldCheck, Beaker, X, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BarcodeScanner from './components/BarcodeScanner';
import { fetchProductByBarcode, ProductData } from './services/foodService';
import { analyzeIngredients, AnalysisResult } from './services/geminiService';

interface HistoryItem {
  product: ProductData;
  timestamp: number;
}

export default function App() {
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem('allergy_scan_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const addToHistory = (newProduct: ProductData) => {
    setHistory(prev => {
      const filtered = prev.filter(item => item.product.barcode !== newProduct.barcode);
      const updated = [{ product: newProduct, timestamp: Date.now() }, ...filtered].slice(0, 5);
      localStorage.setItem('allergy_scan_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleScanSuccess = async (code: string) => {
    setShowScanner(false);
    setLoading(true);
    setError(null);
    setProduct(null);
    setAnalysis(null);

    try {
      const data = await fetchProductByBarcode(code);
      setProduct(data);
      addToHistory(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!product) return;
    
    setAnalyzing(true);
    try {
      const result = await analyzeIngredients(product.ingredients);
      setAnalysis(result);
    } catch (err: any) {
      console.error("Analysis failed", err);
      setError("Failed to analyze ingredients. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setProduct(null);
    setAnalysis(null);
    setError(null);
    setLoading(false);
    setAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-black/5 px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <button onClick={reset} className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center group-active:scale-90 transition-transform">
              <Scan className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">AllergyScan</h1>
          </button>
          <button onClick={() => setShowHistory(true)} className="p-2 hover:bg-black/5 rounded-full transition-colors relative">
            <HistoryIcon className="w-5 h-5 text-black/60" />
            {history.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border border-white" />
            )}
          </button>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {!product && !loading && !error ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Hero Section */}
              <section className="mb-12 text-center">
                <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3" />
                  AI-Powered Safety
                </div>
                <h2 className="text-4xl font-bold mb-4 tracking-tight leading-tight">
                  Shop with <span className="text-emerald-600 italic serif">confidence</span>.
                </h2>
                <p className="text-black/60 leading-relaxed mb-8">
                  Scan any food product barcode to instantly identify ingredients and potential allergens using advanced AI analysis.
                </p>
                
                <button
                  onClick={() => setShowScanner(true)}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  <Scan className="w-6 h-6" />
                  Scan Product Barcode
                </button>
              </section>

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-4 mb-12">
                <div className="p-6 bg-white rounded-3xl border border-black/5 shadow-sm">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                    <Info className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-1">Instant Data</h3>
                  <p className="text-xs text-black/50">Access millions of products via Open Food Facts.</p>
                </div>
                <div className="p-6 bg-white rounded-3xl border border-black/5 shadow-sm">
                  <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-1">Allergen Alerts</h3>
                  <p className="text-xs text-black/50">AI-driven detection of hidden risks.</p>
                </div>
              </div>
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="relative mb-6">
                <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-emerald-600 rounded-full" />
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">Fetching Product Data</h3>
              <p className="text-black/50 text-sm">Searching the Open Food Facts database...</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-white rounded-[2rem] border border-red-100 shadow-xl text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <PackageSearch className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3">Product Not Found</h3>
              <p className="text-black/60 mb-8 leading-relaxed">
                {error}
              </p>
              <button
                onClick={() => setShowScanner(true)}
                className="w-full py-4 bg-black text-white rounded-2xl font-bold transition-all active:scale-95 mb-3"
              >
                Try Another Barcode
              </button>
              <button
                onClick={reset}
                className="w-full py-4 text-black/40 font-semibold hover:text-black/60 transition-colors"
              >
                Back to Home
              </button>
            </motion.div>
          ) : product ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Product Card */}
              <div className="bg-white rounded-[2.5rem] overflow-hidden border border-black/5 shadow-xl">
                <div className="aspect-square relative bg-zinc-100">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-contain p-8"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-6 left-6">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur shadow-sm rounded-full text-[10px] font-bold uppercase tracking-widest border border-black/5">
                      {product.brand}
                    </span>
                  </div>
                </div>
                
                <div className="p-8">
                  <div className="mb-6">
                    <h2 className="text-3xl font-bold mb-2 tracking-tight">{product.name}</h2>
                    <p className="text-xs font-mono text-black/30 uppercase tracking-widest">EAN: {product.barcode}</p>
                  </div>

                  <div className="space-y-6">
                    {/* AI Analysis Section */}
                    <AnimatePresence mode="wait">
                      {analyzing ? (
                        <motion.div 
                          key="analyzing"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 flex flex-col items-center text-center"
                        >
                          <Beaker className="w-8 h-8 text-emerald-600 animate-pulse mb-3" />
                          <h4 className="font-bold text-emerald-900 mb-1">AI Analyzing Ingredients</h4>
                          <p className="text-xs text-emerald-700/70">Checking for hidden allergens and intolerances...</p>
                        </motion.div>
                      ) : analysis ? (
                        <motion.div 
                          key="analysis-result"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-6 rounded-3xl border ${analysis.safe ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}
                        >
                          <div className="flex items-center gap-3 mb-4">
                            {analysis.safe ? (
                              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                                <ShieldCheck className="w-6 h-6" />
                              </div>
                            ) : (
                              <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
                                <ShieldAlert className="w-6 h-6" />
                              </div>
                            )}
                            <div>
                              <h4 className={`font-bold ${analysis.safe ? 'text-emerald-900' : 'text-red-900'}`}>
                                {analysis.safe ? 'Likely Safe' : 'Allergen Alert'}
                              </h4>
                              <p className={`text-xs ${analysis.safe ? 'text-emerald-700/70' : 'text-red-700/70'}`}>
                                {analysis.alerts.length} potential risks found
                              </p>
                            </div>
                          </div>

                          {analysis.alerts.length > 0 && (
                            <div className="space-y-3">
                              {analysis.alerts.map((alert, idx) => (
                                <div key={idx} className="p-3 bg-white/50 rounded-xl border border-black/5 flex items-start gap-3">
                                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${alert.severity === 'high' ? 'bg-red-500' : 'bg-amber-500'}`} />
                                  <div>
                                    <p className="text-sm font-bold text-black/80">{alert.ingredient}</p>
                                    <p className="text-xs text-black/50">{alert.risk}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      ) : (
                        <button 
                          onClick={handleAnalyze}
                          className="w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                        >
                          Analyze Allergens with AI
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                      )}
                    </AnimatePresence>

                    <div>
                      <h4 className="text-[10px] font-bold text-black/40 uppercase tracking-widest mb-3">Ingredients</h4>
                      <div className="p-5 bg-zinc-50 rounded-2xl border border-black/5">
                        <p className="text-sm leading-relaxed text-black/70 italic serif">
                          {product.ingredients}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowScanner(true)}
                className="w-full py-4 bg-white border border-black/5 rounded-2xl font-bold text-black/60 hover:text-black transition-all flex items-center justify-center gap-2"
              >
                <Scan className="w-5 h-5" />
                Scan Another Product
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Scanner Modal */}
      <AnimatePresence>
        {showScanner && (
          <BarcodeScanner 
            onScanSuccess={handleScanSuccess}
            onClose={() => setShowScanner(false)}
          />
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-black/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-bold text-lg">Recent Scans</h3>
                </div>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 hover:bg-black/5 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {history.length === 0 ? (
                  <div className="py-12 text-center">
                    <PackageSearch className="w-12 h-12 text-black/10 mx-auto mb-4" />
                    <p className="text-black/40 text-sm">No recent scans yet.</p>
                  </div>
                ) : (
                  history.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setProduct(item.product);
                        setAnalysis(null);
                        setShowHistory(false);
                      }}
                      className="w-full flex items-center gap-4 p-4 bg-zinc-50 hover:bg-zinc-100 rounded-2xl border border-black/5 transition-all text-left group"
                    >
                      <div className="w-12 h-12 bg-white rounded-xl border border-black/5 overflow-hidden p-1 shrink-0">
                        <img 
                          src={item.product.imageUrl} 
                          alt={item.product.name} 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{item.product.name}</h4>
                        <p className="text-[10px] text-black/40 uppercase tracking-widest">{item.product.brand}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-emerald-600 transition-colors" />
                    </button>
                  ))
                )}
              </div>
              
              <div className="p-6 bg-zinc-50 border-t border-black/5">
                <button
                  onClick={() => {
                    setShowHistory(false);
                    setShowScanner(true);
                  }}
                  className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
                >
                  <Scan className="w-5 h-5" />
                  New Scan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Disclaimer */}
      <footer className="px-6 py-8 text-center border-t border-black/5 bg-white/50 backdrop-blur-sm">
        <div className="max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-700 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4">
            <AlertCircle className="w-3 h-3" />
            Medical Disclaimer
          </div>
          <p className="text-[10px] text-black/40 uppercase tracking-widest leading-loose">
            AI analysis is for informational purposes only. It is not a substitute for professional medical advice. Users should always double-check the physical label for life-threatening allergies.
          </p>
        </div>
      </footer>
    </div>
  );
}
