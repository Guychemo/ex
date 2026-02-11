import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

export interface UploadResult {
  uri: string;
  name: string;
  type: string;
  downloadUrl?: string;
}

export async function pickDocument(): Promise<UploadResult | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      'application/pdf',
      'text/plain',
      'image/*',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // DOCX
      'application/msword', // DOC
    ],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.name,
    type: asset.mimeType || 'application/octet-stream',
  };
}

export async function pickImage(useCamera = false): Promise<UploadResult | null> {
  if (useCamera) {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Camera permission is required');
    }
  }

  const result = useCamera
    ? await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      })
    : await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.fileName || `photo_${Date.now()}.jpg`,
    type: asset.mimeType || 'image/jpeg',
  };
}

export async function uploadFile(
  userId: string,
  file: UploadResult
): Promise<string> {
  const storageRef = ref(storage, `uploads/${userId}/${Date.now()}_${file.name}`);
  const response = await fetch(file.uri);
  const blob = await response.blob();
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}

export async function extractTextFromFile(file: UploadResult): Promise<string> {
  // For text files, read directly
  if (file.type === 'text/plain') {
    const response = await fetch(file.uri);
    return response.text();
  }

  // For PDF, DOCX, and images, we send them to Claude for text extraction
  // In production, this should be handled by the backend
  if (
    file.type === 'application/pdf' ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.type === 'application/msword' ||
    file.type.startsWith('image/')
  ) {
    return `[File uploaded: ${file.name}]`;
  }

  throw new Error(`Unsupported file type: ${file.type}`);
}

export function getFileIcon(type: string): string {
  if (type === 'application/pdf') return 'document';
  if (type.includes('word') || type.includes('document')) return 'document-text';
  if (type.startsWith('image/')) return 'image';
  if (type === 'text/plain') return 'document-text-outline';
  return 'document-outline';
}

export function getFileTypeLabel(type: string): string {
  if (type === 'application/pdf') return 'PDF';
  if (type.includes('word') || type.includes('document')) return 'DOCX';
  if (type.startsWith('image/')) return 'Image';
  if (type === 'text/plain') return 'TXT';
  return 'File';
}
