// 확인이 필요한 연결: 후보를 고르거나 겹침 높이를 직접 넣어 다시 합치게 합니다.
function showPairs(report, retry) {
  const inputs = new Map(); // 쌍 번호 → 높이 입력 칸
  const boxes = report.pairs
    .filter((pair) => pair.height === null)
    .map((pair) => {
      const box = Object.assign(document.createElement("div"), { className: "pair" });
      const title = Object.assign(document.createElement("strong"), {
        textContent: `${pair.index + 1}번째와 ${pair.index + 2}번째 사진 사이`,
      });
      const reason = Object.assign(document.createElement("p"), { className: "muted", textContent: pair.reason || "" });
      const input = Object.assign(document.createElement("input"), {
        type: "number",
        min: "0",
        placeholder: "겹침 높이(px)",
      });
      const candidates = Object.assign(document.createElement("div"), { className: "candidates" });
      if (pair.candidates.length === 0) {
        candidates.textContent = "찾은 후보가 없습니다. 두 사진이 실제로 겹치는지, 순서가 맞는지 확인해 주세요.";
      }
      for (const candidate of pair.candidates) {
        candidates.append(
          Object.assign(document.createElement("button"), {
            className: "secondary",
            textContent: `${candidate.height}px (유사도 ${candidate.score})`,
            onclick: () => (input.value = candidate.height),
          })
        );
      }
      inputs.set(pair.index, input);
      box.append(title, reason, candidates, input);
      return box;
    });

  document.getElementById("pair-list").replaceChildren(...boxes);
  document.getElementById("pairs").hidden = false;
  document.getElementById("retry").onclick = () => {
    const overrides = {};
    for (const [index, input] of inputs) {
      if (input.value !== "") overrides[index] = Number(input.value);
    }
    retry(overrides);
  };
}
