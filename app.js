// 화면 동작: 워커에 합치기 요청, 결과 보여 주기, 버튼과 끌어 놓기 연결.
// 사진 목록(shots, render)은 list.js, 확인이 필요한 연결(showPairs)은 pairs.js에 있습니다.
const worker = new Worker("worker.js");

function setStatus(text, isError = false) {
  $("status").textContent = text;
  $("status").classList.toggle("error", isError);
}

async function run(overrides = {}) {
  busy = true;
  render();
  $("result").hidden = true;
  $("pairs").hidden = true;
  const buffers = await Promise.all(shots.map((shot) => shot.file.arrayBuffer()));
  worker.postMessage({ files: buffers, overrides }, buffers);
}

function showResult(report, png) {
  const url = URL.createObjectURL(new Blob([png], { type: "image/png" }));
  $("merged").src = url;
  $("download").href = url;
  const heights = report.pairs.map((pair) => `${pair.height}px`).join(", ");
  $("summary").textContent = `${shots.length}장을 ${report.size[0]}×${report.size[1]}px 한 장으로 합쳤습니다. ` +
    `고정 메뉴 위 ${report.fixed.top}px · 아래 ${report.fixed.bottom}px, 겹침 ${heights}`;
  $("result").hidden = false;
  setStatus("완료했습니다.");
}

worker.onmessage = ({ data }) => {
  if (data.type === "status") return setStatus(data.text);
  busy = false;
  if (data.type === "ready") setStatus("준비됐습니다. 사진을 2장 이상 고르세요.");
  else if (data.type === "error") setStatus(`오류가 났습니다: ${data.text}`, true);
  else if (data.report.error) setStatus(data.report.error, true);
  else if (data.report.merged) showResult(data.report, data.png);
  else {
    setStatus("겹치는 위치가 확실하지 않은 연결이 있어 이어 붙이지 않았습니다.", true);
    showPairs(data.report, run);
  }
  render();
};

$("files").addEventListener("change", (event) => {
  addFiles(event.target.files);
  event.target.value = "";
});
$("drop").addEventListener("dragover", (event) => {
  event.preventDefault();
  $("drop").classList.add("over");
});
$("drop").addEventListener("dragleave", () => $("drop").classList.remove("over"));
$("drop").addEventListener("drop", (event) => {
  event.preventDefault();
  $("drop").classList.remove("over");
  addFiles(event.dataTransfer.files);
});
$("run").addEventListener("click", () => run());
$("clear").addEventListener("click", () => {
  shots.forEach((shot) => URL.revokeObjectURL(shot.url));
  shots = [];
  $("result").hidden = true;
  $("pairs").hidden = true;
  render();
});
render();
