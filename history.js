// ประวัติการทอย: เก็บ 5 ครั้งล่าสุดของแต่ละบัญชีไว้ใน room metadata ทุกคนในห้องดูได้
import OBR from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
import{NS}from"./core.js";
const HIST=NS+"/h/";
const cut=(s,n)=>{const a=[...String(s)];return a.length>n?a.slice(0,n-1).join("")+"…":a.join("")};
let chain=Promise.resolve();
export function record(m){
 if(m.hidden)return;
 const row={t:Date.now(),l:cut(m.label,30),v:m.total,d:cut(m.detail.slice(m.detail.lastIndexOf("[")),60),c:m.crit||undefined};
 // รอให้เต๋ากลิ้งก่อน จะได้ไม่เฉลยผล และเขียนทีละรายการไม่ให้ทับกัน
 setTimeout(()=>{chain=chain.then(()=>save(row,m.who)).catch(console.error)},3000);
}
async function save(row,who){
 const key=HIST+OBR.player.id,meta=await OBR.room.getMetadata();
 const up={[key]:{n:cut(who,24),r:[row,...(meta[key]?.r||[])].slice(0,5)}};
 // room metadata มีที่จำกัด (16 kB) ถ้าใกล้เต็มให้ลบบัญชีที่ไม่ได้ทอยนานสุดก่อน
 const others=Object.keys(meta).filter(k=>k.startsWith(HIST)&&meta[k]&&k!=key).sort((a,b)=>meta[a].r[0].t-meta[b].r[0].t);
 const size=()=>new TextEncoder().encode(JSON.stringify([up,others.map(k=>meta[k])])).length;
 while(others.length&&size()>10000)up[others.shift()]=undefined;
 await OBR.room.setMetadata(up);
}
export const readHistory=meta=>Object.entries(meta).filter(([k,v])=>k.startsWith(HIST)&&v).map(([,v])=>v).sort((a,b)=>b.r[0].t-a.r[0].t);
