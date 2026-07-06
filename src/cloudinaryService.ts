/**
 * Cloudinary Service for image uploads in Hawlet Collection.
 * Supports dynamic configuration via localStorage (configurable in the Admin Settings tab)
 * or environment variables.
 */

export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
  apiKey?: string;
  apiSecret?: string;
}

// Default credentials provided by the user
const DEFAULT_CLOUD_NAME = "wsmfiodu";
const DEFAULT_UPLOAD_PRESET = "ml_default";
const DEFAULT_API_KEY = "519148224756778";
const DEFAULT_API_SECRET = "aDFsCMbERz-MevSguHZUKnJ4QzQ";

// Dynamic in-memory configuration cache
let activeCloudinaryConfig: CloudinaryConfig | null = null;

export function setActiveCloudinaryConfig(config: CloudinaryConfig): void {
  activeCloudinaryConfig = config;
}

/**
 * Gets the current Cloudinary configuration from in-memory cache, localStorage, or defaults.
 */
export function getCloudinaryConfig(): CloudinaryConfig {
  if (activeCloudinaryConfig && activeCloudinaryConfig.cloudName) {
    return {
      cloudName: activeCloudinaryConfig.cloudName,
      uploadPreset: activeCloudinaryConfig.uploadPreset || DEFAULT_UPLOAD_PRESET,
      apiKey: activeCloudinaryConfig.apiKey || DEFAULT_API_KEY,
      apiSecret: activeCloudinaryConfig.apiSecret || DEFAULT_API_SECRET,
    };
  }

  try {
    const stored = localStorage.getItem("hawlet_cloudinary_config");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.cloudName) {
        return {
          cloudName: parsed.cloudName,
          uploadPreset: parsed.uploadPreset || DEFAULT_UPLOAD_PRESET,
          apiKey: parsed.apiKey || DEFAULT_API_KEY,
          apiSecret: parsed.apiSecret || DEFAULT_API_SECRET,
        };
      }
    }
  } catch (_) {}

  const metaEnv = (import.meta as any).env || {};
  return {
    cloudName: metaEnv.VITE_CLOUDINARY_CLOUD_NAME || DEFAULT_CLOUD_NAME,
    uploadPreset: metaEnv.VITE_CLOUDINARY_UPLOAD_PRESET || DEFAULT_UPLOAD_PRESET,
    apiKey: metaEnv.VITE_CLOUDINARY_API_KEY || DEFAULT_API_KEY,
    apiSecret: metaEnv.VITE_CLOUDINARY_API_SECRET || DEFAULT_API_SECRET,
  };
}

/**
 * Saves Cloudinary configuration to localStorage for persistence.
 */
export function saveCloudinaryConfig(config: CloudinaryConfig): void {
  localStorage.setItem("hawlet_cloudinary_config", JSON.stringify(config));
}

/**
 * Generates a SHA-1 hash of the given input string using standard Web Crypto API.
 */
async function sha1(str: string): Promise<string> {
  const utf8 = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-1", utf8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Compresses an image file using an HTML5 Canvas, returning a small, fast JPEG Data URL.
 */
export async function compressImage(file: File, maxWidth = 1000, maxHeight = 1000, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.FileReader || !window.HTMLCanvasElement) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Failed to read file"));
      };
      reader.onerror = () => reject(new Error("FileReader error"));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(dataUrl);
        } catch (e) {
          console.warn("Canvas compression failed, falling back to raw data URL:", e);
          resolve(event.target?.result as string);
        }
      };
      img.onerror = () => {
        console.warn("Image load failed for compression, falling back to raw reader");
        const fallbackReader = new FileReader();
        fallbackReader.onloadend = () => {
          if (typeof fallbackReader.result === "string") resolve(fallbackReader.result);
          else reject(new Error("Failed to read file"));
        };
        fallbackReader.readAsDataURL(file);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error("File read error"));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a file to Cloudinary and returns the secure URL.
 * Fallbacks gracefully if the network is offline or credentials are not configured.
 */
export async function uploadImageToCloudinary(file: File): Promise<string> {
  const { cloudName, uploadPreset, apiKey, apiSecret } = getCloudinaryConfig();

  // Validate file
  if (!file) {
    throw new Error("No file selected for upload.");
  }

  let compressedBase64: string;
  try {
    // Pre-compress the image to extremely lightweight size
    compressedBase64 = await compressImage(file, 1000, 1000, 0.7);
  } catch (compressError) {
    console.warn("Compression failed, reading raw file:", compressError);
    compressedBase64 = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onloadend = () => {
        if (typeof r.result === "string") resolve(r.result);
        else reject(new Error("FileReader raw failed"));
      };
      r.onerror = () => reject(new Error("FileReader error"));
      r.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append("file", compressedBase64); // Cloudinary accepts Base64 data URLs perfectly

  try {
    if (apiKey && apiSecret) {
      // Direct Signed Upload - requires no preset and works out of the box!
      const timestamp = Math.round(new Date().getTime() / 1000).toString();
      const stringToSign = `timestamp=${timestamp}${apiSecret}`;
      const signature = await sha1(stringToSign);

      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
    } else {
      // Unsigned Upload fallback
      formData.append("upload_preset", uploadPreset);
    }

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || "Cloudinary upload failed.");
    }

    const data = await response.json();
    if (data.secure_url) {
      return data.secure_url;
    } else {
      throw new Error("Invalid response format from Cloudinary.");
    }
  } catch (error: any) {
    console.warn("Cloudinary direct upload failed, returning pre-compressed base64 data URL for database safety:", error);
    return compressedBase64;
  }
}
