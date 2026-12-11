# AGENTS.md

코딩 에이전트(Claude Code, Codex, Copilot, Cursor 등)가 이 저장소에서 지킬 규칙입니다.
팀 규칙의 원본은 1번 저장소의 [docs/team-rules.md](https://github.com/umin36/oss_teamproject/blob/main/docs/team-rules.md)이며, 둘이 다르면 원본을 따릅니다. 단, 아래 "Pull request"의 예외는 이 저장소에서 팀이 합의한 것입니다.

## 프로젝트
- `ttak-pul-web`: [ttak-pul](https://github.com/umin36/oss_teamproject) 라이브러리를 브라우저에서 실행해, 스크린샷 여러 장을 긴 이미지 한 장으로 이어 붙이는 웹앱
- GitHub Pages(https://umin36.github.io/ttak-pul-web/)에 배포하는 정적 사이트입니다. 서버와 빌드 도구는 쓰지 않습니다.
- 라이브러리는 `wheels/`의 wheel을 Pyodide로 설치해 씁니다. 이미지 처리 알고리즘은 이 저장소에서 다시 만들지 않고, 고칠 일이 있으면 1번 저장소에 PR을 올립니다.
- 새 외부 라이브러리나 CDN은 팀 합의 없이 추가하지 않습니다.

## 역할과 담당 파일
각자 주로 맡는 범위이며, 누구나 어떤 파일이든 PR을 올릴 수 있습니다.
작업 전에 `gh api user --jq .login`으로 현재 사용자를 확인합니다.

| GitHub | 이름 | 주 담당 파일 |
|---|---|---|
| `umin36` | 최유민 (설계, 문서, 배포) | `README.md`, `AGENTS.md`, `CLAUDE.md`, `wheels/` |
| `saramimni` | 천지명 (테스트, 품질) | `tests/`, `.github/workflows/` |
| `rnjsalsdn2007` | 권민우 (구현) | `py/bridge.py`, `app.js` |
| `joyeonsu-p` | 조연수 (구현) | `worker.js`, `pairs.js` |
| `Sjlee-hash` | 이상진 (구현) | `index.html`, `style.css`, `list.js` |

- 다른 사람의 주 담당 파일을 고치면 PR 본문에 적고 그 담당자에게 알립니다.
- 테스트를 고치면 천지명에게, 문서를 고치면 최유민에게 알립니다.

## 개발 환경
```bash
python -m http.server 8000                                  # http://localhost:8000 에서 확인
python -m venv .venv
.venv\Scripts\activate                                      # macOS/Linux: source .venv/bin/activate
pip install wheels/ttak_pul-0.2.0rc1-py3-none-any.whl pytest
pytest -q tests                                             # py/bridge.py 테스트
```
- 코드를 바꾸면 PR 전에 `pytest`를 실행하고, 화면을 바꿨다면 로컬 서버에서 실제 스크린샷으로 확인합니다. 결과를 PR의 "How I tested"에 적습니다.

## 코드 작성
- JavaScript는 빌드 없이 브라우저에서 바로 실행되는 순수 JS로 씁니다. 파일마다 맨 위에 그 파일이 맡는 일을 한 줄로 적습니다.
- 화면에 보이는 글은 한국어로 씁니다. Python docstring은 Google 스타일로 씁니다.

## 브랜치와 커밋
- 브랜치 이름: `<user_name>/{feat,fix,docs,chore}/<name>` (예: `umin36/docs/readme`)
- `main`에 직접 push하지 않습니다.
- 커밋 메시지: `<type>: <변경 내용>` 형식으로 간단히 씁니다 (`feat`, `fix`, `docs`, `test`, `chore`).

## Pull request
- `.github/PULL_REQUEST_TEMPLATE.md`의 모든 항목(What, Why, How I tested, AI use, Checklist)을 채웁니다.
- 관련 이슈를 반드시 `Issue #N`으로 표기합니다. 이슈를 닫는 PR이면 `Closes #N`을 씁니다.
- 크기: diff 100줄 이하, 함수나 클래스는 최대 1개만 추가합니다. 초기 설정처럼 팀이 합의한 경우만 예외입니다.
- 예외 (팀 합의): 웹앱 초기 구축 PR 7개(워크플로, `py/bridge.py`, `tests/test_bridge.py`, `worker.js`·`pairs.js`, `index.html`·`style.css`, `list.js`, `app.js`)는 화면이 동작하는 최소 단위로 나눈 것이라, 한 PR에 함수가 여러 개 있어도 됩니다. diff 100줄 상한은 지킵니다. 그 뒤의 PR은 원래 규칙을 따릅니다.
- `## AI use`에는 사용한 도구, 대상 파일과 함수, 사용 방식(generated / completed / refactored / explained / reviewed)을 적습니다.
- PR을 올린 뒤 단톡방에 알리는 것은 사람이 합니다. 에이전트는 작성자에게 알림을 잊지 않도록 안내합니다.

## 리뷰
- 모든 PR은 72시간 안에 2명 이상이 리뷰하고 승인해야 머지할 수 있습니다.
- 리뷰 체크리스트
  - 모든 요구 사항을 충족했는가?
  - 생각하지 못한 부분이 있는가?
  - 테스트가 정확한가?
- 에이전트가 작성한 리뷰 코멘트에는 AI 보조로 작성했다는 사실을 밝힙니다.

## Merge
- 마지막(두 번째) 리뷰어가 merge commit 방식(`--no-ff`)으로 머지하고, 머지 후 브랜치를 삭제합니다.

## 에이전트가 사람의 확인 없이 하지 않는 일
- PR 생성, 리뷰나 코멘트 게시, 이슈 생성처럼 GitHub에 글을 남기는 일
- PR 승인(Approve), 변경 요청(Request changes), 머지
- force push, 원격 브랜치 삭제, 저장소 설정과 ruleset 변경
- 위 작업은 올릴 내용을 먼저 보여 주고, 사람이 승인한 뒤에만 실행합니다.
