"""브라우저(Pyodide)에서 ttak_pul.merge_screenshots()를 부르는 연결 코드.

웹 워커가 사용자가 고른 사진을 Pyodide 파일 시스템에 쓰고 `merge()`를 부르면,
사진을 PNG로 맞춘 뒤 합치고 결과를 JSON 문자열로 돌려줍니다.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageOps

from ttak_pul import merge_screenshots

OUTPUT = "merged.png"


def merge(paths: list[str], overrides_json: str = "{}", workdir: str = "/tmp/ttak") -> str:
    """사진 파일들을 이어 붙이고 결과를 JSON 문자열로 돌려줍니다.

    Args:
        paths: 위에서 아래로 찍은 순서대로 정렬한 사진 경로. PNG가 아니어도(JPG 등) 됩니다.
        overrides_json: 쌍 번호별 겹침 높이(px, 본문 기준)를 담은 JSON 객체. 예: `{"0": 640}`.
        workdir: PNG로 바꾼 사진과 결과 이미지를 저장할 폴더.

    Returns:
        JSON 문자열. 합쳤으면 `merged`가 true이고 결과는 `workdir/merged.png`에 있습니다.
        입력이 잘못됐으면 `error`에 이유가 들어 있습니다.
    """
    folder = Path(workdir)
    folder.mkdir(parents=True, exist_ok=True)
    try:
        overrides = {int(index): int(height) for index, height in json.loads(overrides_json).items()}
        pngs = []
        for index, path in enumerate(paths):
            png = folder / f"input-{index:02d}.png"
            # 휴대폰 사진의 회전 정보를 반영하고, 메신저를 거친 JPG도 PNG로 맞춥니다.
            with Image.open(path) as image:
                ImageOps.exif_transpose(image).convert("RGB").save(png, format="PNG")
            pngs.append(png)
        result = merge_screenshots(pngs, folder / OUTPUT, overrides=overrides)
    except (ValueError, OSError) as error:
        return json.dumps({"merged": False, "error": str(error)}, ensure_ascii=False)

    return json.dumps(
        {
            "merged": result.image is not None,
            "size": list(result.image.size) if result.image is not None else None,
            "fixed": {"top": result.fixed.top, "bottom": result.fixed.bottom},
            "pairs": [
                {
                    "index": pair.index,
                    "height": pair.decision.height,
                    "reason": pair.decision.reason,
                    "candidates": [
                        {"height": c.height, "score": round(c.score, 4)} for c in pair.candidates[:5]
                    ],
                }
                for pair in result.pairs
            ],
        },
        ensure_ascii=False,
    )
