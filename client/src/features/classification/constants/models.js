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
// File: client/src/features/classification/constants/models.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Model metadata, measured benchmark labels, and selection reasoning
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

export const MODEL_META = {
  'bt-model1.h5': {
    id: 'bt-model1.h5',
    tier: 'Balanced',
    architecture: 'Deep CNN (24 layers)',
    label: 'Balanced · Deep CNN (51 MB • 88.4%)',
    shortLabel: 'Balanced · Deep CNN',
    sizeMb: 51.0,
    accuracyPct: 88.4,
    inferMs: 3.3,
    note: 'Default model: highest overall accuracy (38/43) and smallest footprint.',
  },
  'bt-model3.h5': {
    id: 'bt-model3.h5',
    tier: 'Robust',
    architecture: 'EfficientNetB0 (242 layers)',
    label: 'Robust · EfficientNetB0 (62 MB • 86.0%)',
    shortLabel: 'Robust · EfficientNetB0',
    sizeMb: 62.2,
    accuracyPct: 86.0,
    inferMs: 17.1,
    note: 'Strongest on difficult false-set scans (17/19 = 89.5%).',
  },
  'bt-model2.h5': {
    id: 'bt-model2.h5',
    tier: 'Fast',
    architecture: 'Shallow CNN (11 layers)',
    label: 'Fast · Shallow CNN (486 MB • 86.0%)',
    shortLabel: 'Fast · Shallow CNN',
    sizeMb: 486.3,
    accuracyPct: 86.0,
    inferMs: 1.8,
    note: 'Fastest CPU inference (1.8 ms/image), but ~10× larger due to Flatten → Dense(512).',
  },
};

export function getModelLabel(modelName) {
  return MODEL_META[modelName]?.label || modelName;
}

export function getModelShortLabel(modelName) {
  return MODEL_META[modelName]?.shortLabel || modelName;
}

export function getModelNote(modelName) {
  return MODEL_META[modelName]?.note || '';
}
