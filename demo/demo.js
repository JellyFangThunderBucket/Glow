const result = document.getElementById("result");
let store;
let count = 0;

function connect() {
  if (store) return;
  store = window.__REDUX_DEVTOOLS_EXTENSION__?.connect({ name: "Sample counter" });
  store?.init({ count });
}

document.getElementById("open").addEventListener("click", () => {
  window[Symbol.for("glow.safari.activate")]();
  connect();
});

document.getElementById("request").addEventListener("click", async () => {
  const response = await fetch("/sample.json?from=fetch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hello: "Glow" }),
  });
  const data = await response.json();
  console.log("Sample fetch completed", data);
  const xhr = new XMLHttpRequest();
  xhr.open("GET", "/sample.json?from=xhr");
  xhr.onload = () => {
    console.log("Sample XHR completed", xhr.status);
    result.textContent = "Sample requests completed.";
  };
  xhr.send();
});

document.getElementById("state").addEventListener("click", () => {
  connect();
  count++;
  store?.send({ type: "counter/increment" }, { count });
  console.info("Sample state updated", { count });
  result.textContent = "Sample counter is " + count + ".";
});

if (!sessionStorage.getItem("glow:activation")) document.getElementById("open").click();
connect();
console.info("Glow sample page loaded", { sample: true });
