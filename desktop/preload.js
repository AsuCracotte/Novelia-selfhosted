const { ipcRenderer, contextBridge } = require("electron");

ipcRenderer.on("novelia:file", (_e, { name, data }) => {
  const dt = new DataTransfer();
  dt.items.add(new File([data], name, { type: "application/epub+zip" }));
  window.dispatchEvent(
    new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }),
  );
});

let onProg = null;
ipcRenderer.on("novelia:progress", (_e, p) => onProg && onProg(p));
contextBridge.exposeInMainWorld("noveliaDesktop", {
  retry: () => ipcRenderer.send("novelia:retry"),

  checkUpdate: () => ipcRenderer.invoke("novelia:checkUpdate"),
  installUpdate: () => ipcRenderer.invoke("novelia:installUpdate"),
  onProgress: (f) => {
    onProg = typeof f === "function" ? f : null;
  },
});
