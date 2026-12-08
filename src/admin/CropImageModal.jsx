import { useCallback, useState } from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { X, ZoomIn, ZoomOut, RotateCcw, Check } from "lucide-react";

function createCroppedImage(imageSrc, pixelCrop) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(pixelCrop.width);
      canvas.height = Math.round(pixelCrop.height);
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("Could not create the crop canvas."));
      context.drawImage(
        image,
        pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
        0, 0, canvas.width, canvas.height
      );
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Could not export the cropped image."));
        resolve(blob);
      }, "image/jpeg", 0.92);
    };
    image.onerror = () => reject(new Error("Could not load this image for cropping."));
    image.src = imageSrc;
  });
}

export default function CropImageModal({ src, onClose, onApply }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onCropComplete = useCallback((_area, pixels) => setCroppedAreaPixels(pixels), []);

  async function applyCrop() {
    if (!croppedAreaPixels) return;
    setSaving(true);
    setError("");
    try {
      const blob = await createCroppedImage(src, croppedAreaPixels);
      await onApply(blob);
      onClose();
    } catch (err) {
      setError(err.message || "Cropping failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cms-crop-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="cms-crop-dialog" role="dialog" aria-modal="true" aria-label="Crop image">
        <header className="cms-crop-header">
          <div><h2>Crop image</h2><p>Drag the image and adjust the crop area.</p></div>
          <button type="button" onClick={onClose} aria-label="Close crop tool"><X size={20} /></button>
        </header>
        <div className="cms-crop-stage">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect || undefined}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            restrictPosition
            showGrid
          />
        </div>
        <div className="cms-crop-tools">
          <label className="cms-crop-ratio">Aspect ratio
            <select value={aspect} onChange={(event) => setAspect(Number(event.target.value))}>
              <option value={0}>Free</option>
              <option value={1}>1:1</option>
              <option value={1.333333}>4:3</option>
              <option value={1.5}>3:2</option>
              <option value={1.777778}>16:9</option>
            </select>
          </label>
          <div className="cms-crop-zoom"><ZoomOut size={16} /><input aria-label="Zoom image" type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><ZoomIn size={16} /><span>{zoom.toFixed(1)}×</span></div>
          <button type="button" className="cms-crop-reset" onClick={() => { setCrop({ x: 0, y: 0 }); setZoom(1); setAspect(0); }}><RotateCcw size={15} /> Reset</button>
        </div>
        {error && <p className="cms-crop-error">{error}</p>}
        <footer className="cms-crop-footer">
          <button type="button" className="cms-crop-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="cms-crop-apply" onClick={applyCrop} disabled={saving || !croppedAreaPixels}><Check size={16} /> {saving ? "Applying…" : "Apply crop"}</button>
        </footer>
      </section>
    </div>
  );
}
