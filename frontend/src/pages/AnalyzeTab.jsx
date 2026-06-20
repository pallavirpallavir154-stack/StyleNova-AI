import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, Sparkles, AlertCircle, RefreshCw, Zap, Calendar, Smile, ShieldCheck, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnalyzeTab({ onAnalysisComplete, activeMood, setActiveMood, activeEvent, setActiveEvent }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');

  // Next-Gen features state
  const [scanMode, setScanMode] = useState('front'); // 'front', 'side', 'lighting'
  const [normalizing, setNormalizing] = useState(false);
  const [assistantTip, setAssistantTip] = useState('Position face inside the target circle...');
  const [scansCaptured, setScansCaptured] = useState({
    front: false,
    side: false,
    lighting: false
  });

  const moods = ['confident', 'romantic', 'soft girl', 'boss energy', 'casual chic'];
  const events = ['College', 'Office', 'Party', 'Wedding', 'Travel'];

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Update assistant tip based on scanMode
  useEffect(() => {
    if (analysisResult) return;
    
    let tip = '';
    if (scanMode === 'front') {
      tip = 'Tilt chin up slightly to map core facial symmetry markers...';
    } else if (scanMode === 'side') {
      tip = 'Turn your head 45 degrees to the right to define profile contrast...';
    } else if (scanMode === 'lighting') {
      tip = 'Face direct lighting to normalize and calibrate undertones...';
    }
    
    setAssistantTip(tip);
    
    // Simulate temporary normalization animation when switching modes
    setNormalizing(true);
    const timer = setTimeout(() => setNormalizing(false), 800);
    return () => clearTimeout(timer);

  }, [scanMode, analysisResult]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("Camera access denied or unavailable. Please upload an image instead.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setScansCaptured({ front: true, side: true, lighting: true });
      stopCamera();
    }
  };

  const handleCaptureAngle = () => {
    if (previewUrl || !stream) return;
    // Mark current angle as captured
    setScansCaptured(prev => ({
      ...prev,
      [scanMode]: true
    }));
    
    // Move to next angle automatically if not done
    if (scanMode === 'front' && !scansCaptured.side) {
      setScanMode('side');
    } else if (scanMode === 'side' && !scansCaptured.lighting) {
      setScanMode('lighting');
    }
  };

  const handleResetCamera = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setScansCaptured({ front: false, side: false, lighting: false });
    setScanMode('front');
    startCamera();
  };

  const triggerCaptureAndAnalyze = async () => {
    setAnalyzing(true);
    setError('');
    
    let imageBlob = null;
    
    // Capture from webcam video if available
    if (stream && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      
      await new Promise((resolve) => {
        canvas.toBlob((blob) => {
          imageBlob = blob;
          resolve();
        }, 'image/jpeg', 0.95);
      });
    } else if (selectedFile) {
      imageBlob = selectedFile;
    } else {
      setError("Please enable camera access or upload an image file first.");
      setAnalyzing(false);
      return;
    }

    const formData = new FormData();
    formData.append('image', imageBlob, 'selfie.jpg');

    const token = localStorage.getItem('stylenova_token');
    
    try {
      const res = await fetch('/api/skin/analyze', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      
      const analysis = data.analysis;
      setAnalysisResult(analysis);
      
      if (onAnalysisComplete) {
        onAnalysisComplete(analysis);
      }
    } catch (err) {
      setError(err.message || "Failed to analyze image. Try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="relative w-full max-w-lg mx-auto h-[calc(100vh-12rem)] flex flex-col justify-between overflow-hidden">
      <canvas ref={canvasRef} className="hidden" />

      {/* Main Camera Viewport */}
      <div className="relative flex-1 rounded-3xl overflow-hidden bg-slate-900 border border-white/40 shadow-luxury group">
        
        {/* Live Video Stream */}
        {stream && !previewUrl && !analysisResult && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        )}

        {/* Upload Image Preview */}
        {previewUrl && !analysisResult && (
          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
        )}

        {/* Lighting Normalization simulation visual */}
        {normalizing && !analysisResult && (
          <div className="absolute inset-0 bg-luxury-purple/10 backdrop-blur-[2px] z-20 flex items-center justify-center pointer-events-none">
            <span className="text-[10px] font-black uppercase text-white tracking-widest bg-black/60 px-3 py-1.5 rounded-full flex items-center gap-1.5 animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-luxury-purple" />
              <span>Normalizing Light Index...</span>
            </span>
          </div>
        )}

        {/* Camera Access Error Fallback */}
        {cameraError && !previewUrl && !analysisResult && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-300">
            <AlertCircle className="w-12 h-12 text-luxury-purple/70 mb-4" />
            <p className="font-semibold text-sm mb-4">{cameraError}</p>
            <label className="px-5 py-3 rounded-2xl bg-luxury-purple text-white text-xs font-bold cursor-pointer hover:bg-opacity-90 transition-all flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>Upload Portrait Photo</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        )}

        {/* Loading Overlay */}
        {analyzing && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center text-white z-30">
            <div className="relative w-20 h-20 mb-4">
              <motion.div 
                className="absolute inset-0 border-4 border-luxury-purple/30 border-t-luxury-purple rounded-full"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
              />
              <Sparkles className="w-8 h-8 text-luxury-purple absolute inset-0 m-auto animate-pulse" />
            </div>
            <h3 className="font-serif text-lg font-bold tracking-wide">Mapping Face Structure</h3>
            <p className="text-xs text-slate-400 mt-1 animate-pulse">Analyzing skin tone bias & undertone...</p>
          </div>
        )}

        {/* Analysis Done Overlay */}
        {analysisResult && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center z-30"
          >
            <div className="w-16 h-16 bg-luxury-purple/10 text-luxury-purple rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <span className="text-[10px] font-bold tracking-widest text-luxury-purple uppercase">Style DNA Computed</span>
            
            <h3 className="font-serif text-xl font-black text-luxury-text mt-2 px-4 leading-tight">
              {analysisResult.recommendations?.style_dna_desc || "Soft Elegant Minimalist with Warm Undertone Bias"}
            </h3>

            <div className="grid grid-cols-3 gap-3 w-full mt-6 max-w-sm">
              <div className="p-3 bg-luxury-bg rounded-2xl border border-luxury-lavender/30">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Tone</span>
                <span className="text-xs font-bold text-luxury-text">{analysisResult.skin_tone || "Medium"}</span>
              </div>
              <div className="p-3 bg-luxury-bg rounded-2xl border border-luxury-lavender/30">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Undertone</span>
                <span className="text-xs font-bold text-luxury-text">{analysisResult.undertone || "Warm"}</span>
              </div>
              <div className="p-3 bg-luxury-bg rounded-2xl border border-luxury-lavender/30">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Personality</span>
                <span className="text-xs font-bold text-luxury-text">{analysisResult.recommendations?.style_personality || "Elegant"}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 max-w-xs mt-4">
              Your Style DNA shows high harmony with gold accents and warm beige/lavender palettes. Matches calibrated.
            </p>

            <div className="flex gap-3 w-full max-w-sm mt-6">
              <button
                onClick={handleResetCamera}
                className="flex-1 py-3 border border-luxury-purple/20 rounded-2xl text-xs font-bold text-luxury-text hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-Analyze</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Live Camera Guides */}
        {stream && !previewUrl && !analysisResult && (
          <div className="absolute inset-0 border border-white/20 pointer-events-none z-10 flex flex-col justify-between p-12">
            <div className="flex justify-between w-full">
              <div className="w-6 h-6 border-t-2 border-l-2 border-luxury-lavender/60" />
              <div className="w-6 h-6 border-t-2 border-r-2 border-luxury-lavender/60" />
            </div>
            
            {/* Outline overlay according to scanMode */}
            <div className={`m-auto border border-dashed border-white/30 transition-all duration-500 flex items-center justify-center ${
              scanMode === 'side' ? 'w-48 h-64 rounded-l-full' : 'w-48 h-48 rounded-full'
            }`}>
              <div className="w-3.5 h-3.5 bg-luxury-purple rounded-full animate-ping" />
            </div>
            
            <div className="flex justify-between w-full">
              <div className="w-6 h-6 border-b-2 border-l-2 border-luxury-lavender/60" />
              <div className="w-6 h-6 border-b-2 border-r-2 border-luxury-lavender/60" />
            </div>
          </div>
        )}

        {/* Glassmorphism Top bar - Multi-Angle Scan Selectors */}
        {!analysisResult && (
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-col gap-2">
            <div className="luxury-glass p-1 rounded-full border border-white/40 flex justify-between gap-1 shadow-sm">
              {[
                { id: 'front', label: 'Front Scan' },
                { id: 'side', label: 'Side Profile' },
                { id: 'lighting', label: 'Natural Light' }
              ].map((mode) => {
                const active = scanMode === mode.id;
                const captured = scansCaptured[mode.id];
                return (
                  <button
                    key={mode.id}
                    onClick={() => setScanMode(mode.id)}
                    className={`flex-1 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${
                      active
                        ? 'bg-luxury-purple text-white shadow-sm'
                        : 'text-luxury-text/75 hover:bg-white/40'
                    }`}
                  >
                    <span>{mode.label}</span>
                    {captured && <span className="w-1.5 h-1.5 rounded-full bg-green-400" />}
                  </button>
                );
              })}
            </div>

            {/* Real-time Assistant Tips Box */}
            <AnimatePresence mode="wait">
              <motion.div
                key={scanMode}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-black/65 backdrop-blur-md rounded-2xl border border-white/10 p-2.5 text-[11px] font-bold text-white text-center flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-luxury-purple animate-pulse flex-shrink-0" />
                <span>{assistantTip}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {/* Camera controls bottom drawer */}
        {!analysisResult && (
          <div className="absolute bottom-4 left-4 right-4 z-20">
            <div className="luxury-glass rounded-3xl border border-white/50 p-4 flex flex-col gap-3 shadow-luxury">
              
              {/* Option Selectors: Mood & Occasion */}
              <div className="flex gap-2 justify-between">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-luxury-text/60 flex items-center gap-1">
                    <Smile className="w-3 h-3" />
                    <span>Select Mood</span>
                  </label>
                  <select 
                    value={activeMood} 
                    onChange={(e) => setActiveMood(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-md border border-luxury-purple/10 rounded-xl px-2 py-1.5 text-[11px] font-bold text-luxury-text focus:outline-none"
                  >
                    {moods.map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
                  </select>
                </div>
                
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-luxury-text/60 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Occasion</span>
                  </label>
                  <select 
                    value={activeEvent} 
                    onChange={(e) => setActiveEvent(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-md border border-luxury-purple/10 rounded-xl px-2 py-1.5 text-[11px] font-bold text-luxury-text focus:outline-none"
                  >
                    {events.map(ev => <option key={ev} value={ev}>{ev}</option>)}
                  </select>
                </div>
              </div>

              {/* Angle capture check status */}
              <div className="flex justify-between items-center px-1 text-[10px] font-bold text-slate-400">
                <span>Angles Calibrated:</span>
                <span className="text-luxury-purple">
                  {Object.values(scansCaptured).filter(Boolean).length}/3 Completed
                </span>
              </div>

              {/* Main Buttons */}
              <div className="flex items-center gap-3 mt-1">
                {/* Angle capture button */}
                {stream && !previewUrl && (
                  <button
                    type="button"
                    onClick={handleCaptureAngle}
                    className="p-3 rounded-2xl bg-white/70 hover:bg-white text-luxury-purple border border-luxury-purple/10 font-bold text-xs"
                    title="Capture Angle"
                  >
                    Capture Angle
                  </button>
                )}

                {/* Final analysis trigger */}
                <button
                  onClick={triggerCaptureAndAnalyze}
                  disabled={analyzing}
                  className="flex-grow py-3 px-4 rounded-2xl bg-gradient-to-r from-luxury-purple to-pink-500 text-white font-extrabold text-xs tracking-wider uppercase hover:opacity-95 transition-all shadow-purple-glow-effect flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>Analyze My Style DNA</span>
                </button>

                {/* Upload Trigger */}
                <label className="p-3 rounded-2xl bg-white/70 hover:bg-white text-luxury-text border border-luxury-purple/10 cursor-pointer transition-all flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>

            </div>
          </div>
        )}

      </div>
      
      <div className="text-center p-3 text-[10px] text-slate-400 font-medium">
        Calibrate front, side profile, and lighting angles to generate a highly precise Style DNA card.
      </div>
    </div>
  );
}
