// overflow: hidden does not stop iOS Safari, a fixed body does.
export function lockScroll() {
  const { scrollY } = window;
  const { style } = document.body;
  const release = () => Object.assign(style, { position: "", top: "", left: "", right: "" });
  Object.assign(style, { position: "fixed", top: `-${scrollY}px`, left: "0", right: "0" });
  // Back closes the dialog too. The browser can only restore that entry's position in an unlocked page.
  let left = false;
  const leave = () => {
    left = true;
    release();
  };
  window.addEventListener("popstate", leave, true);
  return () => {
    window.removeEventListener("popstate", leave, true);
    release();
    if (!left) window.scrollTo({ top: scrollY, behavior: "instant" });
  };
}
