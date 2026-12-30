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
// File: client/src/config/appConfig.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Single source of truth for application metadata, version, and copyright year
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import packageInfo from '../../package.json';

const parsedYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: 'BT Classifier',
  brand: 'NaBo Systems',
  // Version is read directly from client/package.json (single place to update)
  version: packageInfo.version || '1.0.0',
  copyrightYear: Number.isInteger(parsedYear) && parsedYear > 0 ? parsedYear : 2027,
  repoUrl: 'https://github.com/NaBo-00/brain-tumor-multi-classification',
};
