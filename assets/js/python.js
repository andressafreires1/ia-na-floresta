/* IA na Floresta · editor de Python no navegador.
   Usa o Pyodide (Python dentro do navegador), carregado pela internet na primeira vez.
   Sem internet, o botão "Abrir num editor online" e o "Copiar código" continuam funcionando. */
(function(){
  "use strict";
  var VERSAO = "0.29.5";
  var FONTES = [
    "https://cdn.jsdelivr.net/npm/pyodide@" + VERSAO + "/",
    "https://unpkg.com/pyodide@" + VERSAO + "/"
  ];
  var EDITOR_ONLINE = "https://www.programiz.com/python-programming/online-compiler/";
  var pyodidePromessa = null;

  function carregarScript(url){
    return new Promise(function(ok, falha){
      var s = document.createElement("script");
      s.src = url; s.onload = ok; s.onerror = falha;
      document.head.appendChild(s);
    });
  }

  function carregarPython(aviso){
    if (pyodidePromessa) return pyodidePromessa;
    pyodidePromessa = (async function(){
      var ultimoErro = null;
      for (var i = 0; i < FONTES.length; i++){
        try {
          aviso("Preparando o Python (só demora na primeira vez)...");
          if (typeof window.loadPyodide !== "function"){
            await carregarScript(FONTES[i] + "pyodide.js");
          }
          var py = await window.loadPyodide({ indexURL: FONTES[i] });
          return py;
        } catch (e){ ultimoErro = e; }
      }
      pyodidePromessa = null;
      throw ultimoErro || new Error("sem conexão");
    })();
    return pyodidePromessa;
  }

  function traduzirErro(msg){
    var dicas = [
      [/SyntaxError/, "Erro de escrita (SyntaxError): confira parênteses, aspas e dois-pontos."],
      [/IndentationError/, "Erro de recuo (IndentationError): as linhas de dentro de um if, for ou def precisam começar com 4 espaços."],
      [/NameError/, "Nome desconhecido (NameError): você usou uma variável ou função antes de criar, ou escreveu o nome diferente."],
      [/TypeError/, "Tipos misturados (TypeError): talvez você esteja somando texto com número. Use int() ou float() para converter."],
      [/ValueError/, "Valor inválido (ValueError): o programa esperava um número e recebeu outra coisa."],
      [/ZeroDivisionError/, "Divisão por zero (ZeroDivisionError): não dá para dividir por 0."],
      [/EOFError/, "Faltou entrada (EOFError): o programa usa input(). Escreva as respostas na caixa de entradas, separadas por vírgula."]
    ];
    for (var i = 0; i < dicas.length; i++){ if (dicas[i][0].test(msg)) return dicas[i][1]; }
    return "Algo deu errado. Leia a última linha da mensagem acima e, se precisar, cole o código e o erro na IA pedindo uma explicação simples.";
  }

  document.querySelectorAll(".codigo").forEach(function(bloco){
    var area = bloco.querySelector("textarea");
    var saida = bloco.querySelector(".saida");
    var campoEntrada = bloco.querySelector(".entrada input");
    var original = area.value;
    var topo = bloco.querySelector(".codigo-topo");
    var acoes = document.createElement("div"); acoes.style.display = "flex"; acoes.style.gap = "8px"; acoes.style.flexWrap = "wrap";

    function botao(texto, classe){ var b = document.createElement("button"); b.type = "button"; b.className = "copiar " + (classe||""); b.textContent = texto; acoes.appendChild(b); return b; }
    var rodar = botao("Rodar");
    rodar.style.background = "#39a46a"; rodar.style.color = "#0d241b";
    var copiar = botao("Copiar código");
    var online = botao("Abrir num editor online");
    var refazer = botao("Voltar ao original");
    topo.appendChild(acoes);

    /* Tab vira 4 espaços */
    area.addEventListener("keydown", function(ev){
      if (ev.key === "Tab"){
        ev.preventDefault();
        var ini = area.selectionStart, fim = area.selectionEnd;
        area.value = area.value.slice(0, ini) + "    " + area.value.slice(fim);
        area.selectionStart = area.selectionEnd = ini + 4;
      }
    });

    refazer.addEventListener("click", function(){ area.value = original; saida.textContent = ""; saida.classList.remove("erro"); });

    copiar.addEventListener("click", function(){
      var t = document.createElement("textarea"); t.value = area.value; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); copiar.textContent = "Copiado!"; setTimeout(function(){ copiar.textContent = "Copiar código"; }, 1600); } catch(e){}
      document.body.removeChild(t);
    });

    online.addEventListener("click", function(){
      var t = document.createElement("textarea"); t.value = area.value; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch(e){}
      document.body.removeChild(t);
      saida.classList.remove("erro");
      saida.textContent = "O código foi copiado. No editor online que abriu, apague o exemplo de lá, cole (Ctrl + V) e clique em Run.";
      window.open(EDITOR_ONLINE, "_blank", "noopener");
    });

    rodar.addEventListener("click", async function(){
      saida.classList.remove("erro");
      rodar.disabled = true;
      function aviso(t){ saida.textContent = t; }
      try {
        var py = await carregarPython(aviso);
        var entradas = (campoEntrada && campoEntrada.value.trim()) ? campoEntrada.value.split(",").map(function(s){ return s.trim(); }) : [];
        var bytes = [];
        var codificar = new TextEncoder();
        function guardar(c){ bytes.push(c); }
        function texto(){ return new TextDecoder().decode(new Uint8Array(bytes)).replace(/\s+$/, ""); }
        py.setStdout({ raw: guardar });
        py.setStderr({ raw: guardar });
        py.setStdin({ stdin: function(){
          if (!entradas.length) return undefined;
          var resp = entradas.shift();
          codificar.encode(resp + "\n").forEach(guardar); /* mostra a resposta, como num terminal */
          return resp;
        } });
        aviso("Rodando...");
        try {
          await py.runPythonAsync(area.value);
          saida.textContent = texto() || "(O programa rodou, mas não mostrou nada. Use print() para mostrar resultados.)";
        } catch (erro){
          var msg = String(erro && erro.message || erro);
          var ultima = msg.trim().split("\n").slice(-1)[0];
          saida.classList.add("erro");
          var antes = texto();
          saida.textContent = (antes ? antes + "\n\n" : "") + ultima + "\n\n" + traduzirErro(msg);
        }
      } catch (e){
        saida.classList.add("erro");
        saida.textContent = "Não consegui preparar o Python aqui. Isso acontece quando a internet está fraca ou desligada.\nUse o botão \"Abrir num editor online\" quando tiver sinal, ou estude lendo o código e a explicação.";
      } finally { rodar.disabled = false; }
    });
  });
})();
