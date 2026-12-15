"""Configuration shared by the HTTP, workspace and storage layers."""

import os
import re
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_ROOT = PROJECT_ROOT / "frontend" / "dist"
PUBLIC_HOST = (os.environ.get("STUDY_PUBLIC_HOST") or os.environ.get("RENDER_EXTERNAL_HOSTNAME", "")).lower()
DEFAULT_DB = Path(os.environ.get("STUDY_DB", PROJECT_ROOT / "data" / "study.sqlite"))

if PUBLIC_HOST and not re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)+", PUBLIC_HOST):
    raise ValueError("Invalid public hostname")
if os.environ.get("RENDER") and not PUBLIC_HOST:
    raise ValueError("Missing Render public hostname")


def listen_address():
    host = "0.0.0.0" if PUBLIC_HOST else "127.0.0.1"
    port = int(os.environ.get("PORT") or os.environ.get("STUDY_PORT", "8782"))
    return host, port
