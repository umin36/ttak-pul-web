# ttak-pul-web

스크롤하며 나눠 찍은 스크린샷을 긴 이미지 한 장으로 이어 붙이는 웹앱입니다.
[ttak-pul](https://github.com/umin36/oss_teamproject) 라이브러리를 브라우저 안에서 그대로 실행합니다.

- **바로 쓰기:** https://umin36.github.io/ttak-pul-web/
- **개인정보:** 사진은 서버로 보내지 않습니다. 모든 처리는 사용자의 브라우저 안에서 끝납니다.

## 1. 사용법

1. 같은 화면을 위에서 아래로 스크롤하며 찍은 스크린샷을 2장 이상 고릅니다. PNG와 JPG(메신저로 받은 사진 포함)를 쓸 수 있습니다.
2. 목록의 순서가 찍은 순서와 같은지 확인합니다. 파일 이름순으로 정렬되며, ↑ ↓ 버튼으로 바꿀 수 있습니다.
3. **이어 붙이기**를 누르고, 결과를 **PNG로 저장**합니다.
4. 겹치는 위치가 확실하지 않은 연결이 있으면 잘못 붙이지 않고 알려 줍니다. 후보를 고르거나 겹침 높이(px)를 직접 넣고 다시 합칩니다.
   높이는 상·하단 고정 메뉴를 뺀 본문 기준입니다.

처음 열 때 브라우저용 Python([Pyodide](https://pyodide.org))을 받느라 10초쯤 걸립니다. 그다음부터는 2~3장에 몇 초 안에 끝납니다.

## 2. 동작 방식

```
index.html ─ list.js   사진 목록: 고르기, 순서 바꾸기
           ─ pairs.js  확인이 필요한 연결: 후보 선택, 높이 직접 입력
           ─ app.js    워커에 요청을 보내고 결과를 보여 줌
                │ postMessage (사진 바이트, overrides)
worker.js  ─ Pyodide를 불러오고 wheels/의 ttak-pul을 설치
                │ 파일 시스템에 사진을 쓰고 bridge.merge() 호출
py/bridge.py ─ 사진을 PNG로 맞춘 뒤 ttak_pul.merge_screenshots()로 합치고 결과를 JSON으로 돌려줌
```

라이브러리는 `wheels/`에 넣은 wheel 파일을 씁니다. TestPyPI의 파일은 브라우저에서 직접 받을 수 없기 때문입니다(CORS).

## 3. 로컬에서 실행하기

```bash
git clone https://github.com/umin36/ttak-pul-web.git
cd ttak-pul-web
python -m http.server 8000      # 브라우저에서 http://localhost:8000 열기
```

`index.html`을 파일로 바로 열면 웹 워커가 동작하지 않으니, 꼭 로컬 서버로 엽니다.

## 4. 테스트

`py/bridge.py`는 일반 Python에서도 테스트할 수 있습니다.

```bash
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install wheels/ttak_pul-0.2.0rc1-py3-none-any.whl pytest
pytest -q tests
```

## 5. 라이브러리 버전 올리기

1. 새 wheel을 `wheels/`에 넣고 예전 파일을 지웁니다.
2. `worker.js`의 `WHEEL`과 README의 설치 명령에 있는 파일 이름을 바꿉니다.
3. 로컬에서 실행해 실제 스크린샷으로 확인하고 PR을 올립니다.

## 6. 배포

`main`에 머지되면 GitHub Actions(`.github/workflows/pages.yml`)가 GitHub Pages에 자동으로 배포합니다.

## 7. Team

| 이름 | GitHub | 주 담당 |
|---|---|---|
| 최유민(PM) | [umin36](https://github.com/umin36) | 설계, 문서, 배포 |
| 천지명 | [saramimni](https://github.com/saramimni) | 테스트, CI |
| 권민우 | [rnjsalsdn2007](https://github.com/rnjsalsdn2007) | Python 연결(`py/bridge.py`), 화면 동작(`app.js`) |
| 조연수 | [joyeonsu-p](https://github.com/joyeonsu-p) | 웹 워커(`worker.js`), 확인이 필요한 연결(`pairs.js`) |
| 이상진 | [Sjlee-hash](https://github.com/Sjlee-hash) | 화면 구성(`index.html`, `style.css`), 사진 목록(`list.js`) |

작업 방식은 [AGENTS.md](AGENTS.md)를 따릅니다. 1번 저장소의 [팀 규칙](https://github.com/umin36/oss_teamproject/blob/main/docs/team-rules.md)과 같습니다.

## 8. License

[MIT](LICENSE)
