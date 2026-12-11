# CLAUDE.md

공통 규칙은 AGENTS.md에 있습니다. 규칙을 고칠 때는 AGENTS.md만 수정합니다.

@AGENTS.md

## Claude Code 전용
- GitHub 작업은 `gh` CLI로 합니다. 먼저 `gh auth status`로 로그인 상태를 확인합니다.
- 세션을 시작하면 현재 사용자의 역할과 주 담당 파일(AGENTS.md의 "역할과 담당 파일")을 확인합니다. 다른 사람의 주 담당 파일을 고쳐야 하면 수정 전에 사용자에게 알리고, PR 본문에 적도록 안내합니다.
- 구현 담당(권민우, 조연수, 이상진)에게는 코드를 대신 완성하기보다 단계별로 설명하고, PR 전에 diff를 한 줄씩 설명할 수 있는지 함께 확인합니다.
- `main`의 보호 규칙은 ruleset입니다. `gh api repos/umin36/ttak-pul-web/rules/branches/main`으로 확인합니다.
- 화면을 바꾸면 로컬 서버(`python -m http.server`)로 열어 실제 스크린샷으로 확인합니다.
