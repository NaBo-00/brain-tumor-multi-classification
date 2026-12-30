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
// File: client/src/pages/WorkspacePage.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Pure input-to-output MRI classification workspace with keyboard queue navigation
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React, { useEffect } from 'react';
import { FiAlertCircle, FiClock, FiRefreshCw, FiX } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import ScanQueuePanel from 'components/workspace/ScanQueuePanel';
import ResultViewer from 'components/workspace/ResultViewer';
import { useClassification } from 'features/classification/hooks/useClassification';
import './WorkspacePage.css';

function WorkspacePage() {
  const {
    scans,
    selectedScan,
    selectedId,
    setSelectedId,
    selectAdjacentScan,
    selectedModel,
    setSelectedModel,
    availableModels,
    errors,
    dismissErrors,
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
  } = useClassification();

  // Keyboard navigation (ArrowLeft/ArrowUp = previous, ArrowRight/ArrowDown = next)
  useEffect(() => {
    if (scans.length <= 1) return;

    const handleKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        selectAdjacentScan(1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        selectAdjacentScan(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scans.length, selectAdjacentScan]);

  return (
    <div className="workspace-page">
      {/* Subtle faded logo backdrop */}
      <div className="workspace-backdrop" aria-hidden="true">
        <img src="/logo512.png" alt="" className="workspace-backdrop__img" />
      </div>

      <div className="workspace-page__inner">
        <header className="workspace-header">
          <div>
            <h1 className="workspace-header__title">Classification Workspace</h1>
            <p className="workspace-header__subtitle">
              Upload MRI scans on the left, run prediction, and inspect contour
              outputs immediately. No data is persisted on any server.
            </p>
          </div>

          <div className="workspace-status">
            <Badge
              tone={
                backendStatus.state === 'online'
                  ? 'success'
                  : backendStatus.state === 'waking'
                  ? 'accent'
                  : backendStatus.state === 'checking'
                  ? 'neutral'
                  : 'warning'
              }
              dot={backendStatus.state !== 'checking'}
            >
              {backendStatus.state === 'checking' && 'Checking API...'}
              {backendStatus.state === 'waking' &&
                `Waking up API (${backendStatus.elapsedSeconds}s)...`}
              {backendStatus.state === 'online' && 'API Online'}
              {backendStatus.state === 'offline' && 'API Offline'}
            </Badge>
            <button
              type="button"
              className="workspace-status__refresh"
              onClick={refreshBackendStatus}
              title="Re-check Flask API connection"
              aria-label="Re-check backend API connection"
            >
              <FiRefreshCw aria-hidden="true" />
            </button>
          </div>
        </header>

        {backendStatus.state === 'waking' && (
          <div className="alert alert--info" role="status">
            <FiClock aria-hidden="true" />
            <span>
              The free inference server sleeps after inactivity and is waking up
              automatically (usually 30–60 s). You can already upload your MRI
              scans while it starts.
            </span>
          </div>
        )}

        {(errors.length > 0 || apiError || storageNotice) && (
          <div className="workspace-alerts" role="alert">
            {apiError && (
              <div className="alert alert--danger">
                <FiAlertCircle aria-hidden="true" />
                <span>{apiError}</span>
              </div>
            )}

            {storageNotice && (
              <div className="alert alert--warning">
                <FiAlertCircle aria-hidden="true" />
                <span>{storageNotice}</span>
              </div>
            )}

            {errors.length > 0 && (
              <div className="alert alert--warning">
                <FiAlertCircle aria-hidden="true" />
                <div className="alert__list">
                  {errors.map((err, index) => (
                    <span key={index}>{err}</span>
                  ))}
                </div>
                <button
                  type="button"
                  className="alert__close"
                  onClick={dismissErrors}
                  aria-label="Dismiss file validation warnings"
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="workspace-grid">
          <ScanQueuePanel
            scans={scans}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onRemove={removeScan}
            onAddFiles={addFiles}
            onClassify={runClassification}
            onClear={clearSession}
            onExportJson={exportSessionJson}
            onExportCsv={exportSessionCsv}
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            availableModels={availableModels}
            isClassifying={isClassifying}
            summary={summary}
          />

          <ResultViewer
            scan={selectedScan}
            onAddFiles={addFiles}
            onLoadSamples={loadSampleScans}
            isClassifying={isClassifying}
            isLoadingSamples={isLoadingSamples}
          />
        </div>
      </div>
    </div>
  );
}

export default WorkspacePage;
