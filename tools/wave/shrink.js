/* Step 2: cuts away what the official settings never use. First it runs the complete translation for 12000 invented crashes and listens which way every switch goes. A switch is only cut if it depends on nothing but settings (CONFIG), never on the crash itself.
   node --expose-internals shrink.js <translated.js> <out.js>   (Node's own JavaScript reader, acorn, is used: nothing to install) */
const A=require("internal/deps/acorn/acorn/dist/acorn"),W=require("internal/deps/acorn/acorn-walk/dist/walk"),fs=require("fs");
let src=fs.readFileSync(process.argv[2],"utf8").replace(/\nconst STRUCTS = .*;\s*$/,"\n");const STR=fs.readFileSync(process.argv[2],"utf8").match(/\nconst STRUCTS = (.*);/)[0];
const parse=s=>A.parse(s,{ecmaVersion:2022});
const apply=(s,E)=>{E.sort((a,b)=>b[0]-a[0]);let last=Infinity;for(const [a,b,t] of E){if(b>last)throw Error("overlap");s=s.slice(0,a)+t+s.slice(b);last=a;}return s;};
/* 1. listen */
const T=parse(src),spots=[];W.full(T,n=>{if(n.type==="SwitchStatement")spots.push(["s",n.discriminant,n]);if(n.type==="IfStatement"||n.type==="ConditionalExpression")spots.push(["i",n.test,n]);});
const nest=(s,E)=>{const o=[...E].flatMap(([a,b,i])=>[[a,0,i,b],[b,1,i,a]]).sort((x,y)=>x[0]-y[0]||y[1]-x[1]||(x[1]?y[3]-x[3]:y[3]-x[3]));let r="",p=0;for(const [q,e,i] of o){r+=s.slice(p,q)+(e?")":`__t(${i},`);p=q;}return r+s.slice(p);};
const heard=spots.map(()=>new Set);globalThis.__t=(i,v)=>{const x=spots[i][0]==="i"?!!v:v;if(heard[i].size<40)heard[i].add(x);return v;};
const LIST=[[2,2],[3,3],[2,1],[4,4]];process.env.XHM_RAW=process.argv[3]+".listen.js";fs.writeFileSync(process.env.XHM_RAW,nest(src,spots.map(([k,n],i)=>[n.start,n.end,i]))+STR);
const X=require("./full.js");let r=1;const u=()=>{r=(r*16807)%2147483647;return r/2147483647;};
let bad=0;for(let i=0;i<12000;i++){const q=i%50===0?1:Math.exp(-u()*(i%3?3:5)),s1=2*u()-1,s2=i%100===0?s1:2*u()-1,O=X(50,50*q,s1*.99,s2*.99,20,0);for(const [l,m] of LIST){try{const t=O.tone(l,m);if(!t)continue;for(let k=0;k<12;k++){const x=.004*Math.pow(75,u());if(!isFinite(t.size(x)+t.phase(x)))bad++;}}catch(e){bad++;if(bad<5)console.log(l,m,q,s1,s2,e.message);}}}console.log("strange answers while listening",bad);
/* 2. cut */
const CONFIG=/Version|Flag$|^MixingOn$|^modeTag$|^debug$|DEBUG|ReleaseVersion|UseTunedCoprec|^version$|^tgr_parameterization$|^NPseudoPN$|^RDRescaleFactor$|^InspRescaleFactor$|^rescalefactor$|^useFAmpPN$|^useInspAnsatzRingdown$|^ell$|^emm$|^modeInt$|^MECOType$|Veto$|^AmpEMR$|^nCollocPts|^PNdominantlmpower$/;
const OTHER=/^(p?WFHM?|p?WF22|wf|wf22|pAmp|pPhase|XLALSim\w+|XLAL_SUCCESS|LALParams|status)$/;
const only=n=>{let ok=true,some=false;W.full(n,x=>{if(x.type==="Identifier"){if(CONFIG.test(x.name))some=true;else if(!OTHER.test(x.name)&&!/^pWF|^wf/.test(x.name))ok=false;}if(x.type==="MemberExpression"&&!x.computed){const p=x.property.name;if(CONFIG.test(p))some=true;else ok=false;}if(x.type==="MemberExpression"&&x.computed)ok=false;});return ok&&some;};
const log=[];const text=n=>src.slice(n.start,n.end);
const DROP=/^(printf|XLAL_CHECK|LALFree|XLALFree|XLAL_PRINT_\w+|gsl_\w+_free|XLALPrintError|XLAL_ERROR\w*)$/;
const hasBreak=n=>{let f=false;const go=(x)=>{if(!x||typeof x!=="object"||f)return;if(Array.isArray(x)){x.forEach(go);return;}if(x.type==="BreakStatement"){f=true;return;}if(/^(For|While|DoWhile|Switch|Function)/.test(x.type||""))return;for(const k in x)if(k!=="start"&&k!=="end"&&typeof x[k]==="object")go(x[k]);};go(n);return f;};
const id=new Map(spots.map(([k,,n],i)=>[n,i]));let label=0;
/* rebuild the text of a node with the cuts made inside it */
const gen=n=>{const kids=[];const cut=(a,b,t)=>kids.push([a,b,t]);
 const visit=x=>{if(!x||typeof x!=="object")return;if(Array.isArray(x)){x.forEach(visit);return;}if(typeof x.type!=="string")return;
  if(x!==n||true){
   if(x.type==="ExpressionStatement"&&x.expression.type==="CallExpression"&&DROP.test(x.expression.callee.name||"")){cut(x.start,x.end,";");return;}
   if(x.type==="IfStatement"||x.type==="ConditionalExpression"){const h=heard[id.get(x)];if(h.size===0&&false)return;if(h.size===1&&only(x.test)){const y=[...h][0],keep=y?x.consequent:x.alternate;log.push([y,text(x.test).replace(/\s+/g," ")]);cut(x.start,x.end,keep?(x.type==="IfStatement"?gen(keep):"("+gen(keep)+")"):";");return;}}
   if(x.type==="SwitchStatement"){const h=[...heard[id.get(x)]];if(h.length&&only(x.discriminant)){const at=h.map(v=>x.cases.findIndex(c=>c.test&&+text(c.test)===v));
     if(at.some(i=>i<0)){log.push(["default!",text(x.discriminant),h.join()]);}
     else if(h.length===1){let out="",i=at[0];for(;i<x.cases.length;i++){let stop=false;for(const s of x.cases[i].consequent){let b=s;if(s.type==="BreakStatement"){stop=true;break;}if(s.type==="BlockStatement"){const L=s.body[s.body.length-1];if(L&&L.type==="BreakStatement"){const inner=s.body.slice(0,-1);if(!inner.some(hasBreak)){out+="{"+inner.map(gen).join("\n")+"}";stop=true;break;}}if(L&&L.type==="ReturnStatement"){out+=gen(s);stop=true;break;}}if(hasBreak(s)){const l="L"+(++label);out="";throw Error("inner break in "+text(x.discriminant));}out+=gen(s);}if(stop)break;}log.push([h[0],"switch "+text(x.discriminant)]);cut(x.start,x.end,out||";");return;}
     else{cut(x.discriminant.start,x.discriminant.end,gen(x.discriminant));x.cases.forEach((c,i)=>{const falls=!c.consequent.length;if(at.includes(i)||falls)c.consequent.forEach(visit);else if(c.test)cut(c.start,c.end,"");else cut(c.start,c.end,"");});return;}}}
  }
  for(const k in x)if(k!=="type"&&typeof x[k]==="object")visit(x[k]);};
 visit(n);const local=kids.map(([a,b,t])=>[a-n.start,b-n.start,t]);return apply(src.slice(n.start,n.end),local);};
let out=T.body.map(gen).join("\n\n");
/* 3. settings become plain numbers, the fits of the unused (3,2) tone go */
out=out.replace(/XLALSimInspiralWaveformParamsLookup\w+\([\w.]*\)/g,m=>String(X.look(m.split("(")[0]))).replace(/XLALSimNRTunedTides\w+\([^()]*\)/g,"0");
out=out.replace(/^\s*p\w+\.\w+Fits\[\d+\]\s*=\s*\w+_32_\w+\s*;/gm,"");
/* 4. what nobody uses goes: functions, variables, fields */
const ROOTS=fs.readFileSync(__dirname+"/roots.txt","utf8").trim().split(/\s+/),PURE=/^(pow|sqrt|cbrt|log|exp|fabs|floor|atan|sin|cos|tanh|round|make|CPLX|RE|IM|fmod|gsl_\w+_alloc)$/;
for(let round=0;round<40;round++){const t=parse(out),E=[],before=out.length;const fn=new Map(t.body.filter(n=>n.type==="FunctionDeclaration").map(n=>[n.id.name,n])),use=new Map;
 for(const [k,n] of fn){const s=new Set;W.full(n.body,x=>{if(x.type==="Identifier"&&fn.has(x.name))s.add(x.name);});use.set(k,s);}
 const live=new Set,go=k=>{if(live.has(k)||!fn.has(k))return;live.add(k);use.get(k).forEach(go);};ROOTS.forEach(go);for(const [k,n] of fn)if(!live.has(k))E.push([n.start,n.end,""]);
 const pure=n=>{let ok=true;if(!n)return true;W.full(n,x=>{if(x.type==="AssignmentExpression"||x.type==="UpdateExpression")ok=false;if(x.type==="CallExpression"&&!PURE.test(x.callee.name||"")&&!/^(XLALSimIMRPhenomX|evaluate_QNM)/.test(x.callee.name||""))ok=false;});return ok;};
 const reads=new Set(["amp0","eta","MfRef","phi0","Ampzero","Mfinal","afinal","fRING","fDAMP"]);W.ancestor(t,{MemberExpression(x,_,an){if(x.computed)return;const p=an[an.length-2];if(p&&p.type==="AssignmentExpression"&&p.left===x&&p.operator==="=")return;reads.add(x.property.name);}});
 for(const [k,n] of fn){if(!live.has(k))continue;const cnt=new Map;const see=x=>cnt.set(x,(cnt.get(x)||0)+1);W.ancestor(n.body,{Identifier(x,_,an){see(x.name);},VariableDeclarator(){}});
  const wr=new Map;W.full(n.body,x=>{if(x.type==="ExpressionStatement"&&x.expression.type==="AssignmentExpression"){const L=x.expression.left;if(L.type==="Identifier")wr.set(L.name,(wr.get(L.name)||[]).concat(x));
    else if(L.type==="MemberExpression"&&!L.computed&&!reads.has(L.property.name)&&pure(x.expression.right))E.push([x.start,x.end,";"]);}});
  const total=new Map;(function all(x,p){if(!x||typeof x!=="object")return;if(Array.isArray(x)){x.forEach(y=>all(y,p));return;}if(typeof x.type!=="string")return;if(x.type==="Identifier"){if(!(p&&p.type==="MemberExpression"&&p.property===x&&!p.computed))total.set(x.name,(total.get(x.name)||0)+1);}for(const q in x)if(q!=="type"&&typeof x[q]==="object")all(x[q],x);})(n.body,null);
  W.full(n.body,x=>{if(x.type!=="VariableDeclaration")return;const keep=x.declarations.filter(d=>{const nm=d.id.name,w=wr.get(nm)||[],dead=total.get(nm)-1-w.length<=0&&pure(d.init)&&w.every(q=>q.expression.operator==="="&&pure(q.expression.right));if(dead)w.forEach(q=>E.push([q.start,q.end,";"]));return !dead;});if(keep.length<x.declarations.length)E.push([x.start,x.end,keep.length?"let "+keep.map(d=>out.slice(d.start,d.end)).join(", ")+";":";"]);});}
 const seen=new Set,F=[];for(const e of E.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){if(F.length&&e[0]<F[F.length-1][1])continue;F.push(e);}
 out=apply(out,F);
 const t2=parse(out),G=[],empty=x=>!x||x.type==="EmptyStatement"||x.type==="BlockStatement"&&x.body.every(empty);W.full(t2,x=>{const L=x.type==="BlockStatement"||x.type==="Program"?x.body:x.type==="SwitchCase"?x.consequent:null;if(L)for(const y of L)if(empty(y)||y.type==="IfStatement"&&empty(y.consequent)&&empty(y.alternate)&&pure(y.test))G.push([y.start,y.end,""]);});
 const H=[];for(const e of G.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){if(H.length&&e[0]<H[H.length-1][1])continue;H.push(e);}out=apply(out,H);
 if(!F.length&&!H.length)break;}
out=out.replace(/\n\s*\n+/g,"\n").replace(/^[ \t]+/gm,"").replace(/[ \t]+$/gm,"").replace(/[ \t]{2,}/g," ");
parse(out);fs.writeFileSync(process.argv[3],out+STR);const uniq=new Map;for(const l of log){const k=l.join(" ");uniq.set(k,(uniq.get(k)||0)+1);}console.log([...uniq].map(([k,n])=>n+" "+k).join("\n"));console.log("functions",parse(out).body.length,"bytes",out.length);
