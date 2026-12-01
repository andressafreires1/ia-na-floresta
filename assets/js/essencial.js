/* IA na Floresta · traduções das comunidades (funciona sem internet)
   As traduções ficam em arquivos traducoes/lingua-N.js. Cada arquivo chama
   window.TRADUCOES.push({espaco, nome, nome_pt, creditos, data, textos}). */
(function(){
  "use strict";
  var guardar = {
    ler: function(k){ try { return window.localStorage.getItem(k); } catch(e){ return null; } },
    salvar: function(k,v){ try { window.localStorage.setItem(k,v); } catch(e){} }
  };

  /* Junta as traduções carregadas. Se o mesmo espaço aparecer duas vezes,
     vale a última: a da pasta IA-na-Floresta\traducoes, carregada depois da do portal. */
  function listar(){
    var porEspaco = {}, ordem = [];
    (window.TRADUCOES || []).forEach(function(t){
      if (!t || typeof t !== "object" || !t.textos || !t.espaco) return;
      if (!Object.prototype.hasOwnProperty.call(porEspaco, t.espaco)) ordem.push(t.espaco);
      porEspaco[t.espaco] = t;
    });
    return ordem.map(function(e){ return porEspaco[e]; });
  }
  window.IAF = window.IAF || {};
  window.IAF.listarTraducoes = listar;

  var seletor = document.getElementById("lingua");
  if (!seletor) return;

  var trads = listar();
  var elementos = Array.prototype.slice.call(document.querySelectorAll("[data-t]"));
  var original = {};
  elementos.forEach(function(el){ original[el.getAttribute("data-t")] = el.textContent; });

  var aviso = document.getElementById("sem-traducao");
  var modos = document.getElementById("modos");
  var creditos = document.getElementById("creditos");
  if (trads.length && aviso) aviso.hidden = true;

  trads.forEach(function(t, i){
    var op = document.createElement("option");
    op.value = String(i);
    op.textContent = t.nome + (t.nome_pt && t.nome_pt !== t.nome ? " · " + t.nome_pt : "");
    seletor.appendChild(op);
  });

  function modoAtual(){
    var m = document.querySelector("input[name=modo]:checked");
    return m ? m.value : "ambas";
  }

  function aplicar(){
    var t = seletor.value === "" ? null : trads[parseInt(seletor.value, 10)];
    var modo = modoAtual();
    if (modos) modos.hidden = !t;
    elementos.forEach(function(el){
      var chave = el.getAttribute("data-t");
      el.textContent = original[chave];
      if (!t) return;
      var traducao = t.textos[chave];
      if (!traducao) return; /* sem tradução: fica o português */
      if (modo === "traducao"){
        el.textContent = traducao;
      } else if (modo === "ambas"){
        var s = document.createElement("span");
        s.className = "trad";
        s.textContent = traducao;
        el.appendChild(s);
      }
    });
    if (creditos){
      if (t){
        creditos.hidden = false;
        var faltam = elementos.filter(function(el){ return !t.textos[el.getAttribute("data-t")]; }).length;
        creditos.classList.toggle("rascunho", !!t.rascunho);
        creditos.textContent = (t.rascunho ? "RASCUNHO PARA REVISÃO DA COMUNIDADE. " : "") +
          (t.creditos ? "Tradução: " + t.creditos + "." : "Tradução feita pela comunidade.") +
          (faltam ? " Ainda faltam " + faltam + " frases, que aparecem em português." : "");
      } else {
        creditos.hidden = true;
      }
    }
    guardar.salvar("iaf:lingua", t ? t.espaco : "");
    guardar.salvar("iaf:modo", modo);
  }

  var salvaLingua = guardar.ler("iaf:lingua");
  var salvoModo = guardar.ler("iaf:modo");
  if (salvoModo){
    var r = document.querySelector("input[name=modo][value=" + salvoModo + "]");
    if (r) r.checked = true;
  }
  if (salvaLingua){
    trads.forEach(function(t, i){ if (t.espaco === salvaLingua) seletor.value = String(i); });
  }

  seletor.addEventListener("change", aplicar);
  document.querySelectorAll("input[name=modo]").forEach(function(r){ r.addEventListener("change", aplicar); });
  aplicar();
})();
