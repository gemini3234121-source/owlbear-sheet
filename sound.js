// เสียงทอยเต๋าและเอฟเฟกต์ สังเคราะห์สดด้วย Web Audio ไม่ต้องมีไฟล์เสียง
const NS="com.zombie.sheet",CH=NS+":sfx";
export const HIT_MIN=1.5,HIT_MAX=22; // ความเร็วกระแทก: เบากว่า MIN ไม่มีเสียง, ตั้งแต่ MAX ขึ้นไปดังสุด

// ค่าเปิดปิดเสียงของเครื่องที่กำลังดู
export function soundPrefs(){
 try{return{dice:localStorage.getItem(NS+":snd")!="0",fx:localStorage.getItem(NS+":sfx")!="0"}}catch{return{dice:true,fx:true}}
}

let ac,out,noise;
function ctx(){
 if(ac)return ac;
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 ac=new A();
 // ตัวบีบเสียง: ทอยหลายลูกพร้อมกันจะได้ไม่แตก
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-10;comp.knee.value=6;comp.ratio.value=16;comp.attack.value=.001;comp.release.value=.1;comp.connect(ac.destination);
 out=ac.createGain();out.gain.value=.85;out.connect(comp);
 noise=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);
 const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 return ac;
}
// เบราว์เซอร์อาจบล็อกเสียงจนกว่าจะมีคนแตะหน้านั้น คืน true ถ้าเล่นได้
export async function unlock(){
 try{
  const a=ctx();if(!a)return false;
  if(a.state!="running")await Promise.race([a.resume(),new Promise(r=>setTimeout(r,200))]);
  return a.state=="running";
 }catch{return false}
}

// ลองปลดล็อกครั้งเดียวต่อหน้า จะได้ไม่ต้องรอซ้ำตอนจะเล่น
let first;
export const prepare=()=>first||=unlock();

const rand=(a,b)=>a+Math.random()*(b-a);
// ซองเสียง: ดังขึ้นเร็ว แล้วค่อยๆ หาย
function env(t,peak,len,attack=.002){
 const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+attack);
 g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(out);return g;
}
function tone(t,type,from,to,peak,len,attack){
 const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
 o.connect(env(t,peak,len,attack));o.start(t);o.stop(t+len+.02);
}
function burst(t,freq,q,peak,len){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noise;f.type="bandpass";f.frequency.value=freq;f.Q.value=q;
 s.connect(f).connect(env(t,peak,len,.001));s.start(t,rand(0,.3),len+.02);
}

// พื้นผิวที่โดน: 0 = พื้นถาด (ทุ้ม), 1 = ขอบถาด (ไม้), 2 = เต๋าชนเต๋า (แหลมใส)
const SURFACE=[
 {f:1400,q:.9,n:.75,tone:170,tg:.55,len:.085},
 {f:2300,q:1.6,n:.8,tone:430,tg:.3,len:.06},
 {f:4200,q:3,n:.9,tone:1850,tg:.16,len:.038},
];
const SIZE={4:1.25,6:1.1,8:1.05,10:1,12:.92,20:.84}; // ลูกเล็กเสียงสูง ลูกใหญ่เสียงต่ำ
// แรงยิ่งมาก: ดังขึ้น ใสขึ้น และก้องนานขึ้น
function hit(t,v,kind,sides,level){
 const s=SURFACE[kind],p=Math.min(1,Math.max(0,(v-HIT_MIN)/(HIT_MAX-HIT_MIN))),vol=(.08+.92*p)*2.6*level;
 const pitch=(SIZE[sides]||1)*rand(.86,1.16),len=s.len*(.7+.8*p);
 burst(t,s.f*pitch*(.65+.75*p),s.q,vol*s.n,len);
 tone(t,"triangle",s.tone*pitch*(1+.25*p),s.tone*pitch*.6,vol*s.tg,len*1.3);
}
// hits = [[เวลา ms, ความเร็วกระแทก, พื้นผิว, หน้าเต๋า], ...]
function playHits(hits,count){
 const t0=ac.currentTime+.02,level=1/Math.sqrt(Math.max(1,count/3));
 // ทอยเยอะมาก เอาแค่จังหวะที่แรงที่สุดพอ เครื่องจะได้ไม่หนัก
 if(hits.length>120)hits=[...hits].sort((a,b)=>b[1]-a[1]).slice(0,120);
 for(const[ms,v,kind,sides]of hits)hit(t0+ms/1000,v,kind,sides,level);
}
const FX={
 // ออกสูงสุด: แตรชัยชนะ ตามด้วยประกายวิบวับ
 crit(t){
  tone(t,"sine",130,48,.55,.5);
  [523,659,784,1047].forEach((f,i)=>{const at=t+i*.09,len=i==3?1.1:.28;tone(at,"triangle",f,f,.3,len,.01);tone(at,"square",f*2,f*2,.04,len,.01)});
  for(const f of[523,659,784])tone(t+.27,"sine",f,f,.14,1.1,.03);
  for(let i=0;i<14;i++){const f=rand(2000,5200);tone(t+.3+i*.065+rand(0,.03),"sine",f,f*1.02,rand(.03,.09),.18)}
 },
 // ออก 1: แตรหงอย "ว้า ว้า ว้าาา"
 fumble(t){
  burst(t,220,.8,.8,.25);tone(t,"sine",110,40,.7,.4);
  [[311,.02,.3],[294,.34,.3],[277,.66,.3],[262,.98,.95]].forEach(([f,at,len],i)=>{
   const o=ac.createOscillator(),lp=ac.createBiquadFilter(),s=t+at;
   o.type="sawtooth";o.frequency.setValueAtTime(f,s);
   if(i==3){o.frequency.exponentialRampToValueAtTime(f*.82,s+len);
    const w=ac.createOscillator(),d=ac.createGain();w.frequency.value=6;d.gain.value=8;w.connect(d).connect(o.frequency);w.start(s+.2);w.stop(s+len)}
   lp.type="lowpass";lp.Q.value=5;lp.frequency.setValueAtTime(350,s);lp.frequency.exponentialRampToValueAtTime(1500,s+.1);lp.frequency.exponentialRampToValueAtTime(300,s+len);
   o.connect(lp).connect(env(s,.26,len,.04));o.start(s);o.stop(s+len+.02);
  });
 },
};
function perform({hits,count,fx}){
 if(hits)playHits(hits,count);
 if(fx)FX[fx]?.(ac.currentTime+.02);
}

// หน้าทอยเรียกใช้: เล่นเอง ถ้าเบราว์เซอร์บล็อกก็ฝากหน้าชีทเล่นแทน
let relay;
export async function playSound(msg){
 try{
  await prepare();
  if(ac?.state=="running")perform(msg);
  else(relay||=new BroadcastChannel(CH)).postMessage(msg);
 }catch(e){console.error(e)}
}
// หน้าชีทเรียกใช้: ปลดล็อกเสียงเมื่อมีคนแตะ และรับเล่นแทนหน้าทอย
export function relaySpeaker(){
 for(const type of["pointerup","click","keydown"])addEventListener(type,()=>unlock(),true);
 new BroadcastChannel(CH).onmessage=({data})=>{if(ac?.state=="running")try{perform(data)}catch(e){console.error(e)}};
}
