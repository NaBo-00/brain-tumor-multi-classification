#------------------------------------------------------------------------------------------------------------------
#     _   __      ____           _____            __                          | Copyright (c) 2026
#    / | / /___ _/ __ )____     / ___/__  _______/ /____  ____ ___  _____     | NaBo Systems
#   /  |/ / __ `/ __  / __ \    \__ \/ / / / ___/ __/ _ \/ __ `__ \/ ___/     | Licensed under the MIT License
#  / /|  / /_/ / /_/ / /_/ /   ___/ / /_/ (__  ) /_/  __/ / / / / (__  )      |-----------------------------------
# /_/ |_/\__,_/_____/\____/   /____/\__, /____/\__/\___/_/ /_/ /_/____/       | See LICENSE file in the project
#                                  /____/                                     | root for full license
#                                                                             | NaBo Systems
# -----------------------------------------------------------------------------------------------------------------
#
# File: server/app.py
# Author: Nareg-Niko Boyagian
# Date: 2026-12-30
# Description: Pure input-to-output Flask API for MRI tumor classification and contour highlighting
#
# Last Edited By: Nareg-Niko Boyagian
# Last Edited Date: 2026-12-30
#
# Copyright NaBo Systems
#
# -----------------------------------------------------------------------------------------------------------------

import base64
import os
from pathlib import Path

import cv2
import keras
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = Path(__file__).resolve().parent
CLIENT_BUILD_DIR = BASE_DIR.parent / 'client' / 'build'

AVAILABLE_MODELS = ['bt-model1.h5', 'bt-model2.h5', 'bt-model3.h5']
DEFAULT_MODEL_NAME = os.environ.get('BT_MODEL_FILE', 'bt-model1.h5')
if DEFAULT_MODEL_NAME not in AVAILABLE_MODELS:
    DEFAULT_MODEL_NAME = AVAILABLE_MODELS[0]

CLASSES = [
    'Glioma Tumor',
    'Meningioma Tumor',
    'No Tumor',
    'Pituitary Tumor',
]

app = Flask(
    __name__,
    static_url_path='',
    static_folder=str(CLIENT_BUILD_DIR),
    template_folder=str(CLIENT_BUILD_DIR),
)
CORS(app)

_MODEL_CACHE = {}


def get_available_models():
    """Return whitelisted model files that are actually present and not LFS pointers."""
    ready = []
    for name in AVAILABLE_MODELS:
        candidate = BASE_DIR / name
        if candidate.exists() and candidate.stat().st_size >= 1024:
            ready.append(name)
    return ready


class CompatDepthwiseConv2D(keras.layers.DepthwiseConv2D):
    """Strip legacy Keras 2 'groups' argument when loading older .h5 models in Keras 3."""

    def __init__(self, *args, groups=None, **kwargs):
        super().__init__(*args, **kwargs)


def load_classification_model(model_name=DEFAULT_MODEL_NAME):
    """Load and cache the requested Keras model by whitelisted filename."""
    selected = model_name or DEFAULT_MODEL_NAME
    if selected not in AVAILABLE_MODELS:
        raise ValueError(
            f'Unsupported model "{selected}". Choose one of: {", ".join(AVAILABLE_MODELS)}.'
        )

    if selected in _MODEL_CACHE:
        return _MODEL_CACHE[selected], selected

    model_path = BASE_DIR / selected
    if not model_path.exists():
        raise FileNotFoundError(f'Model file not found at {model_path}.')

    # Guard against unpulled Git LFS pointer files
    if model_path.stat().st_size < 1024:
        raise RuntimeError(
            f'{model_path.name} appears to be a Git LFS pointer. '
            'Run "git lfs pull" before starting the backend.'
        )

    loaded = keras.models.load_model(
        str(model_path),
        compile=False,
        custom_objects={'DepthwiseConv2D': CompatDepthwiseConv2D},
    )
    _MODEL_CACHE[selected] = loaded
    return loaded, selected


@app.errorhandler(404)
def not_found(error):
    if request.path.startswith('/api/'):
        return jsonify(error='Not found'), 404
    index_file = CLIENT_BUILD_DIR / 'index.html'
    if index_file.exists():
        return app.send_static_file('index.html')
    return jsonify(
        service='BT Classifier API',
        error='Not found',
        health='/api/health',
        classify='/api/classify',
    ), 404


@app.route('/')
def index():
    index_file = CLIENT_BUILD_DIR / 'index.html'
    if index_file.exists():
        return app.send_static_file('index.html')
    return jsonify(
        service='BT Classifier API',
        status='running',
        health='/api/health',
        classify='/api/classify',
    ), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    requested_model = request.args.get('model', DEFAULT_MODEL_NAME)
    available = get_available_models()
    model_ready = False
    model_error = None
    active_name = requested_model

    try:
        _, active_name = load_classification_model(requested_model)
        model_ready = True
    except Exception as exc:
        model_error = str(exc)

    return jsonify(
        status='ok' if model_ready else 'degraded',
        model=active_name,
        available_models=available,
        model_ready=model_ready,
        error=model_error,
        classes=CLASSES,
    ), (200 if model_ready else 503)


def highlight_tumor(image):
    """Detect and draw contour borders around candidate high-intensity regions."""
    def auto_canny(gray_img, sigma=0.33):
        median = np.median(gray_img)
        lower = int(max(0, (1.0 - sigma) * median))
        upper = int(min(255, (1.0 + sigma) * median))
        return cv2.Canny(gray_img, lower, upper)

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 120, 255, cv2.THRESH_BINARY)

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    closed = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
    closed = cv2.erode(closed, None, iterations=6)
    closed = cv2.dilate(closed, None, iterations=6)
    edges = auto_canny(closed)

    contours, _ = cv2.findContours(
        edges.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    image_with_contours = image.copy()
    cv2.drawContours(image_with_contours, contours, -1, (0, 0, 255), 2)
    return image_with_contours


@app.route('/api/classify', methods=['POST'])
def classify_image():
    uploaded_files = request.files.getlist('image')
    if not uploaded_files:
        return jsonify(error='No MRI images provided in request.'), 400

    requested_model = request.form.get('model') or request.args.get('model') or DEFAULT_MODEL_NAME

    try:
        active_model, active_model_name = load_classification_model(requested_model)
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    except Exception as exc:
        return jsonify(error=str(exc)), 503

    classification_results = []
    try:
        for image_file in uploaded_files:
            img_name = image_file.filename
            raw_bytes = image_file.read()
            img_buffer = np.frombuffer(raw_bytes, np.uint8)
            img = cv2.imdecode(img_buffer, cv2.IMREAD_COLOR)

            if img is None:
                return jsonify(
                    error=f'Failed to decode image "{img_name}". Upload a valid PNG or JPG.'
                ), 400

            resized = cv2.resize(img, (150, 150))
            highlighted = highlight_tumor(resized)

            input_tensor = np.expand_dims(np.array(resized), axis=0)
            predictions = active_model.predict(input_tensor, verbose=0)[0]
            classification_index = int(np.argmax(predictions))
            classification_result = CLASSES[classification_index]

            probabilities = {
                label: round(float(score), 4)
                for label, score in zip(CLASSES, predictions)
            }
            confidence = round(float(predictions[classification_index]), 4)

            _, img_encoded = cv2.imencode('.png', highlighted)
            img_base64 = base64.b64encode(img_encoded).decode('utf-8')

            classification_results.append({
                'imageName': img_name,
                'result': classification_result,
                'confidence': confidence,
                'probabilities': probabilities,
                'highlighted_image': img_base64,
                'model': active_model_name,
            })
    except Exception as exc:
        return jsonify(error=str(exc)), 500

    return jsonify(classification_results)


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
