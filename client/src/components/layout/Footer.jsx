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
// File: client/src/components/layout/Footer.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Three-column footer with logo+name left, centered metadata, and nav+GitHub right
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaHeart } from 'react-icons/fa6';
import { APP_CONFIG } from 'config/appConfig';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <Link to="/" className="footer__brand-group">
          <img
            src="/logo512.png"
            alt={`${APP_CONFIG.name} Logo`}
            className="footer__logo"
          />
          <span className="footer__title">{APP_CONFIG.name}</span>
        </Link>

        <div className="footer__center">
          <span className="footer__made">
            Made with{' '}
            <FaHeart className="footer__heart" aria-label="love" /> by{' '}
            <strong className="footer__brand">{APP_CONFIG.brand}</strong>
          </span>
          <span className="footer__divider" aria-hidden="true">
            •
          </span>
          <span className="footer__copyright">
            © {APP_CONFIG.copyrightYear} {APP_CONFIG.brand}
          </span>
          <span className="footer__divider" aria-hidden="true">
            •
          </span>
          <span className="footer__version">v{APP_CONFIG.version}</span>
        </div>

        <div className="footer__links">
          <Link to="/workspace">Workspace</Link>
          <Link to="/classes">Classes</Link>
          <a
            href={APP_CONFIG.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="footer__github"
            aria-label="GitHub repository"
            title="GitHub"
          >
            <FaGithub aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
