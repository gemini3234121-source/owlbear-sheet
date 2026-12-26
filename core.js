export const NS="com.zombie.sheet";
export const S=["STR","DEX","CON","INT","WIS","CHA"];
export const D=[4,6,8,10,12,20,100];
export const REQ=NS+"/req";
export const mod=s=>s<=8?-1:s<=12?0:s<=15?1:s<=17?2:s<=19?3:4+Math.floor((s-20)/3);
export const sg=n=>(n<0?"":"+")+n;
export const DEFNAME="ตัวละครใหม่";
export const newChar=()=>({id:crypto.randomUUID(),name:DEFNAME,img:"",stats:Object.fromEntries(S.map(k=>[k,10])),buff:{},presets:[]});
export const newState=()=>({chars:[newChar()],cur:0,ui:"หอสมุด",die:"#6b7080",num:"#ffffff",pat:"grain",gfx:"auto",full:true,snd:true,sfx:true,gmod:0,adv:0});
export const rnd=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n+1;
function one(s){
 if(s==100){const t=rnd(10)-1,o=rnd(10)-1;return{s,v:t*10+o||100,p:[{n:10,t:"%",v:t?t*10+"":"00"},{n:10,t:"u",v:o+""}]}}
 const v=rnd(s);return{s,v,p:[{n:s,t:"",v:v+""}]}
}
const sum=a=>a.reduce((n,d)=>n+(d.x?0:d.g*d.v),0);
export const sm=(c,k)=>mod(c.stats[k]+(c.buff[k]||0));
export function parse(f){
 const s=f.toLowerCase().replace(/\s+/g,"").replace(/−/g,"-"),T="(\\d*d\\d+|\\d+|str|dex|con|int|wis|cha)";
 if(!new RegExp(`^[+-]?${T}([+-]${T})*$`).test(s))return{err:s?"สูตรยังไม่ถูก ตัวอย่าง: 1d10+2d4+str+1":"พิมพ์สูตร หรือกดปุ่มด้านล่าง"};
 const pool=new Map,stats=[];let flat=0,count=0;
 for(const[,op,t]of s.matchAll(new RegExp("([+-]?)"+T,"g"))){
  const g=op=="-"?-1:1,m=t.match(/^(\d*)d(\d+)$/);
  if(m){const n=m[1]?+m[1]:1,k=g*m[2];if(!D.includes(+m[2]))return{err:`ไม่มี d${m[2]} ใช้ได้: d${D.join(" d")}`};count+=n;pool.set(k,(pool.get(k)||0)+n)}
  else if(isNaN(t))stats.push([g,t.toUpperCase()]);
  else flat+=g*t;
 }
 if(!count||count>30)return{err:"ต้องมีเต๋า 1 ถึง 30 ลูก"};
 return{pool:[...pool],stats,flat};
}
// d20 ลูกเดียวที่นับผล: ออก 20 = คริ, ออก 1 = พลาดหนัก
// ไม่มี d20 เดี่ยว: ลูกที่นับผลตั้งแต่ 2 ลูกออก 1 หมด (1,1) = พลาดหนัก, ออกสูงสุดหมด (6,6) = คริ
export function nat(dice){
 const res=(crit="",tag="")=>({crit,tag}),used=dice.filter(d=>!d.x),d20=used.filter(d=>d.s==20&&d.g>0);
 if(d20.length==1)return d20[0].v==20?res("crit","NAT 20!"):d20[0].v==1?res("fumble","NAT 1"):res();
 if(used.length<2||used.some(d=>d.g<0))return res();
 const tag=used.map(d=>d.v).join(",");
 return used.every(d=>d.v==1)?res("fumble",tag):used.every(d=>d.v==d.s)?res("crit",tag):res();
}
export function makeRoll({st,rule,who,label,pool,bonus,note=sg(bonus),hidden}){
 const a=st.adv,set=extra=>pool.flatMap(([k,c])=>c?Array.from({length:c+extra},()=>({...one(Math.abs(k)),k,g:Math.sign(k)})):[]);
 let dice;
 if(!a)dice=set(0);
 else if(rule=="total"){const x=set(0),y=set(0),pickY=a>0?sum(y)>sum(x):sum(y)<sum(x);(pickY?x:y).forEach(d=>d.x=1);dice=[...x,...y]}
 else{dice=set(1);for(const[k,c]of pool)if(c)dice.filter(d=>d.k==k).sort((p,q)=>a*p.g*(p.v-q.v))[0].x=1}
 if(!dice.length)return;
 const total=sum(dice)+bonus,tag=d=>(d.g<0?"−":"")+(pool.length>1?`d${d.s}:`:"")+d.v;
 const detail=`${label}: ${total}  [${dice.map(d=>d.x?`(ตัด ${tag(d)})`:tag(d)).join(", ")}] ${note}${a?a>0?" Adv":" Dis":""}${hidden?" (ลับ)":""}`;
 return{id:crypto.randomUUID(),who,label,total,detail,hidden,dice:dice.flatMap(d=>d.x?d.p.map(p=>({...p,x:1})):d.p),col:[st.die,st.num],pat:st.pat||"solid",...nat(dice),full:st.full};
}
// คำขอที่ไม่มีเต๋า (เช่น str) จะใช้เต๋าสเตตัสของห้อง
// c.dice เก็บเฉพาะสเตตัสที่ใช้เต๋าพิเศษ ตัวที่ไม่มีจะใช้เต๋าของห้อง
export const roomDice=room=>`${room?.count||1}d${room?.die||20}`;
export const statDice=(c,k,room)=>c?.dice?.[k]||roomDice(room);
export function withDie(f,room,c){
 if(/d\d/.test(f))return f;
 const m=f.match(/str|dex|con|int|wis|cha/gi);
 return`${m?.length==1?statDice(c,m[0].toUpperCase(),room):roomDice(room)}+${f}`;
}
export function bonusOf(st,c,x){
 const parts=x.stats.map(([g,n])=>[n,g*sm(c,n)]),bonus=parts.reduce((t,[,v])=>t+v,x.flat+st.gmod);
 const note=[...parts.map(([n,v])=>`${n} ${sg(v)}`),x.flat&&sg(x.flat),st.gmod&&`Modify ${sg(st.gmod)}`].filter(Boolean).join(", ");
 return{bonus,note};
}
export function reqRoll(f,{st,room,who}){
 const c=st.chars[st.cur],x=parse(withDie(f,room,c));if(x.err)return;
 return makeRoll({st,rule:room?.rule||"total",who,label:`${c.name} ${f.toUpperCase()}`,pool:x.pool,...bonusOf(st,c,x)});
}
// คิวแอนิเมชัน: เล่นทีละอัน ถ้ามีคนอื่นรอคิวอยู่จะเล่นเร็วขึ้นและไม่ค้างผลนาน
export function player(open,close){
 const q=[],seen=new Set,ch=new BroadcastChannel(NS);let busy=false,wake,hurry;
 ch.onmessage=e=>wake?.(e.data);
 return async data=>{
  data.id||=crypto.randomUUID();if(seen.has(data.id))return;
  seen.add(data.id);q.push(data);if(busy){hurry?.();return}busy=true;
  while(q.length){const m=q.shift();
   try{
    m.fast=q.length>0;
    const gap=m.crit?1500:700; // เวลาค้างผลเมื่อมีคิว
    const done=new Promise(res=>{
     let hold,stopAt;const limit=setTimeout(res,12000);
     const finishIn=ms=>{clearTimeout(hold);hold=setTimeout(()=>{clearTimeout(limit);res()},ms)};
     wake=d=>{if(d.id==m.id){stopAt=Date.now()+d.ms;finishIn(d.ms+(q.length?gap:2000))}};
     hurry=()=>{if(stopAt)finishIn(Math.max(0,stopAt+gap-Date.now()))};
    });
    if(await open(m)===false)continue;
    await done;await close();
   }catch(e){console.error(e)}
   finally{wake=hurry=undefined}
  }
  busy=false;
 };
}
