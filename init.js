// Initiative: ส่วนที่หน้าชีท หน้าต่าง Initiative และ background ใช้ร่วมกัน
// รายการอยู่ใน scene metadata คนละ key ต่อหนึ่งตัว หลายคนทอยพร้อมกันจะได้ไม่เขียนทับกัน
import OBR from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
import{NS,S,DEFNAME,newState,sm,parse,withDie,bonusOf,makeRoll,rnd}from"./core.js";

export const COMBAT=NS+"/combat",ENTRY=NS+"/i/",LINK=NS+"/link",CMD=NS+"/init",WIN=NS+"/initwin",MIN=NS+":initmin",CLOSED=NS+":initclosed";
// เป้าหมาย: ติ๊กแยก key ต่อหนึ่งตัว (ทอยใหม่ติ๊กไม่หาย) และผลสุ่มล่าสุด
export const TARGET=NS+"/t/",PICK=NS+"/pick";
export const formulaOf=room=>room?.init||"1d20+dex";
export const showFormula=f=>f.replace(/str|dex|con|int|wis|cha/g,k=>k.toUpperCase());
export const say=(text,kind="WARNING")=>OBR.notification.show(text,kind);
const tokenLabel=i=>i.text?.plainText?.trim();
export const tokenName=i=>tokenLabel(i)||i.name||"ตัวละคร";
// จอแคบ: หน้าชีทกับหน้าต่าง Initiative จะทับกัน
export const cramped=async()=>await OBR.viewport.getWidth()<(await OBR.action.getWidth()||390)+340;

export function readInit(meta={}){
 const list=Object.entries(meta).filter(([k,v])=>k.startsWith(ENTRY)&&v).map(([k,v])=>({...v,id:k.slice(ENTRY.length)}))
  // แต้มมากก่อน > DEX มากก่อน > เข้าก่อน ; ตัวที่ยังไม่ทอยอยู่ท้าย
  .sort((a,b)=>(b.s??-1e9)-(a.s??-1e9)||(b.d||0)-(a.d||0)||a.ts-b.ts);
 const marks=Object.keys(meta).filter(k=>k.startsWith(TARGET)&&meta[k]).map(k=>k.slice(TARGET.length));
 return{combat:meta[COMBAT]||null,list,marks,pick:meta[PICK]||null};
}
const read=async()=>readInit(await OBR.scene.getMetadata());
export const writeEntry=(id,entry)=>OBR.scene.setMetadata({[ENTRY+id]:entry});

// เปลี่ยนชื่อโทเคนบนแผนที่ → ชื่อใน Initiative ตาม (tn = ชื่อโทเคนที่เห็นล่าสุด)
export async function syncNames(items){
 const up={};
 for(const{id,...e}of(await read()).list){
  const i=items.find(i=>i.id==e.t)||e.c&&items.find(i=>isLinked(i,e.p,e.c));
  if(!i)continue;
  const n=tokenName(i);
  if(e.tn!==n)up[ENTRY+id]={...e,...(e.tn!=null&&{n}),tn:n};
 }
 if(Object.keys(up).length)await OBR.scene.setMetadata(up);
}
// ข้อมูลรีลของผลสุ่มล่าสุด คนที่ไม่ใช่ GM เห็นตัวที่ซ่อนเป็น ???
export function aimCards({list,pick},gm,pid){
 const pool=(pick?.pool||[]).map(id=>list.find(e=>e.id==id)).filter(Boolean),w=pool.findIndex(e=>e.id==pick?.id);
 return w<0?null:{w,ts:pick.ts,cards:pool.map(e=>gm||!e.h||e.p==pid?{n:e.n,img:e.img}:{n:"???"})};
}
export async function setMark(id){
 const{marks}=await read();
 await OBR.scene.setMetadata({[TARGET+id]:marks.includes(id)?undefined:true});
}
// useMarks=false คือ GM ปิดการติ๊ก: สุ่มจากทุกตัวที่คนกดมองเห็น
export async function pickTarget(useMarks,canSee,mode){
 const{list,marks}=await read(),pool=list.filter(e=>canSee(e)&&(!useMarks||marks.includes(e.id)));
 if(pool.length)await OBR.scene.setMetadata({[PICK]:{id:pool[rnd(pool.length)-1].id,pool:pool.map(e=>e.id),mode:mode||"full",ts:Date.now()}});
}

export function loadState(pid){
 const key=NS+":"+pid;let st,dirty=false;
 try{st=JSON.parse(localStorage.getItem(key))}catch{}
 if(!st){st=newState();dirty=true}
 // ตัวละครที่สร้างก่อนมีระบบนี้ยังไม่มี id (ใช้ผูกกับโทเคน)
 for(const c of st.chars)if(!c.id){c.id=crypto.randomUUID();dirty=true}
 if(dirty)try{localStorage.setItem(key,JSON.stringify(st))}catch{}
 return st;
}

// ย่อรูปโปรไฟล์ให้เล็กมากก่อนแชร์ให้คนอื่นเห็น
async function thumb(src){
 if(!src)return"";
 try{
  const i=await createImageBitmap(await(await fetch(src)).blob()),n=64,s=Math.min(i.width,i.height);
  const cv=document.createElement("canvas");cv.width=cv.height=n;const g=cv.getContext("2d");
  g.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,n,n);i.close();
  const webp=cv.toDataURL("image/webp",.75);
  if(webp.startsWith("data:image/webp"))return webp;
  g.globalCompositeOperation="destination-over";g.fillStyle="#2b2f45";g.fillRect(0,0,n,n);
  return cv.toDataURL("image/jpeg",.75);
 }catch{return""}
}

// ---------- ผูกโทเคน ----------
const isLinked=(i,p,c)=>i.metadata[LINK]?.p==p&&i.metadata[LINK]?.c==c;
export const linkedToken=async(p,c)=>(await OBR.scene.items.getItems(i=>isLinked(i,p,c)))[0];
export async function link(tokenId,c){
 const pid=OBR.player.id;
 try{
  // ตัวละครหนึ่งตัวผูกได้ทีละโทเคน
  await OBR.scene.items.updateItems(i=>i.id==tokenId||isLinked(i,pid,c.id),list=>{
   for(const d of list)if(d.id==tokenId)d.metadata[LINK]={p:pid,c:c.id,n:c.name==DEFNAME?"":c.name};else delete d.metadata[LINK];
  });
  return true;
 }catch(e){console.error(e);say("ผูกไม่ได้: คุณไม่มีสิทธิ์แก้โทเคนนี้","ERROR")}
}
export async function unlink(filter){
 try{await OBR.scene.items.updateItems(filter,list=>{for(const d of list)delete d.metadata[LINK]});return true}
 catch(e){console.error(e);say("เลิกผูกไม่ได้: คุณไม่มีสิทธิ์แก้โทเคนนี้","ERROR")}
}

// ---------- การทอย ----------
// กันกดทอยซ้ำระหว่างเต๋ายังกลิ้ง (หน้าชีทกับหน้าต่างเป็นคนละ iframe จึงจำไว้ใน localStorage)
const ROLLING=NS+":rolling";
export const markRolling=charId=>charId?localStorage.setItem(ROLLING,charId+" "+Date.now()):localStorage.removeItem(ROLLING);
export function rollingLeft(charId){
 const[id,ts]=(localStorage.getItem(ROLLING)||"").split(" ");
 return id==charId?Math.max(0,8000-(Date.now()-ts)):0;
}
// โทเคนที่ไม่มีชีท (มอนสเตอร์ สัตว์เลี้ยง) นับค่าสเตตัสเป็น +0
const NOSHEET={stats:Object.fromEntries(S.map(k=>[k,10])),buff:{}};
const plain=st=>({...st,adv:0,gmod:0});
function toss(room,st,c,name,who){
 const x=parse(withDie(formulaOf(room),room,c));if(x.err)throw new Error("สูตร Initiative ไม่ถูกต้อง: "+x.err);
 return makeRoll({st,rule:room.rule||"total",who,label:`${name} Initiative`,pool:x.pool,...bonusOf(st,c,x)});
}
export async function charEntry({st,c,room,who,token}){
 markRolling(c.id);
 const pid=OBR.player.id;token||=await linkedToken(pid,c.id);
 const n=token&&(tokenLabel(token)||c.name==DEFNAME)?tokenName(token):c.name,m=toss(room,st,c,n,who);
 return{id:"c:"+c.id,m,entry:{n,img:await thumb(c.img)||token?.image?.url||"",s:m.total,d:sm(c,"DEX"),p:pid,c:c.id,t:token?.id,tn:token&&tokenName(token),h:false,ts:Date.now()}};
}
// ให้ background เป็นคนบันทึกหลังเต๋าหยุด (ปิดหน้าต่างไปก่อนก็ไม่หาย และไม่เฉลยแต้มก่อน)
export const commit=(id,entry,wait)=>OBR.broadcast.sendMessage(CMD,{id,entry,wait},{destination:"LOCAL"});
export function showWindow(force){
 localStorage.removeItem(MIN);localStorage.removeItem(CLOSED);
 return OBR.broadcast.sendMessage(CMD,{cmd:force?"show":"layout"},{destination:"LOCAL"});
}

// ---------- คลิกขวาที่โทเคน → เพิ่มเข้า Initiative ----------
export async function addTokens(items,{roll,later}){
 const[role,meta,who]=await Promise.all([OBR.player.getRole(),OBR.room.getMetadata(),OBR.player.getName()]);
 const room=meta[NS]||{},pid=OBR.player.id,gm=role=="GM",st=loadState(pid),done=[];
 const{list}=await read();
 // ผู้เล่นเห็นเต๋ากลิ้งก่อนแล้วค่อยบันทึก ส่วน GM บันทึกเงียบๆ ทันที
 const put=(id,entry,m)=>{
  list.push({...entry,id});done.push(`${entry.n} ${entry.s??"(รอทอย)"}`);
  if(gm||!m)return writeEntry(id,entry);
  roll(m);later(id,entry,m.id);
 };
 const attach=({id,...old},i)=>writeEntry(id,{...old,t:i.id,tn:tokenName(i),img:old.img||i.image?.url||""});
 for(const i of items){
  const tag=i.metadata[LINK],own=tag?.p==pid&&st.chars.find(c=>c.id==tag.c);
  const old=list.find(e=>e.t==i.id||tag&&e.id=="c:"+tag.c);
  if(old&&old.s!=null){if(!old.t)await attach(old,i);say(`${old.n} อยู่ใน Initiative แล้ว`,"INFO");continue}
  const base={t:i.id,tn:tokenName(i),img:i.image?.url||"",h:gm&&!i.visible,ts:Date.now()};
  // โทเคนของผู้เล่นคนอื่น: รอเจ้าของกดทอยเอง
  if(tag&&tag.p!=pid){
   if(!gm&&room.playerGM===false)say("โทเคนนี้ผูกกับผู้เล่นคนอื่น");
   else await put("c:"+tag.c,{...base,n:tag.n||tokenName(i),s:null,d:0,p:tag.p,c:tag.c});
   continue;
  }
  let c=own;
  if(!gm&&!c){
   // ยังไม่ได้ผูก: ถือว่าเป็นตัวเรา ถ้ายังไม่เคยเข้า หรือเข้าแล้วแต่ยังไม่มีรูป นอกนั้นเป็นตัวเสริม
   const cur=st.chars[st.cur],mine=list.find(e=>e.id=="c:"+cur.id);
   if((!mine||mine.s==null||!mine.img)&&!await linkedToken(pid,cur.id))c=cur;
   if(c&&mine?.s!=null){await attach(mine,i);say(`ใช้รูปโทเคนกับ ${mine.n} แล้ว`,"SUCCESS");continue}
  }
  if(c){
   const r=await charEntry({st,c,room,who,token:i});
   await put(r.id,{...r.entry,h:base.h},r.m);
  }else{
   const n=tokenName(i),m=toss(room,plain(st),NOSHEET,n,who);
   await put(i.id,{...base,n,s:m.total,d:0,p:gm?undefined:pid},m);
  }
 }
 if(gm&&done.length)say("เข้า Initiative: "+done.join(", "),"SUCCESS");
}

// ---------- คำสั่งของ GM ----------
export const startCombat=()=>OBR.scene.setMetadata({[COMBAT]:{on:true,round:1,turn:null,call:Date.now()}});
export async function step(dir){
 const{combat,list}=await read(),order=list.filter(e=>e.s!=null);if(!order.length)return;
 let i=order.findIndex(e=>e.id==combat?.turn),round=combat?.round||1;
 i=i<0?0:i+dir;
 if(i>=order.length){i=0;round++}
 else if(i<0){if(round>1){round--;i=order.length-1}else i=0}
 await OBR.scene.setMetadata({[COMBAT]:{...combat,on:true,round,turn:order[i].id},[PICK]:undefined});
}
export async function endCombat(){
 const meta=await OBR.scene.getMetadata(),up={[COMBAT]:undefined,[PICK]:undefined};
 for(const k in meta)if(k.startsWith(ENTRY)||k.startsWith(TARGET))up[k]=undefined;
 await OBR.scene.setMetadata(up);
}
// เรียกทอยใหม่ทุกคน: ผู้เล่นกดทอยเอง ส่วนตัวของ GM ทอยให้เลย
export async function recall(){
 const[{combat,list},meta]=await Promise.all([read(),OBR.room.getMetadata()]);
 const room=meta[NS]||{},pid=OBR.player.id,st=loadState(pid),gm=await OBR.player.getRole()=="GM";
 const up={[COMBAT]:{round:1,...combat,on:true,turn:null,call:Date.now()},[PICK]:undefined};
 for(const{id,...e}of list){
  const c=st.chars.find(c=>c.id==e.c);
  up[ENTRY+id]={...e,s:e.c&&(!gm||e.p!=pid)?null:toss(room,c?st:plain(st),c||NOSHEET,e.n,"").total};
 }
 await OBR.scene.setMetadata(up);
}
export async function removeEntry(id){
 const{combat,list}=await read(),up={[ENTRY+id]:undefined,[TARGET+id]:undefined};
 // ถ้าลบตัวที่กำลังถึงตา ส่งตาให้ตัวถัดไป
 if(combat?.turn==id){
  const order=list.filter(e=>e.s!=null),next=order[order.findIndex(e=>e.id==id)+1],first=order.find(e=>e.id!=id);
  up[COMBAT]={...combat,turn:(next||first)?.id??null,round:combat.round+(!next&&first?1:0)};
 }
 await OBR.scene.setMetadata(up);
}
