/* IA na Floresta · funciona sem internet depois da primeira visita */
var VERSAO = "iaf-40dac3bd6f";
var ARQUIVOS = ["./", "abordagem.html", "assets/css/estilo.css", "assets/fonts/dm-sans-latin-400-normal.woff2", "assets/fonts/dm-sans-latin-500-normal.woff2", "assets/fonts/dm-sans-latin-700-normal.woff2", "assets/fonts/dm-sans-latin-800-normal.woff2", "assets/fonts/dm-sans-latin-ext-400-normal.woff2", "assets/fonts/dm-sans-latin-ext-700-normal.woff2", "assets/fonts/dm-sans-latin-ext-800-normal.woff2", "assets/fonts/fraunces-latin-400-italic.woff2", "assets/fonts/fraunces-latin-500-italic.woff2", "assets/fonts/fraunces-latin-ext-400-italic.woff2", "assets/fonts/jetbrains-mono-latin-500-normal.woff2", "assets/fonts/jetbrains-mono-latin-600-normal.woff2", "assets/img/caribi-branco.png", "assets/img/caribi.png", "assets/img/icone-180.png", "assets/img/icone-192.png", "assets/img/icone-512.png", "assets/img/icone-ia.ico", "assets/img/icone-ia.png", "assets/img/icone-maskable-512.png", "assets/img/icone-portal.ico", "assets/img/icone.png", "assets/js/app.js", "assets/js/biblioteca.js", "assets/js/essencial.js", "assets/js/ferramentas.js", "assets/js/montador.js", "assets/js/pratica.js", "assets/js/python.js", "assets/js/textos-pt.js", "assets/js/traducoes.js", "aula-do-dia.html", "biblioteca.html", "comece-aqui.html", "criancas.html", "deepseek.html", "essencial.html", "etica.html", "exercicios.html", "ferramentas.html", "guia-dia-a-dia.html", "guia-estudos.html", "guia-negocios.html", "guia-trabalho.html", "guias.html", "ia-01.html", "ia-02.html", "ia-03.html", "ia-04.html", "ia-05.html", "ia-06.html", "ia-07.html", "ia-08.html", "index.html", "instalar.html", "manifest.webmanifest", "mentorias.html", "primeiros-passos.html", "prog-01.html", "prog-02.html", "prog-03.html", "prog-04.html", "prog-05.html", "prog-06.html", "prog-07.html", "prog-08.html", "programacao.html", "quem-ensina.html", "sobre.html", "traducoes.html", "traducoes/kit-de-traducao.xlsx", "traducoes/kit-kambeba.xlsx", "traducoes/kit-nheengatu-rascunho.xlsx", "traducoes/lingua-1.js", "traducoes/lingua-2.js", "traducoes/lingua-3.js", "traducoes/lingua-4.js", "traducoes/lingua-5.js", "traducoes/lingua-6.js"];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(VERSAO).then(function(cache){
      return Promise.all(ARQUIVOS.map(function(a){
        return cache.add(new Request(a, {cache: "reload"})).catch(function(){ return null; });
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(chaves){
      return Promise.all(chaves.filter(function(k){ return k.indexOf("iaf-") === 0 && k !== VERSAO; })
        .map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate"){
    /* Páginas: tenta a internet primeiro para pegar a versão nova; sem internet, usa a cópia guardada */
    e.respondWith(
      fetch(req).then(function(resp){
        if (resp && resp.ok){ var copia = resp.clone(); caches.open(VERSAO).then(function(c){ c.put(req, copia); }); }
        return resp;
      }).catch(function(){
        return caches.match(req, {ignoreSearch: true}).then(function(r){ return r || caches.match("./index.html"); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(function(r){
      return r || fetch(req).then(function(resp){
        if (resp && resp.ok){ var copia = resp.clone(); caches.open(VERSAO).then(function(c){ c.put(req, copia); }); }
        return resp;
      });
    })
  );
});
