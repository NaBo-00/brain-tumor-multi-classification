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
// File: client/src/pages/NotFoundPage.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Branded 404 fallback page for unmatched client-side routes
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiGrid } from 'react-icons/fi';
import Badge from 'components/common/Badge';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <div className="not-found">
      <section className="not-found__card" aria-labelledby="not-found-heading">
        <div className="not-found__backdrop" aria-hidden="true">
          <img src="/logo512.png" alt="" className="not-found__backdrop-img" />
        </div>

        <div className="not-found__content">
          <Badge tone="warning" dot>
            Error 404
          </Badge>

          <p className="not-found__code" aria-hidden="true">
            404
          </p>

          <h1 id="not-found-heading" className="not-found__title">
            Page not found
          </h1>

          <p className="not-found__subtitle">
            The route you opened does not exist or may have moved. Head back to
            the overview or jump straight into the MRI workspace.
          </p>

          <div className="not-found__actions">
            <Link to="/" className="hero-btn hero-btn--primary">
              <FiArrowLeft aria-hidden="true" />
              <span>Back to Overview</span>
            </Link>
            <Link to="/workspace" className="not-found__secondary">
              <FiGrid aria-hidden="true" />
              <span>Open Workspace</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default NotFoundPage;
