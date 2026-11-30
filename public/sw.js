// Service worker de BANK PAM : permet d'utiliser l'application sans connexion.
const VERSION = "bank-pam-v1";
const FICHIERS_OPTIONNELS = [
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      await cache.add("./index.html");

      // Met aussi en cache les fichiers JS et CSS cités dans index.html.
      try {
        const reponse = await fetch("./index.html", { cache: "reload" });
        const html = await reponse.text();
        const fichiers = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
          .map((m) => new URL(m[1], self.registration.scope))
          .filter((url) => url.origin === self.location.origin)
          .map((url) => url.href);

        await Promise.all(
          [...FICHIERS_OPTIONNELS, ...fichiers].map((f) =>
            cache.add(f).catch(() => {})
          )
        );
      } catch {
        // Ignoré : le cache se remplira pendant l'utilisation.
      }

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const noms = await caches.keys();
      await Promise.all(
        noms.filter((nom) => nom !== VERSION).map((nom) => caches.delete(nom))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const requete = event.request;
  if (requete.method !== "GET") return;

  const url = new URL(requete.url);
  if (url.origin !== self.location.origin) return;

  // Pages : réseau d'abord, sinon la version en cache.
  if (requete.mode === "navigate") {
    event.respondWith(
      fetch(requete)
        .then((reponse) => {
          if (reponse.ok) {
            const copie = reponse.clone();
            caches.open(VERSION).then((cache) => cache.put("./index.html", copie));
          }
          return reponse;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Autres fichiers : cache d'abord, sinon réseau (puis mise en cache).
  event.respondWith(
    caches.match(requete).then((enCache) => {
      if (enCache) return enCache;
      return fetch(requete).then((reponse) => {
        if (reponse.ok) {
          const copie = reponse.clone();
          caches.open(VERSION).then((cache) => cache.put(requete, copie));
        }
        return reponse;
      });
    })
  );
});