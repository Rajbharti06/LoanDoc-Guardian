import { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker source using local file via Vite URL import
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

interface HighlightProps {
  rect: number[]; // [x0, top, x1, bottom] from pdfplumber
  type: 'clause' | 'risk';
  tooltip: string;
  color: string;
  pageHeight: number;
}

// Component to render highlights over the PDF page
const HighlightLayer = ({ highlights, scale }: { highlights: HighlightProps[], scale: number }) => {
  return (
    <div className="highlight-layer" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {highlights.map((h, i) => {
        // pdfplumber coordinates are points (1/72 inch). Origin is top-left usually? 
        // Wait, pdfplumber: x0 (left), top (top), x1 (right), bottom (bottom).
        // PDF pages are usually 72 DPI.
        // We need to scale these to the rendered size.
        // If we render at scale 1.0 (default), 1 point = 1 pixel approx?
        // Actually, react-pdf renders at a specific width. We need to know the ratio.
        // We'll calculate ratio based on page width.
        
        const width = h.rect[2] - h.rect[0];
        const height = h.rect[3] - h.rect[1];
        
        return (
          <div
            key={i}
            className={`highlight-box ${h.type}`}
            style={{
              position: 'absolute',
              left: `${h.rect[0] * scale}px`,
              top: `${h.rect[1] * scale}px`,
              width: `${width * scale}px`,
              height: `${height * scale}px`,
              backgroundColor: h.color,
              opacity: 0.3,
              border: `2px solid ${h.color.replace('0.3', '1')}`,
              pointerEvents: 'auto',
              cursor: 'help'
            }}
            title={h.tooltip}
          />
        );
      })}
    </div>
  );
};

interface DocumentViewerProps {
  file: File | null;
  pageNumber: number;
  onPageChange: (page: number) => void;
  clauses?: any[];
  risks?: any[];
}

export function DocumentViewer({ file, pageNumber, onPageChange, clauses = [], risks = [] }: DocumentViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [scale, setScale] = useState(1.0);
  const [pageWidth, setPageWidth] = useState(600); // Default width
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderedScale, setRenderedScale] = useState(1.0);

  // Toggle States
  const [showClauses, setShowClauses] = useState(true);
  const [showHighRisk, setShowHighRisk] = useState(true);
  const [showMediumRisk, setShowMediumRisk] = useState(true);

  // Resize observer to fit width
  useEffect(() => {
    if (containerRef.current) {
      setPageWidth(containerRef.current.clientWidth - 40); // Padding
    }
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  function onPageLoadSuccess(page: any) {
    // page.view is [x, y, w, h] usually [0, 0, 595.28, 841.89] for A4
    // We rendered at 'width={pageWidth}'.
    // So the scale factor is pageWidth / page.originalWidth
    const originalWidth = page.originalWidth;
    const currentScale = pageWidth / originalWidth;
    setRenderedScale(currentScale);
  }

  // Filter highlights for current page
  const currentClauses = clauses.filter(c => c.page === pageNumber && c.rect);
  const currentRisks = risks.filter(r => r.page === pageNumber && r.rect);

  const highlights: HighlightProps[] = [];

  if (showClauses) {
    highlights.push(...currentClauses.map(c => ({
      rect: c.rect,
      type: 'clause' as const,
      tooltip: `${c.type}: ${c.name}\n${c.summary}`,
      color: '#4ade80', // Green
      pageHeight: 0 
    })));
  }

  if (showHighRisk) {
    highlights.push(...currentRisks.filter(r => r.severity === 'high').map(r => ({
      rect: r.rect,
      type: 'risk' as const,
      tooltip: `${r.severity.toUpperCase()} RISK: ${r.title}\n${r.description}\nConfidence: ${r.confidence}`,
      color: '#ef4444', // Red
      pageHeight: 0
    })));
  }

  if (showMediumRisk) {
    highlights.push(...currentRisks.filter(r => r.severity !== 'high').map(r => ({
      rect: r.rect,
      type: 'risk' as const,
      tooltip: `${r.severity.toUpperCase()} RISK: ${r.title}\n${r.description}\nConfidence: ${r.confidence}`,
      color: '#f97316', // Orange
      pageHeight: 0
    })));
  }

  return (
    <div className="document-viewer" ref={containerRef}>
      <div className="pdf-controls">
        <button 
          disabled={pageNumber <= 1} 
          onClick={() => onPageChange(pageNumber - 1)}
        >
          Previous
        </button>
        <span>
          Page {pageNumber} of {numPages || '--'}
        </span>
        <button 
          disabled={pageNumber >= (numPages || 0)} 
          onClick={() => onPageChange(pageNumber + 1)}
        >
          Next
        </button>
        <div className="legend">
           <label className="legend-item" style={{ opacity: showClauses ? 1 : 0.5, cursor: 'pointer' }}>
             <input type="checkbox" checked={showClauses} onChange={e => setShowClauses(e.target.checked)} style={{ marginRight: '5px' }} />
             <span className="dot clause"></span> Clause
           </label>
           <label className="legend-item" style={{ opacity: showHighRisk ? 1 : 0.5, cursor: 'pointer' }}>
             <input type="checkbox" checked={showHighRisk} onChange={e => setShowHighRisk(e.target.checked)} style={{ marginRight: '5px' }} />
             <span className="dot risk-high"></span> High Risk
           </label>
           <label className="legend-item" style={{ opacity: showMediumRisk ? 1 : 0.5, cursor: 'pointer' }}>
             <input type="checkbox" checked={showMediumRisk} onChange={e => setShowMediumRisk(e.target.checked)} style={{ marginRight: '5px' }} />
             <span className="dot risk-medium"></span> Med Risk
           </label>
        </div>
      </div>
      
      <div className="pdf-container" style={{ position: 'relative' }}>
        {file ? (
          <Document
            file={file}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className="loading-pdf">Loading PDF...</div>}
            error={<div className="error-pdf">Failed to load PDF</div>}
          >
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <Page 
                pageNumber={pageNumber} 
                renderTextLayer={true}
                renderAnnotationLayer={true}
                width={pageWidth}
                onLoadSuccess={onPageLoadSuccess}
              />
              <HighlightLayer highlights={highlights} scale={renderedScale} />
            </div>
          </Document>
        ) : (
          <div className="no-file">No document loaded</div>
        )}
      </div>
    </div>
  );
}
