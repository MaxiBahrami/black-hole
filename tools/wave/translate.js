/* Step 1: turns the official C files of IMRPhenomXHM into JavaScript, function by function.   node translate.js <folder with the C files> <out.js> <functions to start from> */
const fs=require("fs"),path=require("path"),dir=process.argv[2],out=process.argv[3];
const FILES=["X_qnm","X_inspiral","X_intermediate","X_ringdown","XUtilities","X_internals","XHM_qnm","XHM_inspiral","XHM_intermediate","XHM_ringdown","XHM_internals"];
const strip=t=>{t=t.replace(/\\\n/g," ");let o="",i=0;while(i<t.length){const c=t[i],d=t[i+1];if(c==='"'){let j=i+1;while(t[j]!=='"'){if(t[j]==="\\")j++;j++;}o+=t.slice(i,j+1);i=j+1;}else if(c==="/"&&d==="/"){while(i<t.length&&t[i]!=="\n")i++;}else if(c==="/"&&d==="*"){const j=t.indexOf("*/",i+2);o+=" "+"\n".repeat(t.slice(i,j).split("\n").length-1);i=j+2;}else{o+=c;i++;}}return o;};
const pre=t=>{const o=[],st=[];for(const l of t.split("\n")){const s=l.trim();if(/^#\s*if/.test(s)){st.push(/DEBUG|PHENOMXDEBUG|PHENOMXPDEBUG/.test(s)?false:/QNMfits\s*==\s*1/.test(s)?true:/ifndef/.test(s)?true:false);continue;}if(/^#\s*else/.test(s)){st.push(!st.pop());continue;}if(/^#\s*endif/.test(s)){st.pop();continue;}if(s[0]==="#")continue;if(st.every(Boolean))o.push(l);}return o.join("\n");};
const match=(t,i,a,b)=>{let d=0;for(;i<t.length;i++){if(t[i]===a)d++;else if(t[i]===b&&--d===0)return i;}return -1;};
// structs: which fields are lists?
const S={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith(".h"))){const t=strip(fs.readFileSync(path.join(dir,f),"utf8"));for(const m of t.matchAll(/typedef struct[^{]*\{([\s\S]*?)\}\s*(\w+)\s*;/g)){S[m[2]]=[...m[1].matchAll(/(\w+)\s*\[[^\]]*\]/g)].map(x=>x[1]);}}
const T="(?:double|float|REAL8|int|INT4|UINT4|UINT2|INT2|UINT8|size_t|bool|"+Object.keys(S).join("|")+"|gsl_\\w+|COMPLEX16|QNMFits|LALDict|char)";
const F={};
for(const f of FILES){const t=pre(strip(fs.readFileSync(path.join(dir,"LALSimIMRPhenom"+f+".c"),"utf8")));const re=/(?:^|\n)\s*((?:static|inline|UNUSED|const|extern)\s+)*(\w+)\s*\*?\s*(\w+)\s*\(/g;let m;while(m=re.exec(t)){const a=re.lastIndex-1,b=match(t,a,"(",")");if(b<0)continue;const rest=t.slice(b+1).match(/^\s*\{/);if(!rest)continue;const c=b+1+rest[0].length-1,e=match(t,c,"{","}");F[m[3]]={type:m[2],args:t.slice(a+1,b),body:t.slice(c+1,e),file:f};re.lastIndex=e;}}
const conv=(name,f)=>{const args=f.args.trim()==="void"?[]:f.args.split(",").map(x=>x.trim().match(/(\w+)\s*(\[\s*\w*\s*\])?$/)[1]);let b=f.body.replace(/\blong double\b|\b(double|COMPLEX16) complex\b|\bCOMPLEX16\b/g,"double");
 b=b.replace(/"(?:[^"\\]|\\.)*"(\s*"(?:[^"\\]|\\.)*")*/g,'""');
 b=b.replace(/\(\s*(?:const\s+)?(\w+)\s*\*\s*\)\s*(?:XLALMalloc|malloc|XLALCalloc)\s*\([^;]*?\)\s*;/g,(q,ty)=>/\*\s*sizeof/.test(q)?(S[ty]?`Array.from({length: 20}, () => make("${ty}"));`:"new Array(50).fill(0);"):`make("${ty}");`);
 b=b.replace(new RegExp(`\\(\\s*${T}\\s*\\)`,"g"),"");
 b=b.replace(/->/g,".").replace(/&(?!&)(?<!&&)\s*(?=[A-Za-z_(])/g,(q,i,s)=>s[i-1]==="&"?q:"");
 b=b.replace(new RegExp(`(^|[;{}\\n(])(\\s*)(?:(?:const|static|UNUSED)\\s+)*(${T})\\s+(?:UNUSED\\s+|const\\s+)*([^;]*?);`,"g"),(q,p,w,ty,d)=>{const parts=[];let dep=0,cur="";for(const ch of d){if("([{".includes(ch))dep++;if(")]}".includes(ch))dep--;if(ch===","&&!dep){parts.push(cur);cur="";}else cur+=ch;}parts.push(cur);return p+w+"let "+parts.map(x=>{x=x.trim().replace(/^\*\s*/,"");const arr=x.match(/^(\w+)\s*\[[^\]]*\]\s*(?:=\s*\{([\s\S]*)\})?$/);if(arr&&S[ty])return `${arr[1]} = Array.from({length: 20}, () => make("${ty}"))`;if(arr)return `${arr[1]} = [${arr[2]||""}]`;if(!x.includes("=")&&S[ty])return `${x} = make("${ty}")`;return x;}).join(", ")+";";});
 return {args,js:`function ${name}(${args.join(", ")}) {${b}}`};};
const OWN={
 IMRPhenomXHM_Inspiral_PNAmp_Ansatz:null,SpheroidalToSpherical:"",IMRPhenomXHM_Ringdown_Amplitude_Veto:"",IMRPhenomXHM_Intermediate_Amplitude_Veto:"",IMRPhenomXHM_Inspiral_Amplitude_Veto:"",IMRPhenomXHM_Inspiral_PNAmp_21Ansatz:"",Get21PNAmplitudeCoefficients:"",CrossZeroP2:"",CrossZeroP3:"",CrossZeroP4:"",CrossZeroP5:""};
for(const n in OWN)if(OWN[n]===""&&F[n])F[n].body=`throw new Error("${n}");`;
const orig=conv;const convert=(n,f)=>{const r=orig(n,f);if(n==="IMRPhenomXHM_GetPNAmplitudeCoefficients")r.js=r.js.replace(/(pAmp\.pn\w+Thirds?)\s*=\s*([^;]*\bI\*[^;]*);/g,"$1 = CPLX(I => $2);");
 if(n==="IMRPhenomXHM_Inspiral_PNAmp_Ansatz")r.js=r.js.replace(/cabs\(([\s\S]*?)\);/,(q,e)=>{const part=k=>e.replace(/pAmp\.(pn\w+)/g,(z,v)=>`${k}(pAmp.${v})`);return `Math.hypot(${part("RE")}, ${part("IM")});`;});
 r.js=r.js.replace(/-7\/3,/g,"-2,");r.js=r.js.replace(/\bnum\s*\/=\s*10\s*;/g,"num = Math.floor(num/10);");return r;};
const seen={},need=[...process.argv.slice(4)],missing=new Set,bad=[];while(need.length){const n=need.pop();if(seen[n])continue;if(!F[n]){missing.add(n);continue;}const j=convert(n,F[n]);seen[n]=j.js;try{new Function(j.js);}catch(e){bad.push(n+": "+e.message);}for(const m of j.js.matchAll(/\b([A-Za-z_]\w*)\b/g))if(m[1]!==n&&(F[m[1]]||/^(XLAL|IMRPhenom)\w+$/.test(m[1])&&j.js[m.index+m[1].length]==="("))need.push(m[1]);}
fs.writeFileSync(out,Object.values(seen).join("\n\n")+`\nconst STRUCTS = ${JSON.stringify(S)};\n`);
console.log("functions",Object.keys(seen).length,"of",Object.keys(F).length,"bytes",fs.statSync(out).size);console.log("missing",[...missing].join(" "));console.log("bad",bad.join("\n"));
