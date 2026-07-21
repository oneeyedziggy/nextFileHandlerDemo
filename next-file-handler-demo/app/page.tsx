'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Box, Button, Text, VStack, Alert, HStack } from '@chakra-ui/react';
import { useDropzone, FileRejection } from 'react-dropzone';
import { uploadFilesToServer } from '../utils/upload';

const ACCEPTED_EXTS = ['.doc', '.docx', '.pdf'];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes)) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default function HomePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>('');

  const accept = useMemo(() => {
    return {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        ['.docx'],
    };
  }, []);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      setError('');

      if (fileRejections.length > 0) {
        const first = fileRejections[0];
        setError(first?.errors?.[0]?.message ?? 'Some files were rejected.');
        return;
      }

      setFiles((prev) => [...prev, ...acceptedFiles]);
    },
    [],
  );

  // Extract 'open' directly from useDropzone and configure 'noClick: true'
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept,
    multiple: true,
    maxFiles: 20,
    noClick: true, // Prevents the parent container layout from breaking button clicks
    validator: (file: File) => {
      const name = file.name.toLowerCase();
      const ok = ACCEPTED_EXTS.some((ext) => name.endsWith(ext));
      return ok
        ? null
        : {
            code: 'file-invalid-type',
            message: 'Only .doc, .docx, .pdf allowed.',
          };
    },
  });

  const onUpload = async () => {
    await uploadFilesToServer(files);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Box maxW="3xl" mx="auto" p="6">
        <VStack align="stretch" gap="4">
          <Box>
            <Text fontSize="2xl" fontWeight="bold">
              Hello World
            </Text>
            <Text color="gray.600" mt="1">
              Upload multiple files: <b>.doc</b>, <b>.docx</b>, <b>.pdf</b>
            </Text>
          </Box>

          {error ? (
            <Alert.Root status="error" borderRadius="md">
              <Alert.Indicator />
              <Alert.Content>
                <Text>{error}</Text>
              </Alert.Content>
            </Alert.Root>
          ) : null}

          {/* Drag and Drop Zone Container */}
          <Box
            {...getRootProps()}
            onClick={open} // Clicking anywhere on the box wrapper still fires the file window
            border="2px dashed"
            borderColor={isDragActive ? 'blue.500' : 'gray.300'}
            borderRadius="lg"
            p="6"
            bg={isDragActive ? 'blue.50' : 'white'}
            className="transition-colors"
            cursor="pointer"
          >
            <input {...getInputProps()} />

            <VStack gap="2" align="start">
              <Text color="gray.800" fontWeight="semibold">
                {isDragActive
                  ? 'Drop the files here...'
                  : 'Drag & drop files here'}
              </Text>
              <Text color="gray.600" fontSize="sm">
                Or click to browse. Max 20 files.
              </Text>

              {/* Fully interactive button that triggers the dropzone file selector directly */}
              <Button
                type="button"
                size="sm"
                colorPalette="blue"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation(); // Prevents double-triggering the box's click
                  open();
                }}
              >
                Select files
              </Button>
            </VStack>
          </Box>

          {files.length > 0 ? (
            <Box
              bg="white"
              borderRadius="lg"
              border="1px solid"
              borderColor="gray.200"
              p="4"
            >
              <HStack justify="space-between" mb="3" gap="3">
                <Text color="gray.800" fontWeight="semibold">
                  Selected files
                </Text>
                <Button
                  size="sm"
                  colorPalette="blue"
                  disabled={files.some((file) => file.size > 100000)}
                  onClick={() => onUpload()}
                >
                  Upload
                </Button>
              </HStack>

              <VStack align="stretch" gap="2">
                {files.map((file) => (
                  <HStack
                    key={`${file.name}-${file.size}`}
                    justify="space-between"
                  >
                    <Text color="gray.800" fontSize="sm" lineClamp={1}>
                      {file.name}
                    </Text>
                    <Text
                      color={file.size > 100000 ? 'red.500' : 'gray.800'}
                      fontSize="xs"
                    >
                      {formatBytes(file.size)}
                    </Text>
                    <button
                      type="button"
                      onClick={() => {
                        setFiles((existingFiles) =>
                          existingFiles.filter(
                            (innerFile) => innerFile.name !== file.name,
                          ),
                        );
                      }}
                    >
                      <Text color="gray.800" fontSize="sm" lineClamp={1}>
                        X
                      </Text>
                    </button>
                  </HStack>
                ))}
              </VStack>
            </Box>
          ) : null}
        </VStack>
      </Box>
    </div>
  );
}
