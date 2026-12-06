const m={};global.localStorage={getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}};
const V=require('./app.js'),T=require('./tests.js');
T.rodar(V,(i,n,ok,e)=>console.log((ok?'OK   ':'FALHA ')+n+(e?' -> '+e:''))).then(r=>{console.log(r.ok+'/'+r.total);process.exit(r.ok===r.total?0:1)});
