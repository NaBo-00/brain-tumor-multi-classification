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
// File: client/src/components/workspace/UploadDropzone.jsx
// Author: Nareg-Niko Boyagian
// Date: 2026-12-30
// Description: Drag-and-drop and click-to-browse MRI image upload zone
//
// Last Edited By: Nareg-Niko Boyagian
// Last Edited Date: 2026-12-30
//
// Copyright NaBo Systems
//
// -----------------------------------------------------------------------------------------------------------------

import React, { useRef, useState } from 'react';
import { FiUploadCloud } from 'react-icons/fi';
import { ACCEPTED_EXTENSIONS } from 'features/classification/utils/fileValidation';
import './UploadDropzone.css';

function UploadDropzone({
  onFilesSelected,
  compact = false,
  disabled = false,
  title,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleOpenPicker = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleChange = (event) => {
    if (event.target.files?.length) {
      onFilesSelected(event.target.files);
      event.target.value = '';
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (!disabled && event.dataTransfer?.files?.length) {
      onFilesSelected(event.dataTransfer.files);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpenPicker();
    }
  };

  const classes = [
    'dropzone',
    compact ? 'dropzone--compact' : '',
    isDragging ? 'dropzone--active' : '',
    disabled ? 'dropzone--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="Upload MRI scan images"
      onClick={handleOpenPicker}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        multiple
        onChange={handleChange}
        className="dropzone__input"
        disabled={disabled}
      />

      <div className="dropzone__icon">
        <FiUploadCloud aria-hidden="true" />
      </div>

      <div className="dropzone__copy">
        <p className="dropzone__title">
          {title || (compact ? 'Add more MRI scans' : 'Drop MRI scans here or browse')}
        </p>
        <p className="dropzone__hint">
          PNG or JPG • Multiple files supported • Processed in-session only
        </p>
      </div>
    </div>
  );
}

export default UploadDropzone;
