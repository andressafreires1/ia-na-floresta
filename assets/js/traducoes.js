/* IA na Floresta · ferramenta que cria o arquivo de uma tradução da comunidade.
   Funciona sem internet e não envia nada: só gera um arquivo neste computador. */
(function(){
  "use strict";
  var PT = window.TEXTOS_PT || {};
  var CHAVES = Object.keys(PT);
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }

  /* Lê o texto colado de uma planilha: colunas separadas por tabulação,
     células com quebra de linha vêm entre aspas. */
  function lerTabela(texto){
    var linhas = [], linha = [], campo = "", aspas = false, i = 0;
    texto = texto.replace(/\r\n?/g, "\n");
    while (i < texto.length){
      var c = texto[i];
      if (aspas){
        if (c === "\"" && texto[i+1] === "\""){ campo += "\""; i += 2; continue; }
        if (c === "\""){ aspas = false; i++; continue; }
        campo += c; i++; continue;
      }
      if (c === "\"" && campo === ""){ aspas = true; i++; continue; }
      if (c === "\t"){ linha.push(campo); campo = ""; i++; continue; }
      if (c === "\n"){ linha.push(campo); linhas.push(linha); linha = []; campo = ""; i++; continue; }
      campo += c; i++;
    }
    if (campo !== "" || linha.length){ linha.push(campo); linhas.push(linha); }
    return linhas;
  }

  var arquivo = null;

  function conferir(){
    var res = $("t-resultado");
    var nome = $("t-nome").value.trim();
    var nomePt = $("t-nome-pt").value.trim();
    var creditos = $("t-creditos").value.trim();
    var espaco = $("t-espaco").value;
    arquivo = null; $("t-baixar").disabled = true; $("t-texto-bloco").hidden = true;

    var textos = {}, desconhecidas = [], semColuna = 0;
    lerTabela($("t-colar").value).forEach(function(cols){
      if (!cols.length || (cols.length === 1 && !cols[0].trim())) return;
      var chave = (cols[0] || "").trim();
      if (!chave || /^chave$/i.test(chave)) return;
      if (cols.length < 2){ semColuna++; return; }
      if (!Object.prototype.hasOwnProperty.call(PT, chave)){ desconhecidas.push(chave); return; }
      var trad = cols.slice(1).join(" ").trim();
      if (trad) textos[chave] = trad;
    });

    var feitas = Object.keys(textos).length;
    var faltam = CHAVES.filter(function(k){ return !textos[k]; });
    var html = "";
    if (!nome){
      res.innerHTML = '<div class="relatorio"><p class="alerta">Escreva o nome da língua antes de conferir.</p></div>';
      return;
    }
    if (!feitas){
      res.innerHTML = '<div class="relatorio"><p class="alerta">Não encontrei nenhuma tradução no texto colado.</p>' +
        '<p>Na planilha, selecione juntas as colunas <strong>Chave</strong> e <strong>Tradução</strong>, copie e cole aqui.</p></div>';
      return;
    }
    html += '<p class="ok">' + feitas + ' de ' + CHAVES.length + ' frases traduzidas.</p>';
    if (faltam.length){
      html += '<p>Faltam ' + faltam.length + ' frases. Elas vão aparecer em português até serem traduzidas. Pode gerar o arquivo assim mesmo e completar depois.</p>';
    }
    if (desconhecidas.length){
      html += '<p class="alerta">Estas chaves não existem no portal e foram deixadas de fora: ' + desconhecidas.map(esc).join(", ") + '. Confira se a coluna Chave não foi mudada.</p>';
    }
    if (semColuna){
      html += '<p class="alerta">' + semColuna + ' linhas vieram sem a coluna Tradução e foram ignoradas.</p>';
    }
    html += '<details class="resposta"><summary>Ver frase por frase</summary><table class="tabela"><tr><th>Português</th><th>Tradução</th></tr>' +
      CHAVES.map(function(k){ return '<tr><td>' + esc(PT[k]) + '</td><td>' + (textos[k] ? esc(textos[k]) : '<span class="mudo">falta</span>') + '</td></tr>'; }).join("") +
      '</table></details>';

    var dados = {
      espaco: espaco, nome: nome, nome_pt: nomePt, creditos: creditos,
      data: new Date().toISOString().slice(0, 10), textos: textos
    };
    var conteudo = "/* Tradução do material IA na Floresta, feita pela comunidade. Espaço: " + espaco + ". */\n" +
      "window.TRADUCOES = window.TRADUCOES || [];\n" +
      "window.TRADUCOES.push(" + JSON.stringify(dados, null, 2) + ");\n";
    arquivo = { nome: espaco + ".js", conteudo: conteudo };
    html += '<p>Arquivo pronto: <code>' + esc(arquivo.nome) + '</code>. Clique em <strong>Baixar o arquivo</strong> e siga os passos de onde salvar.</p>';
    res.innerHTML = '<div class="relatorio">' + html + '</div>';
    $("t-baixar").disabled = false;
    $("t-texto").value = conteudo;
    $("t-texto-bloco").hidden = false;
  }

  function baixar(){
    if (!arquivo) return;
    try {
      var blob = new Blob([arquivo.conteudo], {type: "text/javascript;charset=utf-8"});
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = arquivo.nome;
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    } catch(e){
      $("t-texto-bloco").hidden = false;
    }
  }

  function mostrarLista(){
    var alvo = $("t-lista");
    if (!alvo || !window.IAF || !window.IAF.listarTraducoes) return;
    var trads = window.IAF.listarTraducoes();
    if (!trads.length) return;
    alvo.innerHTML = '<table class="tabela"><tr><th>Língua</th><th>Frases</th><th>Créditos</th><th>Data</th></tr>' +
      trads.map(function(t){
        var n = CHAVES.filter(function(k){ return t.textos[k]; }).length;
        return '<tr><td><strong>' + esc(t.nome) + '</strong>' + (t.nome_pt ? '<br><span class="mudo">' + esc(t.nome_pt) + '</span>' : '') +
          '</td><td>' + n + ' de ' + CHAVES.length + '</td><td>' + esc(t.creditos || "") + '</td><td>' + esc(t.data || "") + '</td></tr>';
      }).join("") + '</table><p><a href="essencial.html">Ver O essencial nessas línguas</a></p>';
  }

  if ($("t-gerar")){
    $("t-gerar").addEventListener("click", conferir);
    $("t-baixar").addEventListener("click", baixar);
  }
  mostrarLista();
})();
