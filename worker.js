// 웹 워커: 화면이 멈추지 않도록 Pyodide(브라우저용 Python)와 ttak_pul을 여기서 실행합니다.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
const WHEEL = "wheels/ttak_pul-0.2.0rc1-py3-none-any.whl";
const WORKDIR = "/tmp/ttak";

async function setup() {
  importScripts(PYODIDE + "pyodide.js"); // async 함수 안에서 불러야 실패가 아래 catch로 전달됩니다
  self.postMessage({ type: "status", text: "Python 실행 환경을 불러오는 중입니다… (처음 한 번은 10초쯤 걸립니다)" });
  const pyodide = await loadPyodide({ indexURL: PYODIDE });
  await pyodide.loadPackage("micropip");
  self.postMessage({ type: "status", text: "ttak-pul 라이브러리를 설치하는 중입니다…" });
  await pyodide.pyimport("micropip").install(new URL(WHEEL, self.location).href);

  const response = await fetch(new URL("py/bridge.py", self.location));
  if (!response.ok) throw new Error(`py/bridge.py를 불러오지 못했습니다 (HTTP ${response.status})`);
  pyodide.FS.writeFile("/home/pyodide/bridge.py", await response.text());
  return { pyodide, merge: pyodide.pyimport("bridge").merge };
}

const ready = setup(); // 모든 단계가 성공한 뒤에만 ready를, 하나라도 실패하면 바로 error를 보냅니다.
ready.then(() => self.postMessage({ type: "ready" }),
  (error) => self.postMessage({ type: "error", text: `준비하지 못했습니다: ${error.message || error}` }));

self.onmessage = async ({ data }) => {
  try {
    const { pyodide, merge } = await ready;
    self.postMessage({ type: "status", text: "겹치는 부분을 찾는 중입니다…" });
    pyodide.FS.mkdirTree(WORKDIR);
    const paths = data.files.map((buffer, index) => {
      const path = `${WORKDIR}/upload-${index}`;
      pyodide.FS.writeFile(path, new Uint8Array(buffer));
      return path;
    });
    const report = JSON.parse(merge(paths, JSON.stringify(data.overrides || {}), WORKDIR));
    if (report.merged) {
      const png = pyodide.FS.readFile(`${WORKDIR}/merged.png`);
      self.postMessage({ type: "result", report, png }, [png.buffer]);
    } else {
      self.postMessage({ type: "result", report });
    }
  } catch (error) {
    self.postMessage({ type: "error", text: String(error.message || error) });
  }
};
