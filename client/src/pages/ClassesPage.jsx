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
// File: client/src/pages/ClassesPage.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Reference page describing the four supported MRI classification labels
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import { TUMOR_CLASSES } from 'features/classification/constants/tumorClasses';
import './ClassesPage.css';

function ClassesPage() {
  return (
    <div className="classes-page">
      <header className="classes-header">
        <Badge tone="accent" dot>
          Model Reference
        </Badge>
        <h1>Supported MRI Tumor Classes</h1>
        <p>
          The Keras classification model evaluates resized 150×150 RGB MRI
          slices against four output categories. For positive predictions,
          OpenCV highlights detected boundary contours.
        </p>
      </header>

      <div className="classes-grid">
        {TUMOR_CLASSES.map((item) => (
          <article key={item.id} className="class-card">
            <div className="class-card__head">
              <h2>{item.label}</h2>
              <Badge tone={item.tone} dot>
                {item.shortLabel}
              </Badge>
            </div>
            <p className="class-card__summary">{item.summary}</p>
            <div className="class-card__meta">
              <span className="class-card__meta-label">Typical Pattern</span>
              <span className="class-card__meta-value">
                {item.characteristic}
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className="classes-cta">
        <div>
          <h3>Ready to classify your MRI scans?</h3>
          <p>
            Jump directly into the workspace — no sign-in or storage required.
          </p>
        </div>
        <Link to="/workspace" className="hero-btn hero-btn--primary">
          <span>Open Workspace</span>
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default ClassesPage;
