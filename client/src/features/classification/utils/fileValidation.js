//------------------------------------------------------------------------------------------------------------------
//     _   __      ____           _____            __                          | Copyright (c) 2026
//    / | / /___ _/ __ )____     / ___/__  _______/ /____  ____ ___  _____     | NaBo Systems
//   /  |/ / __ `/ __  / __ \    \__ \/ / / / ___/ __/ _ \/ __ `__ \/ ___/     | Licensed under the MIT License
//  / /|  / /_/ / /_/ / /_/ /   ___/ / /_/ (__  ) /_/  __/ / / / / (__  )      |-----------------------------------
// /_/ |_/\__,_/_____/\____/   /____/\__, /____/\__/\___/_/ /_/ /_/____/       | See LICENSE file in the project
//                                  /____/                                     | root for full license
//                                                                             | NaBo Systems
// -----------------------------------------------------------------------------------------------------------------
//
// File: client/src/features/classification/utils/fileValidation.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Validation, data-URL conversion, and 5 MB session quota utilities
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

export const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];
export const ACCEPTED_EXTENSIONS = '.png,.jpg,.jpeg';
export const MAX_SESSION_BYTES = 5 * 1024 * 1024; // 5 MB total per tab session

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function validateImageFiles(fileList, currentSessionBytes = 0) {
  const files = Array.from(fileList || []);
  const valid = [];
  const errors = [];
  let runningBytes = currentSessionBytes;

  files.forEach((file) => {
    const isValidType =
      ACCEPTED_MIME_TYPES.includes(file.type) ||
      /\.(png|jpe?g)$/i.test(file.name);

    if (!isValidType) {
      errors.push(
        `"${file.name}" was skipped — only PNG or JPG MRI images are supported.`
      );
      return;
    }

    if (runningBytes + file.size > MAX_SESSION_BYTES) {
      errors.push(
        `"${file.name}" exceeds the ${formatFileSize(
          MAX_SESSION_BYTES
        )} session limit (${formatFileSize(
          Math.max(0, MAX_SESSION_BYTES - runningBytes)
        )} remaining).`
      );
      return;
    }

    runningBytes += file.size;
    valid.push(file);
  });

  return { valid, errors };
}

export function createScanId(file, index = 0) {
  return `${file.name}-${file.size}-${file.lastModified}-${index}-${Date.now()}`;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function dataUrlToFile(dataUrl, fileName, mimeType) {
  const parts = dataUrl.split(',');
  const header = parts[0] || '';
  const base64 = parts[1] || '';
  const inferredMime =
    mimeType || header.match(/:(.*?);/)?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const length = binary.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], fileName, { type: inferredMime });
}
