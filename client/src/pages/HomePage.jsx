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
// File: client/src/pages/HomePage.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Evernote-inspired overview page featuring a subtle faded logo backdrop
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiLayers, FiShield } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import { checkBackendHealth } from 'features/classification/api/classifyApi';
import { TUMOR_CLASSES } from 'features/classification/constants/tumorClasses';
import './HomePage.css';

function HomePage() {
  // Silently pre-warm the free-tier backend while the user reads the overview
  useEffect(() => {
    const controller = new AbortController();
    checkBackendHealth(controller.signal).catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="home">
      <section className="hero-frame" aria-labelledby="hero-heading">
        {/* Subtle faded logo backdrop */}
        <div className="hero-backdrop" aria-hidden="true">
          <img src="/logo512.png" alt="" className="hero-backdrop__img" />
        </div>

        <div className="hero-content">
          <Badge tone="accent" dot>
            Pure Input → Output • Zero Storage
          </Badge>

          <h1 id="hero-heading" className="hero-title">
            MRI insight,
            <br />
            instant and clear
          </h1>

          <p className="hero-subtitle">
            Upload brain MRI scans, run multi-class tumor classification, and
            inspect highlighted contours in one clean workspace — with no
            database, no accounts, and nothing saved.
          </p>

          <div className="hero-actions">
            <Link to="/workspace" className="hero-btn hero-btn--primary">
              <span>Launch Workspace</span>
              <FiArrowRight aria-hidden="true" />
            </Link>
            <Link to="/classes" className="hero-sublink">
              Explore supported classes
            </Link>
          </div>
        </div>

        {/* Subtle Evernote-style floating preview stack */}
        <div className="hero-preview" aria-hidden="true">
          <div className="preview-float preview-float--left">
            <div className="preview-float__label">Model Classes</div>
            <ul className="preview-list">
              {TUMOR_CLASSES.map((item) => (
                <li key={item.id} className="preview-list__item">
                  <span className={`preview-dot preview-dot--${item.tone}`} />
                  <span>{item.shortLabel}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="preview-window">
            <div className="preview-window__bar">
              <span className="preview-window__crumb">
                Session / MRI Analysis / scan_01.jpg
              </span>
              <Badge tone="success" dot>
                In-Memory Only
              </Badge>
            </div>
            <div className="preview-window__body">
              <div className="preview-window__text">
                <span className="preview-window__eyebrow">
                  Pipeline Snapshot
                </span>
                <h3>Contour & Classification</h3>
                <p>
                  Every uploaded MRI scan is resized, evaluated against the
                  4-class model, and returned with optional contour overlay in
                  the same session.
                </p>
              </div>
              <div className="preview-window__thumb">
                <img src="/logo512.png" alt="" />
              </div>
            </div>
          </div>

          <div className="preview-float preview-float--right">
            <div className="preview-status">
              <FiCheckCircle aria-hidden="true" />
              <span>Multi-file queue</span>
            </div>
            <div className="preview-status">
              <FiLayers aria-hidden="true" />
              <span>Contour compare</span>
            </div>
            <div className="preview-status">
              <FiShield aria-hidden="true" />
              <span>No persistence</span>
            </div>
          </div>
        </div>
      </section>

      <section className="pillars" aria-label="Core principles">
        <article className="pillar-card">
          <h3>Multi-Scan Input</h3>
          <p>
            Drop multiple PNG or JPG MRI slices at once and step through every
            prediction inside a calm split-pane workspace.
          </p>
        </article>
        <article className="pillar-card">
          <h3>Contour Highlights</h3>
          <p>
            Switch cleanly between original MRI input, highlighted tumor border,
            and side-by-side comparison — then export PNG or JSON.
          </p>
        </article>
        <article className="pillar-card">
          <h3>Zero Storage Design</h3>
          <p>
            Built strictly as an input-to-output tool. Closing or clearing the
            session immediately releases every image from browser memory.
          </p>
        </article>
      </section>
    </div>
  );
}

export default HomePage;
