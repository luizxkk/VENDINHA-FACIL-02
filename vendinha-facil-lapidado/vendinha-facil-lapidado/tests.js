(function(g){
const eq=(a,b,m)=>{if(a!==b)throw new Error(m+': esperado '+b+', obtido '+a)};
const th=(f,m)=>{try{f()}catch(e){return}throw new Error('Deveria falhar: '+m)};
const cli={nome:'Fulano Teste',telefone:'(61) 99999-0001',companhia:'1ª Cia',pelotao:'2º Pel'};
const prod=(n,e)=>({nome:n,custo:3,venda:5,estoque:e,imagem:''});
const T=[
['Clientes: cadastrar, consultar, editar e excluir',V=>{V.saveCliente(cli);eq(V.get('clientes').length,1,'cadastro');
 V.saveCliente(Object.assign({},cli,{nome:'Fulano Editado'}),'61999990001');eq(V.get('clientes')[0].nome,'Fulano Editado','edição');
 V.delCliente('61999990001');eq(V.get('clientes').length,0,'exclusão')}],
['Clientes: telefone é chave única',V=>{V.saveCliente(cli);th(()=>V.saveCliente(Object.assign({},cli,{nome:'Outro'})),'telefone duplicado')}],
['Produtos: cadastrar, editar, excluir e lucro bruto',V=>{V.saveProduto(prod('Bala',10));eq(V.get('produtos').length,1,'cadastro');
 const l=V.lucro(3,5,10);eq(l.un,2,'lucro unitário');eq(l.pot,20,'lucro potencial');
 V.saveProduto(prod('Bala',7),'Bala');eq(V.get('produtos')[0].estoque,7,'edição');
 V.delProduto('Bala');eq(V.get('produtos').length,0,'exclusão')}],
['Produtos: nome é chave única',V=>{V.saveProduto(prod('Bala',1));th(()=>V.saveProduto(prod('bala',1)),'nome duplicado')}],
['Pagamento dia primeiro: 3 x R$ 5,00 = 15 + 3 = 18',V=>{
 const c=V.calc([{produto:'x',qtd:3,preco:5}],true,new Date(2026,11,6));
 eq(c.original,15,'original');eq(c.acrescimo,3,'acréscimo');eq(c.total,18,'total');eq(c.previsto,'2027-01-01','data prevista');
 eq(V.calc([{produto:'x',qtd:3,preco:5}],false).total,15,'sem acréscimo')}],
['Venda: baixa o estoque e registra o histórico',V=>{V.saveCliente(cli);V.saveProduto(prod('Bala',10));
 const v=V.vender('61999990001',[{produto:'Bala',qtd:3}],true,new Date(2026,11,6));
 eq(V.get('produtos')[0].estoque,7,'estoque');eq(V.get('vendas').length,1,'histórico');eq(v.total,18,'total');eq(v.valorPrimeiro,18,'valor dia primeiro')}],
['Venda: bloqueia quantidade acima do estoque',V=>{V.saveCliente(cli);V.saveProduto(prod('Bala',2));
 th(()=>V.vender('61999990001',[{produto:'Bala',qtd:3}],false),'estoque insuficiente');
 eq(V.get('produtos')[0].estoque,2,'estoque intacto');eq(V.get('vendas').length,0,'sem venda')}],
['Persistência: dados gravados no armazenamento local',V=>{V.saveCliente(cli);
 const raw=JSON.parse(localStorage.getItem(V.ns()+'clientes'));eq(raw[0].telefone,'61999990001','dado gravado')}],
['Indicadores da Home',V=>{V.saveCliente(cli);V.saveProduto(prod('Bala',10));V.vender('61999990001',[{produto:'Bala',qtd:2}],true);
 const s=V.stats();eq(s.clientes,1,'clientes');eq(s.produtos,1,'produtos');eq(s.unidades,8,'unidades');eq(s.vendas,12,'vendas');eq(s.primeiro,12,'dia primeiro')}],
['Backup: exportar e importar',V=>{V.saveCliente(cli);V.saveProduto(prod('Bala',10));const j=V.exportar();
 V.delCliente('61999990001');V.importar(j);eq(V.get('clientes').length,1,'restaurado')}],
['Backup: arquivo inválido é rejeitado sem apagar dados',V=>{V.saveCliente(cli);
 th(()=>V.importar('{"app":"outro"}'),'app errado');th(()=>V.importar('não é json'),'json inválido');
 eq(V.get('clientes').length,1,'dados preservados')}]];
async function rodar(V,cb){
 const ant=V.ns(),limpa=()=>['clientes','produtos','vendas'].forEach(k=>localStorage.removeItem('vft_'+k));
 V.ns('vft_');let ok=0;
 for(let i=0;i<T.length;i++){limpa();try{await T[i][1](V);ok++;cb(i,T[i][0],true)}catch(x){cb(i,T[i][0],false,x.message)}}
 limpa();V.ns(ant);return{ok,total:T.length}}
const X={rodar,total:T.length};if(typeof module!=='undefined')module.exports=X;else g.VFT=X;
})(this);
