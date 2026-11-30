from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import psutil
import os

app = FastAPI(title="NUC System Monitor API")

@app.get("/api/cpu")
async def get_cpu():
    return {"percentage": psutil.cpu_percent(interval=0.1)}

@app.get("/api/ram")
async def get_ram():
    mem = psutil.virtual_memory()
    return {
        "total": mem.total,
        "available": mem.available,
        "used": mem.used,
        "percentage": mem.percent
    }

@app.get("/api/disk")
async def get_disk():
    disk = psutil.disk_usage("/")
    return {
        "total": disk.total,
        "used": disk.used,
        "free": disk.free,
        "percentage": disk.percent
    }

@app.get("/api/stats")
async def get_all_stats():
    return {
        "cpu": await get_cpu(),
        "ram": await get_ram(),
        "disk": await get_disk()
    }

# Mount static files
# Note: We serve index.html at root for ease of use
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
async def read_index():
    return FileResponse('static/index.html')
