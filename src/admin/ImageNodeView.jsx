import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import {
  AlignCenter, AlignLeft, AlignRight, MoveDown, MoveUp, Trash2, Crop,
} from "lucide-react";
import { useState } from "react";
import CropImageModal from "./CropImageModal";
import { API, adminRequest } from "./adminApi";
import { NodeSelection } from "@tiptap/pm/state";

function ImageNodeView({ node, selected, updateAttributes, deleteNode, editor, getPos }) {
  const [cropOpen, setCropOpen] = useState(false);
  const [cropUploading, setCropUploading] = useState(false);
  const width = Number(node.attrs.width) || 100;
  const align = node.attrs.align || "center";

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
      // After deleting the selected image, the following sibling starts at `position`.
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
      // The image remains in place if the surrounding document structure disallows the move.
    }
  }

  const imageStyle = {
    display: "block",
    width: `${width}%`,
    maxWidth: "100%",
    height: "auto",
    marginLeft: align === "left" ? "0" : align === "right" ? "auto" : "auto",
    marginRight: align === "right" ? "0" : align === "left" ? "auto" : "auto",
  };

  async function saveCroppedImage(blob) {
    const formData = new FormData();
    formData.append("images", blob, `cropped-${Date.now()}.jpg`);
    setCropUploading(true);
    try {
      const result = await adminRequest("/api/media/upload", { method: "POST", body: formData });
      const item = result.items?.[0];
      if (!item?.file_path) throw new Error("The server did not return the cropped image URL.");
      const src = item.file_path.startsWith("http") ? item.file_path : `${API}${item.file_path}`;
      updateAttributes({ src });
    } catch (error) {
      window.alert(error.message || "Could not save the cropped image.");
      throw error;
    } finally {
      setCropUploading(false);
    }
  }

  return (
    <>
    <NodeViewWrapper
      as="div"
      className={`cms-image-node ${selected ? "is-selected" : ""}`}
      draggable="true"
      data-drag-hint="Drag to reposition"
    >
      <img
        src={node.attrs.src}
        alt={node.attrs.alt || ""}
        title={node.attrs.title || undefined}
        style={imageStyle}
        draggable="true"
      />

      {selected && !editor.isEditable ? null : selected ? (
        <div className="cms-image-controls" contentEditable={false} onMouseDown={(event) => event.preventDefault()}>
          <div className="cms-image-controls-top">
            <span className="cms-image-control-label">Image controls</span>
            <button type="button" title="Crop image" aria-label="Crop image" disabled={cropUploading} onClick={() => setCropOpen(true)}><Crop size={15} /></button>
            <button type="button" title="Move image up" aria-label="Move image up" onClick={() => moveNode("up")}><MoveUp size={15} /></button>
            <button type="button" title="Move image down" aria-label="Move image down" onClick={() => moveNode("down")}><MoveDown size={15} /></button>
            <button type="button" className="danger" title="Remove image from article" aria-label="Remove image from article" onClick={deleteNode}><Trash2 size={15} /></button>
          </div>
          <div className="cms-image-controls-bottom">
            <label className="cms-image-width-label" htmlFor={`cms-image-width-${getPos()}`}>Width <strong>{width}%</strong></label>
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
                <button type="button" key={preset} className={width === preset ? "active" : ""} onClick={() => updateAttributes({ width: preset })}>{preset}%</button>
              ))}
            </div>
            <span className="cms-image-control-separator" />
            <button type="button" title="Align image left" aria-label="Align image left" className={align === "left" ? "active" : ""} onClick={() => updateAttributes({ align: "left" })}><AlignLeft size={16} /></button>
            <button type="button" title="Center image" aria-label="Center image" className={align === "center" ? "active" : ""} onClick={() => updateAttributes({ align: "center" })}><AlignCenter size={16} /></button>
            <button type="button" title="Align image right" aria-label="Align image right" className={align === "right" ? "active" : ""} onClick={() => updateAttributes({ align: "right" })}><AlignRight size={16} /></button>
          </div>
          <p className="cms-image-drag-note">Drag the image to move it elsewhere in the article. {cropUploading ? "Saving crop…" : ""}</p>
        </div>
      ) : null}
    </NodeViewWrapper>
    {cropOpen && <CropImageModal src={node.attrs.src} onClose={() => setCropOpen(false)} onApply={saveCroppedImage} />}
    </>
  );
}

export default ImageNodeView;
export { ReactNodeViewRenderer };
