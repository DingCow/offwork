// Node 22+   node --test tests/gameplay.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { capacity, desk, deskAt, pitch } from '../office/route.js'
import { waves } from '../office/enemies.js'
import { recordHit } from '../office/feedback.js'
import { award } from '../office/inspect.js'
import { sprite } from '../office/crew.js'
import { copyMultiplier, secondaryPower, stampDamage, secondStampScale } from '../office/targeting.js'
import { recruitRules, rollLetter, pickLetter } from '../office/recruit.js'
import { completeName, matchNames, missingLetters, nameMarkup, namePatterns } from '../office/names.js'

test('the whole pitch is a valid drag target and the path is never the recycle bin',()=>{
  const edge=pitch/2-.1
  for(let seat=0;seat<capacity;seat++){
    const [x,y]=desk(seat)
    for(const dx of [-edge,0,edge])for(const dy of [-edge,0,edge]){
      assert.equal(deskAt(x+dx,y+dy),seat)
    }
  }
  assert.ok(Number.isNaN(deskAt(30,33)))
  assert.ok(Number.isNaN(deskAt(-40,0)))
})

test('the opening through the first supervisor keeps its original pace and rewards',()=>{
  assert.deepEqual(waves.slice(0,5).map(w=>[w.count,w.hp,w.speed,w.budget,w.bossHP??0]),[
    [6,80,56,12,0], [9,124,60,12,0], [11,174,64,12,0],
    [14,208,67,12,0], [16,222,70,12,1180]
  ])
  assert.equal(waves[4].bossSpeed,40)
  for(const [i,w] of waves.slice(0,5).entries()){
    for(let j=0;j<w.count;j++)assert.equal(w.at(j),(j-j%5*(i*.04))*19/w.count)
  }
})

test('each wave increases the pressure without increasing total favour',()=>{
  assert.equal(waves.length,15)
  const totals=key=>[0,5,10].map(start=>
    waves.slice(start,start+5).reduce((sum,w)=>sum+w[key],0))
  assert.deepEqual(totals('count'),[56,124,180])
  assert.deepEqual(totals('budget'),[60,75,99])
  assert.equal(waves.reduce((sum,w)=>sum+w.budget,0),234)
  const bosses=waves.filter(w=>w.boss)
  assert.deepEqual(bosses.map(w=>waves.indexOf(w)+1),[5,10,15])
  for(const [i,w] of waves.entries()){
    const times=Array.from({length:w.count},(_,j)=>w.at(j))
    assert.equal(times[0],0)
    assert.ok(times.at(-1)<19)
    assert.ok(times.slice(1).every((v,j)=>v-times[j]>.25))
    if(!i)continue
    const previous=waves[i-1]
    assert.ok(w.count>previous.count && w.speed>previous.speed && w.hp>previous.hp)
    assert.ok(times[1]<previous.at(1))
    assert.ok(times[5]-times[4]>times[1])
    assert.equal(times[5],5*19/w.count)
    if(i>=5 && w.boss){
      assert.ok(w.bossHP>waves[i-5].bossHP && w.bossSpeed>waves[i-5].bossSpeed)
    }
  }
})

test('late waves leave room between files and build pressure before the last boss',()=>{
  const workload=w=>w.count*w.hp+(w.bossHP??0)
  for(let i=5;i<waves.length;i++){
    const w=waves[i], previous=waves[i-1]
    // Include supervisor HP when checking for a dip or spike after a reward.
    const growth=workload(w)/workload(previous)
    assert.ok(growth>1 && growth<=1.4,`wave ${i+1} workload grew by ${growth}`)
    // The first file enters on tick 1. Round the others to the next 50 ms tick.
    const ticks=Array.from({length:w.count},(_,j)=>Math.max(1,Math.ceil(w.at(j)*20)))
    for(let k=1;k<ticks.length;k++){
      const spacing=(ticks[k]-ticks[k-1])*w.speed/20
      assert.ok(spacing>=.8*pitch,`wave ${i+1}, file ${k+1} spacing ${spacing}`)
    }
  }
})

test('overlapping hits share a marker per target, without losing a three-hit thrust',()=>{
  const effects=[],burst={numbers:new Map()}
  const first={id:1,pt:[30,33]},second={id:2,pt:[60,33]}
  const tap=(target,time,options)=>recordHit(effects,{target,amount:5,...options},time)
  tap(first,0,{burst})
  tap(second,0,{burst})
  tap(first,.1,{assist:true})
  tap(first,.25,{burst,critical:true})
  tap(first,.5,{burst})
  assert.deepEqual(effects.map(f=>f.damage),[20,5])
  assert.equal(effects[0].critical,true)
  assert.equal(effects[0].direct,true)
  tap(first,1.1,{assist:true})
  assert.equal(effects.length,3)
  assert.equal(effects[2].direct,false)
})

test('the award keeps the deployed outfit, short name and a single crown',()=>{
  const gold=award('刘丁牧',{gold:true,level:5})
  assert.ok(gold.includes(sprite('刘丁牧',5,true)))
  assert.ok(!gold.includes('class="crown"'))
  const silver=award('刘博闻',{level:3,short:true})
  assert.ok(silver.includes('<strong>博闻</strong>'))
  assert.ok(silver.includes(sprite('刘博闻',3,false)))
  assert.ok(award('刷手机',{level:3}).includes(sprite('刷手机',3)))
  assert.ok(award('暂无').includes('全员摸鱼'))
})

test('two paid opening draws always buy playable units and normal letters are spaced',()=>{
  const game={draws:1,noGold:0,found:new Set(),random:()=>0}
  assert.equal(recruitRules.initial,10)
  assert.equal(recruitRules.initial,2*recruitRules.base)
  assert.equal(rollLetter(game,true,true),false)
  game.draws++
  assert.equal(rollLetter(game,false,false),false)
  game.draws++
  assert.equal(rollLetter(game,false,false),true)
  game.draws++
  assert.equal(rollLetter(game,false,false),false)
  assert.equal(rollLetter(game,false,true),true)
  game.random=()=>.99
  game.noGold=3
  assert.equal(rollLetter(game,false,false),true)
  game.found.add(4)
  assert.equal(rollLetter(game,false,false),false)
  game.noGold=6
  assert.equal(rollLetter(game,false,false),true)
})

test('a single 可 cannot fill both positions or clear the selected name',()=>{
  const names=['黄可可']
  const available=['黄','可']
  const game={priority:0,formation:{needs:()=>[]},availableLetters:()=>available,
    missing:(h,tiles)=>missingLetters(names[h],tiles),int:()=>0}
  const missing=game.missing(0,available)
  assert.deepEqual(missing,['可'])
  assert.equal(nameMarkup(names[0],missing),'<b>黄</b><b>可</b>可')
  assert.equal(nameMarkup(names[0],missing,true),'黄可<i>可</i>')
  assert.equal(pickLetter(game,names),'可')
  assert.deepEqual(available,['黄','可'])
  assert.deepEqual(missingLetters(names[0],['可','可']),['黄'])
  assert.deepEqual(missingLetters(names[0],['可','黄','可']),[])
})

test('both silver spellings have one owner and the full name takes precedence',()=>{
  const patterns=namePatterns(['黄可可','赖宏','刘丁牧'])
  const game={slots:[],owner:[],open:new Set([0,1,2,8,9])}
  for(const [i,name] of [[0,'黄'],[1,'可'],[8,'可'],[9,'可']])game.slots[i]={name}
  for(const [i,label] of [[0,'黄可'],[8,'可可']]){
    const match=matchNames(game,patterns,[{h:0,cells:[i,i+1]}])
    assert.deepEqual(match,[{h:0,cells:[i,i+1],short:true,text:label}])
    assert.ok(award('黄可可',{short:true,form:label}).includes('<strong>'+label+'</strong>'))
  }
  game.slots[2]={name:'可'}
  assert.deepEqual(matchNames(game,patterns),[{h:0,cells:[0,1,2],short:false,text:'黄可可'}])
  assert.ok(!patterns.some(p=>p.text==='刘丁'))
})

test('promoting from either end preserves the locked tiles and refuses a blocked desk',()=>{
  for(const [pair,need] of [['黄可','可'],['可可','黄']]){
    for(const cells of [[0,1,2],[8,12,13]])for(const start of [0,1]){
      const seats=cells.slice(start,start+2)
      const slots=[]
      seats.forEach((j,k)=>slots[j]={name:pair[k],locked:k===1})
      slots[20]={name:need}
      const originals=slots.filter(Boolean)
      const game={slots,open:new Set(seats),short:new Map([[0,pair]]),
        needed:()=>need,formation:{cells:()=>seats},
        refresh:p=>assert.deepEqual(p,[{h:0,cells}])}
      assert.ok(completeName(game,20,0,'黄可可'))
      assert.deepEqual(slots.filter(Boolean),originals)
      cells.forEach(j=>game.open.add(j))
      assert.equal(completeName(game,20,0,'黄可可'),'')
      assert.equal(slots[20],null)
      assert.equal(cells.map(j=>slots[j].name).join(''),'黄可可')
      assert.ok(originals.every(tile=>cells.some(j=>slots[j]===tile)))
    }
  }
})

test('both spins spread secondary damage in a crowd, leaving other attacks alone',()=>{
  for(const unit of ['赖宏','闲逛']){
    assert.equal(secondaryPower(unit,30,1),30)
    assert.equal(secondaryPower(unit,30,4),30)
    assert.equal(secondaryPower(unit,30,7),15)
    assert.equal(secondaryPower(unit,30,12),12)
  }
  assert.equal(secondaryPower('黄可可',30,12),30)
})

test('a solo stamp gets no copy bonus and a real teammate still boosts the copy',()=>{
  assert.equal(stampDamage.length,5)
  for(const [i,power] of stampDamage.entries()){
    if(i)assert.ok(power>stampDamage[i-1])
    assert.equal(copyMultiplier(i+1,0),1)
    assert.equal(copyMultiplier(i+1,1),i<2?1:1.25)
  }
  assert.equal(copyMultiplier(5,2),1.25)
  const doubleStamp=stampDamage.at(-1)*(1+secondStampScale)
  assert.ok(doubleStamp>stampDamage.at(-1) && doubleStamp<2*stampDamage.at(-1))
  assert.ok(doubleStamp*copyMultiplier(5,1)<waves[10].hp/3)
})
