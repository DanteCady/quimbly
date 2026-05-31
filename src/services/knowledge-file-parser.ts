import mammoth from "mammoth";
import {
  knowledgeFileExtension,
  type KnowledgeFileExtension,
} from "@/lib/knowledge-file";

export interface ParsedKnowledgeChunk {
  title: string;
  content: string;
}

const MAX_CHUNK_CHARS = 8000;

function baseTitleFromFilename(filename: string): string {
  const name = filename.replace(/\.[^.]+$/, "").trim();
  return name || "Imported document";
}

function chunkText(text: string, baseTitle: string): ParsedKnowledgeChunk[] {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  if (normalized.length <= MAX_CHUNK_CHARS) {
    return [{ title: baseTitle, content: normalized }];
  }

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: ParsedKnowledgeChunk[] = [];
  let current = "";

  function flush(partIndex: number) {
    const trimmed = current.trim();
    if (!trimmed) return;
    chunks.push({
      title: partIndex === 1 ? baseTitle : `${baseTitle} (part ${partIndex})`,
      content: trimmed,
    });
    current = "";
  }

  let partIndex = 1;
  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n\n${paragraph}` : paragraph;
    if (next.length > MAX_CHUNK_CHARS) {
      flush(partIndex++);
      if (paragraph.length > MAX_CHUNK_CHARS) {
        for (let i = 0; i < paragraph.length; i += MAX_CHUNK_CHARS) {
          const slice = paragraph.slice(i, i + MAX_CHUNK_CHARS).trim();
          if (slice) {
            chunks.push({
              title:
                partIndex === 1 && chunks.length === 0
                  ? baseTitle
                  : `${baseTitle} (part ${partIndex})`,
              content: slice,
            });
            partIndex++;
          }
        }
      } else {
        current = paragraph;
      }
    } else {
      current = next;
    }
  }

  flush(partIndex);
  return chunks;
}

function parseCsvRows(text: string, filename: string): ParsedKnowledgeChunk[] {
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const rows = lines.map(parseCsvLine);
  const hasHeader =
    rows.length > 1 &&
    rows[0].every((cell) => cell.length > 0) &&
    rows[0].every((cell) => !/^\d+([.,]\d+)?$/.test(cell));

  const dataRows = hasHeader ? rows.slice(1) : rows;
  const headers = hasHeader ? rows[0] : null;

  const items: ParsedKnowledgeChunk[] = [];
  for (const row of dataRows) {
    if (row.every((cell) => !cell.trim())) continue;

    if (row.length >= 2) {
      const title = row[0].trim() || baseTitleFromFilename(filename);
      const content = headers
        ? row
            .slice(1)
            .map((cell, index) => {
              const label = headers[index + 1] ?? `Column ${index + 2}`;
              return `${label}: ${cell.trim()}`;
            })
            .join("\n")
        : row.slice(1).join("\n");
      items.push({ title, content: content.trim() });
    } else {
      items.push({
        title: baseTitleFromFilename(filename),
        content: row[0].trim(),
      });
    }
  }

  return items.length > 0
    ? items
    : chunkText(text, baseTitleFromFilename(filename));
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  cells.push(current.trim());
  return cells;
}

async function parsePdf(buffer: Buffer, baseTitle: string): Promise<ParsedKnowledgeChunk[]> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return chunkText(result.text ?? "", baseTitle);
  } finally {
    await parser.destroy();
  }
}

async function parseDocx(buffer: Buffer, baseTitle: string): Promise<ParsedKnowledgeChunk[]> {
  const result = await mammoth.extractRawText({ buffer });
  return chunkText(result.value ?? "", baseTitle);
}

export async function parseKnowledgeFile(
  buffer: Buffer,
  filename: string
): Promise<ParsedKnowledgeChunk[]> {
  const ext = knowledgeFileExtension(filename);
  if (!ext) {
    throw new Error("Unsupported file type");
  }

  const baseTitle = baseTitleFromFilename(filename);

  switch (ext as KnowledgeFileExtension) {
    case ".txt":
      return chunkText(buffer.toString("utf-8"), baseTitle);
    case ".csv":
      return parseCsvRows(buffer.toString("utf-8"), filename);
    case ".pdf":
      return parsePdf(buffer, baseTitle);
    case ".docx":
      return parseDocx(buffer, baseTitle);
    default:
      throw new Error("Unsupported file type");
  }
}
