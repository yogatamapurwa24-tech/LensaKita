/* ==========================================================================
   LensaKita – LocalStorage Manager (Favorites & User Session)
   ========================================================================== */

window.LensaKita = window.LensaKita || {};

window.LensaKita.Storage = (function () {
  const FAVORITES_KEY = "lensakita_favorites_v1";
  const USER_KEY = "lensakita_user_v1";

  function getFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites(ids) {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch (e) {
      console.warn("Gagal menyimpan favorit ke LocalStorage:", e);
    }
  }

  function isFavorite(photoId) {
    return getFavorites().includes(Number(photoId));
  }

  function toggleFavorite(photoId) {
    const id = Number(photoId);
    const current = getFavorites();
    const index = current.indexOf(id);
    let added = false;

    if (index === -1) {
      current.push(id);
      added = true;
    } else {
      current.splice(index, 1);
      added = false;
    }

    saveFavorites(current);
    return { added, favorites: current };
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveUser(userObj) {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userObj));
    } catch (e) {
      console.warn("Gagal menyimpan sesi pengguna:", e);
    }
  }

  function clearUser() {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.warn("Gagal menghapus sesi pengguna:", e);
    }
  }

  return {
    getFavorites,
    isFavorite,
    toggleFavorite,
    getUser,
    saveUser,
    clearUser
  };
})();
