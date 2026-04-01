# 2D Snake 🐍

Full-stack snake game — React (Vite) frontend + FastAPI backend, served from a single Docker container.

## Run locally
```bash
docker-compose up --build
# open http://localhost:8000
```

## API
- `GET  /api/start` — initialise new game
- `POST /api/move`  — advance one tick

## Controls
- Arrow keys / WASD
- On-screen D-pad (mobile)
