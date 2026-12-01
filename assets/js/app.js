/* IA na Floresta · comportamento das páginas (funciona sem internet) */
(function(){
  "use strict";
  var guardar = {
    ler: function(k){ try { return window.localStorage.getItem(k); } catch(e){ return null; } },
    salvar: function(k,v){ try { window.localStorage.setItem(k,v); } catch(e){} }
  };

  /* Menu no celular e em telas pequenas */
  var btnMenu = document.querySelector(".btn-menu");
  var menu = document.querySelector(".menu");
  if (btnMenu && menu){
    btnMenu.addEventListener("click", function(){
      var aberto = menu.classList.toggle("aberto");
      btnMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  /* Copiar texto */
  function copiarTexto(texto, botao){
    function deuCerto(){
      var original = botao.getAttribute("data-rotulo") || botao.textContent;
      botao.setAttribute("data-rotulo", original);
      botao.textContent = "Copiado!";
      botao.classList.add("ok");
      setTimeout(function(){ botao.textContent = original; botao.classList.remove("ok"); }, 1800);
    }
    function jeitoAntigo(){
      var area = document.createElement("textarea");
      area.value = texto; area.setAttribute("readonly","");
      area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); deuCerto(); } catch(e){}
      document.body.removeChild(area);
    }
    if (navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(texto).then(deuCerto, jeitoAntigo);
    } else { jeitoAntigo(); }
  }

  /* Botões nos pedidos prontos */
  document.querySelectorAll(".pedido").forEach(function(caixa){
    var pre = caixa.querySelector("pre");
    if (!pre) return;
    var topo = caixa.querySelector(".pedido-topo");
    if (!topo){
      topo = document.createElement("div"); topo.className = "pedido-topo";
      caixa.insertBefore(topo, pre);
    }
    var acoes = document.createElement("div"); acoes.className = "acoes";
    var b = document.createElement("button"); b.type = "button"; b.className = "copiar"; b.textContent = caixa.getAttribute("data-copiar") || "Copiar pedido";
    b.addEventListener("click", function(){ copiarTexto(pre.innerText.trim(), b); });
    acoes.appendChild(b);
    topo.appendChild(acoes);
  });

  /* Listas de checagem que lembram o que já foi marcado */
  var pagina = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".checklist").forEach(function(lista, i){
    lista.querySelectorAll("input[type=checkbox]").forEach(function(caixa, j){
      var chave = "iaf:" + pagina + ":" + i + ":" + j;
      if (guardar.ler(chave) === "1") caixa.checked = true;
      caixa.addEventListener("change", function(){ guardar.salvar(chave, caixa.checked ? "1" : "0"); });
    });
  });

  /* Marcar aula como feita */
  document.querySelectorAll(".feito input").forEach(function(caixa){
    var chave = "iaf:feito:" + pagina;
    if (guardar.ler(chave) === "1") caixa.checked = true;
    caixa.addEventListener("change", function(){ guardar.salvar(chave, caixa.checked ? "1" : "0"); });
  });
  document.querySelectorAll("[data-feito]").forEach(function(el){
    if (guardar.ler("iaf:feito:" + el.getAttribute("data-feito")) === "1"){
      el.classList.add("concluida");
      var m = document.createElement("span"); m.className = "nivel"; m.textContent = "Feita";
      m.style.marginLeft = "8px";
      var alvo = el.querySelector(".num") || el;
      alvo.appendChild(m);
    }
  });

  /* Voltar ao topo */
  var topoBtn = document.createElement("button");
  topoBtn.className = "voltar-topo"; topoBtn.type = "button"; topoBtn.textContent = "Voltar ao topo";
  topoBtn.addEventListener("click", function(){ window.scrollTo({top:0, behavior:"smooth"}); });
  document.body.appendChild(topoBtn);
  window.addEventListener("scroll", function(){
    topoBtn.classList.toggle("ver", window.scrollY > 900);
  }, {passive:true});

  /* Versão on-line: instalar como aplicativo e funcionar sem internet */
  var raiz = document.documentElement;
  var online = /^https?:$/.test(location.protocol);
  var emMoldura = false;
  try { emMoldura = window.self !== window.top; } catch(e){ emMoldura = true; }
  raiz.classList.add(online ? (emMoldura ? "em-moldura" : "na-web") : "no-computador");
  if (online && !emMoldura && "serviceWorker" in navigator){
    window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
  }
  var pedidoInstalar = null;
  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault(); pedidoInstalar = e; raiz.classList.add("pode-instalar");
  });
  window.addEventListener("appinstalled", function(){ raiz.classList.remove("pode-instalar"); raiz.classList.add("instalado"); });
  if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) raiz.classList.add("instalado");
  document.addEventListener("click", function(e){
    var b = e.target.closest ? e.target.closest("[data-instalar]") : null;
    if (!b || !pedidoInstalar) return;
    e.preventDefault();
    pedidoInstalar.prompt();
    pedidoInstalar.userChoice.then(function(){ pedidoInstalar = null; raiz.classList.remove("pode-instalar"); });
  });

  /* Botão imprimir */
  document.querySelectorAll("[data-imprimir]").forEach(function(b){
    b.addEventListener("click", function(){ window.print(); });
  });
})();
