export const KNOWLEDGE_FILE_MAX_BYTES = 5 * 1024 * 1024;

export const KNOWLEDGE_FILE_EXTENSIONS = [
  ".txt",
  ".csv",
  ".pdf",
  ".docx",
] as const;

export type KnowledgeFileExtension = (typeof KNOWLEDGE_FILE_EXTENSIONS)[number];

const EXTENSION_MIME: Record<KnowledgeFileExtension, string[]> = {
  ".txt": ["text/plain"],
  ".csv": ["text/csv", "application/csv", "text/comma-separated-values"],
  ".pdf": ["application/pdf"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

export function knowledgeFileExtension(filename: string): KnowledgeFileExtension | null {
  const lower = filename.toLowerCase();
  for (const ext of KNOWLEDGE_FILE_EXTENSIONS) {
    if (lower.endsWith(ext)) return ext;
  }
  return null;
}

export function validateKnowledgeFile(file: File): string | null {
  if (file.size > KNOWLEDGE_FILE_MAX_BYTES) {
    return `File must be ${Math.round(KNOWLEDGE_FILE_MAX_BYTES / (1024 * 1024))}MB or smaller`;
  }

  const ext = knowledgeFileExtension(file.name);
  if (!ext) {
    return "Supported formats: PDF, TXT, CSV, and Word (.docx)";
  }

  const allowedMimes = EXTENSION_MIME[ext];
  if (file.type && !allowedMimes.includes(file.type)) {
    // Some browsers omit or misreport MIME — allow if extension matches.
    if (file.type !== "application/octet-stream") {
      return "File type does not match the file extension";
    }
  }

  return null;
}

export function formatKnowledgeFileMaxSize(): string {
  return `${Math.round(KNOWLEDGE_FILE_MAX_BYTES / (1024 * 1024))}MB`;
}

export const KNOWLEDGE_FILE_ACCEPT =
  ".txt,.csv,.pdf,.docx,text/plain,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
