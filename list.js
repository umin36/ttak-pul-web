// 사진 목록: 고른 사진을 보여 주고, 순서를 바꾸거나 지웁니다.
const $ = (id) => document.getElementById(id);
let shots = []; // { file, url }: 위에서 아래로 찍은 순서
let busy = true; // Python 환경을 불러오는 동안과 합치는 동안 true

function addFiles(files) {
  // 새로 고른 PNG·JPG 사진은 파일 이름 순서(숫자는 크기 순)로 정렬해 뒤에 붙입니다.
  const added = [...files]
    .filter((file) => ["image/png", "image/jpeg"].includes(file.type))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map((file) => ({ file, url: URL.createObjectURL(file) }));
  shots.push(...added);
  render();
}

function move(index, step) {
  const target = index + step;
  if (target < 0 || target >= shots.length) return;
  [shots[index], shots[target]] = [shots[target], shots[index]];
  render();
}

function remove(index) {
  URL.revokeObjectURL(shots[index].url);
  shots.splice(index, 1);
  render();
}

function render() {
  $("list").replaceChildren(
    ...shots.map((shot, index) => {
      const item = document.createElement("li");
      const thumb = Object.assign(document.createElement("img"), { src: shot.url, alt: "" });
      const name = Object.assign(document.createElement("span"), {
        className: "name",
        textContent: `${index + 1}. ${shot.file.name}`,
      });
      const buttons = [["↑", () => move(index, -1)], ["↓", () => move(index, 1)], ["✕", () => remove(index)]].map(
        ([label, onclick]) => Object.assign(document.createElement("button"), { className: "secondary", textContent: label, onclick, disabled: busy })
      );
      item.append(thumb, name, ...buttons);
      return item;
    })
  );
  $("run").disabled = busy || shots.length < 2;
  $("clear").disabled = busy || shots.length === 0;
}
