// Tratadores de push e clique, importados pelo service worker gerado no build.
self.addEventListener("push", (evento) => {
  let dados = {};
  try { dados = evento.data ? evento.data.json() : {}; } catch { /* payload inválido: usa o padrão */ }
  const titulo = dados.titulo || "Gestão de Manutenção";
  evento.waitUntil(self.registration.showNotification(titulo, {
    body: dados.corpo || "",
    icon: "/marca/icone-192.png",
    badge: "/favicon-32.png",
    data: { link: dados.link || "/notificacoes" },
  }));
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const link = evento.notification.data?.link;
  const destino = new URL(typeof link === "string" && link.startsWith("/") && !link.startsWith("//") ? link : "/notificacoes", self.location.origin).href;
  evento.waitUntil((async () => {
    const abas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const aba = abas.find((a) => new URL(a.url).origin === self.location.origin);
    if (aba) {
      await aba.focus();
      if ("navigate" in aba) { try { await aba.navigate(destino); } catch { await self.clients.openWindow(destino); } }
      return;
    }
    await self.clients.openWindow(destino);
  })());
});
