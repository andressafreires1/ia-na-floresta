/* Ferramentas do portal: caderno de vendas, preço justo, catálogo e cartões de estudo.
   Tudo funciona sem internet. Os dados ficam só neste navegador. */
(function(){
  "use strict";
  function ler(k, padrao){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch(e){ return padrao; } }
  function salvar(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function $(sel, raiz){ return (raiz || document).querySelector(sel); }
  function el(tag, txt, classe){ var e = document.createElement(tag); if (txt != null) e.textContent = txt; if (classe) e.className = classe; return e; }
  function num(v){ var n = parseFloat(String(v).replace(/\./g, "").replace(",", ".")); return isNaN(n) ? 0 : n; }
  function reais(v){ return "R$ " + v.toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2}); }
  function hoje(){ var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
  function dataBR(s){ var p = s.split("-"); return p[2] + "/" + p[1]; }
  function copiar(texto, botao){
    var orig = botao.textContent;
    function ok(){ botao.textContent = "Copiado!"; setTimeout(function(){ botao.textContent = orig; }, 1800); }
    if (navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(texto).then(ok, velho); } else velho();
    function velho(){ var a = document.createElement("textarea"); a.value = texto; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch(e){} document.body.removeChild(a); }
  }
  /* Botão que pede confirmação com um segundo clique (sem janelas do navegador) */
  function confirmar(botao, acao){
    var orig = botao.textContent, armado = false, t;
    botao.addEventListener("click", function(){
      if (!armado){ armado = true; botao.textContent = "Clique de novo para confirmar"; botao.classList.add("alerta"); t = setTimeout(function(){ armado = false; botao.textContent = orig; botao.classList.remove("alerta"); }, 4000); return; }
      clearTimeout(t); armado = false; botao.textContent = orig; botao.classList.remove("alerta"); acao();
    });
  }

  /* ================= 1. Caderno de vendas ================= */
  var cv = $("#app-vendas");
  if (cv){
    var CHAVE = "iaf:app:vendas";
    var dados = ler(CHAVE, {produtos: [], vendas: []});
    var selProd = $("[name=venda-produto]", cv), lista = $(".lista-produtos", cv), ultimas = $(".ultimas", cv), barras = $(".barras", cv);
    $("[name=venda-data]", cv).value = hoje();
    function guardar(){ salvar(CHAVE, dados); desenhar(); }
    function desenhar(){
      lista.innerHTML = ""; selProd.innerHTML = "";
      if (!dados.produtos.length){ lista.appendChild(el("li", "Nenhum produto ainda. Cadastre o primeiro acima.", "vazio")); }
      dados.produtos.forEach(function(p, i){
        var li = el("li"); li.appendChild(el("strong", p.nome)); li.appendChild(el("span", " " + reais(p.preco) + (p.custo ? " · custo " + reais(p.custo) : "")));
        var x = el("button", "Tirar", "mini"); x.type = "button"; x.addEventListener("click", function(){ dados.produtos.splice(i, 1); guardar(); });
        li.appendChild(x); lista.appendChild(li);
        var o = el("option", p.nome); o.value = i; selProd.appendChild(o);
      });
      var dHoje = hoje(), mes = dHoje.slice(0, 7), tHoje = 0, tMes = 0, lucro = 0, porProd = {};
      dados.vendas.forEach(function(v){
        var total = v.qtd * v.preco;
        if (v.data === dHoje) tHoje += total;
        if (v.data.slice(0, 7) === mes){ tMes += total; lucro += v.qtd * (v.preco - (v.custo || 0)); porProd[v.nome] = (porProd[v.nome] || 0) + total; }
      });
      $(".r-hoje", cv).textContent = reais(tHoje); $(".r-mes", cv).textContent = reais(tMes); $(".r-lucro", cv).textContent = reais(lucro);
      barras.innerHTML = "";
      var nomes = Object.keys(porProd).sort(function(a, b){ return porProd[b] - porProd[a]; });
      var maior = nomes.length ? porProd[nomes[0]] : 1;
      if (!nomes.length) barras.appendChild(el("p", "As vendas do mês aparecem aqui, produto por produto.", "mudo"));
      nomes.forEach(function(n){
        var linha = el("div", null, "barra"); linha.appendChild(el("span", n, "nome"));
        var trilho = el("span", null, "trilho"); var cheio = el("span", null, "cheio"); cheio.style.width = Math.max(4, porProd[n] / maior * 100) + "%"; trilho.appendChild(cheio);
        linha.appendChild(trilho); linha.appendChild(el("span", reais(porProd[n]), "valor")); barras.appendChild(linha);
      });
      ultimas.innerHTML = "";
      dados.vendas.slice(-8).reverse().forEach(function(v){
        var li = el("li"); li.appendChild(el("span", dataBR(v.data) + " · " + v.qtd + " × " + v.nome + " = " + reais(v.qtd * v.preco)));
        var x = el("button", "Apagar", "mini"); x.type = "button";
        x.addEventListener("click", function(){ var i = dados.vendas.indexOf(v); if (i > -1){ dados.vendas.splice(i, 1); guardar(); } });
        li.appendChild(x); ultimas.appendChild(li);
      });
    }
    $(".form-produto", cv).addEventListener("submit", function(e){
      e.preventDefault();
      var nome = this.elements["produto-nome"].value.trim(), preco = num(this.elements["produto-preco"].value), custo = num(this.elements["produto-custo"].value);
      if (!nome || !preco){ $(".aviso-produto", cv).textContent = "Escreva o nome e o preço."; return; }
      $(".aviso-produto", cv).textContent = "";
      dados.produtos.push({nome: nome, preco: preco, custo: custo}); this.reset(); guardar();
    });
    $(".form-venda", cv).addEventListener("submit", function(e){
      e.preventDefault();
      var p = dados.produtos[selProd.value], qtd = num(this.elements["venda-qtd"].value) || 1, data = this.elements["venda-data"].value || hoje();
      if (!p){ $(".aviso-venda", cv).textContent = "Cadastre um produto primeiro."; return; }
      $(".aviso-venda", cv).textContent = "Venda anotada!";
      setTimeout(function(){ $(".aviso-venda", cv).textContent = ""; }, 1500);
      dados.vendas.push({nome: p.nome, preco: p.preco, custo: p.custo, qtd: qtd, data: data}); this.elements["venda-qtd"].value = 1; guardar();
    });
    $("[data-exemplo]", cv).addEventListener("click", function(){
      var d = hoje();
      dados = {produtos: [{nome: "Colar de sementes", preco: 35, custo: 8}, {nome: "Brinco", preco: 20, custo: 5}, {nome: "Pulseira", preco: 15, custo: 4}],
               vendas: [{nome: "Colar de sementes", preco: 35, custo: 8, qtd: 3, data: d}, {nome: "Brinco", preco: 20, custo: 5, qtd: 4, data: d}, {nome: "Pulseira", preco: 15, custo: 4, qtd: 2, data: d}]};
      guardar();
    });
    confirmar($("[data-limpar]", cv), function(){ dados = {produtos: [], vendas: []}; guardar(); });
    $("[data-copiar-resumo]", cv).addEventListener("click", function(){
      var t = "Resumo de vendas\nHoje: " + $(".r-hoje", cv).textContent + "\nNo mês: " + $(".r-mes", cv).textContent + "\nLucro no mês: " + $(".r-lucro", cv).textContent;
      barras.querySelectorAll(".barra").forEach(function(b){ t += "\n- " + b.querySelector(".nome").textContent + ": " + b.querySelector(".valor").textContent; });
      copiar(t, this);
    });
    desenhar();
  }

  /* ================= 2. Preço justo ================= */
  var pj = $("#app-preco");
  if (pj){
    function calc(){
      var f = function(n){ return num(pj.querySelector("[name=" + n + "]").value); };
      var mat = f("material"), horas = f("horas"), hora = f("valor-hora"), margem = f("margem"), desc = f("desconto"), qtd = f("qtd-atacado") || 1;
      var custo = mat + horas * hora, preco = custo * (1 + margem / 100), atac = preco * (1 - desc / 100);
      $(".p-final", pj).textContent = reais(preco);
      $(".p-atacado", pj).textContent = reais(atac) + " cada · " + reais(atac * qtd) + " no total (" + qtd + " peças)";
      var passos = ["Material: " + reais(mat), "Trabalho: " + horas.toLocaleString("pt-BR") + " h × " + reais(hora) + " = " + reais(horas * hora), "Custo: " + reais(mat) + " + " + reais(horas * hora) + " = " + reais(custo)];
      if (margem) passos.push("Com " + margem + "% a mais para o negócio crescer: " + reais(preco));
      if (desc) passos.push("Atacado com " + desc + "% de desconto: " + reais(atac) + " cada");
      var ol = $(".p-passos", pj); ol.innerHTML = ""; passos.forEach(function(p){ ol.appendChild(el("li", p)); });
    }
    pj.querySelectorAll("input").forEach(function(i){ i.addEventListener("input", calc); });
    calc();
  }

  /* ================= 3. Catálogo e cardápio ================= */
  var ct = $("#app-catalogo");
  if (ct){
    var CH = "iaf:app:catalogo";
    var cat = ler(CH, {negocio: "", pedido: "", itens: []});
    var listaC = $(".itens", ct), saida = $(".mensagem", ct);
    ct.querySelector("[name=negocio]").value = cat.negocio; ct.querySelector("[name=pedido]").value = cat.pedido;
    function montar(){
      cat.negocio = ct.querySelector("[name=negocio]").value.trim(); cat.pedido = ct.querySelector("[name=pedido]").value.trim(); salvar(CH, cat);
      var tipo = ct.querySelector("[name=tipo]:checked").value, lingua = ct.querySelector("[name=lingua]:checked").value;
      var T = {pt: {cat: "Catálogo", card: "Cardápio de hoje", pedir: "Como pedir"}, en: {cat: "Catalog", card: "Today's menu", pedir: "How to order"}};
      function bloco(l){
        var titulo = (tipo === "cardapio" ? T[l].card : T[l].cat) + (cat.negocio ? " · " + cat.negocio : "");
        var linhas = ["*" + titulo + "*", ""];
        cat.itens.forEach(function(it){ linhas.push("• " + it.nome + ": " + reais(it.preco) + (it.desc ? "\n   " + it.desc : "")); });
        if (cat.pedido) linhas.push("", T[l].pedir + ": " + cat.pedido);
        return linhas.join("\n");
      }
      var texto = lingua === "ambas" ? bloco("pt") + "\n\n---\n\n" + bloco("en") : bloco(lingua);
      saida.textContent = cat.itens.length ? texto : "Adicione os itens e a mensagem aparece aqui.";
      listaC.innerHTML = "";
      cat.itens.forEach(function(it, i){
        var li = el("li"); li.appendChild(el("strong", it.nome)); li.appendChild(el("span", " " + reais(it.preco)));
        var x = el("button", "Tirar", "mini"); x.type = "button"; x.addEventListener("click", function(){ cat.itens.splice(i, 1); montar(); }); li.appendChild(x); listaC.appendChild(li);
      });
      $(".dica-ingles", ct).hidden = lingua === "pt";
    }
    $(".form-item", ct).addEventListener("submit", function(e){
      e.preventDefault();
      var n = this.elements["item-nome"].value.trim(), p = num(this.elements["item-preco"].value), d = this.elements["item-desc"].value.trim();
      if (!n) return;
      cat.itens.push({nome: n, preco: p, desc: d}); this.reset(); montar();
    });
    ct.querySelectorAll("input[name=negocio],input[name=pedido],input[name=tipo],input[name=lingua]").forEach(function(i){ i.addEventListener("input", montar); i.addEventListener("change", montar); });
    $("[data-copiar-msg]", ct).addEventListener("click", function(){ copiar(saida.textContent, this); });
    $("[data-exemplo]", ct).addEventListener("click", function(){
      cat = {negocio: "Cozinha da Dona Rosa", pedido: "chame no WhatsApp até as 10h", itens: [{nome: "Peixe moqueado com farinha", preco: 25, desc: "acompanha salada e pimenta"}, {nome: "Tacacá", preco: 15, desc: ""}, {nome: "Suco de cupuaçu", preco: 6, desc: "copo de 300 ml"}]};
      ct.querySelector("[name=negocio]").value = cat.negocio; ct.querySelector("[name=pedido]").value = cat.pedido;
      ct.querySelector("[name=tipo][value=cardapio]").checked = true; montar();
    });
    confirmar($("[data-limpar]", ct), function(){ cat = {negocio: "", pedido: "", itens: []}; ct.querySelector("[name=negocio]").value = ""; ct.querySelector("[name=pedido]").value = ""; montar(); });
    montar();
  }

  /* ================= 4. Cartões de estudo ================= */
  var ce = $("#app-cartoes");
  if (ce){
    var CHC = "iaf:app:cartoes";
    var baralho = ler(CHC, []);
    var ordem = [], pos = 0, acertos = 0, erros = 0;
    var frente = $(".cartao-frente", ce), verso = $(".cartao-verso", ce), placar = $(".placar-cartoes", ce), listaE = $(".lista-cartoes", ce);
    function guardarC(){ salvar(CHC, baralho); desenharC(); }
    function desenharC(){
      listaE.innerHTML = "";
      baralho.forEach(function(c, i){
        var li = el("li"); li.appendChild(el("strong", c.p)); li.appendChild(el("span", " " + c.r));
        var x = el("button", "Tirar", "mini"); x.type = "button"; x.addEventListener("click", function(){ baralho.splice(i, 1); guardarC(); }); li.appendChild(x); listaE.appendChild(li);
      });
      $(".contagem-cartoes", ce).textContent = baralho.length === 1 ? "1 cartão" : baralho.length + " cartões";
    }
    function embaralhar(){
      ordem = baralho.map(function(_, i){ return i; });
      for (var i = ordem.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = ordem[i]; ordem[i] = ordem[j]; ordem[j] = t; }
      pos = 0; acertos = 0; erros = 0; mostrar();
    }
    function mostrar(){
      verso.hidden = true; $(".acoes-resposta", ce).hidden = true; $("[data-ver]", ce).hidden = false;
      if (!baralho.length){ frente.textContent = "Crie alguns cartões ou carregue o exemplo."; $("[data-ver]", ce).hidden = true; placar.textContent = ""; return; }
      if (pos >= ordem.length){ frente.textContent = "Fim da rodada! Você acertou " + acertos + " de " + ordem.length + "."; $("[data-ver]", ce).hidden = true; placar.textContent = "Clique em Embaralhar para treinar de novo."; return; }
      var c = baralho[ordem[pos]]; frente.textContent = c.p; verso.textContent = c.r;
      placar.textContent = "Cartão " + (pos + 1) + " de " + ordem.length + " · acertos: " + acertos + " · para rever: " + erros;
    }
    $("[data-ver]", ce).addEventListener("click", function(){ verso.hidden = false; this.hidden = true; $(".acoes-resposta", ce).hidden = false; });
    $("[data-acertei]", ce).addEventListener("click", function(){ acertos++; pos++; mostrar(); });
    $("[data-errei]", ce).addEventListener("click", function(){ erros++; ordem.push(ordem[pos]); pos++; mostrar(); });
    $("[data-embaralhar]", ce).addEventListener("click", embaralhar);
    $(".form-cartao", ce).addEventListener("submit", function(e){
      e.preventDefault();
      var p = this.elements["c-pergunta"].value.trim(), r = this.elements["c-resposta"].value.trim();
      if (!p || !r) return; baralho.push({p: p, r: r}); this.reset(); guardarC(); embaralhar();
    });
    $("[data-exemplo]", ce).addEventListener("click", function(){
      baralho = [{p: "O que é um pedido (prompt)?", r: "O que a gente escreve para a IA."},
                 {p: "Quais são as 5 partes da receita do pedido?", r: "Papel, objetivo, contexto, formato e limites."},
                 {p: "O que fazer quando a IA dá um número, uma data ou uma lei?", r: "Conferir em outro lugar antes de usar."},
                 {p: "Qual é a regra de ouro sobre dados?", r: "Nada pessoal, nada sagrado."},
                 {p: "Para que serve o modo Pesquisar?", r: "Para informações atuais, com links para conferir."},
                 {p: "O que é viés?", r: "Quando a IA repete preconceitos ou erra mais com o que conhece pouco."}];
      guardarC(); embaralhar();
    });
    confirmar($("[data-limpar]", ce), function(){ baralho = []; guardarC(); embaralhar(); });
    desenharC(); embaralhar();
  }
})();
