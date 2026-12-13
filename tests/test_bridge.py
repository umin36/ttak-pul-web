import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "py"))
from bridge import OUTPUT, merge  # noqa: E402

WIDTH, VIEW, HEADER = 300, 500, 50
BODY = VIEW - HEADER


def _page(height, seed=0):
    rng = np.random.default_rng(seed)
    page = Image.new("RGB", (WIDTH, height), "white")
    draw = ImageDraw.Draw(page)
    for y in range(20, height - 30, 40):
        x = 20
        while x < WIDTH - 70:
            w = int(rng.integers(20, 60))
            draw.rectangle([x, y, x + w, y + 14], fill=(30, 30, 30))
            x += w + 12
    return page


def _shots(folder, page, tops, fmt="PNG", name="shot"):
    paths = []
    for i, top in enumerate(tops):
        shot = Image.new("RGB", (WIDTH, VIEW), (20, 90, 200))
        ImageDraw.Draw(shot).rectangle([10, 15, 90, 35], fill="white")
        shot.paste(page.crop((0, top, WIDTH, top + BODY)), (0, HEADER))
        path = folder / f"{name}-{i}.{fmt.lower()}"
        shot.save(path, format=fmt)
        paths.append(str(path))
    return paths


def test_merges_and_reports(tmp_path):
    page = _page(1200)
    report = json.loads(merge(_shots(tmp_path, page, [0, 300]), workdir=str(tmp_path / "work")))

    assert report["merged"] is True
    assert report["fixed"] == {"top": HEADER, "bottom": 0}
    assert [pair["height"] for pair in report["pairs"]] == [BODY - 300]
    merged = np.asarray(Image.open(tmp_path / "work" / OUTPUT).convert("RGB"))[HEADER:]
    assert np.array_equal(merged, np.asarray(page.crop((0, 0, WIDTH, 300 + BODY))))


def test_accepts_jpg(tmp_path):
    report = json.loads(merge(_shots(tmp_path, _page(1200), [0, 300], fmt="JPEG"), workdir=str(tmp_path)))

    assert report["merged"] is True
    assert report["size"][0] == WIDTH


def test_reports_uncertain_pair_and_accepts_override(tmp_path):
    paths = _shots(tmp_path, _page(1200, seed=1), [0]) + _shots(tmp_path, _page(1200, seed=2), [0], name="o")

    report = json.loads(merge(paths, workdir=str(tmp_path)))
    assert report["merged"] is False
    assert report["pairs"][0]["height"] is None

    report = json.loads(merge(paths, json.dumps({"0": 0}), workdir=str(tmp_path)))
    assert report["merged"] is True


def test_returns_error_message_instead_of_raising(tmp_path):
    report = json.loads(merge(_shots(tmp_path, _page(1200), [0]), workdir=str(tmp_path)))

    assert report["merged"] is False
    assert "2" in report["error"]
