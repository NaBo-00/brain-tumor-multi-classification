<div align="center">
  <kbd>
    <img src="./img/readme_img/logo512.png" alt="BT Classifyer Logo" width="160" height="160">
  </kbd>
</div>
<div align="center">
  <h1>BT Classifyer — Brain Tumor Multi-Classification</h1>
  <p>Pure input-to-output MRI brain tumor classification and contour highlighting — built with React, Vite, Flask, TensorFlow/Keras, and OpenCV.</p>
</div>

[![GitHub Issues](https://img.shields.io/github/issues/NaBo-00/brain-tumor-multi-classification.svg)](https://github.com/NaBo-00/brain-tumor-multi-classification/issues)
[![GitHub Stars](https://img.shields.io/github/stars/NaBo-00/brain-tumor-multi-classification.svg)](https://github.com/NaBo-00/brain-tumor-multi-classification/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/NaBo-00/brain-tumor-multi-classification.svg)](https://github.com/NaBo-00/brain-tumor-multi-classification/network/members)
[![license](https://img.shields.io/badge/LICENSE-MIT-green.svg)](https://github.com/NaBo-00/brain-tumor-multi-classification/blob/master/LICENSE)
[![code by NaBo](https://img.shields.io/badge/%3C%2F%3E%20by-NaBo%20Systems-598392.svg)](https://github.com/NaBo-00)

## Table of Contents

1. [Introduction](#introduction)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Model Benchmarks & Selection Reasoning](#model-benchmarks--selection-reasoning)
5. [Technologies Used](#technologies-used)
6. [Local Setup](#local-setup)
7. [Architecture](#architecture)
8. [Testing](#testing)
9. [Author & License](#author--license)

## Introduction

**BT Classifyer** is a clean, session-only web application for multi-class classification of brain MRI scans (`Glioma Tumor`, `Meningioma Tumor`, `Pituitary Tumor`, `No Tumor`). In addition to class predictions and probability distributions, the backend highlights high-intensity tumor contours using OpenCV.

The application intentionally has **no database, no user accounts, and no server-side persistence**. Uploaded scans and results stay strictly inside the active browser tab via `sessionStorage` (up to **5 MB** total per session) so they survive accidental page reloads and are cleared automatically when the tab is closed or reset.

## Features

- **Pure Input → Output Workspace (`/workspace`):** Split-pane layout with upload queue on the left and focused inspection viewer on the right.
- **Drag & Drop Multi-Scan Upload:** Unlimited image count within a **5 MB** total tab-session quota, with live storage usage bar.
- **Reload-Safe Tab Session:** Scans and results persist across page reloads via `sessionStorage` and are released on **Clear** or tab close.
- **Selectable Classification Models:** Switch between `bt-model1.h5`, `bt-model3.h5`, and `bt-model2.h5` directly in the workspace queue.
- **Contour Comparison Viewer:** Toggle between **Original**, **Contour**, and **Compare** modes, inspect confidence & class probability bars, and download highlighted PNGs.
- **One-Click Sample MRI Scans:** Load 3 included demo MRI slices (`sample-glioma.jpg`, `sample-meningioma.jpg`, `sample-no-tumor.jpg`) to test the pipeline immediately.
- **Export Reports:** Download session results as **JSON** or **CSV**.
- **Keyboard Navigation:** Step through uploaded scans using `ArrowLeft` / `ArrowRight` (or `ArrowUp` / `ArrowDown`).
- **Responsive Design:** Desktop top bar and dedicated mobile menu (`<= 720px`).

## Project Structure

```text
brain-tumor-multi-classification/
├── client/                         # React 18 + Vite 6 frontend
│   ├── index.html                  # HTML entry with SEO, Open Graph, Twitter & canonical tags
│   ├── vite.config.js              # Path aliases, /api proxy, build output -> build/
│   ├── jsconfig.json               # Editor baseUrl matching Vite aliases
│   ├── public/
│   │   ├── samples/                # Built-in demo MRI scans
│   │   └── manifest.json
│   └── src/
│       ├── index.jsx               # React bootstrap
│       ├── app/                    # App shell & route definitions (/, /workspace, /classes)
│       ├── config/appConfig.js     # Central metadata & version (read from package.json)
│       ├── styles/                 # Design tokens & global styles
│       ├── components/
│       │   ├── common/             # Button, Badge
│       │   ├── layout/             # Navbar (incl. mobile menu), Footer
│       │   └── workspace/          # UploadDropzone, ScanQueuePanel, ResultViewer
│       ├── features/
│       │   └── classification/     # API client, constants (classes & models), hook, utils
│       └── pages/                  # HomePage, WorkspacePage, ClassesPage
├── server/                         # Flask + TensorFlow/Keras + OpenCV backend
│   ├── app.py                      # /api/health & /api/classify with model cache & LFS guard
│   ├── requirements.txt            # Python 3.13-compatible dependencies
│   └── bt-model{1,2,3}.h5          # Git LFS model weights
└── img/                            # Test datasets & README assets
```

## Model Benchmarks & Selection Reasoning

All three models accept the same input shape (`150×150×3` RGB) and output probabilities for the same 4 classes (`categorical_crossentropy`, `Adam`). Because they differ drastically in architecture and size, they were benchmarked locally on all **43 labeled test MRI scans** (`24` in `img/test_img_true/`, `19` in `img/test_img_false/`) using Python 3.13, TensorFlow 2.22.1, and Keras 3.16.0 on CPU.

| Model | UI Tier Label | Size | Architecture | Load Time | Avg Inference / Image | Overall Accuracy (43) | `true` Set (24) | `false` Set (19) | Avg Confidence |
|---|---|---|---|---|---|---|---|---|---|
| **`bt-model1.h5`** *(Default)* | **Balanced · Deep CNN** | **51.0 MB** | `Sequential` • 24 layers (9× `Conv2D`, 4× `MaxPool`, `Dense 512→512→4`) | **0.11 s** | 3.3 ms | **38/43 (88.4%)** | **23/24 (95.8%)** | 15/19 (78.9%) | 90.7% |
| **`bt-model3.h5`** | **Robust · EfficientNetB0** | 62.2 MB | `Functional` • 242 layers (EfficientNetB0 + `GAP` + `Dense 1024→4`) | 0.42 s | 17.1 ms | 37/43 (86.0%) | 20/24 (83.3%) | **17/19 (89.5%)** | 92.6% |
| **`bt-model2.h5`** | **Fast · Shallow CNN** | 486.3 MB | `Sequential` • 11 layers (2× `Conv2D`, 2× `MaxPool`, `Flatten → Dense 512→4`) | 0.13 s | **1.8 ms** | 37/43 (86.0%) | **23/24 (95.8%)** | 14/19 (73.7%) | 96.1% |

### Why the Models Are Ranked This Way

- **`bt-model1.h5` (Balanced · Default):** Best overall trade-off — achieves the highest overall accuracy (**88.4%**), loads fastest (**0.11 s**), and is the **smallest** file (**51.0 MB**), making it the best default for both local runs and cloud hosting.
- **`bt-model3.h5` (Robust · EfficientNetB0):** Uses a modern transfer-learning backbone with `GlobalAveragePooling2D` instead of a heavy `Flatten` layer. While slightly slower on CPU (**17.1 ms/image**), it scored **highest on the harder `test_img_false` subset (89.5%)**, making it a strong second opinion for ambiguous scans.
  - *Keras 3 compatibility note:* `bt-model3.h5` contains a legacy Keras 2 `groups: 1` argument on `DepthwiseConv2D`. `server/app.py` includes a lightweight `CompatDepthwiseConv2D` shim so it loads seamlessly under Keras 3 / Python 3.13.
- **`bt-model2.h5` (Fast · Shallow CNN):** Only two convolutional blocks mean **very fast CPU inference (1.8 ms/image)**, but the large unpooled feature map feeding `Flatten → Dense(512)` inflates the file to **486.3 MB** (~10× larger than `bt-model1.h5`) with lower accuracy on the hard subset (**73.7%**). It also exhibits higher average confidence (**96.1%**) even when misclassifying, which is typical of overparameterized shallow heads.

> **Benchmark Caveat:** The 43-image local set is a fast comparative sanity check rather than a clinical validation set. Labels in the UI intentionally reflect **real measured trade-offs** (`Balanced`, `Robust`, `Fast`) rather than clinical guarantees.

## Technologies Used

- **Frontend:** React 18, Vite 6, React Router 6, React Icons, modular CSS with design tokens
- **Backend:** Flask 3, Flask-CORS, TensorFlow 2.22+ / Keras 3, OpenCV, NumPy (`>=2.0,<2.5`)
- **Tooling:** Node.js (v18+ / v24), Python 3.13, Git LFS (for `.h5` weights)

## Local Setup

### 1. Pull model weights (Git LFS)

```powershell
git lfs fetch origin --include="server/*.h5"
git lfs checkout
```

### 2. Start the Flask backend

```powershell
cd server
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

The API runs on `http://localhost:5000` (`GET /api/health`, `POST /api/classify`).

### 3. Start the Vite frontend

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:3000`. Vite proxies `/api/*` requests directly to `http://localhost:5000`.

For separate frontend deployment (e.g. Vercel), set `VITE_API_URL` to your hosted Flask backend URL.

## Architecture

<div align="center">
  <img src="./img/readme_img/bt_architecture.png" alt="BT Classifyer Architecture" width="380" height="260">
</div>

## Testing

- `./img/test_img_true/` provides 24 correctly classified MRI test images.
- `./img/test_img_false/` provides 19 harder / previously misclassified MRI test images.
- `./client/public/samples/` bundles 3 representative MRI scans for one-click testing in the workspace.

## Author & License

- **Author:** [Nareg-Niko Boyagian (NaBo Systems)](https://github.com/NaBo-00)
- **License:** [MIT License](./LICENSE)

---
<div align="center">
  <img alt="NaBo Systems Logo" src="./img/readme_img/NaBo-00-logo.png" width="100" height="60" />
</div>
