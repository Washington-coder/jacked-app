"""Escreve o contrato da API em JSON. O frontend gera os tipos a partir dele.

Uso: uv run python -m app.export_openapi ../jacked-app/openapi.json
"""

import json
import sys
from pathlib import Path

from app.main import app


def main() -> None:
    text = json.dumps(app.openapi(), ensure_ascii=False, indent=2) + "\n"
    Path(sys.argv[1]).write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
