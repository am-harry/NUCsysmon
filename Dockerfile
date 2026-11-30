# Build from Debian 13 Slim
FROM debian:13-slim

# Avoid prompts during installation
ENV DEBIAN_FRONTEND=noninteractive

# Install minimal dependencies for Python and system info
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Create a non-root user for security
RUN useradd -m nucuser
WORKDIR /app

# Copy requirements and install them using a virtual environment
COPY app/requirements.txt .
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY app/main.py ./app/
COPY static ./static/

# Ensure permissions are correct
RUN chown -R nucuser:nucuser /app

USER nucuser

EXPOSE 8080

# Run uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
