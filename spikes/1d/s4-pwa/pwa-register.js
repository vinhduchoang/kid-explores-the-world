(() => {
  window.__s4Pwa = { ready: false, controlled: false, error: null, registered: false };
  if (!("serviceWorker" in navigator)) {
    window.__s4Pwa.error = "service workers unavailable";
    return;
  }
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      window.__s4Pwa.registered = true;
      await navigator.serviceWorker.ready;
      window.__s4Pwa.ready = true;
      if (navigator.serviceWorker.controller) window.__s4Pwa.controlled = true;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.__s4Pwa.controlled = Boolean(navigator.serviceWorker.controller);
      });
      window.__s4Pwa.scope = registration.scope;
    } catch (error) {
      window.__s4Pwa.error = `${error.name}: ${error.message}`;
    }
  });
})();
