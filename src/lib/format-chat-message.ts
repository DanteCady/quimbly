function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyInlineFormatting(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*(?![*])/g, "$1<em>$2</em>");
}

function isBulletLine(line: string): boolean {
  return /^\s*[-•*]\s+/.test(line);
}

function isNumberedLine(line: string): boolean {
  return /^\s*\d+\.\s+/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^\s*[-•*]\s+/, "");
}

function stripNumber(line: string): string {
  return line.replace(/^\s*\d+\.\s+/, "");
}

/** Lightweight markdown for chatbot replies (bold, italic, lists, paragraphs). */
export function formatChatMessage(text: string): string {
  const escaped = escapeHtml(text.trim());
  if (!escaped) return "";

  const blocks = escaped.split(/\n{2,}/);
  const html: string[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").filter((line) => line.length > 0);
    if (lines.length === 0) continue;

    if (lines.every(isBulletLine)) {
      html.push(
        `<ul>${lines
          .map((line) => `<li>${applyInlineFormatting(stripBullet(line))}</li>`)
          .join("")}</ul>`
      );
      continue;
    }

    if (lines.every(isNumberedLine)) {
      html.push(
        `<ol>${lines
          .map((line) => `<li>${applyInlineFormatting(stripNumber(line))}</li>`)
          .join("")}</ol>`
      );
      continue;
    }

    html.push(
      `<p>${lines.map((line) => applyInlineFormatting(line)).join("<br>")}</p>`
    );
  }

  return html.join("");
}
