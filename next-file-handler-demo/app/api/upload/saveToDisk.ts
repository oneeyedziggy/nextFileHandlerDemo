import { promises as fs } from 'node:fs';
import path from 'path';

export async function saveToDisk(
  fileName: string,
  buffer: Buffer,
): Promise<void> {
  const uploadDir = path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const filePath = path.join(uploadDir, fileName);
  await fs.writeFile(filePath, buffer);
}
