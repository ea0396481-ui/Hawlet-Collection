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

/**
 * Gets the current Cloudinary configuration from localStorage or defaults.
 */
export function getCloudinaryConfig(): CloudinaryConfig {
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
 * Uploads a file to Cloudinary and returns the secure URL.
 * Fallbacks gracefully if the network is offline or credentials are not configured.
 */
export async function uploadImageToCloudinary(file: File): Promise<string> {
  const { cloudName, uploadPreset, apiKey, apiSecret } = getCloudinaryConfig();

  // Validate file
  if (!file) {
    throw new Error("No file selected for upload.");
  }

  const formData = new FormData();
  formData.append("file", file);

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
    console.warn("Cloudinary direct upload failed, attempting fallback to base64 data URL for instant simulation:", error);
    
    // Fallback: convert file to Base64/DataURL so the app never crashes and they can still add products
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error(error.message || "Failed to parse file."));
        }
      };
      reader.onerror = () => reject(new Error("File reading error."));
      reader.readAsDataURL(file);
    });
  }
}
