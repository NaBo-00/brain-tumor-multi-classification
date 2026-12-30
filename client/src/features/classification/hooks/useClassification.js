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
// File: client/src/features/classification/hooks/useClassification.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Tab-scoped sessionStorage hook with model selection, sample scans, and JSON/CSV export
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { checkBackendHealth, classifyScans } from '../api/classifyApi';
import {
  createScanId,
  dataUrlToFile,
  fileToDataUrl,
  MAX_SESSION_BYTES,
  validateImageFiles,
} from '../utils/fileValidation';

const SESSION_STORAGE_KEY = 'nabo.bt-classifier.session.v1';

const DEFAULT_MODELS = ['bt-model1.h5', 'bt-model2.h5', 'bt-model3.h5'];

const SAMPLE_SCANS = [
  { url: '/samples/sample-glioma.jpg', name: 'sample-glioma.jpg' },
  { url: '/samples/sample-meningioma.jpg', name: 'sample-meningioma.jpg' },
  { url: '/samples/sample-no-tumor.jpg', name: 'sample-no-tumor.jpg' },
];

function escapeCsvValue(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function loadSessionFromStorage() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { scans: [], selectedId: null, selectedModel: DEFAULT_MODELS[0] };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.scans)) {
      return { scans: [], selectedId: null, selectedModel: DEFAULT_MODELS[0] };
    }

    const restoredScans = parsed.scans
      .filter((item) => item?.id && item?.previewUrl && item?.name)
      .map((item) => ({
        ...item,
        file: dataUrlToFile(item.previewUrl, item.name, item.type),
        status: item.status === 'classifying' ? 'ready' : item.status || 'ready',
      }));

    return {
      scans: restoredScans,
      selectedId: parsed.selectedId || restoredScans[0]?.id || null,
      selectedModel: parsed.selectedModel || DEFAULT_MODELS[0],
    };
  } catch {
    return { scans: [], selectedId: null, selectedModel: DEFAULT_MODELS[0] };
  }
}

const MAX_WAKEUP_SECONDS = 90;
const WAKEUP_RETRY_MS = 5000;
const WAKEUP_THRESHOLD_MS = 3000;

export function useClassification() {
  const initialSession = useMemo(() => loadSessionFromStorage(), []);

  const [scans, setScans] = useState(initialSession.scans);
  const [selectedId, setSelectedId] = useState(initialSession.selectedId);
  const [selectedModel, setSelectedModel] = useState(initialSession.selectedModel);
  const [availableModels, setAvailableModels] = useState(DEFAULT_MODELS);
  const [errors, setErrors] = useState([]);
  const [apiError, setApiError] = useState(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [isLoadingSamples, setIsLoadingSamples] = useState(false);
  const [storageNotice, setStorageNotice] = useState(null);
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    online: false,
    state: 'checking', // checking | waking | online | offline
    elapsedSeconds: 0,
    model: null,
  });

  const wakeAbortRef = useRef(null);
  const wakeTimersRef = useRef({ retry: null, tick: null, threshold: null });

  const clearWakeTimers = useCallback(() => {
    if (wakeAbortRef.current) {
      wakeAbortRef.current.abort();
      wakeAbortRef.current = null;
    }
    const timers = wakeTimersRef.current;
    if (timers.retry) clearTimeout(timers.retry);
    if (timers.tick) clearInterval(timers.tick);
    if (timers.threshold) clearTimeout(timers.threshold);
    timers.retry = null;
    timers.tick = null;
    timers.threshold = null;
  }, []);

  // Persist current tab session to sessionStorage (survives reload, cleared on tab close)
  useEffect(() => {
    try {
      if (scans.length === 0 && selectedModel === DEFAULT_MODELS[0]) {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        setStorageNotice(null);
        return;
      }

      const serializable = {
        selectedId,
        selectedModel,
        scans: scans.map(({ file, ...rest }) => rest),
      };
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(serializable)
      );
      setStorageNotice(null);
    } catch {
      setStorageNotice(
        'Session cache is full — scans stay active in memory until you close this tab.'
      );
    }
  }, [scans, selectedId, selectedModel]);

  // Check backend reachability with cold-start wake-up polling (up to 90s)
  const refreshBackendStatus = useCallback(() => {
    clearWakeTimers();
    const startedAt = Date.now();

    setBackendStatus((prev) => ({
      ...prev,
      checked: false,
      online: false,
      state: 'checking',
      elapsedSeconds: 0,
    }));

    wakeTimersRef.current.tick = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setBackendStatus((prev) =>
        prev.online || prev.state === 'offline'
          ? prev
          : { ...prev, elapsedSeconds: elapsed }
      );
    }, 1000);

    wakeTimersRef.current.threshold = setTimeout(() => {
      setBackendStatus((prev) =>
        prev.online || prev.state === 'offline'
          ? prev
          : { ...prev, state: 'waking' }
      );
    }, WAKEUP_THRESHOLD_MS);

    const attempt = async () => {
      const controller = new AbortController();
      wakeAbortRef.current = controller;

      const health = await checkBackendHealth(controller.signal);
      if (controller.signal.aborted) return;

      if (health.online) {
        clearWakeTimers();
        if (health.availableModels?.length > 0) {
          setAvailableModels(health.availableModels);
          setSelectedModel((current) =>
            health.availableModels.includes(current)
              ? current
              : health.model || health.availableModels[0]
          );
        }
        setBackendStatus({
          checked: true,
          online: true,
          state: 'online',
          elapsedSeconds: 0,
          model: health.model || null,
        });
        return;
      }

      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      if (elapsedSec >= MAX_WAKEUP_SECONDS) {
        clearWakeTimers();
        setBackendStatus((prev) => ({
          ...prev,
          checked: true,
          online: false,
          state: 'offline',
        }));
        return;
      }

      setBackendStatus((prev) => ({
        ...prev,
        checked: false,
        online: false,
        state: 'waking',
        elapsedSeconds: elapsedSec,
      }));
      wakeTimersRef.current.retry = setTimeout(attempt, WAKEUP_RETRY_MS);
    };

    attempt();
  }, [clearWakeTimers]);

  useEffect(() => {
    refreshBackendStatus();
    return () => clearWakeTimers();
  }, [refreshBackendStatus, clearWakeTimers]);

  const currentBytes = useMemo(
    () => scans.reduce((total, scan) => total + (scan.size || 0), 0),
    [scans]
  );

  const addFiles = useCallback(
    async (fileList) => {
      const { valid, errors: validationErrors } = validateImageFiles(
        fileList,
        currentBytes
      );
      setErrors(validationErrors);
      setApiError(null);

      if (valid.length === 0) return;

      const entries = await Promise.all(
        valid.map(async (file, index) => {
          const previewUrl = await fileToDataUrl(file);
          return {
            id: createScanId(file, index),
            file,
            name: file.name,
            size: file.size,
            type: file.type,
            previewUrl,
            result: null,
            confidence: null,
            probabilities: null,
            highlightedImage: null,
            modelUsed: null,
            status: 'ready', // ready | classifying | done | error
          };
        })
      );

      setScans((prev) => [...prev, ...entries]);
      setSelectedId((prev) => prev || entries[0].id);
    },
    [currentBytes]
  );

  const loadSampleScans = useCallback(async () => {
    if (isLoadingSamples || isClassifying) return;
    setIsLoadingSamples(true);
    setApiError(null);
    setErrors([]);

    try {
      const files = await Promise.all(
        SAMPLE_SCANS.map(async (sample) => {
          const response = await fetch(sample.url);
          if (!response.ok) {
            throw new Error(`Could not load sample "${sample.name}".`);
          }
          const blob = await response.blob();
          return new File([blob], sample.name, { type: blob.type || 'image/jpeg' });
        })
      );
      await addFiles(files);
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : 'Unable to load sample scans.'
      );
    } finally {
      setIsLoadingSamples(false);
    }
  }, [addFiles, isClassifying, isLoadingSamples]);

  const removeScan = useCallback((id) => {
    setScans((prev) => {
      const next = prev.filter((item) => item.id !== id);
      setSelectedId((current) => {
        if (current !== id) return current;
        return next[0]?.id || null;
      });
      return next;
    });
  }, []);

  const clearSession = useCallback(() => {
    setScans([]);
    setSelectedId(null);
    setErrors([]);
    setApiError(null);
    setStorageNotice(null);
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const runClassification = useCallback(async () => {
    if (scans.length === 0 || isClassifying) return;

    setIsClassifying(true);
    setApiError(null);

    const filesToClassify = scans.map(
      (scan) => scan.file || dataUrlToFile(scan.previewUrl, scan.name, scan.type)
    );
    setScans((prev) => prev.map((scan) => ({ ...scan, status: 'classifying' })));

    try {
      const results = await classifyScans(filesToClassify, selectedModel);

      setScans((prev) =>
        prev.map((scan, index) => {
          const match = results[index];
          if (!match) {
            return { ...scan, status: 'error' };
          }
          return {
            ...scan,
            result: match.result,
            confidence:
              typeof match.confidence === 'number' ? match.confidence : null,
            probabilities: match.probabilities || null,
            highlightedImage: match.highlighted_image || null,
            modelUsed: match.model || selectedModel,
            status: 'done',
          };
        })
      );

      setBackendStatus((prev) => ({
        ...prev,
        checked: true,
        online: true,
        state: 'online',
        elapsedSeconds: 0,
        model: selectedModel,
      }));
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the classification backend.'
      );
      setScans((prev) => prev.map((scan) => ({ ...scan, status: 'error' })));
      setBackendStatus((prev) => ({
        ...prev,
        checked: true,
        online: false,
        state: 'offline',
      }));
    } finally {
      setIsClassifying(false);
    }
  }, [isClassifying, scans, selectedModel]);

  const exportSessionJson = useCallback(() => {
    const completed = scans.filter((scan) => scan.status === 'done');
    if (completed.length === 0) return;

    const payload = {
      generator: 'NaBo Systems — BT Classifier',
      exportedAt: new Date().toISOString(),
      storageMode: 'tab-session-only',
      model: selectedModel,
      totalScans: completed.length,
      results: completed.map((scan) => ({
        fileName: scan.name,
        prediction: scan.result,
        confidence: scan.confidence,
        model: scan.modelUsed || selectedModel,
        probabilities: scan.probabilities,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    triggerDownload(blob, 'bt-classifier-report.json');
  }, [scans, selectedModel]);

  const exportSessionCsv = useCallback(() => {
    const completed = scans.filter((scan) => scan.status === 'done');
    if (completed.length === 0) return;

    const header = [
      'file_name',
      'prediction',
      'confidence',
      'model',
      'glioma_prob',
      'meningioma_prob',
      'no_tumor_prob',
      'pituitary_prob',
    ];

    const rows = completed.map((scan) => {
      const probs = scan.probabilities || {};
      return [
        scan.name,
        scan.result,
        typeof scan.confidence === 'number' ? scan.confidence.toFixed(4) : '',
        scan.modelUsed || selectedModel,
        probs['Glioma Tumor'] ?? '',
        probs['Meningioma Tumor'] ?? '',
        probs['No Tumor'] ?? '',
        probs['Pituitary Tumor'] ?? '',
      ]
        .map(escapeCsvValue)
        .join(',');
    });

    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, 'bt-classifier-report.csv');
  }, [scans, selectedModel]);

  const selectAdjacentScan = useCallback(
    (delta) => {
      if (scans.length === 0) return;
      const currentIndex = scans.findIndex((scan) => scan.id === selectedId);
      const startIndex = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex = (startIndex + delta + scans.length) % scans.length;
      setSelectedId(scans[nextIndex].id);
    },
    [scans, selectedId]
  );

  const selectedScan = useMemo(
    () => scans.find((scan) => scan.id === selectedId) || scans[0] || null,
    [scans, selectedId]
  );

  const summary = useMemo(() => {
    const total = scans.length;
    const classified = scans.filter((scan) => scan.status === 'done').length;
    const detected = scans.filter(
      (scan) => scan.status === 'done' && scan.result !== 'No Tumor'
    ).length;
    return {
      total,
      classified,
      detected,
      usedBytes: currentBytes,
      maxBytes: MAX_SESSION_BYTES,
    };
  }, [scans, currentBytes]);

  return {
    scans,
    selectedScan,
    selectedId: selectedScan?.id || null,
    setSelectedId,
    selectAdjacentScan,
    selectedModel,
    setSelectedModel,
    availableModels,
    errors,
    dismissErrors: () => setErrors([]),
    apiError,
    storageNotice,
    isClassifying,
    isLoadingSamples,
    backendStatus,
    refreshBackendStatus,
    addFiles,
    loadSampleScans,
    removeScan,
    clearSession,
    runClassification,
    exportSessionJson,
    exportSessionCsv,
    summary,
  };
}
