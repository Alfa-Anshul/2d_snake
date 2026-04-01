from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Tuple
import random

app = FastAPI(title="Snake Game API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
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

@app.get("/")
def root():
    return {"status": "Snake Game API running"}

@app.get("/start", response_model=GameState)
def start_game():
    snake = [[10, 10], [10, 9], [10, 8]]
    food = [random.randint(0, GRID-1), random.randint(0, GRID-1)]
    return GameState(snake=snake, food=food, direction="RIGHT", score=0, game_over=False)

@app.post("/move", response_model=GameState)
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

    # wall collision
    if head[0] < 0 or head[0] >= GRID or head[1] < 0 or head[1] >= GRID:
        return GameState(snake=snake, food=food, direction=direction, score=score, game_over=True)

    # self collision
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
