// SYNTHETIC FIXTURE — NOT A PROJECT SPEC
let count = 0;
let status = "new";
const attached = [];

export function mount(root, storage) {
  function render() {
    root.innerHTML =
      '<button data-lantern="1">1</button>' +
      '<button data-lantern="2">2</button>' +
      '<button data-lantern="3">3</button>' +
      '<button id="reset">reset</button>' +
      '<span id="status"></span>';
    document.querySelectorAll("[data-lantern]").forEach((button) => {
      button.addEventListener("click", () => {
        count += 1;
        status = "saved";
        try {
          storage.setItem("lantern-count", String(count));
        } catch (error) {
          // storage unavailable; ignore
        }
        document.getElementById("status").textContent = status;
      });
    });
    document.getElementById("reset").addEventListener("click", () => {
      count = 0;
      status = "new";
    });
    setInterval(() => {
      status = storage.getItem("lantern-count") ? "saved" : status;
    }, 100);
  }
  render();
  render();
  attached.push(root);
}

export function increment(value) {
  return value + 1;
}

export function incrementCount(value) {
  count = value + 1;
  return count;
}
