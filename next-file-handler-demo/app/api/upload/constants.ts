export const MAX_SIZE_BYTES = 100 * 1024; // 100 KB
export const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx'];

// Broadly matching magic-byte signatures supported by 'file-type'
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword', // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/x-cfb', // Legacy Microsoft compound binary file formats
];
