# ---- build frontend ----
FROM node:18-alpine AS builder
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- production image ----
FROM python:3.11-slim
WORKDIR /app

# install backend deps
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# copy backend
COPY backend/ ./

# copy built frontend into static/
COPY --from=builder /app/frontend/dist ./static

# serve frontend statically + proxy /api -> FastAPI
RUN pip install --no-cache-dir aiofiles

# patch main.py to also serve static
COPY entrypoint.py ./

EXPOSE 8000
CMD ["uvicorn", "entrypoint:app", "--host", "0.0.0.0", "--port", "8000"]
