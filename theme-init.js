(() => {
  try {
    const saved = localStorage.getItem("anatoly-portfolio-theme");
    if (saved === "air-light" || saved === "air-night" || saved === "warm-craft") {
      document.documentElement.setAttribute("data-theme", saved);
    }
  } catch (_) {
    // Ignore storage restrictions
  }
})();
