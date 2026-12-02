// Mounts the Muzekit editor into #muzekit-editor (from the setup guide,
// https://muzekit.com/docs/quick-start). The page loads the SDK just before this file.
const editor = Muzekit.mount("#muzekit-editor", {
  fetchClientSecret: () =>
    fetch("/api/muzekit-session", { method: "POST" })
      .then((r) => r.json())
      .then((s) => s.client_secret),
  on: {
    ready: () => console.log("Muzekit editor ready"),
    save: (e) => console.log("Saved", e.template, e.revision),
    error: (e) => console.error("Muzekit", e.code, e.message),
  },
});
