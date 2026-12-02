/* ==========================================================================
   LensaKita – Lightbox Modal Component
   ========================================================================== */

window.LensaKita = window.LensaKita || {};

window.LensaKita.Lightbox = (function () {
  let currentList = [];
  let currentIndex = 0;

  const elLightbox = () => document.getElementById("photoLightbox");
  const elImg = () => document.getElementById("lbImage");
  const elCat = () => document.getElementById("lbCategory");
  const elTitle = () => document.getElementById("lbTitle");
  const elDesc = () => document.getElementById("lbDesc");
  const elPhotographer = () => document.getElementById("lbPhotographer");
  const elCamera = () => document.getElementById("lbCamera");
  const elDate = () => document.getElementById("lbDate");
  const elLikes = () => document.getElementById("lbLikes");
  const elFavBtn = () => document.getElementById("lbFavBtn");
  const elFavLabel = () => document.getElementById("lbFavLabel");
  const elDownloadBtn = () => document.getElementById("lbDownloadBtn");

  function open(photoId, list) {
    currentList = Array.isArray(list) && list.length ? list : window.LensaKita.PHOTOS;
    const foundIndex = currentList.findIndex((p) => p.id === Number(photoId));
    currentIndex = foundIndex >= 0 ? foundIndex : 0;

    render();
    const lb = elLightbox();
    if (lb) {
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  }

  function close() {
    const lb = elLightbox();
    if (lb) {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  function prev() {
    if (!currentList.length) return;
    currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    render();
  }

  function next() {
    if (!currentList.length) return;
    currentIndex = (currentIndex + 1) % currentList.length;
    render();
  }

  function render() {
    const photo = currentList[currentIndex];
    if (!photo) return;

    const img = elImg();
    img.src = photo.fullUrl || photo.url;
    img.alt = photo.title;
    img.onerror = function () {
      this.onerror = null;
      this.src = photo.url;
    };

    elCat().textContent = photo.category;
    elTitle().textContent = photo.title;
    elDesc().textContent = photo.description;
    elPhotographer().textContent = photo.photographer;
    elCamera().textContent = photo.camera;
    elDate().textContent = formatDate(photo.date);
    elLikes().textContent = photo.likes.toLocaleString("id-ID") + " suka";

    syncFavoriteButton(photo.id);

    const dlBtn = elDownloadBtn();
    dlBtn.onclick = () => downloadPhoto(photo);
  }

  function syncFavoriteButton(photoId) {
    const isFav = window.LensaKita.Storage.isFavorite(photoId);
    const btn = elFavBtn();
    const label = elFavLabel();
    if (!btn || !label) return;

    btn.classList.toggle("active", isFav);
    label.textContent = isFav ? "Tersimpan di Favorit" : "Simpan ke Favorit";
  }

  function toggleCurrentFavorite() {
    const photo = currentList[currentIndex];
    if (!photo) return;
    if (typeof window.LensaKita.handleToggleFavorite === "function") {
      window.LensaKita.handleToggleFavorite(photo.id);
      syncFavoriteButton(photo.id);
    }
  }

  async function downloadPhoto(photo) {
    const showToast = window.LensaKita.showToast || function () {};
    showToast("Menyiapkan unduhan foto resolusi tinggi...");

    try {
      const response = await fetch(photo.fullUrl || photo.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = photo.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      a.href = blobUrl;
      a.download = `LensaKita-${slug}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
      showToast("Foto berhasil diunduh!");
    } catch (err) {
      window.open(photo.fullUrl || photo.url, "_blank", "noopener");
      showToast("Membuka foto ukuran penuh di tab baru.");
    }
  }

  function formatDate(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch (e) {
      return isoStr;
    }
  }

  function init() {
    const lb = elLightbox();
    if (!lb) return;

    document.getElementById("lbCloseBtn").addEventListener("click", close);
    document.getElementById("lbPrevBtn").addEventListener("click", prev);
    document.getElementById("lbNextBtn").addEventListener("click", next);
    document.getElementById("lbFavBtn").addEventListener("click", toggleCurrentFavorite);

    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    });
  }

  return {
    init,
    open,
    close,
    prev,
    next,
    syncFavoriteButton
  };
})();
