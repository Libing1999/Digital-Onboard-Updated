/** What the service already knows about a document it sent back. */
export interface SavedDocumentSource {
  document_id?: string;
  document_name?: string;
  file_base64?: string;
  file_content_type?: string;
  file_size_kb?: number;
}

/** The ids a saved document keeps, so it can be sent back without uploading. */
export interface SavedDocumentRef {
  documentId: string;
  documentName: string;
  fileContentType: string;
  fileSizeKb: number;
}

/**
 * The documents the read-back produced, by the file it produced. A file the
 * applicant picks themselves is not in here, so it is uploaded as usual.
 * Weak, so nothing is held once the form is gone.
 */
const savedDocuments = new WeakMap<File, SavedDocumentRef>();

/**
 * Rebuilds an uploaded file from the base64 the service sends back, so a step
 * the applicant has already been through shows the documents it holds instead
 * of an empty upload field.
 */
export const fileFromBase64 = (
  base64: string | undefined,
  name: string | undefined,
  contentType: string | undefined,
): File | null => {
  if (!base64 || !name) {
    return null;
  }

  try {
    // A data URL prefix (`data:image/png;base64,`) is dropped if one is sent.
    const payload = base64.includes(',') ? base64.slice(base64.indexOf(',') + 1) : base64;
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    return new File([bytes], name, { type: contentType ?? 'application/octet-stream' });
  } catch {
    /* not valid base64 - treat it as if no document came back */
    return null;
  }
};

/**
 * Rebuilds a document from the read-back and remembers the id the service gave
 * it. Continue then sends that id straight through, and only a document the
 * applicant actually replaced is uploaded again.
 */
export const fileFromDocument = (document: SavedDocumentSource | undefined): File | null => {
  if (!document) {
    return null;
  }

  const file = fileFromBase64(
    document.file_base64,
    document.document_name,
    document.file_content_type,
  );

  if (!file || !document.document_id) {
    return file;
  }

  savedDocuments.set(file, {
    documentId: document.document_id,
    documentName: document.document_name ?? file.name,
    fileContentType: document.file_content_type ?? file.type,
    // The size is not always sent; the rebuilt file knows it either way.
    fileSizeKb: document.file_size_kb ?? Math.max(Math.round(file.size / 1024), 1),
  });

  return file;
};

/** What the service holds for this file, or undefined if it was just picked. */
export const savedDocumentFor = (file: File): SavedDocumentRef | undefined =>
  savedDocuments.get(file);
/** The only formats a preview will ever render. */
export type PreviewableType = 'image/png' | 'image/jpeg' | 'application/pdf';

const startsWith = (bytes: Uint8Array, signature: readonly number[]): boolean =>
  signature.every((value, index) => bytes[index] === value);

/**
 * Works out what a file really is from its first bytes, ignoring the name and
 * the type the browser or service claimed. Anything that is not a PNG, JPEG or
 * PDF - HTML, SVG and the like included - comes back null and is never shown.
 */
export const detectPreviewableType = async (file: Blob): Promise<PreviewableType | null> => {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());

  if (startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  if (startsWith(head, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  if (startsWith(head, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return 'application/pdf';
  }

  return null;
};
