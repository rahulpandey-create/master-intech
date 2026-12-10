import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Crop,
  MoveDown,
  MoveUp,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import CropImageModal from "./CropImageModal";
import { NodeSelection } from "@tiptap/pm/state";

const EMPTY_CROP = {
  cropX: null,
  cropY: null,
  cropWidth: null,
  cropHeight: null,
  cropAspect: null,
};

function getCrop(attrs) {
  const cropX = Number(attrs.cropX);
  const cropY = Number(attrs.cropY);
  const cropWidth = Number(attrs.cropWidth);
  const cropHeight = Number(attrs.cropHeight);
  const cropAspect = Number(attrs.cropAspect);

  const valid =
    [cropX, cropY, cropWidth, cropHeight, cropAspect].every(Number.isFinite) &&
    cropX >= 0 && cropY >= 0 &&
    cropWidth > 0 && cropHeight > 0 && cropAspect > 0 &&
    cropX + cropWidth <= 100.05 &&
    cropY + cropHeight <= 100.05;

  return valid ? { x: cropX, y: cropY, width: cropWidth, height: cropHeight, aspect: cropAspect } : null;
}

function getAlignmentMargins(align) {
  return {
    marginLeft: align === "left" ? "0" : "auto",
    marginRight: align === "right" ? "0" : "auto",
  };
}

function ImageNodeView({ node, selected, updateAttributes, deleteNode, editor, getPos }) {
  const [cropOpen, setCropOpen] = useState(false);
  const width = Math.min(100, Math.max(20, Number(node.attrs.width) || 100));
  const align = node.attrs.align || "center";
  const crop = getCrop(node.attrs);
  const alignmentMargins = getAlignmentMargins(align);

  function moveNode(direction) {
    const position = getPos();
    if (typeof position !== "number") return;

    const { state, view } = editor;
    const $position = state.doc.resolve(position);
    const parent = $position.parent;
    const index = $position.index();
    const current = $position.nodeAfter;
    if (!current) return;

    let insertAt;
    if (direction === "up") {
      if (index <= 0) return;
      const previous = parent.child(index - 1);
      insertAt = position - previous.nodeSize;
    } else {
      if (index >= parent.childCount - 1) return;
      const next = parent.child(index + 1);
      insertAt = position + next.nodeSize;
    }

    const transaction = state.tr
      .delete(position, position + current.nodeSize)
      .insert(insertAt, current);

    try {
      transaction.setSelection(NodeSelection.create(transaction.doc, insertAt));
      view.dispatch(transaction.scrollIntoView());
      view.focus();
    } catch {
      // Keep the image in place if the surrounding document structure disallows the move.
    }
  }

  function applyCrop(nextCrop) {
    if (!nextCrop) {
      updateAttributes(EMPTY_CROP);
      return;
    }

    updateAttributes({
      cropX: Number(nextCrop.x.toFixed(4)),
      cropY: Number(nextCrop.y.toFixed(4)),
      cropWidth: Number(nextCrop.width.toFixed(4)),
      cropHeight: Number(nextCrop.height.toFixed(4)),
      cropAspect: Number(nextCrop.aspect.toFixed(6)),
    });
  }

  const imageStyle = {
    display: "block",
    width: `${width}%`,
    maxWidth: "100%",
    height: "auto",
    marginLeft: alignmentMargins.marginLeft,
    marginRight: alignmentMargins.marginRight,
  };

  const cropFrameStyle = crop
    ? {
        position: "relative",
        display: "block",
        overflow: "hidden",
        width: `${width}%`,
        maxWidth: "100%",
        aspectRatio: String(crop.aspect),
        borderRadius: "14px",
        marginTop: "1.5em",
        marginBottom: "1.5em",
        ...alignmentMargins,
      }
    : undefined;

  const croppedImageStyle = crop
    ? {
        position: "absolute",
        display: "block",
        width: `${(10000 / crop.width).toFixed(4)}%`,
        maxWidth: "none",
        height: "auto",
        left: `-${((crop.x / crop.width) * 100).toFixed(4)}%`,
        top: `-${((crop.y / crop.height) * 100).toFixed(4)}%`,
        margin: 0,
        borderRadius: 0,
      }
    : undefined;

  return (
    <>
      <NodeViewWrapper
        as="div"
        className={`cms-image-node ${selected ? "is-selected" : ""}`}
        draggable="true"
        data-drag-hint="Drag to reposition"
      >
        {crop ? (
          <div className="cms-image-crop-frame" style={cropFrameStyle}>
            <img
              src={node.attrs.src}
              alt={node.attrs.alt || ""}
              title={node.attrs.title || undefined}
              style={croppedImageStyle}
              draggable="true"
            />
          </div>
        ) : (
          <img
            src={node.attrs.src}
            alt={node.attrs.alt || ""}
            title={node.attrs.title || undefined}
            style={imageStyle}
            draggable="true"
          />
        )}

        {selected && !editor.isEditable ? null : selected ? (
          <div className="cms-image-controls" contentEditable={false} onMouseDown={(event) => event.preventDefault()}>
            <div className="cms-image-controls-top">
              <span className="cms-image-control-label">Image controls</span>
              <button type="button" title="Crop image" aria-label="Crop image" onClick={() => setCropOpen(true)}>
                <Crop size={15} />
              </button>
              {crop && (
                <button
                  type="button"
                  title="Restore original image"
                  aria-label="Restore original image"
                  onClick={() => applyCrop(null)}
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button type="button" title="Move image up" aria-label="Move image up" onClick={() => moveNode("up")}>
                <MoveUp size={15} />
              </button>
              <button type="button" title="Move image down" aria-label="Move image down" onClick={() => moveNode("down")}>
                <MoveDown size={15} />
              </button>
              <button type="button" className="danger" title="Remove image from article" aria-label="Remove image from article" onClick={deleteNode}>
                <Trash2 size={15} />
              </button>
            </div>
            <div className="cms-image-controls-bottom">
              <label className="cms-image-width-label" htmlFor={`cms-image-width-${getPos()}`}>
                Width <strong>{width}%</strong>
              </label>
              <input
                id={`cms-image-width-${getPos()}`}
                type="range"
                min="20"
                max="100"
                step="5"
                value={width}
                onChange={(event) => updateAttributes({ width: Number(event.target.value) })}
                aria-label="Image width"
              />
              <div className="cms-image-presets" aria-label="Image width presets">
                {[25, 50, 75, 100].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    className={width === preset ? "active" : ""}
                    onClick={() => updateAttributes({ width: preset })}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
              <span className="cms-image-control-separator" />
              <button type="button" title="Align image left" aria-label="Align image left" className={align === "left" ? "active" : ""} onClick={() => updateAttributes({ align: "left" })}>
                <AlignLeft size={16} />
              </button>
              <button type="button" title="Center image" aria-label="Center image" className={align === "center" ? "active" : ""} onClick={() => updateAttributes({ align: "center" })}>
                <AlignCenter size={16} />
              </button>
              <button type="button" title="Align image right" aria-label="Align image right" className={align === "right" ? "active" : ""} onClick={() => updateAttributes({ align: "right" })}>
                <AlignRight size={16} />
              </button>
            </div>
            <p className="cms-image-drag-note">Drag the image to move it elsewhere in the article.</p>
          </div>
        ) : null}
      </NodeViewWrapper>

      {cropOpen && (
        <CropImageModal
          src={node.attrs.src}
          initialCrop={crop}
          onClose={() => setCropOpen(false)}
          onApply={applyCrop}
        />
      )}
    </>
  );
}

export default ImageNodeView;
export { ReactNodeViewRenderer };
