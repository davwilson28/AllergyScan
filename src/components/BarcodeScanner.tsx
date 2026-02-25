import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, XCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BarcodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScanSuccess, onScanError, onClose }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const scannerId = "barcode-reader";
    const config = { 
      fps: 10, 
      qrbox: { width: 250, height: 150 },
      aspectRatio: 1.0,
      formatsToSupport: [ 
        Html5QrcodeSupportedFormats.EAN_13, 
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E,
        Html5QrcodeSupportedFormats.EAN_8
      ]
    };

    const startScanner = async () => {
      try {
        const html5QrCode = new Html5Qrcode(scannerId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            // Success
            html5QrCode.stop().then(() => {
              onScanSuccess(decodedText);
            }).catch(err => {
              console.error("Failed to stop scanner", err);
              onScanSuccess(decodedText);
            });
          },
          (errorMessage) => {
            // This is called for every frame where no code is found, 
            // so we don't want to show an error to the user here.
          }
        );
        setIsScanning(true);
        setIsInitializing(false);
      } catch (err: any) {
        console.error("Scanner initialization failed", err);
        setError(err.message || "Could not access camera. Please ensure you have granted permission.");
        setIsInitializing(false);
        if (onScanError) onScanError(err.message);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Cleanup stop failed", err));
      }
    };
  }, [onScanSuccess, onScanError]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md aspect-square bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
        {/* Scanner Target Area */}
        <div id="barcode-reader" className="w-full h-full" />
        
        {/* Overlay UI */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          {/* The "Centered Square" (Rectangle for barcodes) */}
          <div className="w-[250px] h-[150px] border-2 border-emerald-500/50 rounded-lg relative">
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-500 -mt-0.5 -ml-0.5" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-emerald-500 -mt-0.5 -mr-0.5" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-emerald-500 -mb-0.5 -ml-0.5" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-emerald-500 -mb-0.5 -mr-0.5" />
            
            {/* Scanning Line Animation */}
            {isScanning && (
              <motion.div 
                animate={{ top: ['10%', '90%', '10%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute left-2 right-2 h-0.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
              />
            )}
          </div>
          
          <p className="mt-8 text-white/70 text-sm font-medium tracking-wide uppercase">
            Align barcode within frame
          </p>
        </div>

        {/* Loading State */}
        <AnimatePresence>
          {isInitializing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center"
            >
              <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-4" />
              <p className="text-white/60 text-sm">Initializing camera...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-zinc-900/95 flex flex-col items-center justify-center p-8 text-center"
            >
              <XCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-white font-semibold mb-2">Camera Error</h3>
              <p className="text-white/60 text-sm mb-6">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-white text-black rounded-full font-medium text-sm hover:bg-emerald-500 hover:text-white transition-colors"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button 
        onClick={onClose}
        className="mt-8 p-4 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all active:scale-95"
      >
        <XCircle className="w-8 h-8" />
      </button>
      
      <div className="mt-4 flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest">
        <Camera className="w-3 h-3" />
        <span>Live Scanner Active</span>
      </div>
    </div>
  );
}
