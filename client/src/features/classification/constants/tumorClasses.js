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
// File: client/src/features/classification/constants/tumorClasses.js
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Definitions and display metadata for supported MRI tumor classes
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

export const TUMOR_CLASSES = [
  {
    id: 'glioma',
    label: 'Glioma Tumor',
    shortLabel: 'Glioma',
    tone: 'danger',
    summary:
      'Originates in glial cells surrounding neurons. Often presents with irregular margins across cerebral hemispheres.',
    characteristic: 'Diffuse or irregular borders inside brain parenchyma',
  },
  {
    id: 'meningioma',
    label: 'Meningioma Tumor',
    shortLabel: 'Meningioma',
    tone: 'warning',
    summary:
      'Develops from the meninges covering the brain and spinal cord. Typically well-circumscribed and brighter on contrast scans.',
    characteristic: 'Clearly bounded mass near the outer membrane layer',
  },
  {
    id: 'pituitary',
    label: 'Pituitary Tumor',
    shortLabel: 'Pituitary',
    tone: 'accent',
    summary:
      'Occurs in the pituitary gland at the base of the brain. Usually localized around the sellar region.',
    characteristic: 'Compact central lesion near the skull base',
  },
  {
    id: 'no_tumor',
    label: 'No Tumor',
    shortLabel: 'No Tumor',
    tone: 'success',
    summary:
      'No tumor signature detected by the model in this MRI slice. Contour highlighting is omitted for negative predictions.',
    characteristic: 'Symmetric tissue profile with no flagged mass',
  },
];

export const TUMOR_CLASS_BY_LABEL = TUMOR_CLASSES.reduce((acc, item) => {
  acc[item.label] = item;
  return acc;
}, {});

export function getTumorClassMeta(label) {
  return (
    TUMOR_CLASS_BY_LABEL[label] || {
      id: 'unknown',
      label: label || 'Pending',
      shortLabel: label || 'Pending',
      tone: 'accent',
      summary: 'Awaiting classification result from the inference backend.',
      characteristic: 'Upload and run analysis to generate prediction',
    }
  );
}
