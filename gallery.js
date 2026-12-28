// Penampil gambar: klik foto untuk memperbesar. Pindah foto dengan tombol, geser, atau panah; tutup dengan Close atau Esc.
(() => {
  const viewer = document.getElementById("viewer");
  if (!viewer || !viewer.showModal) return; // tanpa dukungan dialog, tautan membuka foto langsung
  const stage = viewer.querySelector(".viewer-stage");
  const img = viewer.querySelector("img");
  const caption = viewer.querySelector("p");
  const prev = viewer.querySelector("[data-prev]");
  const next = viewer.querySelector("[data-next]");
  let set = [];
  let index = 0;
  let startX = null;
  let swiped = false;

  const describe = (link) => link.dataset.caption
    ?? [...link.closest("figure").querySelectorAll("figcaption b, figcaption span")].map((n) => n.textContent).filter(Boolean).join(". ");

  const show = (i) => {
    index = (i + set.length) % set.length;
    img.src = set[index].href;
    img.alt = set[index].querySelector("img").alt;
    caption.textContent = set.length > 1 ? `${index + 1} of ${set.length}. ${describe(set[index])}` : describe(set[index]);
  };

  document.querySelectorAll("[data-set]").forEach((group) => {
    const links = [...group.querySelectorAll(".zoom")];
    links.forEach((link, i) => link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      set = links;
      prev.hidden = next.hidden = links.length < 2;
      show(i);
      viewer.showModal();
      viewer.querySelector("[data-close]").focus();
    }));
  });

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
  stage.addEventListener("click", () => { if (!swiped) viewer.close(); });
  stage.addEventListener("touchstart", (e) => { swiped = false; startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) < 50 || set.length < 2) return;
    swiped = true;
    show(index + (dx < 0 ? 1 : -1));
  });
  viewer.addEventListener("keydown", (e) => {
    if (set.length < 2) return;
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  viewer.addEventListener("close", () => { set[index].focus({ preventScroll: true }); img.removeAttribute("src"); });
})();
