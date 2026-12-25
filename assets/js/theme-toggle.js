(() => {
  const storageKey = "portfolio-theme";
  const themes = new Set(["dark", "light"]);
  let currentTheme = "dark";

  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (themes.has(savedTheme)) {
      currentTheme = savedTheme;
    }
  } catch (error) {
    console.warn("Could not read the saved theme preference.", error);
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.dataset.theme = theme;
  }

  function updateToggle(button) {
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    const label = button.querySelector("[data-theme-label]");
    const icon = button.querySelector("i");

    button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
    label.textContent = `${nextTheme.charAt(0).toUpperCase()}${nextTheme.slice(1)} mode`;
    icon.className = `fa ${nextTheme === "light" ? "fa-sun-o" : "fa-moon-o"}`;
  }

  function initializeToggle() {
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) {
      return;
    }

    updateToggle(button);
    button.addEventListener("click", () => {
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      updateToggle(button);

      try {
        localStorage.setItem(storageKey, nextTheme);
      } catch (error) {
        console.warn("Could not save the theme preference.", error);
      }
    });
  }

  applyTheme(currentTheme);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeToggle);
  } else {
    initializeToggle();
  }
})();
