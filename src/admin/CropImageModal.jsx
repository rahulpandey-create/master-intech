import { useCallback, useEffect, useRef, useState } from "react";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Check, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function createCropFromPercent(crop) {
  if (!crop) return null;

  const x = clamp(Number(crop.x) || 0, 0, 100);
  const y = clamp(Number(crop.y) || 0, 0, 100);
  const width = clamp(Number(crop.width) || 0, 0, 100 - x);
  const height = clamp(Number(crop.height) || 0, 0, 100 - y);

  if (width <= 0 || height <= 0) return null;
  return { unit: "%", x, y, width, height };
}

function isFullImage(crop) {
  return (
    crop.x <= 0.01 &&
    crop.y <= 0.01 &&
    crop.width >= 99.99 &&
    crop.height >= 99.99
  );
}

export default function CropImageModal({ src, initialCrop, onClose, onApply }) {
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const [displaySize, setDisplaySize] = useState(null);
  const [crop, setCrop] = useState({ unit: "%", x: 10, y: 10, width: 80, height: 80 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [aspect, setAspect] = useState(undefined);
  const [zoom, setZoom] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fit the IMG ELEMENT itself to the stage while preserving its exact natural ratio.
  // ReactCrop measures this element, so it must not have letterboxed/empty space.
  const fitImageToStage = useCallback(() => {
    const image = imgRef.current;
    const stage = stageRef.current;
    if (!image?.naturalWidth || !image?.naturalHeight || !stage) return;

    const stageStyle = window.getComputedStyle(stage);
    const horizontalPadding =
      (parseFloat(stageStyle.paddingLeft) || 0) +
      (parseFloat(stageStyle.paddingRight) || 0);
    const verticalPadding =
      (parseFloat(stageStyle.paddingTop) || 0) +
      (parseFloat(stageStyle.paddingBottom) || 0);

    const maxWidth = Math.max(1, stage.clientWidth - horizontalPadding);
    const maxHeight = Math.max(1, stage.clientHeight - verticalPadding);
    const scale = Math.min(
      maxWidth / image.naturalWidth,
      maxHeight / image.naturalHeight,
      1
    );

    setDisplaySize({
      width: Math.max(1, Math.round(image.naturalWidth * scale)),
      height: Math.max(1, Math.round(image.naturalHeight * scale)),
    });
  }, []);

  // Prevent the page behind the modal from scrolling while the cropper is open.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.paddingRight = previousBodyPaddingRight;
    };
  }, []);

  // Recalculate when the dialog/stage changes size (window resize, responsive layout).
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(() => fitImageToStage());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [fitImageToStage]);

  function initializeCrop(image) {
    imgRef.current = image;
    fitImageToStage();

    const savedCrop = createCropFromPercent(initialCrop);
    const startingCrop = savedCrop || centerCrop(
      { unit: "%", width: 80, height: 80 },
      image.naturalWidth,
      image.naturalHeight
    );

    setCrop(startingCrop);
    setCompletedCrop(startingCrop);
  }

  function handleAspectChange(event) {
    const value = event.target.value;
    const nextAspect = value === "free" ? undefined : Number(value);
    setAspect(nextAspect);
    setError("");

    const image = imgRef.current;
    if (!image) return;

    const nextCrop = nextAspect
      ? centerCrop(
          makeAspectCrop(
            { unit: "%", width: 80 },
            nextAspect,
            image.naturalWidth,
            image.naturalHeight
          ),
          image.naturalWidth,
          image.naturalHeight
        )
      : centerCrop(
          { unit: "%", width: 80, height: 80 },
          image.naturalWidth,
          image.naturalHeight
        );

    setCrop(nextCrop);
    setCompletedCrop(nextCrop);
  }

  async function applyCrop() {
    if (!completedCrop || !imgRef.current) {
      setError("Please select a crop area.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const x = clamp(Number(completedCrop.x), 0, 100);
      const y = clamp(Number(completedCrop.y), 0, 100);
      const width = clamp(Number(completedCrop.width), 0, 100 - x);
      const height = clamp(Number(completedCrop.height), 0, 100 - y);

      if (!width || !height) throw new Error("Please select a valid crop area.");

      if (isFullImage({ x, y, width, height })) {
        await onApply(null);
      } else {
        const image = imgRef.current;
        const cropAspect =
          (image.naturalWidth * (width / 100)) /
          (image.naturalHeight * (height / 100));
        await onApply({ x, y, width, height, aspect: cropAspect });
      }

      onClose();
    } catch (err) {
      setError(err.message || "Could not apply the crop. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function resetCrop() {
    const fullImageCrop = { unit: "%", x: 0, y: 0, width: 100, height: 100 };
    setAspect(undefined);
    setZoom(1);
    setCrop(fullImageCrop);
    setCompletedCrop(fullImageCrop);
    setError("");
  }

  return (
    <div
      className="cms-crop-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section className="cms-crop-dialog" role="dialog" aria-modal="true" aria-label="Crop image">
        <header className="cms-crop-header">
          <div>
            <h2>Crop Image</h2>
            <p>Drag the corners or edges to adjust the crop area. The original media file will remain unchanged.</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close crop tool">
            <X size={20} />
          </button>
        </header>

        <div className="cms-crop-stage" ref={stageRef}>
          <div className="cms-crop-image-container">
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(_, percentCrop) => setCompletedCrop(percentCrop)}
              aspect={aspect}
              keepSelection
              ruleOfThirds
            >
              <img
                ref={imgRef}
                src={src}
                alt="Image to crop"
                onLoad={(event) => initializeCrop(event.currentTarget)}
                crossOrigin="anonymous"
                draggable={false}
                style={{
                  display: "block",
                  width: displaySize ? `${Math.round(displaySize.width * zoom)}px` : "auto",
                  height: displaySize ? `${Math.round(displaySize.height * zoom)}px` : "auto",
                  maxWidth: "none",
                  maxHeight: "none",
                  objectFit: "fill",
                  margin: 0,
                  borderRadius: 0,
                  verticalAlign: "top",
                  boxSizing: "content-box",
                  userSelect: "none",
                  WebkitUserDrag: "none",
                }}
              />
            </ReactCrop>
          </div>
        </div>

        <div className="cms-crop-tools">
          <label className="cms-crop-ratio">
            Aspect Ratio
            <select value={aspect ?? "free"} onChange={handleAspectChange} disabled={saving}>
              <option value="free">Free</option>
              <option value="1">1:1</option>
              <option value="1.333333">4:3</option>
              <option value="1.5">3:2</option>
              <option value="1.777778">16:9</option>
            </select>
          </label>

          <div className="cms-crop-zoom">
            <ZoomOut size={16} />
            <input
              aria-label="Zoom image"
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              disabled={saving}
            />
            <ZoomIn size={16} />
            <span>{zoom.toFixed(1)}×</span>
          </div>

          <button type="button" className="cms-crop-reset" onClick={resetCrop} disabled={saving}>
            <RotateCcw size={15} />
            Restore full image
          </button>
        </div>

        {error && <p className="cms-crop-error">{error}</p>}

        <footer className="cms-crop-footer">
          <button type="button" className="cms-crop-cancel" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="cms-crop-apply" onClick={applyCrop} disabled={saving || !completedCrop}>
            <Check size={16} />
            {saving ? "Applying…" : "Apply Crop"}
          </button>
        </footer>
      </section>
    </div>
  );
}
