import { fileTypeFromBuffer } from 'file-type';
import {
  MAX_SIZE_BYTES,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
} from './constants';

interface ValidationResult {
  isValid: boolean;
  error?: string;
  buffer?: Buffer;
}

export async function validateFile(file: File): Promise<ValidationResult> {
  const fileName = file.name;

  // 1. Validate File Size Constraint
  if (file.size > MAX_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File size exceeds the 100KB limit (Your file: ${(file.size / 1024).toFixed(1)}KB).`,
    };
  }

  // Read file content into a buffer to verify structure via magic bytes
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedType = await fileTypeFromBuffer(buffer);

  // 2. Validate Extension & MIME Types
  const hasValidMime =
    detectedType && ALLOWED_MIME_TYPES.includes(detectedType.mime);
  const hasValidExt =
    detectedType && ALLOWED_EXTENSIONS.includes(detectedType.ext);

  // Fallback checking extension if file-type returns undefined
  const matchesExtensionFallback = ALLOWED_EXTENSIONS.some((ext) =>
    fileName.toLowerCase().endsWith(`.${ext}`),
  );

  if (!hasValidMime && !hasValidExt && !matchesExtensionFallback) {
    return {
      isValid: false,
      error: `Invalid file type structure. Only PDF, DOC, and DOCX formats are allowed.`,
    };
  }

  return { isValid: true, buffer };
}
