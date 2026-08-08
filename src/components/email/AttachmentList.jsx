import { Paperclip, FileText, Image as ImageIcon, File } from "lucide-react";

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function iconFor(mime) {
  if (!mime) return File;
  if (mime.startsWith("image/")) return ImageIcon;
  if (mime.includes("pdf") || mime.includes("document")) return FileText;
  return File;
}

export default function AttachmentList({ attachments }) {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="extracted-card">
      <div className="extracted-header">
        <div className="extracted-title">
          <span className="extracted-title-icon">
            <Paperclip size={13} />
          </span>
          Attachments ({attachments.length})
        </div>
      </div>

      <div className="attachment-list">
        {attachments.map((att) => {
          const Icon = iconFor(att.mime_type);
          return (
            <div key={att.id} className="attachment-item">
              <Icon size={14} className="attachment-icon" />
              <span className="attachment-name">{att.filename}</span>
              <span className="attachment-size">
                {formatBytes(att.size_bytes)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}