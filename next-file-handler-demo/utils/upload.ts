export interface UploadResponse {
  success: boolean;
  message: string;
  processed?: { name: string; size: number }[];
  errors?: { name: string; error: string }[];
}

/**
 * Uploads an array of Files to the server endpoint
 */
export async function uploadFilesToServer(
  files: File[],
): Promise<UploadResponse> {
  if (files.length === 0) {
    return { success: false, message: 'No files provided for upload.' };
  }

  const formData = new FormData();

  // Append each file into the standard multi-file form payload
  files.forEach((file) => {
    formData.append('files', file);
  });

  try {
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData, // Fetch automatically sets the multipart/form-data headers
    });

    const data: UploadResponse = await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'An unknown network error occurred.',
    };
  }
}
