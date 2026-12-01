/* Montador de pedido: junta as 5 partes da receita num pedido pronto para copiar */
(function(){
  "use strict";
  document.querySelectorAll(".montador").forEach(function(m){
    var campos = m.querySelectorAll("textarea");
    var saida = m.querySelector("pre"), medidor = m.querySelector(".medidor"), botao = m.querySelector("button");
    function montar(){
      var v = {}, n = 0;
      campos.forEach(function(c){ v[c.name] = c.value.trim().replace(/[.!]+$/, ""); if (v[c.name]) n++; });
      var partes = [];
      if (v.papel) partes.push("Seja " + v.papel.replace(/^(seja|você é)\s+/i, "") + ".");
      if (v.objetivo) partes.push(v.objetivo.charAt(0).toUpperCase() + v.objetivo.slice(1) + ".");
      if (v.contexto) partes.push("Contexto: " + v.contexto + ".");
      if (v.formato) partes.push("Formato da resposta: " + v.formato + ".");
      if (v.limites) partes.push("Importante: " + v.limites + ".");
      saida.textContent = partes.length ? partes.join("\n\n") : "Preencha as partes ao lado e o seu pedido aparece aqui.";
      medidor.textContent = n + " de 5 partes" + (n === 5 ? ": pedido completo!" : n >= 3 ? ": já dá para usar, e fica melhor com as 5." : "");
    }
    campos.forEach(function(c){ c.addEventListener("input", montar); });
    botao.addEventListener("click", function(){
      var texto = saida.textContent;
      function ok(){ botao.textContent = "Copiado!"; setTimeout(function(){ botao.textContent = "Copiar pedido"; }, 1800); }
      if (navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(texto).then(ok); }
      else { var a = document.createElement("textarea"); a.value = texto; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch(e){} document.body.removeChild(a); }
    });
    montar();
  });
})();
