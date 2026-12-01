/* Primeiros passos: exercícios de mouse e teclado (funcionam sem internet) */
(function(){
  "use strict";
  /* 1. Clique */
  var c = document.getElementById("pratica-clique");
  if (c){
    var area = c.querySelector(".area"), alvo = c.querySelector(".alvo"), placar = c.querySelector(".placar"), n = 0;
    alvo.addEventListener("click", function(){
      n++;
      if (n >= 10){ placar.innerHTML = '<span class="ok">Muito bem! Você clicou 10 vezes.</span> Clique de novo para recomeçar.'; n = 0; }
      else placar.textContent = "Cliques: " + n + " de 10";
      var w = area.clientWidth - 70, h = area.clientHeight - 70;
      alvo.style.left = Math.round(Math.random() * w) + "px";
      alvo.style.top = Math.round(Math.random() * h) + "px";
    });
  }
  /* 2. Clique duplo */
  var d = document.querySelector("[data-duplo]");
  if (d){
    var pd = document.querySelector("#pratica-duplo .placar");
    d.addEventListener("click", function(){ if (!d.classList.contains("aberto")) pd.textContent = "Foi um clique só. Tente dois cliques bem rápidos."; });
    d.addEventListener("dblclick", function(){
      d.classList.toggle("aberto");
      d.textContent = d.classList.contains("aberto") ? "Cesto aberto: tem açaí, farinha e peixe!" : "Cesto fechado";
      pd.innerHTML = d.classList.contains("aberto") ? '<span class="ok">Isso! Clique duplo abre as coisas.</span> Dê outro clique duplo para fechar.' : "";
    });
  }
  /* 3. Arrastar */
  var a = document.getElementById("pratica-arrastar");
  if (a){
    var fruta = a.querySelector(".fruta"), cesto = a.querySelector(".cesto"), areaA = a.querySelector(".area"), pa = a.querySelector(".placar");
    var arrastando = false, dx = 0, dy = 0;
    fruta.addEventListener("pointerdown", function(e){
      arrastando = true; fruta.setPointerCapture(e.pointerId);
      var r = fruta.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top;
      fruta.style.cursor = "grabbing";
    });
    fruta.addEventListener("pointermove", function(e){
      if (!arrastando) return;
      var ra = areaA.getBoundingClientRect();
      fruta.style.left = Math.max(0, Math.min(ra.width - 70, e.clientX - ra.left - dx)) + "px";
      fruta.style.top = Math.max(0, Math.min(ra.height - 70, e.clientY - ra.top - dy)) + "px";
    });
    fruta.addEventListener("pointerup", function(){
      arrastando = false; fruta.style.cursor = "grab";
      var f = fruta.getBoundingClientRect(), k = cesto.getBoundingClientRect();
      var cx = f.left + f.width / 2, cy = f.top + f.height / 2;
      if (cx > k.left && cx < k.right && cy > k.top && cy < k.bottom){
        cesto.classList.add("cheio"); cesto.textContent = "cheio!";
        pa.innerHTML = '<span class="ok">Conseguiu! Você arrastou e soltou.</span>';
      } else {
        pa.textContent = "Quase! Solte o açaí em cima do cesto.";
      }
    });
  }
  /* 4. Digitar */
  function comparar(caixa, esperado, placar, msgOk){
    var v = caixa.value.replace(/\s+/g, " ").trim();
    if (!v){ placar.textContent = ""; return; }
    if (v === esperado){ placar.innerHTML = '<span class="ok">' + msgOk + '</span>'; return; }
    var i = 0; while (i < v.length && v[i] === esperado[i]) i++;
    if (i === v.length) placar.textContent = "Até aqui está certo. Continue.";
    else placar.textContent = "Confira a partir de: “" + v.slice(i, i + 8) + "” (deveria ser “" + esperado.slice(i, i + 8) + "”).";
  }
  var t = document.querySelector("#pratica-digitar input");
  if (t){
    var pt = document.querySelector("#pratica-digitar .placar");
    var esp = document.querySelector("#pratica-digitar .modelo").textContent.trim();
    t.addEventListener("input", function(){ comparar(t, esp, pt, "Perfeito! Acentos e cedilha no lugar."); });
  }
  /* 5. Copiar e colar */
  var cc = document.querySelector("#pratica-colar textarea");
  if (cc){
    var pc = document.querySelector("#pratica-colar .placar");
    var espc = document.querySelector("#pratica-colar .modelo").textContent.trim();
    cc.addEventListener("input", function(){ comparar(cc, espc, pc, "Muito bem! Você copiou e colou."); });
  }
})();
