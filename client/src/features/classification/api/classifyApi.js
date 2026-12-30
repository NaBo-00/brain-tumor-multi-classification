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
// File: client/src/features/classification/api/classifyApi.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: API client for Flask MRI classification, model selection, and health endpoints
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

const RAW_BASE_URL = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

function buildUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (API_BASE_URL) {
    return `${API_BASE_URL}${normalizedPath}`;
  }
  return `/api${normalizedPath}`;
}

export async function checkBackendHealth(signal) {
  try {
    const response = await fetch(buildUrl('/health'), {
      method: 'GET',
      signal,
    });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return { online: false, status: response.status, availableModels: [] };
    }
    const data = await response.json().catch(() => null);
    if (!data || data.status !== 'ok') {
      return { online: false, status: response.status, availableModels: [] };
    }
    return {
      online: true,
      status: response.status,
      model: data.model || null,
      availableModels: Array.isArray(data.available_models)
        ? data.available_models
        : [],
      classes: data.classes || null,
    };
  } catch {
    return { online: false, status: 0, availableModels: [] };
  }
}

export async function classifyScans(files, modelName) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('image', file);
  });
  if (modelName) {
    formData.append('model', modelName);
  }

  const response = await fetch(buildUrl('/classify'), {
    method: 'POST',
    body: formData,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const message =
      payload?.error ||
      `Classification request failed (HTTP ${response.status}). Make sure the Flask backend is running.`;
    throw new Error(message);
  }

  if (!Array.isArray(payload)) {
    throw new Error('Unexpected response format received from the backend.');
  }

  return payload;
}
