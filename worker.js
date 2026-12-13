// 웹 워커: 화면이 멈추지 않도록 Pyodide(브라우저용 Python)와 ttak_pul을 여기서 실행합니다.
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
const WHEEL = "wheels/ttak_pul-0.2.0rc1-py3-none-any.whl";
const WORKDIR = "/tmp/ttak";

importScripts(PYODIDE + "pyodide.js");

async function setup() {
  self.postMessage({ type: "status", text: "Python 실행 환경을 불러오는 중입니다… (처음 한 번은 10초쯤 걸립니다)" });
  const pyodide = await loadPyodide({ indexURL: PYODIDE });
  await pyodide.loadPackage("micropip");
  self.postMessage({ type: "status", text: "ttak-pul 라이브러리를 설치하는 중입니다…" });
  const micropip = pyodide.pyimport("micropip");
  await micropip.install(new URL(WHEEL, self.location).href);

  const bridge = await (await fetch(new URL("py/bridge.py", self.location))).text();
  pyodide.FS.writeFile("/home/pyodide/bridge.py", bridge);
  self.postMessage({ type: "ready" });
  return { pyodide, merge: pyodide.pyimport("bridge").merge };
}

const ready = setup();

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
