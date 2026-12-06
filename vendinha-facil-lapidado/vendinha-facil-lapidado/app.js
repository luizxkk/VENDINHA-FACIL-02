(function (g) {
  let NS = 'vf_';
  const dig = s => String(s == null ? '' : s).replace(/\D/g, '');
  const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const num = v => String(v).trim() === '' ? NaN : Number(String(v).replace(',', '.'));
  const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const br = s => s ? s.split('-').reverse().join('/') : '';

  function fmtTel(t) {
    const d = dig(t);
    if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    if (d.length === 13 && d.startsWith('55')) return `+55 (${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
    if (d.length === 12 && d.startsWith('55')) return `+55 (${d.slice(2, 4)}) ${d.slice(4, 8)}-${d.slice(8)}`;
    return d || String(t || '');
  }

  function get(k) {
    const r = localStorage.getItem(NS + k);
    if (r === null) return [];
    try {
      const d = JSON.parse(r);
      if (!Array.isArray(d)) throw 0;
      return d;
    } catch (e) {
      throw new Error('Dados corrompidos em "' + k + '". Restaure um backup.');
    }
  }

  function wr(k, d) {
    try {
      localStorage.setItem(NS + k, JSON.stringify(d));
    } catch (e) {
      throw new Error('Não foi possível salvar: armazenamento cheio ou bloqueado.');
    }
  }

  function saveCliente(c, old) {
    const nome = String(c.nome || '').trim();
    const tel = dig(c.telefone);
    if (!nome) throw new Error('Informe o nome do cliente.');
    if (tel.length < 10 || tel.length > 13) throw new Error('Telefone inválido. Use DDD + número.');
    const l = get('clientes');
    const o = old ? dig(old) : null;
    if (l.some(x => x.telefone === tel && x.telefone !== o)) {
      throw new Error('Já existe um cliente cadastrado com este telefone.');
    }
    const n = {
      nome,
      telefone: tel,
      companhia: String(c.companhia || '').trim(),
      pelotao: String(c.pelotao || '').trim()
    };
    const i = o ? l.findIndex(x => x.telefone === o) : -1;
    if (i >= 0) l[i] = n;
    else l.push(n);
    wr('clientes', l);
    return n;
  }

  function delCliente(tel) {
    wr('clientes', get('clientes').filter(x => x.telefone !== dig(tel)));
  }

  function saveProduto(p, old) {
    const nome = String(p.nome || '').trim();
    if (!nome) throw new Error('Informe o nome do produto.');
    const custo = num(p.custo);
    const venda = num(p.venda);
    const est = num(p.estoque);
    if (!(custo >= 0) || !(venda >= 0)) throw new Error('Informe preços de custo e de venda válidos.');
    if (!Number.isInteger(est) || est < 0) throw new Error('O estoque deve ser um número inteiro, 0 ou mais.');
    const l = get('produtos');
    const k = s => String(s || '').toLowerCase();
    if (l.some(x => k(x.nome) === k(nome) && k(x.nome) !== k(old))) {
      throw new Error('Já existe um produto cadastrado com este nome.');
    }
    const n = {
      nome,
      custo: r2(custo),
      venda: r2(venda),
      estoque: est,
      imagem: p.imagem || ''
    };
    const i = old ? l.findIndex(x => k(x.nome) === k(old)) : -1;
    if (i >= 0) l[i] = n;
    else l.push(n);
    wr('produtos', l);
    return n;
  }

  function delProduto(nome) {
    wr('produtos', get('produtos').filter(x => x.nome !== nome));
  }

  const lucro = (c, v, e) => {
    const un = r2(num(v) - num(c));
    const pot = r2(un * num(e));
    return {
      un: Number.isFinite(un) ? un : 0,
      pot: Number.isFinite(pot) ? pot : 0
    };
  };

  function calc(itens, primeiro, hoje) {
    const un = itens.reduce((a, i) => a + i.qtd, 0);
    const orig = r2(itens.reduce((a, i) => a + i.qtd * i.preco, 0));
    const ac = primeiro ? r2(un) : 0;
    const d = hoje || new Date();
    return {
      unidades: un,
      original: orig,
      acrescimo: ac,
      total: r2(orig + ac),
      previsto: primeiro ? iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)) : ''
    };
  }

  function vender(tel, itens, primeiro, hoje) {
    const cl = get('clientes').find(c => c.telefone === dig(tel));
    if (!cl) throw new Error('Selecione um cliente.');
    if (!itens || !itens.length) throw new Error('O carrinho está vazio.');
    const ps = get('produtos');
    const vs = get('vendas');
    const agg = {};
    itens.forEach(i => {
      agg[i.produto] = (agg[i.produto] || 0) + i.qtd;
    });
    const lin = [];
    for (const n in agg) {
      const p = ps.find(x => x.nome === n);
      const q = agg[n];
      if (!p) throw new Error('Produto não encontrado: ' + n);
      if (!Number.isInteger(q) || q < 1) throw new Error('Quantidade inválida para ' + n + '.');
      if (q > p.estoque) throw new Error('Estoque insuficiente de ' + n + ' (disponível: ' + p.estoque + ').');
      lin.push({ produto: n, qtd: q, preco: p.venda });
    }
    const c = calc(lin, primeiro, hoje);
    const d = hoje || new Date();
    const v = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      cliente: cl.nome,
      telefone: cl.telefone,
      data: iso(d),
      itens: lin,
      original: c.original,
      acrescimo: c.acrescimo,
      total: c.total,
      primeiro: !!primeiro,
      valorPrimeiro: primeiro ? c.total : 0,
      previsto: c.previsto
    };
    wr('produtos', ps.map(p => agg[p.nome] ? Object.assign({}, p, { estoque: p.estoque - agg[p.nome] }) : p));
    try {
      wr('vendas', vs.concat([v]));
    } catch (e) {
      wr('produtos', ps);
      throw e;
    }
    return v;
  }

  function stats() {
    const c = get('clientes');
    const p = get('produtos');
    const v = get('vendas');
    return {
      clientes: c.length,
      produtos: p.length,
      unidades: p.reduce((a, x) => a + x.estoque, 0),
      vendas: r2(v.reduce((a, x) => a + x.total, 0)),
      primeiro: r2(v.reduce((a, x) => a + x.valorPrimeiro, 0))
    };
  }

  function verificar() {
    const o = [];
    try {
      const c = get('clientes');
      const p = get('produtos');
      const v = get('vendas');
      if (new Set(c.map(x => x.telefone)).size !== c.length) o.push('Há clientes com telefone repetido.');
      if (new Set(p.map(x => x.nome.toLowerCase())).size !== p.length) o.push('Há produtos com nome repetido.');
      if (p.some(x => !Number.isInteger(x.estoque) || x.estoque < 0)) o.push('Há produto com estoque inválido.');
      if (v.some(x => Math.abs(x.total - (x.original + x.acrescimo)) > 0.005)) o.push('Há venda com total inconsistente.');
    } catch (x) {
      o.push(x.message);
    }
    return o;
  }

  function exportar() {
    return JSON.stringify({
      app: 'vendinha-facil',
      versao: 1,
      exportadoEm: new Date().toISOString(),
      clientes: get('clientes'),
      produtos: get('produtos'),
      vendas: get('vendas')
    }, null, 2);
  }

  function validar(txt) {
    let d;
    try {
      d = JSON.parse(txt);
    } catch (e) {
      throw new Error('O arquivo não é um JSON válido.');
    }
    if (!d || d.app !== 'vendinha-facil') throw new Error('Este arquivo não é um backup do Vendinha Fácil.');
    const s = x => typeof x === 'string';
    const ok = (a, f) => Array.isArray(a) && a.every(f);
    if (!ok(d.clientes, c => s(c.nome) && c.nome && /^\d{10,13}$/.test(c.telefone) && s(c.companhia) && s(c.pelotao))) {
      throw new Error('Backup com clientes inválidos.');
    }
    if (!ok(d.produtos, p => s(p.nome) && p.nome && p.custo >= 0 && p.venda >= 0 && Number.isInteger(p.estoque) && p.estoque >= 0)) {
      throw new Error('Backup com produtos inválidos.');
    }
    if (!ok(d.vendas, v => s(v.cliente) && v.data && v.total >= 0 && typeof v.primeiro === 'boolean' && v.valorPrimeiro >= 0 && Array.isArray(v.itens))) {
      throw new Error('Backup com vendas inválidas.');
    }
    if (
      new Set(d.clientes.map(c => c.telefone)).size !== d.clientes.length ||
      new Set(d.produtos.map(p => p.nome.toLowerCase())).size !== d.produtos.length
    ) {
      throw new Error('Backup com registros duplicados.');
    }
    return d;
  }

  function importar(txt) {
    const d = validar(txt);
    const a = [get('clientes'), get('produtos'), get('vendas')];
    try {
      wr('clientes', d.clientes);
      wr('produtos', d.produtos);
      wr('vendas', d.vendas);
    } catch (e) {
      try {
        wr('clientes', a[0]);
        wr('produtos', a[1]);
        wr('vendas', a[2]);
      } catch (_) {}
      throw e;
    }
  }

  function imgPng(f) {
    return new Promise((ok, no) => {
      if (f.type !== 'image/png') return no(new Error('Selecione uma imagem no formato PNG (.png).'));
      const u = URL.createObjectURL(f);
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, 160 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * s) || 1;
        cv.height = Math.round(im.height * s) || 1;
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(u);
        ok(cv.toDataURL('image/png'));
      };
      im.onerror = () => no(new Error('Não foi possível ler a imagem selecionada.'));
      im.src = u;
    });
  }

  function msg(v) {
    const L = ['*Vendinha Fácil*', 'Cliente: ' + v.cliente, 'Data: ' + br(v.data), ''];
    v.itens.forEach(i => L.push(i.qtd + 'x ' + i.produto + ' - ' + brl(i.qtd * i.preco)));
    L.push('', 'Valor original: ' + brl(v.original));
    if (v.primeiro) L.push('Acréscimo (pagar dia primeiro): ' + brl(v.acrescimo));
    L.push('*Valor final: ' + brl(v.total) + '*');
    if (v.primeiro) L.push('Pagamento previsto: ' + br(v.previsto));
    return L.join('\n');
  }

  const waNum = t => {
    const d = dig(t);
    return d.length <= 11 ? '55' + d : d;
  };
  const waUrl = v => 'https://wa.me/' + waNum(v.telefone) + '?text=' + encodeURIComponent(msg(v));

  const VF = {
    ns: x => { if (x) NS = x; return NS; },
    get, saveCliente, delCliente, saveProduto, delProduto,
    lucro, calc, vender, stats, verificar,
    exportar, validar, importar, imgPng,
    msg, waUrl, waNum, brl, br, iso, dig, fmtTel
  };

  if (typeof module !== 'undefined') module.exports = VF;
  else g.VF = VF;
})(this);
