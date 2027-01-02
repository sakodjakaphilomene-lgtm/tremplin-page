// Reçoit les rappels et ouvre le bon agent. Ne garde aucune page en mémoire : les agents restent toujours à jour.
addEventListener("install", () => skipWaiting());
addEventListener("activate", e => e.waitUntil(clients.claim()));
addEventListener("push", e => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil(registration.showNotification(m.titre || "Mes agents", {
    body: m.texte || "", icon: m.icone || "icones/agents-192.png", badge: "icones/signe.png", tag: m.tag || "agents", lang: "fr", data: { url: m.url || registration.scope + "agents/" } }));
});
addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "agents/", registration.scope);
  if (url.origin !== location.origin) return;
  e.waitUntil((async () => {
    const dossier = u => new URL(u).pathname.replace(/index\.html$/, "");
    for (const c of await clients.matchAll({ type: "window", includeUncontrolled: true })) if (dossier(c.url) === dossier(url)) return c.focus(); // déjà ouvert : on y revient sans rien recharger
    return clients.openWindow(url.href);
  })());
});
