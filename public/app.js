// Your page talking to the editor. `editor` is what Muzekit.mount() returned
// in muzekit-editor.js (a top-level const, so every script on the page sees it).
// Every method and event: https://muzekit.com/docs/embed-sdk

const saveStatus = document.querySelector("#save-status");
document.querySelector("#open-templates").addEventListener("click", () => editor.openTemplates("templates"));
editor.on("save", (e) => {
  saveStatus.textContent = "Saved";
  // e.template is the design's id: store it against your user to reopen it later.
});
