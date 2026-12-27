// Node 22+   node --test tests/*.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import {settleWave, waves} from '../office/enemies.js'
import {Perk, PerkDraft, perks, rewardText} from '../office/perks.js'
import {rewardPanel, friendPanel} from '../office/rewards.js'

const rules={waves:waves.length,duration:20,limit:60}
const supervisor=wave=>({origin:wave,boss:{wave},hp:0,pt:[50,133]})

function game(wave=5,elapsed=11) {
  const g={
    wave, waveStart:90, time:90+elapsed, status:'run', spawned:10, boss:true,
    jobs:[{hp:38,d:215}], enemies:{}, options:[], late:4,
    slots:[{name:'刷手机',lv:3},{name:'闲逛',lv:2}], team:[0,1,2], short:new Map([[2,'丁牧']]),
    leaders:[{name:'赖宏',lv:2},{name:'黄可可',lv:3},{name:'刘丁牧',lv:2}],
    skillInterval:()=>12,displayName(h){return this.leaders[h].name},
    buff:perks.map(()=>0),keysNeeded:3,keys:0,cash:0,
    giveKeys(n){this.keys+=n;return n},earn(n){this.cash+=n},
    random:()=>.5,int:()=>0,say(line){this.banner=line}
  }
  g.build=new PerkDraft(g)
  return g
}

test('the kill stops the current wave, picking does not respawn the boss or cut the wave short',()=>{
  const g=game(5,10)
  const boss=supervisor(5)
  const files=g.jobs.slice()
  settleWave(g,boss,rules)
  assert.equal(g.status,'pick')
  assert.deepEqual(g.build.point,boss.pt)
  assert.deepEqual(g.jobs,files)
  assert.equal(g.options.length,3)
  assert.equal(new Set(g.options).size,3)
  assert.ok(g.options.every(id=>g.build.eligible(id)))
  assert.equal(g.build.pick(99),false)
  assert.equal(g.status,'pick')
  const id=g.options[0]
  assert.equal(g.build.pick(id),true)
  assert.equal(g.build.pick(id),false)
  assert.deepEqual(g.build.earnedAt,[5])
  settleWave(g,boss,rules)
  assert.deepEqual([g.status,g.wave,g.boss,g.spawned,g.waveStart],['run',5,true,10,90])
  g.time=110
  settleWave(g,null,rules)
  assert.deepEqual([g.status,g.wave,g.boss,g.spawned,g.waveStart],['run',6,false,0,110])
  assert.deepEqual(g.jobs,files)
})

test('live, escaped and waived supervisors grant nothing, a late kill still offers a reward',()=>{
  const g=game(5,24)
  const boss=supervisor(5)
  boss.hp=25
  g.enemies.current=boss
  settleWave(g,null,rules)
  assert.equal(g.wave,5)
  g.enemies.current=null
  settleWave(g,boss,rules)
  assert.deepEqual([g.status,g.wave,g.options],['run',6,[]])
  const waived=game(5,22)
  waived.build.shield=true
  assert.equal(waived.build.block(12),true)
  settleWave(waived,null,rules)
  assert.equal(waived.status,'run')
  assert.equal(waived.wave,6)
  const late=game(5,33)
  settleWave(late,supervisor(5),rules)
  assert.equal(late.status,'pick')
  assert.equal(late.wave,5)
  assert.equal(late.build.pick(late.options[0]),true)
  settleWave(late,null,rules)
  assert.deepEqual([late.wave,late.status],[6,'run'])
})

test('second boss guarantees gold even after missing the first, including on reroll',()=>{
  const g=game(10,15)
  settleWave(g,supervisor(10),rules)
  const first=g.options
  const hasGold=list=>list.some(id=>perks[id].tier==='gold')
  assert.ok(hasGold(first))
  assert.ok(g.build.reroll())
  assert.ok(hasGold(g.options))
  assert.equal(new Set(g.options).size,3)
  assert.ok(g.options.every(id=>!first.includes(id)))
  assert.equal(g.build.reroll(),false)
  assert.ok(g.build.pick(g.options.find(id=>id!==Perk.Echo)))
  assert.deepEqual(g.build.snapshot().earnedAt,[10])
  assert.equal(g.build.reroll(),false)
})

test('a tied loss takes priority and the final boss never opens a perk dialog',()=>{
  const loss=game()
  loss.late=rules.limit
  settleWave(loss,supervisor(5),rules)
  assert.deepEqual([loss.status,loss.options],['lose',[]])
  const last=game(15,24)
  settleWave(last,supervisor(15),rules)
  assert.deepEqual([last.status,last.options],['run',[]])
  last.jobs=[]
  settleWave(last,null,rules)
  assert.equal(last.status,'win')
})

test('a wave-opening holiday starts once, after the wave of the kill',()=>{
  const g=game(10,15)
  settleWave(g,supervisor(10),rules)
  assert.ok(g.build.pick(Perk.Holiday))
  assert.ok(!g.build.vacation)
  assert.equal(g.build.holidays,0)
  g.time=g.waveStart+20
  settleWave(g,null,rules)
  assert.equal(g.wave,11)
  assert.ok(g.build.vacation)
  assert.equal(g.build.holidays,1)
  assert.equal(g.build.holidayUntil,g.time+5)
  g.time+=5
  settleWave(g,null,rules)
  assert.equal(g.build.holidays,1)
  assert.ok(!g.build.vacation)
})

test('short perk copy, one refresh, and eligible portraits for the two-step choice',()=>{
  const g=game()
  g.random=()=>0
  settleWave(g,supervisor(5),rules)
  const noop=()=>''
  const ui=rewardPanel(g,noop)
  assert.equal((ui.match(/class="perk-choice /g)??[]).length,3)
  assert.ok(!ui.includes('<em>') && !ui.includes('<small>'))
  assert.ok(ui.includes('换一批') && !ui.includes('1/1'))
  assert.ok(g.options.includes(Perk.Echo))
  const friends=friendPanel(g,noop)
  assert.ok(friends.includes('赖宏') && friends.includes('黄可可') && !friends.includes('丁牧'))
  assert.equal(g.build.pick(Perk.Echo,2),false)
  assert.equal(g.build.pick(Perk.Echo,1),true)
  assert.equal(g.build.echo,1)
  g.late=0
  assert.match(rewardText(Perk.Rest,g),/9 人情/)
  g.keysNeeded=1
  assert.match(rewardText(Perk.Desks,g),/1 把钥匙/)
  for(const id of perks.keys()){
    const label=rewardText(id,g)
    assert.ok(label && label.length<=16 && !label.includes('甩锅'),label)
  }
})

test('a small roster still gets three usable choices, including on a refresh',()=>{
  for(const wave of [5,10]){
    const g=game(wave)
    g.keysNeeded=0
    g.slots=[]
    g.team=[]
    g.random=()=>0
    settleWave(g,supervisor(wave),rules)
    for(let turn=0;turn<2;turn++){
      if(turn)assert.ok(g.build.reroll())
      assert.equal(new Set(g.options).size,3)
      for(const id of g.options){
        assert.ok(g.build.eligible(id))
        assert.ok(!perks[id].unit)
        assert.ok(![Perk.Echo,Perk.Away,Perk.Master,Perk.Party,Perk.Desks].includes(id))
      }
    }
  }
})

test('choosing mid-wave applies immediate rewards once and preserves any running cooldown',()=>{
  const choose=(g,id)=>{
    settleWave(g,supervisor(g.wave),rules)
    g.options=[id]
    assert.ok(g.build.pick(id))
    assert.equal(g.build.pick(id),false)
    assert.equal(g.buff[id],1)
    assert.equal(g.build.point,null)
  }
  const flex=game(10)
  flex.coffeeReady=flex.time+10
  choose(flex,Perk.Flex)
  assert.equal(flex.coffeeReady,flex.time+8)
  const away=game()
  away.ready=[away.time+12,away.time-2]
  choose(away,Perk.Away)
  assert.deepEqual(away.ready,[away.time+9,away.time-2])
  const full=game()
  full.late=0
  choose(full,Perk.Rest)
  assert.equal(full.cash,9)
  const desks=game()
  desks.keysNeeded=1
  desks.giveKeys=()=>1
  choose(desks,Perk.Desks)
  assert.equal(desks.cash,12)
})
