FROM ghcr.io/astral-sh/uv:0.13.10-python3.14-trixie-slim

# Set environment variables for non-root user
ARG USER_UID=1000
ARG USER_GID=1000

# Create a non-root user to run the application
RUN groupadd --gid $USER_GID appuser \
    && useradd --uid $USER_UID --gid $USER_GID --create-home appuser

# Without a cache, uv does not leave a second copy of every downloaded package
# in the image next to the installed one. Without dev dependencies, `uv run`
# does not install the dev group (ruff, pytest…) every time a container starts,
# matching the `--no-dev` sync below.
ENV UV_NO_CACHE=1 \
    UV_NO_DEV=1

WORKDIR /app
RUN chown appuser:appuser /app

# Everything from here on is created by the user that runs it. Changing the
# owner afterwards with `chown -R` would copy the whole environment into a new
# layer and double the image.
USER appuser

# Install dependencies
# Copy the pyproject.toml and uv.lock files first to leverage Docker cache
COPY --chown=appuser:appuser pyproject.toml uv.lock ./
RUN uv sync --frozen --no-install-project --no-dev

# Copy the rest of the application code
COPY --chown=appuser:appuser . .
RUN uv sync --frozen --no-dev

EXPOSE 8000

CMD ["uv", "run", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
