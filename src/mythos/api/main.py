from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mythos.api.routes import search, research, graph, map, hypothesis

app = FastAPI(title="Mythos API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api")
app.include_router(research.router, prefix="/api")
app.include_router(graph.router, prefix="/api")
app.include_router(map.router, prefix="/api")
app.include_router(hypothesis.router, prefix="/api")
