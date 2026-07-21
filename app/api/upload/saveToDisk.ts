import { promises as fs } from 'node:fs';
import path from 'path';

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[\\/]/g, '-').replace(/\./g, '_');
}

export async function saveToDisk(
  fileName: string,
  buffer: Buffer,
): Promise<void> {
  const uploadDir = path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const safeFileName = sanitizeFileName(fileName);
  const filePath = path.join(uploadDir, safeFileName);
  await fs.writeFile(filePath, buffer);
}
