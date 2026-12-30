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
// File: client/src/components/workspace/ScanQueuePanel.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Sidebar queue panel displaying uploaded MRI scans, model selector, 5 MB quota, and exports
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React from 'react';
import { FiDownload, FiPlay, FiTrash2, FiX } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import Button from 'components/common/Button';
import {
  getModelLabel,
  getModelNote,
} from 'features/classification/constants/models';
import { getTumorClassMeta } from 'features/classification/constants/tumorClasses';
import { formatFileSize } from 'features/classification/utils/fileValidation';
import UploadDropzone from './UploadDropzone';
import './ScanQueuePanel.css';

function ScanQueuePanel({
  scans,
  selectedId,
  onSelect,
  onRemove,
  onAddFiles,
  onClassify,
  onClear,
  onExportJson,
  onExportCsv,
  selectedModel,
  onModelChange,
  availableModels,
  isClassifying,
  summary,
}) {
  return (
    <aside className="queue-panel" aria-label="Uploaded MRI scans">
      <div className="queue-panel__header">
        <div>
          <h2 className="queue-panel__title">Session Queue</h2>
          <p className="queue-panel__meta">
            {summary.total} {summary.total === 1 ? 'scan' : 'scans'} •{' '}
            {summary.classified} classified
          </p>
        </div>

        {scans.length > 0 && (
          <button
            type="button"
            className="queue-panel__clear"
            onClick={onClear}
            disabled={isClassifying}
            title="Clear current session"
          >
            <FiTrash2 aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="queue-quota" aria-label="Session storage usage">
        <div className="queue-quota__row">
          <span>Session data</span>
          <span className="queue-quota__value">
            {formatFileSize(summary.usedBytes)} / {formatFileSize(summary.maxBytes)}
          </span>
        </div>
        <div className="queue-quota__track">
          <div
            className="queue-quota__fill"
            style={{
              width: `${Math.min(
                100,
                summary.maxBytes > 0
                  ? (summary.usedBytes / summary.maxBytes) * 100
                  : 0
              )}%`,
            }}
          />
        </div>
      </div>

      <div className="queue-model">
        <label htmlFor="model-select" className="queue-model__label">
          Model
        </label>
        <select
          id="model-select"
          className="queue-model__select"
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value)}
          disabled={isClassifying}
          title={getModelNote(selectedModel)}
        >
          {availableModels.map((modelName) => (
            <option key={modelName} value={modelName}>
              {getModelLabel(modelName)}
            </option>
          ))}
        </select>
      </div>
      {getModelNote(selectedModel) && (
        <p className="queue-model__note">{getModelNote(selectedModel)}</p>
      )}

      <UploadDropzone
        compact
        title={scans.length === 0 ? 'Add MRI scans' : 'Add more MRI scans'}
        onFilesSelected={onAddFiles}
        disabled={isClassifying}
      />

      <div className="queue-panel__list">
        {scans.length === 0 ? (
          <p className="queue-panel__empty">
            No scans added yet. Images stay in this tab until you clear or close
            it.
          </p>
        ) : (
          scans.map((scan) => {
            const isSelected = scan.id === selectedId;
            const meta =
              scan.status === 'done' ? getTumorClassMeta(scan.result) : null;

            return (
              <div
                key={scan.id}
                className={`queue-item${isSelected ? ' queue-item--selected' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(scan.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(scan.id);
                  }
                }}
              >
                <img
                  src={scan.previewUrl}
                  alt={scan.name}
                  className="queue-item__thumb"
                />
                <div className="queue-item__body">
                  <div className="queue-item__name" title={scan.name}>
                    {scan.name}
                  </div>
                  <div className="queue-item__sub">
                    <span>{formatFileSize(scan.size)}</span>
                    {scan.status === 'ready' && (
                      <Badge tone="neutral">Ready</Badge>
                    )}
                    {scan.status === 'classifying' && (
                      <Badge tone="accent" dot>
                        Analyzing
                      </Badge>
                    )}
                    {scan.status === 'done' && meta && (
                      <Badge tone={meta.tone} dot>
                        {meta.shortLabel}
                      </Badge>
                    )}
                    {scan.status === 'error' && (
                      <Badge tone="danger">Failed</Badge>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="queue-item__remove"
                  aria-label={`Remove ${scan.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(scan.id);
                  }}
                  disabled={isClassifying}
                >
                  <FiX aria-hidden="true" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {scans.length > 1 && (
        <p className="queue-panel__kbd-hint">
          Tip: use Arrow keys (← / →) to step through scans
        </p>
      )}

      <div className="queue-panel__actions">
        <Button
          variant="primary"
          size="md"
          onClick={onClassify}
          disabled={scans.length === 0 || isClassifying}
          className="queue-panel__primary-btn"
        >
          <FiPlay aria-hidden="true" />
          {isClassifying
            ? 'Classifying scans...'
            : `Classify ${scans.length > 0 ? `(${scans.length})` : ''}`}
        </Button>

        {summary.classified > 0 && (
          <div className="queue-panel__export-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={onExportJson}
              className="queue-panel__export-btn"
            >
              <FiDownload aria-hidden="true" />
              JSON
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={onExportCsv}
              className="queue-panel__export-btn"
            >
              <FiDownload aria-hidden="true" />
              CSV
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}

export default ScanQueuePanel;
