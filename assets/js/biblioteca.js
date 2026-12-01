/* Biblioteca: filtro por tipo e busca por palavra */
(function(){
  "use strict";
  var busca = document.getElementById("busca-bib");
  var botoes = document.querySelectorAll("[data-filtro]");
  var contagem = document.getElementById("bib-contagem");
  var tipo = "";
  function semAcento(t){ return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function aplicar(){
    var termo = semAcento(busca.value.trim());
    var total = 0;
    document.querySelectorAll(".bib-secao").forEach(function(sec){
      var visiveis = 0;
      sec.querySelectorAll(".recurso").forEach(function(c){
        var ok = (!tipo || c.getAttribute("data-tipo") === tipo) && (!termo || semAcento(c.textContent).indexOf(termo) !== -1);
        c.hidden = !ok; if (ok) visiveis++;
      });
      sec.hidden = visiveis === 0; total += visiveis;
    });
    contagem.textContent = (termo || tipo) ? (total === 1 ? "1 material encontrado." : total + " materiais encontrados.") : "";
  }
  botoes.forEach(function(b){
    b.addEventListener("click", function(){
      tipo = b.getAttribute("data-filtro");
      botoes.forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      aplicar();
    });
  });
  busca.addEventListener("input", aplicar);
})();
