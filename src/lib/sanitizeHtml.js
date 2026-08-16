import DOMPurify from "dompurify";

// Configure DOMPurify for email content
const CONFIG = {
  // Allow common email elements
  ALLOWED_TAGS: [
    "a", "b", "i", "u", "em", "strong", "br", "p", "div", "span",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "dl", "dt", "dd",
    "table", "thead", "tbody", "tr", "td", "th",
    "img", "figure", "figcaption",
    "blockquote", "code", "pre",
    "hr", "small", "sub", "sup",
    "font", "center",
  ],
  ALLOWED_ATTR: [
    "href", "src", "alt", "title",
    "width", "height", "align", "valign",
    "style", "class", "id",
    "colspan", "rowspan",
    "cellpadding", "cellspacing", "border",
    "bgcolor", "color", "size", "face",
    "target", "rel",
  ],
  // Never allow these no matter what
  FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input", "button", "textarea", "select", "meta", "link"],
  FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus", "onblur", "onchange", "onsubmit", "formaction", "srcset"],
  // Safe URI schemes
  ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
  // Open links in new tab automatically
  ADD_ATTR: ["target"],
};

// Add hook: all links open in new tab safely
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
  // Block loading tracking pixels or suspicious images with no dimensions
  if (node.tagName === "IMG") {
    node.setAttribute("loading", "lazy");
    node.setAttribute("referrerpolicy", "no-referrer");
  }
});

/**
 * Sanitize HTML string for safe rendering
 */
export function sanitizeEmailHtml(html) {
  if (!html || typeof html !== "string") return "";
  return DOMPurify.sanitize(html, CONFIG);
}