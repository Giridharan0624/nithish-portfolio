export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  resourceType: "image" | "video";
  format: string;
  duration?: number;
}

export function isCloudinaryConfigured(): boolean {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim();
  return Boolean(
    cloudName &&
      preset &&
      !cloudName.includes("your_") &&
      !preset.includes("your_")
  );
}

/**
 * Uploads an image or video directly to Cloudinary using an Unsigned Upload Preset.
 * Tracks real-time percentage progress for large video files.
 */
export function uploadToCloudinary(
  file: File,
  options: {
    resourceType: "image" | "video";
    folder?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (
    !cloudName ||
    !uploadPreset ||
    cloudName.includes("your_") ||
    uploadPreset.includes("your_")
  ) {
    return Promise.reject(
      new Error(
        "Cloudinary is not configured yet. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to .env.local."
      )
    );
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${options.resourceType}/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  if (options.folder) {
    formData.append("folder", options.folder);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && options.onProgress) {
        const pct = Math.round((event.loaded / event.total) * 100);
        options.onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve({
            secureUrl: data.secure_url,
            publicId: data.public_id,
            resourceType: options.resourceType,
            format: data.format || "",
            duration: typeof data.duration === "number" ? data.duration : undefined,
          });
        } catch {
          reject(new Error("Unexpected response from Cloudinary."));
        }
      } else {
        try {
          const errData = JSON.parse(xhr.responseText);
          reject(
            new Error(errData?.error?.message || "Cloudinary upload failed.")
          );
        } catch {
          reject(new Error(`Cloudinary upload failed (HTTP ${xhr.status}).`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading to Cloudinary."));
    };

    xhr.send(formData);
  });
}
