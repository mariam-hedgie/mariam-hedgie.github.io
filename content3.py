"""Load the portfolio copy from the editable content.json file."""

import json
from pathlib import Path

_data = json.loads(Path(__file__).with_name("content.json").read_text(encoding="utf-8"))
globals().update({key: value for key, value in _data.items() if key.isupper()})
AREA_NAME = dict(AREAS)
