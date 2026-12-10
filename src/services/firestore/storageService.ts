import storage, { getStorage } from "@react-native-firebase/storage";
import { getApp } from "@react-native-firebase/app";
import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";

export interface UploadResult {
  url: string;
  path: string;
  size: number;
}

export class StorageService {
  private static instance: StorageService;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  private async ensureInitialized(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Test Firebase Storage connection
      const app = getApp();
      const storageInstance = getStorage(app);
      storageInstance.ref("test");
      this.isInitialized = true;
    } catch (error) {
      console.error("Firebase Storage initialization failed:", error);
      throw new Error("Firebase Storage is not properly configured");
    }
  }

  /**
   * Upload a file to Firebase Storage
   * @param userId - The user ID
   * @param category - The category of file (pets, records, etc.)
   * @param fileName - The desired file name
   * @param localUri - The local file URI
   * @returns Upload result with download URL
   */
  async uploadFile(
    userId: string,
    category: string,
    fileName: string,
    localUri: string
  ): Promise<UploadResult> {
    try {
      // Validate inputs
      if (!userId || !category || !fileName || !localUri) {
        throw new Error("Missing required parameters for file upload");
      }

      // Check if file exists at local URI
      const fileInfo = await FileSystem.getInfoAsync(localUri);
      if (!fileInfo.exists) {
        throw new Error(`File does not exist at path: ${localUri}`);
      }

      // Test Firebase Storage connection and configuration
      try {
        const app = getApp();
        const storageApp = getStorage(app);

        const testRef = storageApp.ref("connection-test");

        // Check if we have proper authentication
        const { getAuth } = require("@react-native-firebase/auth");
        const auth = getAuth(app);
        const currentUser = auth.currentUser;

        if (!currentUser) {
          throw new Error(
            "User not authenticated - Firebase Storage requires authentication"
          );
        }
      } catch (connectionError: any) {
        console.error(
          "Firebase Storage connection test failed:",
          connectionError
        );
        throw new Error(
          `Firebase Storage not available: ${connectionError.message}`
        );
      }

      // Generate a unique file name to avoid collisions
      const timestamp = Date.now();
      const uniqueFileName = `${timestamp}_${fileName}`;
      // Use user-specific path to match Storage rules
      const storagePath = `users/${userId}/${category}/${uniqueFileName}`;

      // Create storage reference with detailed logging
      const app = getApp();
      const storageInstance = getStorage(app);

      const reference = storageInstance.ref(storagePath);

      // Ensure proper file URI format
      let uploadUri = localUri;
      if (Platform.OS === "android" && !localUri.startsWith("file://")) {
        uploadUri = `file://${localUri}`;
      }

      // Verify storage bucket is properly configured
      if (!app.options.storageBucket) {
        throw new Error(
          "Firebase Storage bucket not configured. Check your Firebase configuration."
        );
      }

      if (app.options.storageBucket === "gs://") {
        throw new Error(
          "Firebase Storage bucket is empty. Make sure Storage is enabled in Firebase Console."
        );
      }

      let uploadResult: any;
      try {
        // Method 1: Direct putFile
        const uploadTask = reference.putFile(uploadUri);
        uploadResult = await uploadTask;
      } catch (putFileError: any) {
        console.warn(
          "Method 1 (putFile) failed, trying Method 2 (put with blob):",
          putFileError
        );

        try {
          // Method 2: Read as blob and upload
          const response = await fetch(uploadUri);
          if (!response.ok) {
            throw new Error(
              `Failed to read file: ${response.status} ${response.statusText}`
            );
          }

          const blob = await response.blob();

          const uploadTask = reference.put(blob);
          uploadResult = await uploadTask;
        } catch (blobError: any) {
          console.error("Method 2 (blob) also failed:", blobError);
          throw new Error(
            `Both upload methods failed. putFile: ${putFileError.message}, blob: ${blobError.message}`
          );
        }
      }

      // Get download URL
      const url = await reference.getDownloadURL();

      // Get file metadata
      let metadata: any;
      try {
        metadata = await reference.getMetadata();
      } catch (metadataError: any) {
        console.warn("Failed to get metadata (non-critical):", metadataError);
        metadata = { size: fileInfo.size || 0 };
      }

      return {
        url,
        path: storagePath,
        size: metadata.size || 0,
      };
    } catch (error: any) {
      console.error("Firebase Storage upload failed:", error);
      console.error("Error details:", {
        message: error?.message || "Unknown error",
        code: error?.code || "NO_CODE",
        stack: error?.stack || "No stack trace",
      });

      // Re-throw the error so we can see what's going wrong
      throw new Error(
        `Firebase Storage upload failed: ${error?.message || error}`
      );
    }
  }

  /**
   * Upload an image with optional thumbnail generation
   * @param userId - The user ID
   * @param category - The category of file (pets, records, etc.)
   * @param fileName - The desired file name
   * @param localUri - The local file URI
   * @param generateThumbnail - Whether to generate a thumbnail
   * @returns Upload result with download URLs
   */
  async uploadImage(
    userId: string,
    category: string,
    fileName: string,
    localUri: string,
    generateThumbnail: boolean = false
  ): Promise<{ full: UploadResult; thumbnail?: UploadResult }> {
    // Upload the full image
    const fullResult = await this.uploadFile(
      userId,
      category,
      fileName,
      localUri
    );

    // Note: Thumbnail generation would typically be done server-side using Cloud Functions
    // For now, we'll just return the full image result
    return { full: fullResult };
  }

  /**
   * Download a file from Firebase Storage
   * @param storagePath - The storage path of the file
   * @returns Local file URI
   */
  async downloadFile(storagePath: string): Promise<string> {
    try {
      const app = getApp();
      const storageInstance = getStorage(app);
      const reference = storageInstance.ref(storagePath);
      const url = await reference.getDownloadURL();

      // Create local file path
      const fileName = storagePath.split("/").pop() || "download";
      const localUri = `${FileSystem.documentDirectory}${fileName}`;

      // Download file
      const downloadResult = await FileSystem.downloadAsync(url, localUri);

      if (downloadResult.status !== 200) {
        throw new Error("Failed to download file");
      }

      return downloadResult.uri;
    } catch (error) {
      console.error("Failed to download file:", error);
      throw error;
    }
  }

  /**
   * Extract storage path from Firebase Storage URL
   * @param url - The Firebase Storage download URL
   * @returns The storage path, or null if not a Firebase Storage URL
   */
  private extractStoragePathFromUrl(url: string): string | null {
    try {
      // Firebase Storage URLs have this format:
      // https://firebasestorage.googleapis.com/v0/b/{bucket}/o/{path}?alt=media&token={token}
      const urlObj = new URL(url);

      if (!urlObj.hostname.includes("firebasestorage.googleapis.com")) {
        return null;
      }

      // Extract the path part after /o/
      const pathMatch = urlObj.pathname.match(/\/o\/(.+)/);
      if (!pathMatch) {
        return null;
      }

      // Decode the path (Firebase encodes path segments)
      return decodeURIComponent(pathMatch[1]);
    } catch (error) {
      console.warn("Failed to extract storage path from URL:", error);
      return null;
    }
  }

  /**
   * Delete a file from Firebase Storage
   * @param pathOrUrl - The storage path or Firebase Storage URL of the file
   */
  async deleteFile(pathOrUrl: string): Promise<void> {
    try {
      let storagePath = pathOrUrl;

      // If it's a URL, extract the storage path
      if (pathOrUrl.startsWith("https://")) {
        const extractedPath = this.extractStoragePathFromUrl(pathOrUrl);
        if (!extractedPath) {
          throw new Error("Invalid Firebase Storage URL format");
        }
        storagePath = extractedPath;
      }

      const app = getApp();
      const storageInstance = getStorage(app);
      const reference = storageInstance.ref(storagePath);
      await reference.delete();
    } catch (error) {
      console.error("Failed to delete file:", error);
      throw error;
    }
  }

  /**
   * Delete multiple files from Firebase Storage
   * @param storagePaths - Array of storage paths
   */
  async deleteFiles(storagePaths: string[]): Promise<void> {
    const deletePromises = storagePaths.map((path) => this.deleteFile(path));
    await Promise.all(deletePromises);
  }

  /**
   * Get a signed URL for temporary access
   * @param storagePath - The storage path of the file
   * @param expirationMinutes - How long the URL should be valid (default 60 minutes)
   * @returns Signed URL
   */
  async getSignedUrl(
    storagePath: string,
    expirationMinutes: number = 60
  ): Promise<string> {
    try {
      const app = getApp();
      const storageInstance = getStorage(app);
      const reference = storageInstance.ref(storagePath);
      // Firebase Storage URLs from getDownloadURL() are already signed and long-lived
      // For true temporary URLs, you'd need to use Cloud Functions
      return await reference.getDownloadURL();
    } catch (error) {
      console.error("Failed to get signed URL:", error);
      throw error;
    }
  }

  /**
   * Check if a file exists in storage
   * @param storagePath - The storage path of the file
   * @returns Boolean indicating if file exists
   */
  async fileExists(storagePath: string): Promise<boolean> {
    try {
      const app = getApp();
      const storageInstance = getStorage(app);
      const reference = storageInstance.ref(storagePath);
      await reference.getMetadata();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get file metadata
   * @param storagePath - The storage path of the file
   * @returns File metadata
   */
  async getFileMetadata(storagePath: string): Promise<{
    size: number;
    contentType: string;
    updated: Date;
    created: Date;
  }> {
    try {
      const app = getApp();
      const storageInstance = getStorage(app);
      const reference = storageInstance.ref(storagePath);
      const metadata = await reference.getMetadata();

      return {
        size: metadata.size || 0,
        contentType: metadata.contentType || "application/octet-stream",
        updated: new Date(metadata.updated),
        created: new Date(metadata.timeCreated),
      };
    } catch (error) {
      console.error("Failed to get file metadata:", error);
      throw error;
    }
  }
}

export const storageService = StorageService.getInstance();
