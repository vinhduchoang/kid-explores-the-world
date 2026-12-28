(() => {
  const params = new URLSearchParams(window.location.search);
  const backend = params.get("backend") === "userfs" ? "userfs" : "localstorage";
  const fault = params.get("fault") || "";
  window.__s4Backend = backend;
  window.__s4State = null;
  window.__s4Events = [];

  const result = (ok, value, error) => JSON.stringify({ ok, value: value ?? null, error: error ?? null });

  window.__s4Update = (jsonString) => {
    try {
      const state = JSON.parse(jsonString);
      window.__s4State = state;
      window.__s4Events.push({ at: performance.now(), counter: state.counter, save_status: state.save_status });
    } catch (error) {
      window.__s4Events.push({ at: performance.now(), parse_error: String(error) });
    }
  };

  window.__s4Bridge = {
    backend: () => backend,
    fault: () => fault,
    storageGet: (key) => {
      try {
        return result(true, window.localStorage.getItem(key), null);
      } catch (error) {
        return result(false, null, `${error.name}: ${error.message}`);
      }
    },
    storageSet: (key, value) => {
      try {
        window.localStorage.setItem(key, value);
        const readBack = window.localStorage.getItem(key);
        if (readBack !== value) return result(false, null, "read-back mismatch");
        return result(true, readBack, null);
      } catch (error) {
        return result(false, null, `${error.name}: ${error.message}`);
      }
    },
    storageRemove: (key) => {
      try {
        window.localStorage.removeItem(key);
        return result(true, window.localStorage.getItem(key), null);
      } catch (error) {
        return result(false, null, `${error.name}: ${error.message}`);
      }
    },
    persist: async () => {
      try {
        if (!navigator.storage?.persist) return result(false, null, "persist API unavailable");
        const granted = await navigator.storage.persist();
        const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : null;
        return result(true, { granted, persisted }, null);
      } catch (error) {
        return result(false, null, `${error.name}: ${error.message}`);
      }
    },
  };
})();
