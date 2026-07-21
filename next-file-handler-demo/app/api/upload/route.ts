import { NextRequest, NextResponse } from 'next/server';
import { validateFile } from './validateFile';
import { saveToDisk } from './saveToDisk';

interface ProcessedFile {
  name: string;
  size: number;
}

interface FileError {
  name: string;
  error: string;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No files uploaded.' },
        { status: 400 },
      );
    }

    const processed: ProcessedFile[] = [];
    const errors: FileError[] = [];

    // Iterate through all incoming files asynchronously
    for (const file of files) {
      const fileName = file.name;

      // Run file orchestration validations
      const validation = await validateFile(file);

      if (!validation.isValid || !validation.buffer) {
        errors.push({
          name: fileName,
          error: validation.error || 'Unknown validation error.',
        });
        continue;
      }

      // Save valid files to disk
      await saveToDisk(fileName, validation.buffer);

      processed.push({
        name: fileName,
        size: file.size,
      });
    }

    // Determine aggregate state output based on validation pipelines
    if (errors.length > 0) {
      return NextResponse.json(
        {
          success: processed.length > 0, // Partial success flag
          message: `${errors.length} file(s) failed validation constraints.`,
          processed,
          errors,
        },
        { status: processed.length > 0 ? 200 : 400 }, // 200 for partial data processing, 400 if complete failure
      );
    }

    return NextResponse.json({
      success: true,
      message: 'All files successfully validated and uploaded.',
      processed,
    });
  } catch (err) {
    console.error('Upload Endpoint error:', err);
    return NextResponse.json(
      { success: false, message: 'Internal server error processing payload.' },
      { status: 500 },
    );
  }
}
