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
// File: client/src/components/workspace/ResultViewer.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Focused inspection pane for original MRI scans and highlighted tumor contours
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React, { useEffect, useState } from 'react';
import { FiDownload, FiImage, FiLayers, FiZap } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import Button from 'components/common/Button';
import { getModelShortLabel } from 'features/classification/constants/models';
import { getTumorClassMeta } from 'features/classification/constants/tumorClasses';
import { formatFileSize } from 'features/classification/utils/fileValidation';
import UploadDropzone from './UploadDropzone';
import './ResultViewer.css';

function ResultViewer({
  scan,
  onAddFiles,
  onLoadSamples,
  isClassifying,
  isLoadingSamples,
}) {
  const [viewMode, setViewMode] = useState('compare'); // original | contour | compare

  const hasHighlight =
    scan?.status === 'done' &&
    scan?.result !== 'No Tumor' &&
    Boolean(scan?.highlightedImage);

  useEffect(() => {
    if (hasHighlight) {
      setViewMode('compare');
    } else {
      setViewMode('original');
    }
  }, [scan?.id, hasHighlight]);

  const handleDownloadHighlight = () => {
    if (!scan?.highlightedImage) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${scan.highlightedImage}`;
    link.download = `highlighted-${scan.name.replace(/\.[^/.]+$/, '')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (!scan) {
    return (
      <section className="viewer viewer--empty" aria-label="Result viewer">
        <div className="viewer__empty-card">
          <div className="viewer__empty-icon">
            <FiLayers aria-hidden="true" />
          </div>
          <h2 className="viewer__empty-title">Ready for MRI analysis</h2>
          <p className="viewer__empty-text">
            Upload one or more brain MRI scans to run multi-class prediction and
            inspect contour highlights. Nothing is stored or sent to a database.
          </p>
          <UploadDropzone
            onFilesSelected={onAddFiles}
            disabled={isClassifying || isLoadingSamples}
          />
          {onLoadSamples && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onLoadSamples}
              disabled={isClassifying || isLoadingSamples}
            >
              <FiZap aria-hidden="true" />
              {isLoadingSamples ? 'Loading sample scans...' : 'Load 3 sample MRI scans'}
            </Button>
          )}
        </div>
      </section>
    );
  }

  const meta = scan.status === 'done' ? getTumorClassMeta(scan.result) : null;
  const probabilities = scan.probabilities
    ? Object.entries(scan.probabilities).sort((a, b) => b[1] - a[1])
    : null;

  return (
    <section className="viewer" aria-label="Result viewer">
      <div className="viewer__toolbar">
        <div className="viewer__file-info">
          <h2 className="viewer__file-name">{scan.name}</h2>
          <span className="viewer__file-meta">
            {formatFileSize(scan.size)} • {scan.type || 'image'}
          </span>
        </div>

        <div className="viewer__controls">
          {hasHighlight && (
            <div className="segmented" role="group" aria-label="Image view mode">
              <button
                type="button"
                className={`segmented__btn${
                  viewMode === 'original' ? ' segmented__btn--active' : ''
                }`}
                onClick={() => setViewMode('original')}
              >
                Original
              </button>
              <button
                type="button"
                className={`segmented__btn${
                  viewMode === 'contour' ? ' segmented__btn--active' : ''
                }`}
                onClick={() => setViewMode('contour')}
              >
                Contour
              </button>
              <button
                type="button"
                className={`segmented__btn${
                  viewMode === 'compare' ? ' segmented__btn--active' : ''
                }`}
                onClick={() => setViewMode('compare')}
              >
                Compare
              </button>
            </div>
          )}

          {hasHighlight && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadHighlight}
            >
              <FiDownload aria-hidden="true" />
              PNG
            </Button>
          )}
        </div>
      </div>

      <div
        className={`viewer__canvas${
          viewMode === 'compare' && hasHighlight ? ' viewer__canvas--split' : ''
        }`}
      >
        {(viewMode === 'original' || viewMode === 'compare' || !hasHighlight) && (
          <figure className="scan-frame">
            <img
              src={scan.previewUrl}
              alt={`Original MRI scan ${scan.name}`}
              className="scan-frame__img"
            />
            <figcaption className="scan-frame__caption">
              <FiImage aria-hidden="true" />
              Original Input
            </figcaption>
          </figure>
        )}

        {hasHighlight && (viewMode === 'contour' || viewMode === 'compare') && (
          <figure className="scan-frame scan-frame--highlight">
            <img
              src={`data:image/png;base64,${scan.highlightedImage}`}
              alt={`Contour highlighted MRI scan ${scan.name}`}
              className="scan-frame__img"
            />
            <figcaption className="scan-frame__caption">
              <FiLayers aria-hidden="true" />
              Highlighted Contour
            </figcaption>
          </figure>
        )}
      </div>

      <div className="viewer__details">
        <div className="viewer__prediction-row">
          <div>
            <span className="viewer__label">Classification Output</span>
            <h3 className="viewer__result-title">
              {scan.status === 'ready' && 'Awaiting classification'}
              {scan.status === 'classifying' && 'Running inference model...'}
              {scan.status === 'error' && 'Analysis failed'}
              {scan.status === 'done' && scan.result}
            </h3>
          </div>

          <div className="viewer__prediction-badges">
            {scan.status === 'done' && meta && (
              <Badge tone={meta.tone} dot>
                {meta.label}
              </Badge>
            )}
            {scan.status === 'done' && typeof scan.confidence === 'number' && (
              <Badge tone="accent">
                {(scan.confidence * 100).toFixed(1)}% confidence
              </Badge>
            )}
            {scan.status === 'done' && scan.modelUsed && (
              <Badge tone="neutral">{getModelShortLabel(scan.modelUsed)}</Badge>
            )}
            {scan.status === 'ready' && <Badge tone="neutral">Ready</Badge>}
            {scan.status === 'classifying' && (
              <Badge tone="accent" dot>
                Processing
              </Badge>
            )}
            {scan.status === 'error' && <Badge tone="danger">Error</Badge>}
          </div>
        </div>

        {scan.status === 'done' && meta && (
          <p className="viewer__summary">{meta.summary}</p>
        )}

        {probabilities && (
          <div className="prob-grid">
            {probabilities.map(([label, score]) => {
              const classMeta = getTumorClassMeta(label);
              const pct = Math.max(0, Math.min(100, score * 100));
              return (
                <div key={label} className="prob-row">
                  <div className="prob-row__head">
                    <span>{label}</span>
                    <span className="prob-row__pct">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="prob-bar">
                    <div
                      className={`prob-bar__fill prob-bar__fill--${classMeta.tone}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default ResultViewer;
