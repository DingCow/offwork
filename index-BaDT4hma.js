import {silverCap, goldCap, xpSteps, levelFor, levelFill, popUpgrade} from "./office/ranks.js";
import {profiles as Je, thrust, secondaryPower} from "./office/targeting.js";
import {enemies as Rt, waves as gt, enemySprite} from "./office/enemies.js";
import { pauseMusic, resumeMusic, musicActive, updateMusicButton, softenMusic } from "./office/music.js?v=098";
import { fling, panCooldown, advancePan, heldByPan } from "./office/pan.js";
import { panIcon } from "./office/pan-art.js";
import { recordHit } from "./office/feedback.js";
import { playCombat } from "./office/combat.js";
import * as inspectCard from "./office/inspect.js?v=0916";
import { recruitRules, rollLetter, pickLetter } from "./office/recruit.js";
import { namePatterns, letterOptions, matchNames, completeName, missingLetters, nameMarkup } from "./office/names.js";
import { sprite, animateCard } from "./office/crew.js";

import * as floorPlan from "./office/route.js";
import * as shift from "./office/shift.js";
(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const a of o.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function s(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(n){if(n.ep)return;n.ep=!0;const o=s(n);fetch(n.href,o)}})();const Fe="modulepreload",Ge=function(e,t){return new URL(e,t).href},oe={},_e=function(t,s,i){let n=Promise.resolve();if(s&&s.length>0){let l=function(f){return Promise.all(f.map(v=>Promise.resolve(v).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const a=document.getElementsByTagName("link"),r=document.querySelector("meta[property=csp-nonce]"),c=r?.nonce||r?.getAttribute("nonce");n=l(s.map(f=>{if(f=Ge(f,i),f in oe)return;oe[f]=!0;const v=f.endsWith(".css"),d=v?'[rel="stylesheet"]':"";if(i)for(let E=a.length-1;E>=0;E--){const z=a[E];if(z.href===f&&(!v||z.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${f}"]${d}`))return;const u=document.createElement("link");if(u.rel=v?"stylesheet":Fe,v||(u.as="script"),u.crossOrigin="",u.href=f,c&&u.setAttribute("nonce",c),document.head.appendChild(u),v)return new Promise((E,z)=>{u.addEventListener("load",E),u.addEventListener("error",()=>z(new Error(`Unable to preload CSS for ${f}`)))})}))}function o(a){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=a,window.dispatchEvent(r),!r.defaultPrevented)throw a}return n.then(a=>{for(const r of a||[])r.status==="rejected"&&o(r.reason);return t().catch(o)})},Z=[["刘","丁牧","外包大军","每12秒召唤临时工，支援 8 秒。","这单我找人！"],["刘","博闻","我研究一下","每15秒模仿其他英雄，无其他英雄时攻击全场。","让我看看怎么弄的。"],["张","文庆","全员通报","每12秒对全场任务造成大量处理进度。","收到请回复！"],["黄","智恒","需求冻结","每15秒冻结所有任务3秒。","先别改了！"],["黄","可可","我看可以","每10秒让附近同事攻速提高 35%，持续 5 秒。","这版能过！"],["刘","琳","欠你个人情","收到人情时，有机会再得 2 点。","下次我请！"],["赖","宏","临时管制","每20秒拦停前排目标并减速，主管仅后退一段。","前方管制，请掉头！"]],w=Z.map(e=>e[0]+e[1]),pe=["#ffb643","#bf88ff","#ff6856","#67dfff","#51e5a0","#ffd646","#ff86ac"],me=[48,64,78,90,100],ve=e=>e===5?5:e>=3?3:2,_t=48,bt=["全员外包","带薪摸鱼","冻结审批","准点下班！"],xt=[24,0,20,30],X=[["老刘互助群",[0,1,5],"人情收入 +30%。每24秒增援4名临时工，支援期间收人情多得1点。"],["黄金搭档",[3,4],"两人技能冷却缩短25%，冻结期间全队攻速 +30%。"],["两黄一张",[2,3,4],"每20秒冻结全场2秒，随后张文庆盖章引爆。"],["七人下班群",[0,1,2,3,4,5,6],"全员攻速 +50%，每30秒七人联手发动满级技能。"]],D=["蹲坑","刷手机","聊天","闲逛"],pt=["#ffabb1","#93daff","#c3adff","#93f0d0"];const goldStats=new Map(w.filter(name=>name.length===3).map(name=>{
  const base=Je[name]
  return [name,{...base,power:base.power*1.16,range:base.range*1.08}]
}))
function mt(e){return Je[e]}const kt=Rt.map(unit=>unit.name),B={...recruitRules,level:2.05,cd:[12,15,12,15,10,0,20],waves:gt.length,duration:20,limit:60},at=Rt.map(unit=>unit.cost),ct=floorPlan.desk,zt=floorPlan.position,Lt=floorPlan.length,ft=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1]),qt=48,Xe=44,Ye=e=>Math.min(360-qt/2-4,Math.max(qt/2+4,e)),ae=e=>e.boss?Ye(e.pt[0]):e.pt[0];function we(e){return "主管 · "+(e.outcome==="在场"?"未清":e.outcome)}
class as{constructor(t){this.g=t}g;focus;seen=new Set;cleared=0;history=[];carry=0;lastLeak;bossJob;get current(){return this.bossJob}get topJob(){return this.focus??this.current}toggle(t){return this.g.status!=="run"||!this.g.jobs.includes(t)||t.hp<=0?!1:(this.focus===t?this.focus=void 0:(this.focus=t,this.seen.add(t.id)),!0)}at(t,s){const i=this.topJob;if(i&&i.hp>0&&Math.abs(t-ae(i))<=(i.boss?qt/2:15)&&Math.abs(s-i.pt[1])<=(i.boss?Xe/2:12))return i;let n,o=1/0;for(const a of this.g.jobs){if(a.hp<=0)continue;const r=t-ae(a),c=s-a.pt[1],l=r*r+c*c;Math.abs(r)>(a.boss?qt/2+3:22)||Math.abs(c)>22||l<=o&&(n=a,o=l)}return n}join(t){
  this.bossJob=t
  this.history.push({wave:t.origin,outcome:"在场"})
  this.g.sound="boss"
}
speed(t){return t.speed*(t.slow>this.g.time?.55:1)}
leave(t,waived=false){
  const done=t.hp<=0
  if(this.focus===t)this.focus=undefined
  if(done&&this.seen.has(t.id))this.cleared++
  if(!done&&!waived){
    this.lastLeak={k:t.k,origin:t.origin,wave:this.g.wave}
    if(t.origin<this.g.wave)this.carry++
  }
  if(t.boss){
    const entry=this.history.find(item=>item.wave===t.origin)
    if(entry)entry.outcome=done?"已办":waived?"免罚":"漏单"
    if(this.bossJob===t)this.bossJob=undefined
  }
}
snapshot(){return {marked:this.seen.size,cleared:this.cleared,carry:this.carry,lastLeak:this.lastLeak,bosses:this.history.map(item=>({...item}))}}
}
const rs={orders:"M4 1h12v2h2v16H2V3h2z M7 3v2h6V3z M5 8v2h2V8z M9 8v2h6V8z M5 13v2h2v-2z M9 13v2h6v-2z",coin:"M6 1h8v2h3v2h2v10h-2v2h-3v2H6v-2H3v-2H1V5h2V3h3z M7 5v2H5v6h2v2h6v-2h2V7h-2V5z M9 7h2v6H9z",desk:"M1 3h18v4H1zM2 8h3v10H2zM12 8h6v10h-2v-3h-4z M13 10v2h3v-2z",team:"M8 2h4v5H8zM1 5h4v4H1zM15 5h4v4h-4zM7 9h6v2h1v7H6v-7h1zM0 11h5v5H0zM15 11h5v5h-5z",clock:"M6 1h8v2h3v2h2v10h-2v2h-3v2H6v-2H3v-2H1V5h2V3h3z M6 4v2H4v8h2v2h8v-2h2V6h-2V4z M9 5h2v5h3v2H9z",paper:"M5 1h10v1h2v2h1v13h-2v-2h-2v2h-2v-2h-2v2H8v2H4v-2H2V5h1V3h2z M6 3v2H5v8h1v2h2v-2h1V5H8V3z M6 6h2v6H6z M11 5v2h5V5z M11 9v2h3V9z",phone:"M5 1h10v1h1v16h-1v1H5v-1H4V2h1z M6 4v10h8V4z M9 15v2h2v-2z M10 5h3v2h-2v2H9v2H7V8h2V6h1z",talk:"M3 2h14v2h2v10h-2v1h-6v1H9v2H7v1H5v-4H3v-1H1V4h2z M4 7v3h2V7z M9 7v3h2V7z M14 7v3h2V7z",boot:"M3 2h8v8h2v2h4v1h2v4H2v-5h1z M5 4v2h4V4z M7 8v2h2V8z M2 18h17v1H2z",case:"M7 1h6v1h1v3h5v6h-8V9H9v2H1V5h5V2h1z M8 3v2h4V3z M1 12h8v2h2v-2h8v6H1z",ice:"M9 0h2v3h3v2h-3v4h4V6h2v3h3v2h-3v3h-2v-3h-4v4h3v2h-3v3H9v-3H6v-2h3v-4H5v3H3v-3H0V9h3V6h2v3h4V5H6V3h3z M3 2h2v2H3z M15 2h2v2h-2z M3 16h2v2H3z M15 16h2v2h-2z",echo:"M1 3h3v2h2v2h2v2h2v2H8v2H6v2H4v2H1v-4h2v-2h2V9H3V7H1z M10 3h3v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-3v-4h2v-2h2V9h-2V7h-2z",exit:"M2 1h10v4H9V4H5v12h4v-1h3v4H2z M12 5h2v2h2v1h2v1h2v2h-2v1h-2v1h-2v2h-2v-4H7V9h5z",target:"M8 0h4v2h3v2h2v1h1v3h2v4h-2v3h-2v2h-1v1h-3v2H8v-2H5v-1H4v-2H2v-3H0V8h2V5h2V3h1V2h3z M6 5v1H5v8h1v1h8v-1h1V6h-1V5z M8 8h4v4H8z",chart:"M2 9h4v9H2z M8 2h4v16H8z M14 6h4v12h-4z",rotate:"M7 2h7v2h2v2h2v2h2v3h-7V4H9v2H7V4H4V2h3z M2 7h3v7h2v2h7v-2h3v3h-2v2H6v-2H4v-2H2z",check:"M2 8h3v2h2v2h2v-2h2V8h2V6h2V4h3v4h-2v2h-2v2h-2v2h-2v2H6v-2H4v-2H2z",star:"M8 1h4v4h2v2h5v3h-2v2h-3v3h2v4h-3v-2h-2v-1H9v1H7v2H4v-4h2v-3H3v-2H1V7h5V5h2Z",play:"M5 2h3v2h3v2h3v2h3v4h-3v2h-3v2H8v2H5Z",pause:"M4 3h4v14H4z M12 3h4v14h-4z",sound:"M1 7h4V5h2V3h3v14H7v-2H5v-2H1z M12 7h2v6h-2z M14 3h2v2h-2z M16 5h2v10h-2z M14 15h2v2h-2z",mute:"M1 7h4V5h2V3h3v14H7v-2H5v-2H1z M12 7h2v2h-2z M14 9h2v2h-2z M16 7h2v2h-2z M12 11h2v2h-2z M16 11h2v2h-2z",gear:"M8 1h4v3h2V3h3v4h-1v1h3v4h-3v2h1v3h-4v-1h-1v3H8v-3H6v1H3v-3h1v-2H1V8h3V6H3V3h3v1h2z M8 7v1H7v4h1v1h4v-1h1V8h-1V7z",book:"M2 3h6v1h1v14H7v-1H1V3z M11 4h2V3h6v14h-6v1h-2z",cup:"M5 2h10v2h4v6h-2v2h-4v2h-2v2h4v2H5v-2h4v-2H7v-2H3v-2H1V4h4z M3 6v3h2V6z M15 6v3h2V6z",card:"M8 1h4v4H8z M2 4h4v3h8V4h4v14H2z M5 9v3h3V9z M4 13v2h5v-2z M11 9v2h5V9z M11 13v2h4v-2z",close:"M3 3h3v2h2v2h4V5h2V3h3v3h-2v2h-2v4h2v2h2v3h-3v-2h-2v-2H8v2H6v2H3v-3h2v-2h2V8H5V6H3z",lock:"M6 2h8v2h2v5h2v9H2V9h2V4h2z M7 5v4h6V5z M9 12v3h2v-3z",coffee:"M5 1h2v4H5zM10 1h2v4h-2zM2 7h17v6h-4v2H4v-2H2zM15 9v2h2V9zM2 16h15v2H2z",back:"M1 9h2V7h2V5h2V3h2v4h6v2h2v2h2v6h-2v-2h-2v-2H9v4H7v-2H5v-2H3v-2H1z"},N=e=>'<svg aria-hidden="true" viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="'+rs[e]+'"/></svg>';
function ke(){return "<p>每五波，主管会亲自来一趟。</p>"}
function xe(e){if(!e)return"";const t=e.bosses.map(s=>'<div class="encounter-row"><span>主管</span><b>'+s.outcome+'</b></div>').join("");return'<h3>任务处理</h3><p class="panel-note">集火标记 '+e.marked+" 份，已办结 "+e.cleared+" 份。<br>较早波次留下的任务共漏掉 "+e.carry+" 份。</p>"+t}function fs(e,t=!1){if(!e)return"";const s=e.lastLeak,i=!t&&s&&s.origin!==s.wave?`<p>最后漏掉的是第 ${s.origin} 波的${kt[s.k]}，在第 ${s.wave} 波到达加班区。</p>`:"";return`<div class="encounter-summary">${e.bosses.map(n=>`<span class="${n.outcome==="已办"?"done":""}">${we(n)}</span>`).join("")}</div>${i}`}var H=(e=>(e[e.Tea=0]="Tea",e[e.Discount=1]="Discount",e[e.Desks=2]="Desks",e[e.GoldRate=3]="GoldRate",e[e.Party=4]="Party",e[e.Flex=5]="Flex",e[e.Remote=6]="Remote",e[e.Rest=7]="Rest",e[e.Paper=8]="Paper",e[e.Phone=9]="Phone",e[e.Gossip=10]="Gossip",e[e.Stroll=11]="Stroll",e[e.Away=12]="Away",e[e.Master=13]="Master",e[e.Referral=14]="Referral",e[e.Holiday=15]="Holiday",e[e.Echo=16]="Echo",e[e.Leave=17]="Leave",e))(H||{});const Y={0:{name:"请喝奶茶",text:"立刻获得 12 人情",tier:"blue",path:"招募",icon:"coffee"},1:{name:"好人缘",text:"每次喊人少花 2 人情，最低 3 点",tier:"blue",path:"招募",icon:"coin"},2:{name:"借工位",text:"拿 2 把工位钥匙，多余的换人情",tier:"blue",path:"扩建",icon:"desk"},3:{name:"群里摇人",text:"更容易抽到金字",tier:"blue",path:"拼名",icon:"card"},4:{name:"团建",text:"普通道具伤害提高 30%",tier:"purple",path:"普攻",icon:"team"},5:{name:"弹性办公",text:"喝咖啡、甩锅都能更常用",tier:"blue",path:"主动技",icon:"clock"},6:{name:"远程办公",text:"所有同事打得更远",tier:"purple",path:"射程",icon:"target"},7:{name:"调休",text:"恢复四分之一血量，满血则赚 9 人情",tier:"blue",path:"补救",icon:"back"},8:{name:"带薪蹲坑",text:"厕纸也能打到旁边的任务",tier:"blue",path:"群攻",icon:"paper",unit:D[0]},9:{name:"无限流量",text:"自拍杆能多戳穿 2 个",tier:"blue",path:"穿透",icon:"phone",unit:D[1]},10:{name:"八卦传播",text:"聊天消息再传给 2 个任务",tier:"blue",path:"弹射",icon:"talk",unit:D[2]},11:{name:"反向散步",text:"每转 3 圈，周围任务减速",tier:"blue",path:"控场",icon:"boot",unit:D[3]},12:{name:"领导出差",text:"好友更频繁地出绝招",tier:"purple",path:"英雄",icon:"case"},13:{name:"摸鱼大师",text:"普通道具 3 级起，每 3 击打出双倍伤害",tier:"purple",path:"普攻",icon:"star"},14:{name:"内部推荐",text:"每喊 5 次同事，多送 1 个金字",tier:"purple",path:"拼名",icon:"card"},15:{name:"全员带薪休假",text:"从下波起，每波开场冻结 5 秒",tier:"gold",path:"控场",icon:"ice"},16:{name:"一人多岗",text:"选一位好友，每次绝招连放两次",tier:"gold",path:"连发",icon:"echo"},17:{name:"提前下班",text:"恢复三分之一血量，再免一次漏单",tier:"gold",path:"补救",icon:"exit"}},He=Object.keys(Y).map(Number),$e=[8,9,10,11];class us{constructor(t){this.g=t}g;picked=[];rerolls=1;echo=-1;echoes=0;referralProgress=0;pending=!1;letters=0;holidayUntil=0;holidays=0;shield=!1;waived=0;reduced=0;specials=0;hits={paper:0,slow:0,bounce:0,pierce:0};get targets(){return this.g.team.filter(t=>t>=0&&!this.g.short.has(t))}get vacation(){return this.holidayUntil>this.g.time}get round(){return Math.floor((this.g.wave-1)/5)}get crew(){return this.g.slots.slice(0,20).filter(t=>t&&D.includes(t.name))}eligible(t){const s=this.g,i=Y[t].unit;return s.buff[t]&&t!==0&&t!==7?!1:i?this.crew.some(n=>n?.name===i):t===13||t===4?this.crew.length>0:t===16?this.targets.length>0:t===12?this.targets.some(n=>B.cd[n]>0):t===2?s.keysNeeded>0:t===14||t===3?this.targets.length<w.length:!0}offer(t=[]){const s=this.g,i=He.filter(l=>this.eligible(l));let n=i.filter(l=>!t.includes(l));const o=[],a=l=>{if(!l.length)return;const f=l[s.int(l.length)];o.push(f),n=n.filter(v=>v!==f)},r=l=>Y[l].tier==="gold";if(this.round>=2){const l=n.filter(r);a(l.length?l:i.filter(r))}else s.random()<.08&&n.includes(16)&&a([16]);const c=n.filter(l=>!!Y[l].unit);for(c.length&&a(c),a(n.filter(l=>Y[l].tier==="purple"));o.length<3;){const l=n.filter(v=>!r(v)),f=i.filter(v=>!r(v)&&!o.includes(v));a(l.length?l:f)}for(let l=o.length-1;l>0;l--){const f=s.int(l+1);[o[l],o[f]]=[o[f],o[l]]}s.options=o,s.status="pick"}reroll(){return this.g.status!=="pick"||!this.rerolls?!1:(this.rerolls--,this.offer(this.g.options),!0)}pick(t,s){const i=this.g;if(i.status!=="pick"||!i.options.includes(t)||!this.eligible(t))return!1;if(t===16){if(s===void 0||!this.targets.includes(s))return!1;this.echo=s}if(this.picked.push(t),i.buff[t]++,t===0&&i.earn(12),t===2&&i.earn((2-i.giveKeys(2))*12),t===12||t===5){const n=t===12?i.ready:i.cd;n.forEach((o,a)=>{o>i.time&&(n[a]=i.time+(o-i.time)*(t===12?.75:.8))})}if(t===7||t===17){t===17?this.shield=!0:i.late||i.earn(9);const n=Math.min(i.late,t===7?15:20);i.late-=n,this.reduced+=n}return i.status="run",i.options=[],this.startWave(),i.say(t===2?"拿到工位钥匙，点锁开工位":"已强化 · "+Y[t].name+(t===16?" · "+w[this.echo]:"")),!0}startWave(){this.g.buff[15]&&(this.holidayUntil=this.g.time+5,this.holidays++)}block(t){return this.shield?(this.waived=t,this.shield=!1,this.g.say("已抵消一次漏单"),!0):!1}snapshot(){const{picked:t,echo:s,echoes:i,letters:n,holidays:o,waived:a,reduced:r,shield:c,specials:l}=this;return{picked:[...t],echo:s,echoes:i,letters:n,holidays:o,waived:a,reduced:r,shield:c,specials:l,hits:{...this.hits}}}}const ps={blue:"蓝色",purple:"紫色",gold:"金色"},Le=e=>e.replace(/\d+(?:\.\d+)?%?/g,"<b>$&</b>");function ms(e,t){const s=Y[t],i=e.build.crew;if(s.unit)return i.filter(o=>o?.name===s.unit).length+" 张"+s.unit;switch(t){case H.Echo:return"选择同事";case H.Party:return i.length+" 张普通卡";case H.Master:{const n=i.filter(o=>o.lv>=3).length;return n?n+" 张立即生效":"升至三级生效"}case H.Away:return e.build.targets.filter(n=>B.cd[n]>0).length+" 人受益";case H.Holiday:return"剩 "+(B.waves-e.wave+1)+" 波";case H.Leave:return e.late?"可回血":"免漏单 1 次";case H.Rest:return e.late?"可回血":"可得 9 人情";default:return""}}function vs(e,t){switch(t){case H.Paper:return"溅射命中 "+e.hits.paper+" 次";case H.Phone:return"额外穿透 "+e.hits.pierce+" 次";case H.Gossip:return"弹射命中 "+e.hits.bounce+" 次";case H.Stroll:return"减速命中 "+e.hits.slow+" 次";case H.Master:return"双倍攻击 "+e.specials+" 次";case H.Referral:return"已送 "+e.letters+" 个金字";case H.Holiday:return"冻结 "+e.holidays+" 波";case H.Echo:return w[e.echo]+" · 连发 "+e.echoes+" 次";case H.Leave:return e.shield?"免漏单 1 次":"已免 "+e.waived+" 分钟";default:return""}}function gs(e,t){const{name:s,text:i,tier:n,path:o,icon:a}=Y[t],r=ms(e,t);return`<button class="perk-choice ${n}" data-action="pick${t}">
 <span class="perk-emblem">${N(a)}<small>${ps[n]}</small></span>
 <span class="perk-info"><strong>${s}<small>${o}</small></strong>
 <span>${Le(i)}</span>${r?`<em>${r}${t===H.Echo?" ›":""}</em>`:""}</span></button>`}function Ve(e){return e?.picked?.length?`<div class="perk-tags">${e.picked.map(t=>{const s=Y[t];return`<span class="${s.tier}">${N(s.icon)}${s.name}${t===H.Echo?" · "+w[e.echo]:""}</span>`}).join("")}</div>`:""}function bs(e){const t=e.build;return`<div class="break-head"><span>第 ${e.wave-1} 波完成</span><strong>${t.round} / 2</strong></div>
 <div class="perk-options">${e.options.map(s=>gs(e,s)).join("")}</div>
 <div class="perk-bottom"><span>三选一 · 本局有效</span><button data-action="refresh-perks" ${t.rerolls?"":"disabled"}>${N("rotate")}${t.rerolls?"换一批 1/1":"已换过"}</button></div>${Ve(t.snapshot())}`}function ws(e){return`<div class="target-note">选一位同事连发</div>
 <div class="echo-targets">${e.build.targets.map(t=>`<button class="echo-target" data-action="echo-${t}">
 <strong>${w[t]} <small>Lv.${e.leaders[t].lv}</small></strong>
</button>`).join("")}</div>
 <button data-action="choose-again" class="return-picks">${N("back")}返回三选一</button>`}function Se(e,t){const s=t?t.wave<=10?"第 "+(Math.floor((t.wave-1)/5)+1)*5+" 波后再选 · 换选剩 "+t.build.rerolls+" 次":"本局强化已选完":"本局共选择 "+e.picked.length+" 次强化",i=e.picked.map((n,o)=>{const a=Y[n];let r=vs(e,n);return t&&n===H.Referral&&(r+=" · "+(t.build.pending?"有金字待领":t.build.referralProgress+"/5")),t&&n===H.Echo&&!t.full(e.echo)&&(r+=" · 暂离场"),`<div class="perk-row ${a.tier}"><strong>${N(a.icon)}${a.name}<small>第 ${(o+1)*5} 波</small></strong>
   ${Le(a.text)}${r?`<em>${r}</em>`:""}</div>`}).join("");return`<p class="panel-note">${s}</p>${i||'<div class="perk-empty">'+N("star")+"<strong>还没有强化</strong>第 5、10 波结束后各选一次。<br>第二轮必有金色强化，每局可以换一批。</div>"}`}function Dt(e,t){const s=X[t][1],i=e.slots.flatMap((r,c)=>r&&r.name.length===1&&!(e.owner[c]>=0)?[r.name]:[]),n=new Map,o=r=>e.missing(r,i).length,a=s.filter(r=>!e.full(r)).sort((r,c)=>o(r)-o(c));for(const r of a){const c=[];for(const l of e.needed(r)){const f=i.indexOf(l);f<0?c.push(l):i.splice(f,1)}n.set(r,c)}return s.map(r=>({h:r,on:!n.has(r),missing:n.get(r)??[]}))}class Ms{constructor(t){this.g=t}g;tracking=-1;track(t){!X[t]||this.g.status!=="run"||(this.tracking=this.tracking===t?-1:t,this.g.priority=-1)}needs(){return this.tracking<0?[]:Dt(this.g,this.tracking).filter(t=>t.missing.length).sort((t,s)=>t.missing.length-s.missing.length)}cells(t){return t<0?[]:this.g.owner.flatMap((s,i)=>s===t?[i]:[])}group(t){return this.g.owner[t]>=0?this.cells(this.g.owner[t]):[t]}locked(t){return this.group(t).some(s=>this.g.slots[s]?.locked)}toggleLock(t){const s=this.g;if(s.status!=="run"||s.slots[t]?.name.length!==1)return;const i=!this.locked(t);for(const n of this.group(t))s.slots[n].locked=i}plan(t,s,i=!1){const n=this.g,o=n.owner[t]??-1,a=this.cells(o),r=floorPlan.vertical(a)!==i,c=a.indexOf(t),l=floorPlan.offset(s,r,-c),f=floorPlan.group(l,r,a.length),v={h:o,from:a,to:f,displaced:[],swap:-1,error:""};if(o<0||!f.length||f[c]!==s)return v.to=s>=0&&s<20?[s]:[],v.error="整张英雄卡需要连续工位",v;if(!f.every(d=>n.open.has(d)))v.error="先解锁所需工位";else{const d=f.map(u=>n.owner[u]).find(u=>u>=0&&u!==o);d!==void 0&&(!f.every(u=>n.owner[u]===d)||this.cells(d).length!==f.length?v.error="不能拆开另一张英雄卡":v.swap=d),v.displaced=f.filter(u=>!a.includes(u)&&n.slots[u])}return v}rotation(t){const s=this.group(t),i=!floorPlan.vertical(s);return s.map((o,a)=>this.plan(t,floorPlan.offset(t,i,s.indexOf(t)-a),!0)).filter(o=>!o.error&&o.to.includes(t)).sort((o,a)=>o.displaced.length-a.displaced.length||Math.abs(o.to.indexOf(t)-s.indexOf(t))-Math.abs(a.to.indexOf(t)-s.indexOf(t)))[0]}place(t){const s=this.g;if(s.status!=="run"||t.error)return t.error;const{from:i,to:n,h:o}=t,a=i.map(l=>s.slots[l]),r=n.filter(l=>!i.includes(l));return i.filter(l=>!n.includes(l)).forEach((l,f)=>s.slots[l]=s.slots[r[f]]),n.forEach((l,f)=>s.slots[l]=a[f]),s.refresh([{h:o,cells:n},...t.swap>=0?[{h:t.swap,cells:i}]:[]]),""}move(t,s){return s<0?"请先确认整卡撤回":s>=20?"长按英雄可拆字放回手牌":this.place(this.plan(t,s))}rotate(t){const s=this.rotation(t);return s?this.place(s):"没有空间旋转，请先把整卡移到空旷处"}split(t){const s=this.g;return s.status!=="run"||!(s.owner[t]>=0)?"请选择已上场的英雄":s.empty<0?"先腾出一个手牌位":(s.slots[s.empty]=s.slots[t],s.slots[t]=null,s.refresh(),"")}sell(t){const s=this.g;if(s.status!=="run"||!(s.owner[t]>=0))return"请选择已上场的英雄";if(this.locked(t))return"英雄已锁定，请先解锁";const i=this.group(t);for(const n of i)s.slots[n]=null;return s.earn(i.length*2),s.refresh(),""}}const Bt=e=>e.toLocaleString("zh-CN"),Ee=e=>pe[w.indexOf(e)]??pt[D.indexOf(e)]??"#ffdc70";function ks(e){const t=e.formation.tracking;return`<div class="teams">
   <p class="panel-note">追踪后，抽到字会优先补这组。每个字只能用一次。</p>
   ${X.map(([s,,i],n)=>{const o=Dt(e,n),a=e.active[n],r=t===n,c=o.flatMap(d=>d.missing).length,l=o.filter(d=>d.on).length,v=a?"已激活":c?"还缺 "+c+" 字":"金字已齐";return`<section class="team${r?" tracking":""}${a?" complete":""}">
        <div class="team-top"><div><strong>${s}</strong><span>${l}/${o.length} 上场</span></div>
        <button class="track-btn" data-action="track-${n}" aria-pressed="${r}" aria-label="${r?"取消追踪":"追踪"}${s}">${N(r?"check":"target")}${r?"取消追踪":"追踪"}</button></div>
        <div class="team-members">${o.map(d=>`<div class="${d.on?"deployed":d.missing.length?"seeking":"ready"}"><b>${nameMarkup(w[d.h],d.missing,true)}</b><small>${d.on?"已上场":d.missing.length?w[d.h].length-d.missing.length+"/"+w[d.h].length:"待上场"}</small></div>`).join("")}</div>
        <div class="combo-info"><strong>${a?"◆ ":""}${bt[n]}</strong><span>${v}</span></div>
        </section>`}).join("")}
   <button data-action="album" class="sub">查看同事图鉴</button></div>`}function reportName(stats,name){
  return stats?.rows?.find(row=>row.name===name)?.form??name
}
function Oe(e){return`<div class="awards">${[["最佳输出",e.total?e.rows[0]?.name:""],["最佳辅助",e.helper],["最佳打工人",e.worker]].map(([s,i])=>`<div><small>${s}</small><strong style="color:${i?Ee(i):"#cfc3eb"}">${reportName(e,i)||"—"}</strong></div>`).join("")}</div>`}function Ne(e){const t=e.combos.map((s,i)=>s?`<span>${bt[i]} × ${s}</span>`:"").join("");return`<div class="contrib">
    <div class="total-output"><span>总伤害</span><strong>${Bt(e.total)}</strong><span>已办 ${e.rows.reduce((s,i)=>s+i.kills,0)} 份</span></div>
    ${Oe(e)}
    <div class="stat-grid stat-head"><span>伤害占比</span><span>击杀</span><span>助攻</span><span>技能</span></div>
    ${e.rows.map(s=>{const i=[s.frozen?"冻结 "+s.frozen+" 秒":"",s.bonusDamage?"增伤 "+Bt(s.bonusDamage):"",s.income?"人情 +"+s.income:"",s.pushes?"退回 "+s.pushes+" 份":""].filter(Boolean);return`<div class="stat-row" style="--unit:${Ee(s.name)}">
          <div class="stat-grid"><div><b>${s.form??s.name}</b><span>${s.percent.toFixed(1)}%</span></div><span>${s.kills}</span><span>${s.assists}</span><span>${w.includes(s.name)?s.casts:"—"}</span></div>
          <div class="stat-total"><div><i style="width:${s.percent}%"></i></div><span>${Bt(s.damage)}</span></div>
          ${i.length?"<p>"+i.map(n=>"<span>"+n+"</span>").join("")+"</p>":""}</div>`}).join("")||'<div class="stat-empty">还没有同事上场<br>拼出英雄或派普通道具上岗后，贡献会记在这里。</div>'}
    ${t?'<h3>组合技</h3><div class="combo-list">'+t+"</div>":""}
    <p class="panel-note">同名同事合计。按伤害、助攻和击杀分别评选三项称号。技能含被动触发。增伤只统计直接提高的伤害，已计入出手同事的输出。</p></div>`}function ce(){return{kills:0,casts:0,frozen:0,bonusDamage:0,income:0,pushes:0}}class xs{byName={};combos=X.map(()=>0);row(t){return this.byName[t]??=ce()}hero(t){return this.row(w[t])}landed(t){if(t.bonus)for(const[s,i]of t.bonus)this.hero(s).bonusDamage+=i}snapshot(t){const s=Object.values(t.stats).reduce((c,l)=>c+l,0),i=[...w,...D].filter((c,l)=>this.byName[c]||t.stats[c]||t.found.has(l)||t.slots.slice(0,20).some(f=>f?.name===c)).map(c=>{const l=w.indexOf(c),f=t.stats[c]??0,v=this.byName[c]??ce();return{name:c,form:t.appearances[c]?.form,...v,frozen:Math.round(v.frozen*10)/10,bonusDamage:Math.round(v.bonusDamage),damage:Math.round(f),percent:s?100*f/s:0,assists:t.gold.assists[l]??0}}).sort((c,l)=>l.percent-c.percent||l.kills-c.kills),n=i.map(c=>10*c.percent);let o=s?1e3-n.reduce((c,l)=>c+Math.floor(l),0):0;const a=n.map((c,l)=>({i:l,rest:c-Math.floor(c)})).sort((c,l)=>l.rest-c.rest);for(const{i:c}of a)i[c].percent=(Math.floor(n[c])+(o-- >0?1:0))/10;const r=c=>i.filter(l=>l[c]).sort((l,f)=>f[c]-l[c])[0]?.name??"";return{rows:i,combos:[...this.combos],total:Math.round(s),helper:r("assists"),worker:r("kills")}}}const Ht=e=>!!e.boss;class $s{constructor(t){this.g=t}g;cues=[];squads=[];pending=[];nextCombo=X.map(()=>0);free=0;lucky=0;income=0;earned=0;assists=w.map(()=>0);ice=0;iceOwner=-1;shattered=!1;bonusUntil=0;nextUltimate=0;cue(t,s,i=s,n="",o=[],a=this.g.origin(this.g.team.indexOf(s))){this.cues.push({kind:t,h:s,skill:i,t:this.g.time,from:a,points:o,text:n})}after(t,s,i){this.pending.push({at:this.g.time+t,h:s,run:i})}join(t){this.cue("join",t,t,w[t].length===3?"":w[t]+" · "+Z[t][4])}evolve(t){this.cue("evolve",t,t),this.g.sound="evolve"}updateTeam(){const t=this.g;this.squads=this.squads.filter(s=>t.full(s.h)),this.pending=this.pending.filter(s=>t.full(s.h)),t.active.forEach((s,i)=>{s?!this.nextCombo[i]&&xt[i]&&(this.nextCombo[i]=i===3?Math.max(this.nextUltimate,t.time+1):t.time+xt[i]):this.nextCombo[i]=0})}combo(t){const s=this.g,i=X[t][1];s.log.combos[t]++,this.cue("combo",i[0],t,bt[t],i.map(n=>s.origin(s.team.indexOf(n)))),s.say("组合技 · "+bt[t]),s.sound="combo"}tick(){const t=this.g,s=t.time;if(this.cues.length&&(this.cues=this.cues.filter(i=>s-i.t<1.25)),this.pending.length){const i=this.pending;this.pending=[];for(const n of i)s+1e-6>=n.at?n.run():this.pending.push(n)}if(this.iceOwner>=0&&s>=t.freeze){const i=this.iceOwner;this.cue("thaw",i,3,"",t.jobs.map(n=>n.pt)),this.shattered&&t.full(i)&&this.area(i,170),this.ice=0,this.iceOwner=-1,this.shattered=!1}if(t.jobs.length)for(const[i,n]of this.nextCombo.entries())!n||s<n||!t.active[i]||(this.nextCombo[i]=s+xt[i],this.combo(i),i===0?(this.summon(0,4,40,!0),this.bonusUntil=s+8):i===2?(this.freeze(3,t.leaders[3].lv,2),this.after(1.5,2,()=>this.stamp(2,t.leaders[2].lv,1.25))):i===3&&(this.nextUltimate=s+xt[i],[0,3,4,1,5,2,6].forEach((o,a)=>this.after(.2+a*.35,o,()=>{t.active[3]&&this.cast(o,!0)}))))}summon(t,s,i,n=!1,o=!1){const a=this.g.time,r=this.squads.find(c=>c.h===t&&c.bonus===n&&c.echo===o);if(r){r.until=a+8,r.count=Math.max(s,r.count),r.power=Math.max(i,r.power);return}this.squads.push({h:t,count:s,power:i,until:a+8,next:a,bonus:n,echo:o,start:a})}work(){
  const game=this.g,now=game.time
  if(!this.squads.length)return
  this.squads=this.squads.filter(squad=>squad.until>now)
  for(const squad of this.squads){
    if(squad.next>now)continue
    squad.next=now+.6
    // Helpers split the queue. Each squad can hit a given file only once
    // per volley, even when a supervisor is the only target on the path.
    const focus=game.enemies.focus
    const jobs=game.jobs.filter(job=>job.hp>job.reserved)
      .sort((a,b)=>Number(b===focus)-Number(a===focus) || b.d-a.d)
    for(const job of jobs.slice(0,squad.count)){
      const hit=game.hit(job,squad.power,w[squad.h],job.pt,"#ffc444")
      if(hit)hit.assist=true
    }
  }
}
area(t,s,i=!1){const n=this.g;for(const o of n.jobs){const a=i&&!Ht(o)&&o.hp-o.reserved<=s*(1+this.vulnerability)+o.max*.1?o.hp:s;n.hit(o,a,w[t],n.origin(n.team.indexOf(t)),"#ffd760",!0)}}stamp(t,s,i){this.cue("stamp",t,2),this.area(t,me[s-1]*i,!0),s>=3&&(this.g.stun=Math.max(this.g.stun,this.g.time+.55))}freeze(t,s,i,n=!1){const o=this.g;o.freeze=n?Math.max(o.freeze,o.time)+i:Math.max(o.freeze,o.time+i),this.iceOwner=t,this.ice=Math.max(this.ice,s>=3?.3:0),this.shattered||=s===5,o.active[1]&&this.combo(1)}get frozenBy(){return this.g.freeze>this.g.time?this.iceOwner:-1}get vulnerability(){return this.g.freeze>this.g.time?this.ice:0}apply(t,s,i,n,o=!1){const a=this.g,r=a.time,c=a.origin(a.team.indexOf(t)),l=[];if(s===0&&this.summon(t,ve(i),[13,19,25,32,39][i-1]*n,!1,o),s===2&&(this.stamp(t,i,n),i===5&&this.after(.55,t,()=>this.stamp(t,i,n))),s===3&&this.freeze(t,i,3*n,o),s===4){const f=new Set;for(let v=0;v<20;v++){const d=a.owner[v]>=0?a.team.indexOf(a.owner[v]):v,u=a.leaders[a.team[d]]??a.slots[d];!u||f.has(d)||i<5&&ft(c,a.origin(d))>=120||(f.add(d),u.boost=o?Math.max(u.boost,r)+5*n:Math.max(u.boost,r+5*n),u.buffPower=i>=3?.15:0,u.support=t,l.push(a.origin(d)))}}if(s===5&&this.reward(t,Math.round((i===5?8:4)*n),c),s===6){const f=a.jobs.filter(d=>d.hp>d.reserved).sort((d,u)=>u.d-d.d);let v=i>=3?3:1;for(const d of f){const u=!Ht(d)&&v-- >0;if(!Ht(d)&&!u&&i<5)continue;const E=d.d;d.d=Math.max(0,E-(Ht(d)?96:u?230:160)*n),d.pt=zt(d.d),d.slow=Math.max(d.slow,r+2*n),d.helpers|=1<<t,E>d.d&&(a.pushes++,a.log.hero(t).pushes++),l.push(d.pt)}}s!==2&&this.cue("cast",t,s,"",l)}cast(t,s=!1,i=!1){const n=this.g,o=n.time,a=n.leaders[t],r=s?n.levelLimit(t):a.lv;a.motion={t:o,angle:-Math.PI/2,cast:!0},n.log.hero(t).casts++,!s&&!i&&(n.ready[t]=o+n.skillInterval(t),n.build.echo===t&&this.after(.8,t,()=>this.cast(t,!1,!0))),i&&(n.build.echoes++,this.cue("cast",t,t,a.name+" · 技能连发"));let c=Z[t][2];if(t===1){const l=n.team.filter(d=>d>=0&&d!==1&&!n.short.has(d)),f=l.length?l[n.int(l.length)]:2,v=d=>{const u=n.team.indexOf(d);this.cue("copy",t,d,"复刻 · "+Z[d][2],u>=0?[n.origin(u)]:[]),this.apply(t,d,r,r>=3?1.25:1,i)};v(f),c+=" → "+Z[f][2],r===5&&l.length>0&&this.after(1.15,t,()=>{const d=n.team.filter(u=>u>=0&&u!==1&&u!==f&&!n.short.has(u));v(d.length?d[n.int(d.length)]:f)})}else this.apply(t,t,r,1,i);n.say(a.name+(i?" · 连发 · ":" · ")+c),n.sound="gold"+t}mark(t,s){s!==void 0&&(t.helpers|=1<<s),this.iceOwner>=0&&this.g.freeze>this.g.time&&(t.helpers|=1<<this.iceOwner)}reward(t,s,i){const n=this.g;n.earn(s),n.extra+=s,n.log.hero(t).income+=s,t===5&&n.leaders[t].lv>=3&&(this.income+=s,this.income>=_t&&(this.income-=_t,this.free++,this.earned++,n.leaders[t].lv===n.levelLimit(t)&&this.lucky++,n.say("刘琳 · 免费喊同事 1 次"))),this.cues.filter(o=>o.kind==="coin"&&n.time-o.t<.7).length<5&&this.cue("coin",t,5,"+"+s,[],i)}finish(t,paid){
  const s=this.g
  if(paid && s.team.includes(5) && s.random()<.1){
    s.log.hero(5).casts++
    this.reward(5,2,t.pt)
    if(s.build.echo===5){
      s.build.echoes++
      s.log.hero(5).casts++
      this.reward(5,2,t.pt)
    }
    t.helpers|=32
  }
  if(paid && this.bonusUntil>s.time){
    s.earn(1)
    s.extra++
    s.log.hero(0).income++
  }
  if(this.iceOwner>=0 && s.freeze>s.time)t.helpers|=1<<this.iceOwner
  for(let i=0;i<w.length;i++)i!==t.killer&&(t.helpers&1<<i)!==0&&s.team.includes(i)&&++this.assists[i]%3===0&&s.credit(w[i])}}const Vt=(e,t=1)=>({name:e,lv:t,wait:0,boost:0,lastTarget:0}),zs=e=>w.indexOf(e.name),Te=new Set(w.join("")),J=e=>Te.has(e.name),qe=e=>2**(e.lv-1),Wt=namePatterns(w),Ls=.25;function Ft(e){const t=ct(e[0]),s=ct(e[e.length-1]);return[(t[0]+s[0])/2,(t[1]+s[1])/2]}const deskKeyChance=.06
class Vs{constructor(t){this.seed=t,this.rng=t,this.refresh()}seed;centers=[];origin(t){return this.centers[this.owner[t]]??ct(t)}time=0;waveStart=0;wave=1;late=0;cash=B.initial;draws=0;done=0;status="run";slots=Array(24).fill(null);open=new Set(floorPlan.opening);
keys=1
drewKey=false
get keysNeeded(){return Math.max(0,floorPlan.capacity-this.open.size-this.keys)}
giveKeys(count){
  const added=Math.min(count,this.keysNeeded)
  this.keys+=added
  return added
}
unlock(seat){
  if(this.status!=="run"||!Number.isInteger(seat)||seat<0||seat>=floorPlan.capacity||this.open.has(seat)||!this.keys)return false
  this.open.add(seat)
  this.keys--
  this.sound="merge"
  return true
}
jobs=[];effects=[];shots=[];started=!0;launchCue=null;impactCue=null;found=new Set;team=[];owner=[];leaders=w.map(t=>Vt(t));xp=w.map(()=>0);log=new xs;gold=new $s(this);enemies=new as(this);formation=new Ms(this);get temp(){return this.gold.squads.reduce((t,s)=>Math.max(t,s.until),0)}progress(t){return "Lv."+this.leaders[t].lv}levelLimit(h){
  return h>=0 && w[h].length===3 && !this.short.has(h) ? goldCap : silverCap
}
credit(name){
  const h=w.indexOf(name)
  if(h<0)return
  const card=this.leaders[h],cap=this.levelLimit(h)
  if(card.lv>=cap)return
  if(++this.xp[h]<xpSteps[card.lv])return
  card.lv++
  if(this.team.includes(h))this.appearances[name].level=card.lv
  this.say(this.displayName(h)+(card.lv===cap?" 满级！":" 升级 · Lv."+card.lv))
  if((card.lv===3||card.lv===cap)&&this.team.includes(h))this.gold.evolve(h)
}
active=[];stats={};extra=0;pushes=0;peak=0;spent=0;cd=[0,0];ready=Z.map(()=>0);buff=He.map(()=>0);build=new us(this);options=[];freeze=0;get frozenUntil(){return Math.max(this.freeze,this.build.holidayUntil)}stun=0;coffee=0;banner="";until=0;sound="";uid=0;spawned=0;boss=!1;noGold=0;priority=-1;focusName(t){t<0||t>=w.length||this.status!=="run"||(this.formation.tracking=-1,this.priority=t===this.priority||!this.missing(t).length?-1:t)}updatePriority(){this.priority>=0&&!this.missing(this.priority).length&&(this.say(w[this.priority]+" · 金字已齐"),this.priority=-1)}lostMinutes=at.map(()=>0);get advanced(){return this.wave>5}rng;random(){return this.rng=Math.imul(this.rng,1664525)+1013904223>>>0,this.rng/4294967296}int(t){return Math.floor(this.random()*t)}get price(){return this.gold.free||this.build.pending?0:Math.max(3,Math.min(B.cap,B.base+Math.floor(this.draws/B.step))-2*this.buff[H.Discount])}get empty(){return this.slots.findIndex((t,s)=>!t&&s>=20)}get clock(){const t=Math.min(60,Math.floor(this.time/5));return t===60?"18:00":"17:"+String(t).padStart(2,"0")}say(t){this.banner=t,this.until=this.time+2,this.sound="ping"}earn(t){this.cash+=t*(this.active[0]?1.3:1)}availableLetters(){
  return this.slots.flatMap((card,j)=>card&&J(card)&&!(this.owner[j]>=0)?[card.name]:[])
}
short=new Map
full(h){return this.team.includes(h)&&!this.short.has(h)}
displayName(h){return this.short.get(h)??w[h]}
needed(h){
  const pair=this.short.get(h)
  if(pair)return w[h].endsWith(pair)?w[h][0]:w[h].at(-1)
  return this.full(h)?"":w[h]
}
missing(h,available=this.availableLetters()){return missingLetters(this.needed(h),available)}
get waveInfo(){return gt[this.wave-1]}
drawLetter(){return pickLetter(this,w)??D[this.int(D.length)]}
referral(){const t=this.build;if(this.empty<0){t.pending=!0,this.say("内推金字已留好 · 腾出卡槽后领取");return}t.pending=!1;const s=this.drawLetter(),i=Te.has(s)?s:Dt(this,3).find(n=>n.missing.length)?.missing[0];if(!i){this.earn(12),this.say("金字已齐 · 内推换 12 人情");return}this.slots[this.empty]=Vt(i),t.letters++,this.say("内部推荐 · 赠送金字「"+i+"」"),this.updatePriority()}
draw(){
  if(this.status!=="run")return ""
  if(this.empty<0)return "卡槽满了，先出卡或撤回"
  if(this.build.pending){this.referral();return ""}
  const cost=this.price
  if(this.cash+1e-6<cost)return "人情不足，处理任务后再试"
  this.spent+=cost
  this.cash-=cost
  const lucky=this.gold.lucky>0
  if(this.gold.free){
    this.gold.free--
    if(lucky)this.gold.lucky--
  }
  this.draws++
  const letter=rollLetter(this,this.buff[H.GoldRate],lucky)
  const n=Vt(letter?this.drawLetter():D[this.int(D.length)])
  this.noGold=this.draws<=2||J(n)?0:this.noGold+1
  this.slots[this.empty]=n
  this.sound="draw"
  this.updatePriority()
  if(this.buff[H.Referral]&&++this.build.referralProgress===5){
    this.build.referralProgress=0
    this.referral()
  }
  // Keys are bonuses on paid draws, never a replacement for a card.
  // One safety net for a full floor with no key drops. Still roll once
  // per paid draw so hitting capacity never changes the card sequence.
  const keyDraw=cost>0 && this.keysNeeded>0
  const stuck=!this.drewKey && !this.keys && [...this.open].every(seat=>this.slots[seat])
  if(keyDraw && (this.random()<deskKeyChance || stuck)){
    this.drewKey=true
    this.giveKeys(1)
    this.say("钥匙 +1 · 点锁开工位")
    this.sound="merge"
  }
  return ""
}
// Keep the last deployed outfit even when the winner was later recalled.
appearances={}
refresh(preferred=[]){
  const previous=this.team, wasShort=this.short
  for(const name of D){
    const level=this.slots.slice(0,floorPlan.capacity).reduce((best,card)=>
      card?.name===name ? Math.max(best,card.lv) : best,0)
    if(level)this.appearances[name]={level}
  }
  const matches=matchNames(this,Wt,preferred)
  this.team=Array(floorPlan.capacity).fill(-1)
  this.owner=Array(floorPlan.capacity).fill(-1)
  this.centers=[]
  this.short=new Map
  for(const {h,cells,short,text} of matches){
    this.team[cells[0]]=h
    this.centers[h]=Ft(cells)
    for(const cell of cells)this.owner[cell]=h
    if(short)this.short.set(h,text)
    this.leaders[h].lv=levelFor(this.xp[h],this.levelLimit(h))
    this.appearances[w[h]]={level:this.leaders[h].lv,gold:!short&&text.length===3,short,form:text}
    if(!this.found.has(h))this.ready[h]=this.time+B.cd[h]*(this.buff[H.Away]?.75:1)/2
    this.found.add(h)
    const upgraded=wasShort.has(h)&&!short
    if(!previous.includes(h)||upgraded){
      this.say(text+(upgraded?" 升金！":short?" 来帮忙了":" 来帮忙了 · "+this.progress(h)))
      if(!short)this.gold.join(h)
      this.sound="merge"
    }
  }
  this.active=X.map(([name,members],i)=>{
    const active=members.every(h=>this.full(h))
    if(active&&!this.active[i])this.say("羁绊激活 · "+name)
    return active
  })
  this.gold.updateTeam()
  this.updatePriority()
  this.peak=Math.max(this.peak,matches.length)
}
preview(t,s){const i=this.slots[t];if(!i||!this.open.has(s))return;if(this.owner[t]>=0){const o=this.formation.plan(t,s);return o.error?void 0:{source:Ft(o.to),range:this.attackStats(this.leaders[o.h],o.to[0]).range}}if(this.owner[s]>=0)return;if(D.includes(i.name))return{source:ct(s),range:this.attackStats(i,s).range};}canMerge(t,s){return t.name===s.name&&t.lv===s.lv&&D.includes(t.name)&&t.lv<silverCap}move(t,s){const i=this.slots[t],n=this.slots[s];return!i||t===s||this.status!=="run"?"":this.owner[t]>=0?this.formation.move(t,s):this.owner[s]>=0?completeName(this,t,this.owner[s],w[this.owner[s]]):s<0?i.locked?"金字已锁定，请先解锁":!this.team.some(a=>a>=0)&&D.includes(i.name)&&this.slots.filter(o=>o&&D.includes(o.name)).length===1?"至少保留一个道具":(this.slots[t]=null,this.earn(qe(i)*2),this.refresh(),""):s<20&&!this.open.has(s)?this.keys?"点锁开工位，再放卡":"喊同事有机会拿到钥匙":(n&&this.canMerge(i,n)?(n.lv++,this.slots[t]=null,this.sound="merge",n.upgradedAt=this.time):(this.slots[t]=n,this.slots[s]=i),this.refresh(),"")}
use(action,target){
  if(!this.started || this.status!=="run" || this.time<this.cd[action])return false
  if(action===1){
    if(!fling(this,target))return false
  }else{
    if(!this.advanced)return false
    this.coffee=this.time+8
    this.say("全员咖啡续命！")
  }
  this.cd[action]=this.time+(action?panCooldown:30)*.8**this.buff[H.Flex]
  return true
}
pick(t,s){return this.build.pick(t,s)}favourProgress=0
rewardJob(job){
  // Fractional credit carries over. Only a paid file can trigger income perks.
  const wave=gt[job.origin-1]
  if(!job.boss)this.favourProgress+=wave.budget/wave.count
  const payout=job.boss ? 5 : Math.floor(this.favourProgress+1e-8)
  if(!job.boss)this.favourProgress=Math.max(0,this.favourProgress-payout)
  if(payout)this.earn(payout)
  this.gold.finish(job,payout>0)
}
spawn(k){
  const wave=this.waveInfo
  const hp=k===1 ? wave.bossHP : wave.hp
  const speed=k===1 ? 40 : wave.speed
  const job={id:++this.uid,k,origin:this.wave,boss:k===1?{wave:this.wave}:undefined,
    d:0,pt:zt(0),hp,max:hp,speed,slow:0,reserved:0,struck:-1,helpers:0}
  this.jobs.push(job)
  if(job.boss)this.enemies.join(job)
}
hit(t,s,i,n,o="#72fce1",a=!1,r=!1,c,l=0){if(t.hp<=t.reserved)return;const f=Math.min(t.hp-t.reserved,s*(1+this.gold.vulnerability)),v=[],d=this.gold.frozenBy;if(d>=0&&f>s&&v.push([d,f-s]),c!==void 0&&l>0){const z=Math.min(s,f)-s/(1+l);z>0&&v.push([c,z])}this.gold.mark(t,c),t.reserved+=f;const u=a?"skill":mt(i)?.style??"priority",E={secondary:r,bonus:v.length?v:void 0,target:t,amount:f,name:i,from:n,color:o,t:this.time,style:u};if(!a&&!r)this.launchCue=i;return this.shots.push(E),E}resolveShots(){const t=[];for(const i of this.shots){const n=i.target;if(this.time-i.t<(i.duration??Ls)-1e-4){t.push(i);continue}if(n.d>=Lt||n.hp<=0)continue;n.reserved=Math.max(0,n.reserved-i.amount);if(i.amount>n.hp){let a=i.amount-n.hp;i.amount=n.hp,i.bonus=i.bonus?.map(([r,c])=>{const l=Math.min(a,c);return a-=l,[r,c-l]})}this.log.landed(i),this.stats[i.name]=(this.stats[i.name]||0)+i.amount,n.hp=Math.max(0,n.hp-i.amount),n.hp<1e-5?(n.hp=0,this.log.row(i.name).kills++,n.killer=w.indexOf(i.name),this.credit(i.name)):w.includes(i.name)&&this.gold.mark(n,w.indexOf(i.name)),n.struck=this.time,i.onImpact?.(),i.effect==="slow"&&(n.slow=Math.max(n.slow,this.time+1.5),this.effects.push({from:i.from,to:n.pt,label:"slow",color:i.color,t:this.time})),i.effect&&this.build.hits[i.effect]++,(!this.impactCue||!n.hp)&&(this.impactCue={name:i.name,done:!n.hp});recordHit(this.effects,i,this.time)
  }
  this.shots=t}skillInterval(t){return(t===2&&this.leaders[t].lv>=4?10:B.cd[t])*(this.active[1]&&(t===3||t===4)?.75:1)*(this.buff[H.Away]?.75:1)}attackStats(t,s=-1,i=t.boost){const n=D.indexOf(t.name),o=this.short.has(zs(t))?mt(t.name):goldStats.get(t.name)??mt(t.name),a=(this.coffee>this.time?1.8:1)*(s>=0&&i>this.time?1.35:1)*(this.active[3]?1.5:1)*(this.active[1]&&this.frozenUntil>this.time?1.3:1),r=n>=0?B.level**(t.lv-1)*(1+.3*this.buff[H.Party]):[.9,1.21,1.56,2.04,2.55][t.lv-1];const cap=this.levelLimit(zs(t));return{maxed:t.lv>=cap,gold:cap===goldCap,style:o.style,amount:o.power*r*(s>=0&&i>this.time?1+(t.buffPower??0):1),range:o.range*(1+.25*this.buff[H.Remote]),interval:o.interval/a}}follow(t,s,i,n,o=[]){const a=t.name===D[0],r=t.target.pt;o.push(t.target.id);const c=this.jobs.filter(l=>!o.includes(l.id)&&l.hp>l.reserved&&ft(l.pt,r)<=(a?54:96));a?this.effects.push({from:r,to:r,label:"splash",color:t.color,t:this.time}):c.sort((l,f)=>ft(l.pt,r)-ft(f.pt,r));for(const l of c){const f=s*(a?.5:o.length===1?.55:.3),v=this.hit(l,f,t.name,r,t.color,!1,!0,i,n);if(v&&(v.effect=a?"paper":"bounce",v.duration=a?.1:.15,v.critical=t.critical,!a)){o.length===1&&(v.onImpact=()=>this.follow(v,s,i,n,o));break}}}work(card,seat){
  const hero=zs(card), basic=D.indexOf(card.name), now=this.time
  if(basic<0 && hero<0)return
  if(hero>=0 && hero!==5 && !this.short.has(hero) && this.ready[hero]<=now && this.jobs.length)this.gold.cast(hero)
  if(card.wait>now+1e-6)return
  const origin=this.origin(seat), stats=this.attackStats(card,seat)
  const nearby=this.jobs.filter(job=>job.hp>job.reserved && ft(origin,job.pt)<stats.range)
  if(!nearby.length)return
  const target=nearby.find(job=>job===this.enemies.focus)??nearby.reduce((a,b)=>{
    if(stats.style==="priority"){
      if(Ht(a)!==Ht(b))return Ht(b)?b:a
    }
    return b.d>a.d?b:a
  })
  const color=hero>=0?"#ffde72":pt[basic]
  const support=card.boost>now?card.support:undefined
  const mastery=()=>{
    if(basic<0||!this.buff[H.Master]||card.lv<3)return false
    card.mastery=((card.mastery??0)+1)%3
    if(card.mastery)return false
    this.build.specials++
    return true
  }
  if(stats.style==="line"){
    const limit=basic===1 && this.buff[H.Phone]?5:3
    thrust(this,card,origin,target,nearby,stats,limit,mastery,color,support)
    if(hero>=0){
      card.motion.actor=ct(seat)
      card.motion.angle=Math.atan2(target.pt[1]-ct(seat)[1],target.pt[0]-ct(seat)[0])
    }
    return
  }
  const actor=hero>=0?ct(seat):origin
  const motion={
    t:now,angle:Math.atan2(target.pt[1]-actor[1],target.pt[0]-actor[0]),
    spin:card.name==="闲逛"?stats.range:0,maxed:stats.maxed,
    cast:card.motion?.t===now && card.motion.cast, actor, interval:stats.interval
  }
  const critical=mastery(), power=stats.amount*(critical?2:1)
  const slow=basic===3 && this.buff[H.Stroll] && (card.kicks=((card.kicks??0)+1)%3)===0
  const secondary=secondaryPower(card.name,power,nearby.length)
  for(const job of nearby){
    if(job!==target && stats.style!=="spin" && (stats.style!=="sweep"||ft(job.pt,target.pt)>54))continue
    const shot=this.hit(job,job===target?power:secondary,card.name,origin,color,false,job!==target,support,card.buffPower)
    if(!shot)continue
    if(hero>=0 && job===target)shot.motion=motion
    shot.maxed=stats.maxed
    shot.gold=stats.gold
    if(critical)shot.critical=true
    if(slow)shot.effect="slow"
    if(stats.style==="spin")shot.radius=stats.range
    if((basic===0 && this.buff[H.Paper])||(basic===2 && this.buff[H.Gossip])){
      const bonus=card.buffPower
      shot.onImpact=()=>this.follow(shot,power,support,bonus)
    }
  }
  card.motion=motion
  card.wait=now+stats.interval
}
tick(){if(!this.started||this.status!=="run")return;const t=this.time=Math.round((this.time+.05)*20)/20,s=t-this.waveStart,i=gt[this.wave-1];this.spawned<i.count&&s>=i.at(this.spawned)&&(this.spawn(0),this.spawned++),!this.boss&&i.boss!==void 0&&s>=8&&(this.spawn(i.boss),this.boss=!0),this.gold.tick(),this.effects=this.effects.filter(o=>t-o.t<(o.label==="合成"?.32:.52)),this.resolveShots(),advancePan(this),this.team.forEach((o,a)=>{const r=this.leaders[o]??this.slots[a];r&&this.work(r,a)}),this.gold.work(),this.gold.frozenBy>=0&&(this.log.hero(this.gold.frozenBy).frozen+=.05);const n=this.jobs;this.jobs=[];for(const o of n){if(o.hp<=0){this.enemies.leave(o),this.done++,this.rewardJob(o),this.effects.push({from:o.pt,to:o.pt,t,label:"已办",kind:o.k,bossWave:o.boss?.wave,color:"#95ffcc"});continue}if(!heldByPan(this,o)&&t>=this.frozenUntil&&t>=this.stun&&(o.d+=this.enemies.speed(o)*.05),o.reserved>=o.hp&&(o.d=Math.min(o.d,Lt-.01)),o.pt=zt(o.d),o.d>=Lt){const a=this.build.block(at[o.k]);if(this.enemies.leave(o,a),a)continue;this.late+=at[o.k],this.lostMinutes[o.k]+=at[o.k],this.sound="late"}else this.jobs.push(o)}if(this.late>=B.limit){this.status="lose";return}if(s>=B.duration){
  // A perk choice must never cover a live supervisor.
  if(this.enemies.current)return
  if(this.wave===B.waves){this.jobs.length||(this.status="win");return}this.waveStart=t,this.wave++,this.wave===6||this.wave===11?this.build.offer():this.build.startWave(),this.spawned=0,this.boss=!1}}}const he=e=>e.replace(/\d+(?:\.\d+)?%?/g,"<b>$&</b>");
function Ae(card,game,index) {
  const {name} = card
  const basic = D.indexOf(name)
  const letter = name.length === 1
  const h = w.indexOf(name)
  const shown = h<0 ? name : game.displayName(h)
  const tint = basic >= 0 ? pt[basic] : shown.length === 2 ? "#daeaff" : "#ffdc70"
  return `<div class="skill-card" style="--tint:${tint}">
    <div class="skill-title">${letter?"":sprite(name,card.lv,h>=0&&shown.length===3)}<strong>${shown}</strong>${shown!==name?'<span>补「'+game.needed(h)+'」升金</span>':""}</div>
    ${letter?'<div class="letter-names">'+letterOptions(name,w)+'</div>':inspectCard.detail(card,game.attackStats(card,index),shown!==name)}
  </div>`
}
function Ce(game,name,found=false) {
  const hero = w.indexOf(name)
  const tint = hero < 0 ? pt[D.indexOf(name)] : name.length === 2 ? "#daeaff" : "#ffdc70"
  return `<div class="directory-name" style="--tint:${tint}">${sprite(name,1,hero>=0&&name.length===3)}${name}${found?" ✓":""}</div>`
}
function Os(e){const t=e.getContext("2d"),s="#271c49",i="#4c3a7c",n="#6a6bb0",o="#fff5d9",a="#ffc59b",r="#ff868e",c="#ffca4c";let l=-200,f=0;function v(d){if(!e.isConnected||(f=requestAnimationFrame(v),d-l<110))return;l=d;const u=e.width=Math.ceil(innerWidth/Math.min(innerHeight/300,innerWidth/164)/2)*2,E=e.height=Math.round(innerHeight*u/innerWidth),z=Math.round(E*.64),O=u/2;t.translate(O,z);const p=(h,m,y,q,I)=>{t.fillStyle=I,t.fillRect(h,m,y,q)},C=(h,m,y,q,I,P=s)=>{p(h-1,m,y+2,q,P),p(h,m-1,y,q+2,P),p(h,m,y,q,I)};function L(h,m,y,q,I){for(let P=-q;P<=q;P++){let K=Math.round(y*Math.sqrt(1-P*P/q/q));p(h-K,m+P,K*2+1,1,I)}}let G=1234;const k=h=>(G=G*16807%2147483647,Math.floor(h*G/2147483647)),U=t.createLinearGradient(0,-z,0,-14);["#524196","#9675d0","#fa92af","#ffb385","#ffe796"].forEach((h,m)=>U.addColorStop(m/4,h)),p(-O,-z,u,E,U);for(let h=0;h<32;h++){let m=k(u+130)-O-100+Math.floor(d/3e3)%35,y=-k(Math.floor(z*.64))-43;for(let q=0;q<4;q++){const I=k(23)+8,P=k(5)+1;p(m,y,I,P,y<-110?"#f6a5c277":"#ffdbac99"),p(m+4,y+P,I-7,1,"#ffe3b699"),m+=k(12),y-=P}}L(-54,-59,18,18,"#ffe6aa"),L(-54,-59,16,16,"#fff5bd");for(let h=0;h<60;h++){let m=k(u)-O,y=-z+k(z-60);p(m,y,1,1,o),h%5===0&&(p(m-1,y,3,1,o),p(m,y-1,1,3,o))}for(let h=0;h<3;h++)for(let m=-O;m<O;){let y=8+k(16),q=15+k(40)+Math.floor(Math.min(40,Math.abs(m)*.23))-h*8;const I=["#cf789c","#865d9e","#51447f"][h];p(m,-q,y,q,I),p(m+2,-q-3,5,4,I),k(3)===0&&(p(m+4,-q-12,1,12,I),p(m+4,-q-13,1,1,o)),p(m,-q,2,q,["#fa9a96","#bc78a1","#855d9a"][h]);for(let P=4;P<q;P+=5)for(let K=3;K<y-2;K+=4)p(m+K,P-q,2,2,k(3)?["#ee94a0","#a773af","#7665ac"][h]:["#ffc794","#ffe5a1","#ffac80"][h]);m+=y+k(4)}for(let h=-82;h>=-O-5;h-=98)for(const m of[1,-1]){const y=m*h;p(y-3,-z,6,z,s),p(y-2,-z,2,z,i),p(y+2,-z,1,z,"#ab718a"),Math.abs(h)>82&&p(y-96,-z,95,z,"#39276344")}p(-O,-25,u,5,s),p(-O,-24,u,1,n),p(-O,-4,u,E,s),p(-O,-3,u,16,"#a46277"),p(-O,-2,u,3,"#f19a76"),p(-O,4,u,5,"#cd7a72"),p(-O,13,u,2,"#704570"),p(-O,17,u,E,"#201939");for(let h=-O;h<O;h+=32)p(h,17,1,E,"#2b2148"),p(h+1,17,1,E,"#171331");const R=t.createLinearGradient(0,12,0,E-z);R.addColorStop(0,"#36246122"),R.addColorStop(1,"#110e29"),t.fillStyle=R,t.fillRect(-O,16,u,E);function g(h,m){for(let y=0;y<6;y++){let q=y%2?1:-1,I=8+y*3;for(let K=1;K<=I;K++)p(h+q*Math.floor(K*(6-y)/6),m-K,1,1,s);let P=h+q*Math.floor(I*(6-y)/6);L(P,m-I,4,6,s),L(P,m-I,3,5,y%2?"#439b83":"#287885"),p(P-2,m-I-3,2,3,"#91d99b")}C(h-6,m,13,12,"#d77b79"),C(h-8,m,17,3,a),p(h-5,m+4,2,7,a)}g(-73,-11),g(102,-12);const x=-Math.min(94,Math.floor(z*.43));L(54,x+2,13,13,"#583d66"),L(54,x,13,13,s),L(54,x,11,11,"#ffab66"),L(54,x,10,10,o);for(let h=0;h<12;h++)p(54+Math.round(8*Math.cos(h*Math.PI/6)),x+Math.round(8*Math.sin(h*Math.PI/6)),1,1,s);p(53,x-7,2,8,s);for(let h=0;h<6;h++)p(54+Math.floor(h/2),x+h,2,2,s);p(53,x-1,3,3,r),C(-33,-49,44,44,s),C(-31,-50,40,44,i),p(-29,-49,36,2,n);const T=Math.floor(d/680)%2;t.save(),t.translate(-9,T-1),C(-16,-22,32,22,"#9cc6ed"),p(-14,-22,28,18,"#d6eeff");for(let h=0;h<8;h++)p(-5+h,-17+h,10-2*h,1,o),p(-2,-14+h,5,1,"#e34f62");C(-3,-17,7,4,r);for(const h of[1,-1])for(let m=0;m<19;m++){let y=h>0?16-m:-19;p(y,-59+m,5+m,1,s),m>=2&&p(y+2,-59+m,1+m,1,o),m>=7&&p(y+5,-59+m,m-6,1,r)}L(1,-34,24,17,s),L(1,-34,22,15,a),L(1,-36,22,14,o),p(-17,-45,36,18,o),p(-17,-46,3,5,o),p(15,-46,4,5,o);for(const h of[-7,11])p(h-2,-37,8,2,s),d%4100>240&&p(h,-36,4,5,s),p(h+(h>0?3:-5),-30,5,2,r);p(2,-31,4,2,s),p(3,-30,2,2,s),p(0,-28,3,1,s),p(5,-28,3,1,s);for(const h of[-26,22])p(h,-32,6,1,s),p(h,-28,5,1,s);p(-14,-42,2,5,"#74bbef"),p(-15,-39,4,3,"#74bbef"),t.restore();for(let h=0;h<6;h++){let m=-59+h%3,y=-h*4;C(m,y,23,4,o),p(m+1,y+2,21,1,"#c89394"),p(m+4+h%3*4,y,4,3,h%2?r:c)}C(-32,-1,43,6,"#796aa6");for(let h=0;h<10;h++)p(-30+h*4,0,3,2,"#d2b7cf");for(let h of[-26,-6]){let m=(Math.floor(d/140)+(h===-6?1:0))%2*2;L(h,m-5,7,5,s),L(h,m-5,6,4,o),p(h,m-4,1,3,a)}C(12,-42,40,35,s),C(11,-43,39,33,n),p(12,-42,37,2,"#b49bd2"),p(13,-39,36,28,"#534f88");for(let h=0;h<6;h++)p(16+h*2,-36,1,4,s);C(26,-19,10,19,"#75669d"),C(19,-1,25,4,n),p(27,-18,2,15,"#a187bd"),C(39,-28,9,9,c),p(41,-25,5,1,s),p(41,-23,3,1,s),p(15,-14,2,1,"#72ffc4"),C(65,-9,6,7,o),C(66,-7,3,3,"#a46277"),C(54,-12,12,15,o),p(55,-11,10,2,"#723e48"),p(55,0,10,2,a),p(57,-7,2,3,r),p(61,-7,2,3,r),p(58,-6,4,3,r),p(59,-3,2,1,r);for(let h=0;h<10;h++)p(59+Math.round(Math.sin(h*.7+d/450)),-16-h,2,1,"#fff5d7bd");for(let h=0;h<3;h++){const m=-43+h*5;p(m,-52-h*3,2,5,c)}for(const h of[-126,122])for(let m=0;m<4;m++)C(h+m*9,-31-m%2*4,8,31+m%2*4,[n,i,"#de757d","#527692"][m]),p(h+m*9+1,-24,6,10,o),p(h+m*9+3,-7,2,3,s)}return v(performance.now()),()=>cancelAnimationFrame(f)}function Ie(e){return String(18+Math.floor(e/60))+":"+String(e%60).padStart(2,"0")}function Ns(e,t){const s=kt.filter((i,n)=>e[n]>t[n]);return s.length>2?"多种任务":s.join("、")||"漏单"}function Ts(e){const t=e.status==="win",s=Ie(e.late),i=Math.max(0,Math.round(e.done*10+e.peak*100+e.wave*50-e.late*35)),n=t?!e.late&&i>=3900?"S":e.late<=12&&i>=3e3?"A":e.late<=30?"B":"C":"D",o=e.log.snapshot(e),a=Math.max(...e.lostMinutes);return{battle:o,encounters:e.enemies.snapshot(),build:e.build.snapshot(),mostLate:a?kt[e.lostMinutes.indexOf(a)]+" +"+a+" 分钟":"",won:t,time:s,grade:n,score:i,mvp:o.total?o.rows[0]?.name??"暂无":"暂无",outfit:o.total?e.appearances[o.rows[0]?.name]:void 0,done:e.done,draws:e.draws,late:e.late,wave:e.wave,freeDraws:e.gold.earned,extra:e.extra,pushes:e.pushes,date:new Date().toLocaleDateString(),seed:e.seed}}function qs(e){const t=document.createElement("canvas");t.width=640;const s=e.build?.picked??[],i=e.encounters?.bosses??[],n=i.length?49:0,o=n+(s.length?Math.ceil(s.length/2)*41+22:0);t.height=780+o;const a=t.getContext("2d");a.fillStyle="#271f43",a.fillRect(0,0,640,t.height),a.fillStyle="#493d78",a.beginPath(),a.roundRect(24,24,592,t.height-48,18),a.fill();function r(f,v,d,u="#fff5db",E=320){a.fillStyle=u,a.font="bold "+d+"px Microsoft YaHei, sans-serif",a.textAlign="center",a.fillText(f,E,v)}r("今天准点走",98,46,"#ffdd6c"),r(e.won?"我们今天的下班时间":"今晚得加班了",161,26),r(e.won?e.time:"第 "+e.wave+" 波",249,78,"#8ff2d8"),r("评级 "+e.grade+"    ·    "+e.score+" 分",300,30);const c=[["已办任务",e.done+" 份"],["加班时长",e.late+" 分钟"],["求助次数",e.draws+" 次"],["最佳输出",reportName(e.battle,e.mvp)],["额外人情",e.extra+" 点"],["退回任务",e.pushes+" 份"]];e.battle?.worker&&c.push(["最佳打工人",reportName(e.battle,e.battle.worker)]),e.battle?.helper&&c.push(["最佳辅助",reportName(e.battle,e.battle.helper)]),e.mostLate&&c.push(["最耗时（调休前）",e.mostLate]);const l=Math.min(47,286/(c.length-1));if(c.forEach(([f,v],d)=>{r(f,346+d*l,24,"#e4d9fd",175),r(v,346+d*l,26,"#ffdf85",456)}),i.length){const f=540/i.length;i.forEach((v,d)=>{const u=50+f*(d+.5);a.fillStyle="#332344",a.beginPath(),a.roundRect(u-f/2+4,646,f-8,38,8),a.fill(),r(we(v),673,22,v.outcome==="已办"?"#99f8d4":"#ffbeaf",u)})}return s.length&&s.forEach((f,v)=>{const d=Y[f],u=s.length%2&&v===s.length-1?320:v%2?459:181,E=665+n+Math.floor(v/2)*41;a.fillStyle="#2e234d",a.beginPath(),a.roundRect(u-130,E-24,260,34,8),a.fill();const z=d.name+(f===H.Echo?" · "+w[e.build.echo]:"");r(z,E,20,{blue:"#8cddff",purple:"#e2b0ff",gold:"#ffdf79"}[d.tier],u)}),r(e.won?e.late?"晚了点，好歹一起走了。":"说好六点走，一个都没落下！":"明天一定准点走！",674+o,30),r(e.date+"   /   NO. "+e.seed,725+o,20,"#cfbeeb"),t.toDataURL()}const $=e=>document.querySelector(e),st=$("#app"),Re=$("#overlay");let At=()=>{},b,Mt=1,A=-1,Xt=0,W=!1,yt,Et;const ue={best:0,sound:!0,reduce:!1,history:[],found:[]};function As(){try{return{...ue,...JSON.parse(localStorage.getItem("offwork-v1")||"{}")}}catch{return ue}}const Cs=null,S=As();S.music??=S.sound;function Ct(){try{localStorage.setItem("offwork-v1",JSON.stringify(S))}catch{Q("本地存储不可用，本次进度仅在当前页面保留")}}function Q(e){e&&($("#notice").textContent=e,clearTimeout(Xt),Xt=window.setTimeout(()=>$("#notice").textContent="",1700))}// A fresh tab may need a user gesture before its audio context can run.
function syncMenuMusic(){
  if(!b&&S.music&&!document.hidden&&yt?.state==="running")resumeMusic(yt)
  updateMusicButton()
}
function It(){
  if(!S.sound&&!S.music)return
  try{
    if(!yt){
      yt=new (window.AudioContext||window.webkitAudioContext)()
      yt.addEventListener("statechange",syncMenuMusic)
    }
    if(yt.state!=="running")yt.resume().catch(updateMusicButton)
    else if(!b)syncMenuMusic()
    if(S.sound)shift.preload(yt)
  }catch{}
}
function toggleMusic(settings){
  S.music=settings?!S.music:!musicActive()
  Ct()
  if(!S.music)pauseMusic()
  if(settings){if(!b&&S.music)It();Gt();return}
  if(S.music){
    It()
    if(yt)resumeMusic(yt)
    else Q("浏览器未能开启声音")
  }
}
function wt(e){if(!S.sound||!yt||!e)return;if(shift.play(yt,e))return;const t=yt;({merge:[440,554,659,880],boss:[247,196,165],bossCast:[262,165,131],warning:[523,523],block:[740,554],mark:[659,988],gold0:[392,523,659],gold1:[988,740,988],gold2:[196,98,65],gold3:[1175,1568,1976],gold4:[523,784,1046],gold5:[880,1318],gold6:[330,220,147],evolve:[659,784,988,1318],combo:[392,494,587,784,988],late:[196,147],win:[523,659,784,1046],ping:[659,880],draw:[523],done:[523,784]}[e]||[390]).forEach((i,n)=>{const o=t.currentTime+n*.08,a=t.createOscillator(),r=t.createGain();a.type=e==="gold3"||e==="gold5"?"sine":"triangle",a.frequency.value=i,a.connect(r),r.connect(t.destination),r.gain.setValueAtTime(e==="done"?.125:.09,o),r.gain.exponentialRampToValueAtTime(.001,o+.14),a.start(o),a.stop(o+.15)})}function M(e,t,s="sub",i=""){return'<button class="'+s+'" data-action="'+e+'" '+(i?'aria-label="'+i+'"':"")+">"+t+"</button>"}function _(e,t,s="close"){ie(),dt(),clearTimeout(Xt),$("#notice").textContent="",st.inert=!0,W=!0,b&&pauseMusic(),Re.innerHTML='<section class="sheet" role="dialog" aria-label="'+e+'">'+(s?M(s,N("close"),"square close","关闭"):"")+"<h2>"+e+"</h2>"+t+"</section>",$(".sheet").scrollTop=0}function ht(restartMusic=false){
  st.inert=false
  Re.innerHTML=""
  W=false
  Nt=performance.now()
  if (S.music && !document.hidden) {
    if (b) resumeMusic(yt,restartMusic)
    else It()
  }
}
function De(){At(),b=void 0,ht(),st.className="",st.innerHTML='<canvas id="scene"></canvas><section class="home"><div class="tools">'+M("music","播放音乐","square music-switch")+M("audio",N(S.sound?"sound":"mute"),"square","游戏音效")+M("settings",N("gear"),"square","设置")+'</div><div class="brand"><div class="kicker">★ OFF DUTY ★</div><h1>今天<span>准点走</span></h1><div class="subtitle"><i>✦</i> 甩锅给主管，准点下班 <i>✦</i></div></div><div class="menu">'+M("start",N("play")+"开始游戏","mainbtn start")+'<div class="tabs">'+M("album",N("card")+"同事图鉴","tab")+M("history",N("cup")+"历史战绩","tab")+M("help",N("book")+"玩法说明","tab")+'</div></div><div class="badges">'+w.map((e,t)=>'<span class="'+(S.found.includes(t)?"seen":"")+'">'+e+"</span>").join("")+"</div></section>",At=Os($("#scene")),updateMusicButton()}function Gt(){_("设置",M("music-setting","背景音乐　"+(S.music?"开启":"关闭"))+M("sound","游戏音效　"+(S.sound?"开启":"关闭"))+M("reduce","精简特效　"+(S.reduce?"开启":"关闭"))+M("link","复制游戏链接")+"<p><small>V0.9.16 甩锅下班 · 单人独立闯关<br>图鉴与最近 20 场战绩保存在本机浏览器。</small></p>",b?"pause":"close")}function Is(){_("怎么玩","<p>点「喊同事」抽卡，拖到 ＋ 上拦文件。</p><p>划一下文件，甩锅撞倒一串。也能点「甩锅」。</p><p>同名同级，叠在一起升级。</p><p>横竖拼名字。丁牧是银卡，补个刘就升金。</p>"+M("rules","详细规则"),b?"pause":"close")}function Rs(){_("玩法说明","<h3>下班条件</h3><p>拦住文件，守到下班。漏单会掉血，红心全空就输了。</p><h3>摆牌</h3><p>开局有 10 人情，点「喊同事」抽卡。相同图标、相同等级可叠起来升级。</p><p>横竖拼名字。两字银卡，三字金卡。「黄可」补「可」，「可可」补「黄」，都能升成「黄可可」。</p><p>开局送一把钥匙，花人情喊同事有机会再拿。点锁开工位。拖动换位，长按金字管理。多余的卡可以撤回。</p><p>划一下文件，它会沿路撞回去。点「甩锅」会选最前面的。撞得越多，主管接锅晕得越久。</p><h3>第 5、10 波结束</h3><p>各选一次强化。第 6 波起可以喝咖啡加速、点任务集火，或追踪羁绊补字。</p>"+ke()+"<h3>普通卡</h3><div class=directory>"+D.map(e=>Ce(b,e)).join("")+"</div>"+M("album","查看同事图鉴"),"help")}function Ds(){_("同事图鉴 · "+S.found.length+"/7",'<div class="directory">'+w.map((e,t)=>Ce(b,e,S.found.includes(t))).join("")+"</div><h3>办公室羁绊</h3>"+X.map(([e,t,s],i)=>'<div class="row"><div>'+(b?.active[i]?"✓ ":"")+e+"<span>"+t.map(n=>w[n]).join("、")+"</span></div></div>").join(""),"close")}function Ot(e,t=!1){A=-1,_(t?"一人多岗":"选择强化",t?ws(e):bs(e),""),$(".sheet").classList.add("selection"),$(".sheet").classList.add("brief")}function Us(e,t){if(t==="choose-again")return Ot(e);if(t==="refresh-perks"){e.build.reroll()&&Ot(e);return}if(t==="pick"+H.Echo&&e.options.includes(H.Echo))return Ot(e,!0);(t.startsWith("echo-")?e.pick(H.Echo,Number(t.slice(5))):t.startsWith("pick")&&e.pick(Number(t.slice(4))))&&(ht(),wt("merge"),rt(e))}function Ps(e){const t=b;if(!t||t.status!=="run")return;A=-1,dt();const s=M("team","羁绊追踪",e==="team"?"current":"")+M("stats","战斗统计",e==="stats"?"current":"")+M("build","本局强化",e==="build"?"current":"");_("本局详情",'<nav class="dash-tabs">'+s+"</nav>"+(e==="team"?ks(t):e==="stats"?Ne(t.log.snapshot(t))+xe(t.enemies.snapshot()):Se(t.build.snapshot(),t))),$(".sheet").classList.add("dash")}function Bs(){_("历史战绩","<p>最高分　"+Math.max(S.best,...S.history.map(e=>e.score))+"</p>"+(S.history.map((e,t)=>M("record"+t,"<strong>"+e.grade+"　"+e.score+" 分</strong><span>"+e.date+"　"+(e.won?e.time+" 下班":"第 "+e.wave+" 波失败")+"</span>","row")).join("")||"<p>还没有打卡记录，来试试能不能准点走！</p>"))}function Yt(e,history=false){
  if(!history){
    const title=e.won?(e.late?"终于下班了！":"准点下班！"):"今晚得加班了"
    _(title,'<div class="report recap">'+inspectCard.award(e.mvp,e.outfit)+M("start","再来一局","mainbtn")+'</div>',"home")
    return
  }
  _("历史战报",'<div class="report"><b>'+(e.won?e.time:"第 "+e.wave+" 波")+"　"+e.grade+" 级</b><p>"+e.score+" 分　·　加班 "+e.late+" 分钟</p>"+(e.mostLate?'<div class="row">最耽误下班（调休前）<strong>'+e.mostLate+"</strong></div>":"")+'<div class="row">已办 '+e.done+" 份　求助 "+e.draws+" 次</div>"+(e.battle?Oe(e.battle)+M("detail"+S.history.indexOf(e),N("chart")+" 战斗统计","stat-link"):'<div class="row">全场 MVP　<strong>'+e.mvp+"</strong></div>")+'<div class="row">额外人情 '+e.extra+"　退回 "+e.pushes+" 份</div>"+(e.freeDraws?'<div class="row">刘琳赠送免费抽卡　<strong>'+e.freeDraws+" 次</strong></div>":"")+fs(e.encounters,e.won)+Ve(e.build)+M("poster"+S.history.indexOf(e),"保存战报")+M("link","复制游戏链接")+M("start","再来一局","mainbtn")+"</div>","history")}async function Ws(){const e=location.href.split(/[?#]/)[0];try{await navigator.clipboard.writeText(e),Q("链接已复制")}catch{const t=document.createElement("input");t.value=e,t.readOnly=!0,t.style.cssText="width:100%;user-select:text",$(".sheet").append(t),t.select(),Q("长按选中并复制网址")}}function Ut(){!b||b.status!=="run"||(dt(),_("已暂停",M("close","继续清任务","mainbtn")+M("toggle-fx","精简特效　"+(S.reduce?"开启":"关闭"))+M("help","玩法说明")+M("settings","设置")+""+M("restart","重新开始")+M("leave","回到首页"),"close"))}function Fs(e){const t=Ts(e);S.best=Math.max(S.best,t.score),S.history=[t,...S.history].slice(0,20),Ct(),wt(t.won?"win":"late"),Yt(t)}let $t=!1,Zt=[];async function Gs(e=Cs){if($t)return;$t=!0;try{Et??=await shift.enter()}catch(n){console.error(n),Q("加载失败，请刷新后重试"),$t=!1;return}$t=!1,At(),dt(),nt(),Mt=1;const t=b=new Vs(crypto.getRandomValues(new Uint32Array(1))[0]);ht(true);Zt=[...t.lostMinutes],st.className="battle simple",st.innerHTML='<div class="field"><div class="roster"></div><div class="side-top"><div class="hud">'+shift.statusStrip+M("speed","1×","square","切换速度")+M("pause",N("pause"),"square","暂停")+'</div><div class="threat-row"><div class="coach"></div>'+M("quick-mark","","threat-main")+'</div></div><div class="board"></div><div class="side-bottom"><div class="hint"></div><div class="bar"><div>人情 <b id="cash"></b><button type="button" id="desk-keys" data-action="desk-keys" title="点带锁的工位解锁" hidden><svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges"><path fill="#d77939" d="M2 18l9-9h5v4L6 23H2z"/><path fill="#ffcc44" d="M11 4h3V2h6v2h2v8h-2v2h-7l-2 2v3H8v3H2v-5l9-9z"/><path fill="#fff4af" d="M11 4h3V2h6v2h-6v2h-3zM2 17l8-8h3L4 18H2z"/><path fill="#4a2c54" d="M15 6h4v4h-4z"/></svg>开工位 ×<b></b></button></div><span class="guide"></span>'+M("team","羁绊","sub squad-btn","羁绊追踪")+M("stats",N("chart")+"战况","sub stats-btn","战斗统计")+'</div><div class="unit-actions" hidden></div><div class="bench"></div><div class="controls">'+M("coffee","","sub")+M("draw","","mainbtn")+M("back","","sub")+'</div></div></div><aside id="skill-tip" role="tooltip" hidden></aside>',$(".board").append(Et.canvas,Et.overlay),$(".board").insertAdjacentHTML("beforeend",'<div class="landing-layer"></div>');for(let n=0;n<24;n++){const o=document.createElement("button");if(o.dataset.slot=String(n),n<20){
  o.addEventListener("click",event=>{if(event.detail===0)tryDesk(n)})
  const[a,r]=ct(n);o.style.cssText="left:"+(a-22)/3.6+"%;top:"+(r-22)/4.16+"%"}$(n<20?".board":".bench").append(o)}$(".bench").insertAdjacentHTML("beforeend",'<button class="sub recycle" data-slot="-1">撤回<br>换人情</button>'),rt(t),Nt=performance.now(),vt=0;let s=requestAnimationFrame(i);At=()=>cancelAnimationFrame(s);function i(n){if(!W){for(vt+=Math.min(.25,(n-Nt)/1e3)*Mt;vt>=.05&&t.status==="run";)t.tick(),vt-=.05;if(rt(t),t.status==="pick"&&Ot(t),t.status==="win"||t.status==="lose"){dt(),Fs(t);return}}Nt=n,s=requestAnimationFrame(i)}}let Nt=0,vt=0;function F(e,t){const s=$(e);s.dataset.value!==t&&(s.innerHTML=t,s.dataset.value=t)}function j(e){return'[data-action="'+e+'"]'}function Ue(node,motion,time){animateCard(node,motion,time+vt,S.reduce)}function _s(game,selected){
  const board=$(".board")
  w.forEach((name,h)=>{
    const seat=game.team.indexOf(h)
    let node=board.querySelector('[data-person="'+h+'"]')
    if(seat<0){node?.remove();return}
    const label=game.displayName(h),vertical=floorPlan.vertical(game.formation.cells(h))
    const {lv,motion}=game.leaders[h],cap=game.levelLimit(h)
    const gold=cap===goldCap, maxed=lv>=cap
    if(!node){
      node=document.createElement("div")
      node.dataset.person=String(h)
      node.setAttribute("aria-hidden","true")
      node.style.setProperty("--aura",pe[h])
      board.append(node)
    }
    const layout=seat+"-"+vertical+"-"+label
    if(node.dataset.layout!==layout){
      const [x,y]=ct(seat),size=label.length*floorPlan.pitch-6
      node.dataset.layout=layout
      node.className="nameplate"+(gold?" gold":" silver")+(vertical?" vertical":"")
      node.style.left=(x-22)/3.6+"%"
      node.style.top=(y-22)/4.16+"%"
      node.style.width=(vertical?44:size)/3.6+"%"
      node.style.height=(vertical?size:44)/4.16+"%"
    }
    if(+node.dataset.lv!==lv || +node.dataset.cap!==cap || node.dataset.label!==label){
      node.dataset.label=label
      const promotion=gold && +node.dataset.cap!==goldCap
      const upgrade=lv>+node.dataset.lv
      node.dataset.lv=lv
      node.dataset.cap=cap
      node.innerHTML=sprite(name,lv,gold)+"<b>"+label+"</b><em>"+(maxed?"★ MAX":"Lv."+lv)+'</em><i></i><span class="seal">'+N("lock")+"</span>"
      if(promotion||upgrade)popUpgrade(node,S.reduce,promotion?"gold":maxed?"max":"up")
      delete node.dataset.xp
    }
    node.classList.toggle("picked",selected===h)
    node.classList.toggle("secured",game.formation.locked(seat))
    node.classList.toggle("double-skill",game.build.echo===h&&!game.short.has(h))
    node.classList.toggle("evolved",lv>=3)
    node.classList.toggle("awake",maxed)
    if(node.dataset.xp!==String(game.xp[h])){
      node.dataset.xp=game.xp[h]
      node.querySelector("i").style.width=levelFill(game.xp[h],lv,cap)+"%"
    }
    Ue(node,motion,game.time)
  })
}
function Js(e){
  const boss=e.enemies.current, button=$(j("quick-mark"))
  button.parentNode.classList.toggle("relevant",!!boss)
  button.hidden=!boss
  if(!boss)return
  const focused=boss===e.enemies.focus
  if(!button.firstChild){
    button.className="threat-main boss"
    button.append(enemySprite(1))
    button.insertAdjacentHTML("beforeend","<strong>主管</strong><span class='boss-track'><i></i></span>")
  }
  const title=button.querySelector("strong")
  const line=boss.dizzyUntil>e.time?"这锅我背？":"主管"
  if(title.textContent!==line)title.textContent=line
  button.disabled=!e.advanced
  button.classList.toggle("focused",focused)
  button.ariaLabel=!e.advanced?"主管":focused?"取消集火":"集火主管"
  button.querySelector("i").style.width=(100*boss.hp/boss.max)+"%"
}
function Tt(e,t){!e.advanced||!t||!e.enemies.toggle(t)||(W&&ht(),nt(),wt(e.enemies.focus?"mark":"tap"),rt(e))}function rt(e){st.classList.toggle("simple",!e.advanced);const t=e.slots[A],s=e.owner[A]??-1,looseLetter=t&&s<0&&J(t),n=V?.ghost?V.over:void 0,o=ot?.isConnected?Number(ot.dataset.slot??-1):-1,a=A>=0?A:o,r=a>=0?e.preview(a,n??a):void 0;Et.paint(e,S.reduce,r?.source??null,r?.range??0,vt),Js(e);const c=e.availableLetters(),l=e.formation.tracking,f=l>=0?Dt(e,l):[],v=f.reduce((g,x)=>g+x.missing.length,0),d=f.filter(g=>g.missing.length).sort((g,x)=>g.missing.length-x.missing.length)[0];F(".roster",w.map((g,x)=>{const T=e.full(x),h=f.find(I=>I.h===x),m=h?.missing??e.missing(x,c),y=!T&&m.length===0,q=(T?"on":y?"waiting":"")+(e.priority===x||d?.h===x?" priority":"")+(h?" tracked":"");return'<button type="button" aria-label="'+g+'" data-hero="'+x+'" class="'+q+'">'+(T?g:nameMarkup(g,m))+"</button>"}).join("")),playCombat(e,S.sound?yt:null,wt,softenMusic),e.sound&&(wt(e.sound),e.sound=""),shift.updateStatus(e,B);$(j("team")).classList.toggle("following",l>=0),F(".guide",l>=0?e.active[l]?X[l][0]+" ✓":v?X[l][0]+" · 缺"+v+"字":"金字已齐 · 待上场":e.priority>=0?"优先补「"+e.missing(e.priority,c).join("、")+"」":"" ),F("#cash",String(Math.floor(e.cash+1e-6)));const keyBadge=$("#desk-keys")
  if(keyBadge.dataset.count!==String(e.keys)){
    keyBadge.hidden=!e.keys
    if(e.keys>0 && $("#notice").textContent.includes("钥匙"))$("#notice").textContent=""
    if(!S.reduce && e.keys>Number(keyBadge.dataset.count)){
      keyBadge.animate([{transform:"scale(1)"},{transform:"scale(1.28) rotate(-9deg)"},{transform:"scale(1)"}],{duration:420})
    }
    keyBadge.dataset.count=e.keys
    keyBadge.ariaLabel="工位钥匙 "+e.keys+" 把，点锁开工位"
    keyBadge.querySelector("b").textContent=e.keys
  }
  F(j("draw"),e.build.pending?"领取金字<small>内部推荐 · 免费</small>":e.gold.free?"免费喊同事<small>"+(e.gold.lucky?"出金率提升 · ":"")+"剩 "+e.gold.free+" 次</small>":"喊同事<small>"+(e.cash+1e-6<e.price?"还差 "+(e.price-Math.floor(e.cash+1e-6))+" 人情":"人情 "+e.price)+(e.buff[H.Referral]?" · 内推 "+e.build.referralProgress+"/5":"")+"</small>"),$(j("draw")).classList.toggle("free",e.gold.free>0||e.build.pending),F(j("speed"),Mt+"×"),["coffee","back"].forEach((g,x)=>{
    const T=Math.ceil(e.cd[x]-e.time)
    F(j(g),(T>0?"<span>"+T+"s</span>":x?panIcon:N(g))+(x?"甩锅":"喝咖啡"))
    $(j(g)).disabled=!e.started||T>0||(x===1&&!e.jobs.some(job=>job.hp>job.reserved))
  })
  let L=e.until>e.time?e.banner:e.build.vacation?"全员带薪休假 · 冻结 "+Math.ceil(e.build.holidayUntil-e.time)+" 秒":e.frozenUntil>e.time?"需求冻结中":e.coffee>e.time?"咖啡生效中":e.empty<0?"卡槽满了，先合并或撤回一张卡":"";if(t&&!looseLetter)L=s>=0?e.displayName(s):"撤回可得 "+2*qe(t)+" 人情";n!==void 0&&r&&(L="绿色路段可命中");const G=s>=0&&n!==void 0&&n>=0?e.formation.plan(A,n):void 0;G&&(L=G.error||(G.displaced.length?"松手换位 · 其他卡移到原工位":"松手换位")),s>=0&&n===void 0&&(L="拖动换位 · 长按管理");const k=!!t&&J(t)&&(e.advanced||s>=0)&&n===void 0;if($(".bar").hidden=k,$(".unit-actions").hidden=!k,k){const g=e.formation.locked(A);F(".unit-actions",(s>=0?M("rotate",N("rotate")+"旋转","tool"):"")+M("protect",N("lock")+(g?"解锁":"锁定"),g?"tool protected":"tool")+M("manage",s>=0?"拆分 / 撤回":"管理金字","tool")+M("clear",N("close"),"tool","取消选择"))}const U=!t&&e.started&&n===void 0?e.enemies.focus:void 0;if(!t&&e.started&&n===void 0){if(U)L=M("clear-mark","","focus-hint","取消集火")}if(!e.advanced){
  const hand=e.slots.slice(20).filter(Boolean)
  const letter=t??hand.find(J)
  $(".roster").classList.toggle("relevant",!!letter&&J(letter))
  if(!U&&e.until<=e.time&&n===void 0&&s<0){
    L=letter&&J(letter)?""
      :hand.some(card=>e.slots.some((other,j)=>j<20&&other&&e.canMerge(card,other)))?"相同图标叠起来升级"
      :e.empty<0?"手牌已满，拖动上岗或合并"
      :hand.length?""
      :e.cash>=e.price?"点「喊同事」":"办完任务赚人情"
  }
}
shift.guide(e,looseLetter)
const notice=n===undefined ? $("#notice").textContent : ""
F(".hint",notice?'<span class="action-note"></span>'+(U?L:""):L)
if(notice){
  const line=$(".action-note")
  if(line.textContent!==notice)line.textContent=notice
}
if(U)F(j("clear-mark"),N("target")+"取消集火 ×")
$(j("draw")).disabled=e.cash+1e-6<e.price||e.empty<0
_s(e,s),Zs(G?.to??[],!!G?.error),e.slots.forEach((g,x)=>{const T=$('[data-slot="'+x+'"]'),h=x<20&&!e.open.has(x),m=g?D.indexOf(g.name):-1,y=e.owner[x]??-1,q="slot "+(g?y>=0?"linked":m>=0?g.name.length>2?"basic long":"basic":"gold":h?e.keys?"locked available":"locked":"blank")+(m>=0&&g.lv>=silverCap?" max-item":"")+(m>=0&&e.buff[$e[m]]?" specialized":"")+(m>=0&&e.buff[H.Master]&&g.lv>=3?" mastery":"")+(A===x?" chosen":t&&x!==A&&g&&e.canMerge(t,g)?" match":"");T.classList.toggle("aim",n===x&&!!r);const I=q+(g?.name??"")+g?.lv+g?.locked+(y>=0?e.progress(y):"");Ue(T,x<20&&y<0?g?.motion:void 0,e.time),T.dataset.key!==I&&(T.dataset.key=I,T.className=q+(g?" fresh":"")+(n===x&&r?" aim":""),T.style.backgroundColor=g&&y<0?pt[m]||(J(g)?"#ffdc70":"#a8fbef"):"",T.innerHTML=y>=0?"":g?(m>=0?sprite(g.name,g.lv):g.name)+(m>=0?"<em>"+(g.lv>=silverCap?"★ MAX":"Lv."+g.lv)+"</em>":g.locked?'<span class="seal">'+N("lock")+"</span>":""):h?N("lock"):x<20?"+":"",T.ariaLabel=g?y>=0?g.name+" "+e.displayName(y)+" "+e.progress(y)+(e.build.echo===y&&!e.short.has(y)?" 技能连发":""):g.name+(J(g)?g.locked?" 已锁定":" 金字":" "+g.lv+"级"):h?e.keys?"使用钥匙解锁工位":"锁定工位":x<20?"空工位":"候选位")
  if(m>=0 && g.upgradedAt!==undefined){
    if(e.time-g.upgradedAt<.15)popUpgrade(T,S.reduce,g.lv>=silverCap?"max":"up")
    delete g.upgradedAt
  }
}),Qs(e)}let ot=null,it=-1,lt=null;function ie(){ot=null,it=-1,lt=null;const e=document.getElementById("skill-tip");e&&(e.hidden=!0)}function nt(){const e=ot;ie(),lt=e,A=-1}function Qs(e){const t=$("#skill-tip");if(W){t.hidden=!0;return}const s=A<0&&ot?.isConnected?ot:null,i=it>=0||A>=0,n=s?Number(s.dataset.slot??-1):A,o=s?Number(s.dataset.hero??-1):it,a=o>=0?o:e.owner[n]??-1,r=a>=0?e.leaders[a]:e.slots[n];if(!r||V?.ghost){t.hidden=!0;return}const c=a>=0?e.team.indexOf(a):n<20?n:-1;let l=Ae(r,e,c);const f=i&&(!s||o>=0&&o===it||n>=0&&A===n);if(f&&o>=0&&!e.full(o)){const v=e.formation.needs().find(E=>E.h===a),d=e.missing(a),u=v&&v.missing.length>d.length;l+='<div class="focus-row">'+(d.length?"<span>缺 <b>"+d.join("、")+"</b><small>"+(e.formation.tracking>=0?"将取消羁绊追踪":"")+"</small></span>"+M("focus-name",e.priority===a?"取消优先":"下个字优先","focus-btn"):u?"同姓字已占用，还缺「"+v.missing.join("、")+"」":"字已齐")+"</div>"}t.classList.toggle("pinned",f),t.classList.toggle("from-roster",o>=0),t.dataset.content!==l&&(t.firstElementChild||(t.innerHTML="<div></div>"+M("dismiss-skill",N("close"),"tip-close","收起")),t.firstElementChild.innerHTML=l,t.dataset.content=l),t.classList.toggle("card-focus",f&&o<0),t.hidden=!1}function Xs(e){if(!b||W||V||e.pointerType!=="mouse")return;const t=e.target.closest("[data-slot],[data-hero]");if(it>=0){ot=null;return}t!==lt&&(lt=null),!e.target.closest("#skill-tip")&&(ot=t!==lt&&(t?.dataset.hero!==void 0||b.slots[Number(t?.dataset.slot)])?t:null)}st.addEventListener("pointermove",Xs);st.addEventListener("pointerleave",()=>{ot=null,lt=null});window.addEventListener("keydown",e=>{b&&!W&&e.key==="Escape"&&nt()});function tryDesk(seat){
  if(!b||W||b.status!=="run"||seat<0||seat>=floorPlan.capacity||b.open.has(seat))return
  if(!b.unlock(seat)){Q("喊同事有机会拿到钥匙");return}
  nt()
  Q("工位已解锁")
  rt(b)
  popUpgrade($('[data-slot="'+seat+'"]'),S.reduce)
}
shift.bindBoardGestures()
let V;function dt(){clearTimeout(V?.hold),V?.ghost?.remove(),V=void 0}
function ne(e){
  const node=document.elementFromPoint(e.clientX,e.clientY)
  const seat=Number(node?.closest("[data-slot]")?.dataset.slot)
  // Only drags may snap into a gap. A tap on the path must stay a tap
  // on the path, and dragging across a padlock must never spend a key.
  const board=V?.ghost && node?.closest(".board")
  if(!board || (Number.isInteger(seat) && (b.owner[V.i]??-1)<0))return seat
  const rect=board.getBoundingClientRect()
  if(b.owner[V.i]>=0){
    // Carry the grabbed cell, even if the finger started on a join.
    const [cx,cy]=floorPlan.desk(V.i)
    return floorPlan.deskAt(cx+(e.clientX-V.x)*360/rect.width,cy+(e.clientY-V.y)*416/rect.height)
  }
  return floorPlan.deskAt((e.clientX-rect.left)*360/rect.width,(e.clientY-rect.top)*416/rect.height)
}
// A press starting on a desk always belongs to that card. On the path,
// wait for a short swipe before spending a throw. A tap still marks a job.
function swipeFile(e,release=false){
  if(!V?.job || V.id!==e.pointerId)return false
  const {job,x,y}=V
  const swiped=Math.hypot(e.clientX-x,e.clientY-y)>=14
  if(!swiped&&!release)return true
  dt()
  if(!b||W||b.status!=="run")return true
  if(swiped){
    if(b.use(1,job))rt(b)
    else if(b.cd[1]>b.time)Q("锅还没回来")
  }else if(b.advanced)Tt(b,job)
  return true
}
st.onpointerdown=e=>{
  if(!b||W||V||e.button!==0||!e.isPrimary)return
  const t=e.target
  if(t.closest("button:not([data-slot]),#skill-tip,.unit-actions"))return
  const s=ne(e)
  if(!Number.isInteger(s)){
    nt()
    const board=t.closest(".board")
    if(!board)return
    const rect=board.getBoundingClientRect()
    const job=b.enemies.at((e.clientX-rect.left)*360/rect.width,(e.clientY-rect.top)*416/rect.height)
    if(job){
      It()
      e.preventDefault()
      board.setPointerCapture(e.pointerId)
      V={job,id:e.pointerId,x:e.clientX,y:e.clientY}
    }
    return
  }
  ot=null,it=-1,lt=t.closest("[data-slot]"),It(),e.preventDefault(),V={i:s,x:e.clientX,y:e.clientY,id:e.pointerId};const i=b.slots[s];i&&J(i)&&(V.hold=window.setTimeout(()=>{!V||V.ghost||!b||W||(dt(),A=s,Pe())},480))};window.onpointermove=e=>{if(swipeFile(e)||!V||V.id!==e.pointerId||!b)return;const t=b.slots[V.i];if(!t||Math.hypot(e.clientX-V.x,e.clientY-V.y)<7&&!V.ghost)return;if(!V.ghost){clearTimeout(V.hold),V.ghost=document.createElement("div"),V.ghost.className="ghost";const i=b.owner[V.i]??-1;if(V.ghost.innerHTML=i>=0?b.displayName(i):D.includes(t.name)?sprite(t.name,t.lv):t.name,i>=0){V.ghost.classList.add("held-name");const n=b.formation.cells(i);floorPlan.vertical(n)&&V.ghost.classList.add("upright")}document.body.append(V.ghost),A=V.i}const s=ne(e);V.over=s>=0&&s<20?s:-1,V.ghost.style.left=e.clientX+"px",V.ghost.style.top=e.clientY+"px"};window.onpointercancel=e=>{if(e.pointerId===V?.id){dt();nt()}};window.onpointerup=e=>{if(swipeFile(e,true)||!V||V.id!==e.pointerId||!b||W)return;const t=ne(e),s=!!V.ghost,i=V.ghost?V.i:A,tap=V.i===t&&!s&&e.button===0&&Math.hypot(e.clientX-V.x,e.clientY-V.y)<12;if(dt(),!Number.isInteger(t)){s&&nt();return}if(i===t||i>=0&&b.owner[i]>=0&&b.owner[i]===b.owner[t]&&!s){nt(),lt=e.target.closest("[data-slot]");return}if(i<0){A=b.slots[t]?t:-1,tap&&tryDesk(t);return}if(t===-1&&b.slots[i]&&b.owner[i]>=0){A=i,Be();return}js(i,t)};function Ys(e,t){const[s,i]=X[t],n=document.createElement("div");n.className="celebrate",n.textContent="✦ "+s+" · "+bt[t]+" ✦",$(".board").append(n);if(S.reduce){window.setTimeout(()=>n.remove(),1400);return}{const o=i.map(r=>e.origin(e.team.indexOf(r)).join(",")).join(" "),a=document.createElementNS("http://www.w3.org/2000/svg","svg");if(a.setAttribute("viewBox","0 0 360 416"),a.classList.add("bond"),a.innerHTML='<polyline points="'+o+'" stroke="#ffffab" stroke-width="4" fill="none" stroke-dasharray="7 4"/>',$(".board").append(a),window.setTimeout(()=>a.remove(),1250),t===3)for(let r=0;r<36;r++){const c=document.createElement("i");c.className="confetti",c.style.left=r*37%100+"%",c.style.animationDelay=r%8*.07+"s",c.style.background=pt[r%pt.length],$(".board").append(c),window.setTimeout(()=>c.remove(),2100)}}window.setTimeout(()=>n.remove(),1900)}function Zs(e,t){F(".landing-layer",e.map(s=>{const[i,n]=ct(s);return'<i class="landing '+(t?"invalid":"")+'" style="left:'+(i-22)/3.6+"%;top:"+(n-22)/4.16+'%"></i>'}).join(""))}function Pe(){const e=b,t=e.slots[A];if(!t||!J(t))return;const s=e.owner[A]??-1,i=e.formation.locked(A);_(s>=0?e.displayName(s)+" · 调整工位":"金字 · "+t.name,'<div class="manage-card">'+(s>=0?"<p>拆出的字会回到手牌。</p>"+M("rotate",N("rotate")+"旋转整卡")+M("split","拆出「"+t.name+"」到手牌"):"")+M("protect",N("lock")+(i?"解除锁定":"锁定保护"))+(i?'<p class="panel-note">已锁定，移动和拼字不受影响。</p>':M("ask-sell",s>=0?"撤回整张英雄卡":"撤回此字","sub danger"))+"</div>","clear")}function Be(){const e=b,t=e.owner[A]??-1,s=e.slots[A];if(!s)return;if(e.formation.locked(A)){Q("已锁定，请先解锁");return}const i=t>=0?e.displayName(t):s.name;_("撤回「"+i+"」？","<p>将消耗"+i.length+" 个金字，换回 "+Math.round(i.length*2*(e.active[0]?1.3:1)*10)/10+" 人情。</p>"+M("sell","确认撤回","sub danger")+M("clear","取消","mainbtn"),"clear")}function Ks(e){const t=b,s=A;if(e==="clear"){ht(),nt();return}if(!t.slots[s])return;if(e==="manage")return Pe();if(e==="ask-sell")return Be();const i=t.active;let n="";if(e==="rotate"&&(n=t.formation.rotate(s)),e==="split"&&(n=t.formation.split(s)),e==="sell"&&(n=t.owner[s]>=0?t.formation.sell(s):t.move(s,-1)),e==="protect"&&(t.formation.toggleLock(s),Q(t.formation.locked(s)?"已锁定，防止误撤回":"已解除锁定")),n&&W){Q(n);return}W&&ht(),We(i,n)}function js(e,t){const s=b,i=s.active;We(i,s.move(e,t))}function We(e,t){const s=b;ie();const i=s.active.map((n,o)=>n&&!e[o]).lastIndexOf(!0);if(i>=0&&Ys(s,i),Q(t),A=-1,s.found.size){const n=Array.from(new Set([...S.found,...s.found]));n.length!==S.found.length&&(S.found=n,Ct())}rt(s)}window.addEventListener("pagehide",()=>{W||Ut()});window.addEventListener("blur",()=>{W||Ut()});document.addEventListener("visibilitychange",()=>{
  if(b){
    if(document.hidden&&!W)Ut()
  }else if(document.hidden)pauseMusic()
  else if(S.music)It()
});document.addEventListener("contextmenu",e=>{e.target.closest(".field")&&e.preventDefault()});
document.onclick=e=>{
  const t=e.target,s=t.closest("[data-hero]");if(b&&!W&&s){const n=Number(s.dataset.hero),o=it===n;nt(),lt=s,o||(it=n),rt(b);return}if(b&&!W&&t.closest('[data-action="focus-name"]')&&it>=0){b.focusName(it),Q(b.priority<0?"已取消优先":"下个金字优先补 · "+w[b.priority]),nt(),rt(b);return}if(b&&!W&&t.closest("#skill-tip")){nt();return}const i=e.target.closest("[data-action]")?.dataset.action;
if(!i&&!b&&S.music)It()
if(i){if($t)return;if(i==="music"||i==="music-setting")return toggleMusic(i==="music-setting");if(It(),i!=="draw"&&i!=="back"&&wt("tap"),b?.status==="pick")return Us(b,i);if(i==="home"&&De(),i==="close"&&ht(),i==="start"&&Gs(),i==="pause"&&Ut(),i==="album"&&Ds(),i==="history"&&Bs(),(i==="team"||i==="stats"||i==="build")&&Ps(i),i.startsWith("detail")){const n=Number(i.slice(6)),o=S.history[n];o?.battle&&_("战斗统计",Ne(o.battle)+xe(o.encounters)+(o.build?.picked?.length?"<h3>本局强化</h3>"+Se(o.build):""),b?"current":"record"+n);return}if(i==="settings"&&Gt(),i==="help"&&Is(),i==="rules"&&Rs(),i==="link"&&Ws(),(i==="leave"||i==="restart")&&_("本局进度将丢失",M(i==="leave"?"home":"start","确认")+M("pause","取消","mainbtn"),"pause"),(i==="sound"||i==="audio")&&(S.sound=!S.sound,Ct(),It(),wt("ping"),i==="audio"?($(j("audio")).innerHTML=N(S.sound?"sound":"mute"),Q(S.sound?"音效已开启":"音效已关闭")):Gt()),(i==="reduce"||i==="toggle-fx")&&(S.reduce=!S.reduce,Ct(),document.body.classList.toggle("reduce",S.reduce),i==="reduce"?Gt():Ut()),i.startsWith("record")&&Yt(S.history[+i.slice(6)],!0),i.startsWith("poster")){const n=qs(S.history[+i.slice(6)]);_("长按图片保存",'<div class="report"><img src="'+n+'"><a download="下班战报.png" href="'+n+'" style="color:#ffdf70;user-select:auto">下载图片</a></div>',b?"current":"history")}if(i==="current"&&Yt(S.history[0]),!!b){if(i==="desk-keys" && !W && b.keys){
    nt()
    Q("点一下小锁，开个新工位")
    if(!S.reduce)shift.showLocks()
    return rt(b)
  }
  if(i==="quick-mark")return Tt(b,b.enemies.current);if(i==="clear-mark")return Tt(b,b.enemies.focus);if(i.startsWith("mark-"))return Tt(b,b.jobs.find(n=>n.id===Number(i.slice(5))));if(i.startsWith("track-")){const n=Number(i.slice(6));b.formation.track(n),ht(),Q(b.formation.tracking<0?"已取消追踪":"追踪 · "+X[n][0]),rt(b);return}if(["rotate","split","sell","protect","manage","clear","ask-sell"].includes(i)){Ks(i);return}W||(i==="speed"&&(Mt=Mt===1?2:1),i==="draw"&&(Q(b.draw()),A=-1),(i==="coffee"||i==="back")&&b.use(i==="back"?1:0),rt(b))}}};document.body.classList.toggle("reduce",S.reduce);De();shift.warmup().catch(()=>{});export{_e as _,pe as a,qt as c,Xe as d,ae as f,zt as g,Ls as k,D as l,Lt as m,w as n,ct as p,Ye as s};
