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
# File: server/Dockerfile
# Author: Nareg-Niko Boyagian
# Date: 2026-12-30
# Description: Production Docker image for Hugging Face Spaces, Render, or Railway deployment
#
# Last Edited By: Nareg-Niko Boyagian
# Last Edited Date: 2026-12-30
#
# Copyright NaBo Systems
#
# -----------------------------------------------------------------------------------------------------------------

FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    TF_CPP_MIN_LOG_LEVEL=2 \
    PORT=7860

# System libraries required by OpenCV on slim Debian images
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY bt-model*.h5 .

EXPOSE 7860

# Single worker avoids duplicating Keras model weights in RAM
CMD ["sh", "-c", "exec gunicorn --bind 0.0.0.0:${PORT:-7860} --workers 1 --threads 2 --timeout 120 app:app"]
