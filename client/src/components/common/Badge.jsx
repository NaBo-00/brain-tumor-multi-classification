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
// File: client/src/components/common/Badge.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Compact status and tumor classification badge component
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React from 'react';
import './Badge.css';

function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  const classes = ['badge', `badge--${tone}`, className].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Badge;
