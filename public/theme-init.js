// Apply the saved preference before the first paint, including direct routes.
try {
  const theme =
    localStorage.getItem("petcat.theme") ??
    localStorage.getItem("petcat.admin-theme");
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}
