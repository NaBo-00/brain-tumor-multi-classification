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
// File: client/src/components/layout/Navbar.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Clean Evernote-inspired top navigation bar with responsive mobile menu
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa6';
import { FiMenu, FiX } from 'react-icons/fi';
import { APP_CONFIG } from 'config/appConfig';
import './Navbar.css';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu automatically when navigating
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link className="navbar__brand" to="/">
          <img
            src="/logo512.png"
            alt={`${APP_CONFIG.name} Logo`}
            className="navbar__logo"
          />
          <span className="navbar__brand-text">
            {APP_CONFIG.name}
            <span className="navbar__brand-sub">{APP_CONFIG.brand}</span>
          </span>
        </Link>

        <nav className="navbar__nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link${isActive ? ' navbar__link--active' : ''}`
            }
          >
            Overview
          </NavLink>
          <NavLink
            to="/classes"
            className={({ isActive }) =>
              `navbar__link${isActive ? ' navbar__link--active' : ''}`
            }
          >
            Classes
          </NavLink>
        </nav>

        <div className="navbar__actions">
          <a
            href={APP_CONFIG.repoUrl}
            className="navbar__icon-btn navbar__desktop-only"
            target="_blank"
            rel="noreferrer"
          >
            <FaGithub aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <Link to="/workspace" className="navbar__cta navbar__desktop-only">
            Open Workspace
          </Link>

          <button
            type="button"
            className="navbar__menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          className="navbar__mobile-panel"
          aria-label="Mobile navigation"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
            }
          >
            Overview
          </NavLink>
          <NavLink
            to="/classes"
            className={({ isActive }) =>
              `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
            }
          >
            Classes
          </NavLink>
          <a
            href={APP_CONFIG.repoUrl}
            className="navbar__mobile-link navbar__mobile-github"
            target="_blank"
            rel="noreferrer"
          >
            <FaGithub aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <Link to="/workspace" className="navbar__mobile-cta">
            Open Workspace
          </Link>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
