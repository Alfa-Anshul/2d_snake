from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List
import random, os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GRID = 20

class GameState(BaseModel):
    snake: List[List[int]]
    food: List[int]
    direction: str
    score: int
    game_over: bool

class MoveRequest(BaseModel):
    snake: List[List[int]]
    food: List[int]
    direction: str
    score: int

@app.get("/api")
def root():
    return {"status": "Snake API OK"}

@app.get("/api/start", response_model=GameState)
def start_game():
    snake = [[10, 10], [10, 9], [10, 8]]
    food = [random.randint(0, GRID-1), random.randint(0, GRID-1)]
    return GameState(snake=snake, food=food, direction="RIGHT", score=0, game_over=False)

@app.post("/api/move", response_model=GameState)
def move(req: MoveRequest):
    snake = [list(s) for s in req.snake]
    food = list(req.food)
    direction = req.direction
    score = req.score

    head = snake[0][:]
    if direction == "UP":    head[1] -= 1
    elif direction == "DOWN":  head[1] += 1
    elif direction == "LEFT":  head[0] -= 1
    elif direction == "RIGHT": head[0] += 1

    if head[0] < 0 or head[0] >= GRID or head[1] < 0 or head[1] >= GRID:
        return GameState(snake=snake, food=food, direction=direction, score=score, game_over=True)
    if head in snake:
        return GameState(snake=snake, food=food, direction=direction, score=score, game_over=True)

    snake.insert(0, head)
    if head == food:
        score += 10
        while True:
            food = [random.randint(0, GRID-1), random.randint(0, GRID-1)]
            if food not in snake:
                break
    else:
        snake.pop()

    return GameState(snake=snake, food=food, direction=direction, score=score, game_over=False)

# Serve React build
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(static_dir):
    app.mount("/assets", StaticFiles(directory=os.path.join(static_dir, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        index = os.path.join(static_dir, "index.html")
        return FileResponse(index)
