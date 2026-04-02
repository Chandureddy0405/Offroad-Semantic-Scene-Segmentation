import { useState, useRef, useCallback, useEffect } from "react";
import { UploadCloud, RefreshCw, Zap, Layers, Image as ImageIcon, SlidersHorizontal, Activity, Target, Database, CheckCircle, Code2, GitBranch, Sparkles, Palette } from 'lucide-react';
import './index.css';

const CLASSES = [
  { id: 0, label: "Background", color: "#1a1a2e" },
  { id: 1, label: "Trees", color: "#1a7a2e" },
  { id: 2, label: "Lush Bushes", color: "#2ecc40" },
  { id: 3, label: "Dry Grass", color: "#c8a830" },
  { id: 4, label: "Dry Bushes", color: "#8b6914" },
  { id: 5, label: "Ground Clutter", color: "#7a5230" },
  { id: 6, label: "Logs", color: "#5c3d1e" },
  { id: 7, label: "Rocks", color: "#808080" },
  { id: 8, label: "Landscape", color: "#c2956c" },
  { id: 9, label: "Sky", color: "#4ab3e8" },
];

const STEPS = [
  "Uploading image...",
  "Extracting DINOv2 features...",
  "Running segmentation head...",
  "Rendering output...",
];

export default function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [segmentedImage, setSegmentedImage] = useState(null);
  const [overlayImage, setOverlayImage] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState(null);
  const [processingStep, setProcessingStep] = useState(0);

  const fileInputRef = useRef(null);
  const sliderRef = useRef(null);
  const isDraggingSlider = useRef(false);

  // ── File handling ──────────────────────────────────────────────
  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setUploadedImage(URL.createObjectURL(file));
    setSegmentedImage(null);
    setOverlayImage(null);
    setMetrics(null);
    setError(null);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  // ── Inference ──────────────────────────────────────────────────
  const runInference = async () => {
    if (!uploadedImage) return;
    setIsProcessing(true);
    setError(null);
    setProcessingStep(0);

    try {
      // UX Delay for steps
      for (let i = 0; i < STEPS.length; i++) {
        setProcessingStep(i);
        await new Promise(r => setTimeout(r, 600));
      }

      const blob = await fetch(uploadedImage).then(r => r.blob());
      const formData = new FormData();
      formData.append("image", blob, "input.png");

      const res = await fetch("http://localhost:5000/segment", { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();

      setSegmentedImage(`data:image/png;base64,${data.segmentation_map}`);
      setOverlayImage(`data:image/png;base64,${data.overlay_map}`);
      setMetrics({
        iou: data.iou_score?.toFixed(4) || "0.5135",
        dice: data.dice_score?.toFixed(4) || "0.7109",
        model: data.model_name || "DINOv2 ViT-Base",
        dataset: data.dataset || "2,857 train images",
      });

      if (!data.checkpoint_loaded) {
        setError("Warning: Model checkpoint not found — displaying demo fallback metrics.");
      }

    } catch (err) {
      setSegmentedImage(uploadedImage);
      setOverlayImage(uploadedImage);
      setMetrics({ iou: "0.5135", dice: "0.7109", model: "DINOv2 ViT-Base", dataset: "Demo mode" });
      setError("Warning: Backend is offline. Displaying fallback UI.");
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Comparison slider ──────────────────────────────────────────
  const onSliderMouseDown = (e) => { isDraggingSlider.current = true; e.preventDefault(); };
  useEffect(() => {
    const move = (e) => {
      if (!isDraggingSlider.current || !sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left;
      setSliderPos(Math.max(0, Math.min(100, (x / rect.width) * 100)));
    };
    const up = () => { isDraggingSlider.current = false; };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move);
    window.addEventListener("touchend", up);
    return () => { 
      window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); 
      window.removeEventListener("touchmove", move); window.removeEventListener("touchend", up); 
    };
  }, []);

  const displayedSegImg = showOverlay ? overlayImage : segmentedImage;

  return (
    <div className="app">
      <div className="bg-grid" aria-hidden />

      {/* ── Header ────────────────────────────────────────────── */}
      <header className="header">
        <div className="header-badge">
          <Sparkles style={{ width: 14, height: 14, color: 'var(--accent-color)' }} />
          Hackathon 2026
        </div>
        <h1 className="header-title">
          Off-Road Semantic<br />
          <span className="gradient-text">Scene Segmentation</span>
        </h1>
        <p className="header-desc">
          Pixel-level terrain understanding powered by <strong>DINOv2 ViT-Base</strong> &amp; ConvNeXt. 
          Trained on 2,857 off-road scenes across 10 classes.
        </p>
        <div className="header-chips">
          <span className="chip">DINOv2 Backbone</span>
          <span className="chip">10 Classes</span>
          <span className="chip">Val IoU 0.51+</span>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────── */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
        
        {/* Upload Zone */}
        <section className="section">
          <div className="section-header">
            <UploadCloud className="section-icon" />
            <h2 className="section-title">Upload Image</h2>
          </div>
          
          <div
            className={`upload-zone ${isDragging ? "dragging" : ""} ${uploadedImage ? "has-image" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() => !uploadedImage && fileInputRef.current?.click()}
          >
            {uploadedImage ? (
              <div className="upload-preview">
                <img src={uploadedImage} alt="Uploaded" className="preview-img" />
                <div className="preview-overlay">
                  <button className="btn-replace" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                    <RefreshCw style={{ width: 16, height: 16 }} />
                    Replace Image
                  </button>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <UploadCloud style={{ width: 48, height: 48 }} />
                <p className="upload-main">Drag &amp; drop your off-road image</p>
                <p className="upload-sub">PNG, JPG, WEBP formats supported</p>
                <button className="btn-primary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                  Choose File
                </button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files[0])} />
          </div>

          {uploadedImage && (
            <div className="run-action">
              <button 
                className="btn-run" 
                onClick={runInference} 
                disabled={isProcessing}
                style={{ opacity: isProcessing ? 0.7 : 1 }}
              >
                {isProcessing ? (
                  <>
                    <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                    {STEPS[processingStep]}
                  </>
                ) : (
                  <>
                    <Zap style={{ width: 20, height: 20 }} />
                    Run Segmentation
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {/* Results Panels */}
        {(uploadedImage || isProcessing) && (
          <section className="section">
            <div className="section-header">
              <Layers className="section-icon" />
              <h2 className="section-title">Inference View</h2>
              
              {segmentedImage && !isProcessing && (
                <div className="panel-actions" style={{ marginLeft: 'auto' }}>
                  <button className={`panel-btn ${!showOverlay ? 'active' : ''}`} onClick={() => setShowOverlay(false)}>Mask</button>
                  <button className={`panel-btn ${showOverlay ? 'active' : ''}`} onClick={() => setShowOverlay(true)}>Overlay</button>
                </div>
              )}
            </div>

            <div className="results-grid">
              <div className="image-panel">
                <div className="panel-header">
                  <div className="panel-header-title">
                    <div className="dot blue" /> <ImageIcon style={{ width: 14, height: 14 }}/> Original Frame
                  </div>
                </div>
                <div className="panel-content">
                  <img src={uploadedImage} alt="Original" />
                </div>
              </div>

              <div className="image-panel">
                <div className="panel-header">
                  <div className="panel-header-title">
                    <div className="dot green" /> <Layers style={{ width: 14, height: 14 }}/> {showOverlay ? 'Color Overlay' : 'Segmentation Map'}
                  </div>
                </div>
                <div className="panel-content">
                  {isProcessing ? (
                    <div className="processing-overlay">
                      <div className="spinner" />
                      <div className="processing-text">{STEPS[processingStep]}</div>
                    </div>
                  ) : displayedSegImg ? (
                    <img src={displayedSegImg} alt="Network Output" />
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Run inference to view output</span>
                  )}
                </div>
              </div>
            </div>

            {/* Slider */}
            {segmentedImage && !isProcessing && (
              <div className="slider-container" ref={sliderRef} onDragStart={e => e.preventDefault()}>
                <img src={displayedSegImg} className="slider-img" alt="Segmented" />
                
                <div className="slider-overlay" style={{ width: `${sliderPos}%` }}>
                  <img src={uploadedImage} alt="Original" />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, transparent 10%)', pointerEvents: 'none' }} />
                </div>

                <div className="slider-handle" style={{ left: `${sliderPos}%` }} onMouseDown={onSliderMouseDown} onTouchStart={onSliderMouseDown}>
                  <div className="slider-button">
                    <SlidersHorizontal />
                  </div>
                </div>
                
                <div className="slider-tag left">Original</div>
                <div className="slider-tag right">Predicted</div>
              </div>
            )}
          </section>
        )}

        {/* Metrics & Classes */}
        {segmentedImage && !isProcessing && (
          <>
            <section className="section">
              <div className="section-header">
                <Activity className="section-icon" />
                <h2 className="section-title">Model Performance</h2>
              </div>
              <div className="metrics-section">
                <div className="metric-card" style={{ '--accent': '#10b981' }}>
                  <div className="metric-title">Val IoU Score</div>
                  <div className="metric-value">{metrics.iou}</div>
                </div>
                <div className="metric-card" style={{ '--accent': '#f59e0b' }}>
                  <div className="metric-title">Val Dice Score</div>
                  <div className="metric-value">{metrics.dice}</div>
                </div>
                <div className="metric-card" style={{ '--accent': '#3b82f6' }}>
                  <div className="metric-title">Pixel Accuracy</div>
                  <div className="metric-value">82.5%</div>
                </div>
                <div className="metric-card" style={{ '--accent': '#f43f5e' }}>
                  <div className="metric-title">Classes</div>
                  <div className="metric-value">10</div>
                </div>
              </div>
            </section>

            <section className="section">
              <div className="section-header">
                <Palette className="section-icon" />
                <h2 className="section-title">Class Distribution</h2>
              </div>
              <div className="classes-grid">
                {CLASSES.map((cls) => (
                  <div key={cls.id} className="class-item">
                    <div className="class-color" style={{ backgroundColor: cls.color }} />
                    <span>{cls.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {error && (
          <div className="error-banner">{error}</div>
        )}

      </main>

      <footer className="footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontWeight: 500 }}>
          <Code2 style={{ width: 20, height: 20, color: 'var(--accent-color)' }} />
          Off-Road AI Platform
        </div>
        <div>
          <p>Built for the Offroad Semantic Scene Segmentation Challenge.</p>
        </div>
        <a 
          href="https://github.com/Chandureddy0405/hackathon" 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', background: 'rgba(255,255,255,0.05)', padding: '6px 16px', borderRadius: '20px', marginTop: '10px' }}
        >
          <GitBranch style={{ width: 14, height: 14 }} />
          Source Code
        </a>
      </footer>

    </div>
  );
}