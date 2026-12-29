import assert from 'node:assert/strict'
import test from 'node:test'
import {playCombat} from '../office/combat.js'
import {enterOffice, supervise, inRange} from '../office/supervisor.js'

function scene(seed,origin=15){
  const boss={boss:{wave:origin},origin,pt:[80,100],d:120,hp:800,max:1000,reserved:0}
  const file={hp:50,max:100,reserved:0}
  const game={
    time:8, seed, jobs:[boss,file], enemies:{current:boss},
    team:[0], origin:()=>[80,80], slots:[],
    spawn(){
      const copy={...file}
      this.jobs.push(copy)
      return copy
    }
  }
  enterOffice(game,boss)
  return game
}

test('one opening demonstration then 12s and 8s cooldowns, never while frozen or dying',()=>{
  for(const [wave,delay] of [[5,Infinity],[10,12],[15,8]]){
    const g=scene(44,wave)
    supervise(g)
    assert.equal(g.imitation,undefined)
    g.time=9
    g.frozenUntil=10
    supervise(g)
    assert.equal(g.imitation,undefined)
    g.time=10
    supervise(g)
    const first=g.imitation
    assert.equal(first.time,10)
    assert.equal(first.boss.nextCast,10+delay)
    g.time=100
    if(wave!==5)first.boss.reserved=first.boss.hp
    supervise(g)
    assert.equal(g.imitation,first)
  }
})

test('all seven gestures are reachable, copy cannot chain or prolong control',()=>{
  const seen=new Set()
  for(let seed=0;seed<120;seed++){
    const g=scene(seed*3917)
    for(let k=0;k<5;k++){
      const last=g.imitation
      g.time=9+8*k
      supervise(g)
      const {hero,effect,time,until,boss}=g.imitation
      seen.add(hero)
      assert.equal(g.castCue,hero)
      assert.notEqual(hero,last?.hero)
      if(hero===1){
        assert.ok([0,2,4,5].includes(effect))
        assert.equal(effect,last.effect)
      }else{
        assert.equal(hero,effect)
        assert.notEqual(effect,last?.effect)
      }
      if(effect===0){
        const files=g.jobs.filter(j=>j.flash===time)
        assert.equal(files.length,2)
        assert.ok(files.every(j=>j.extra&&j.hp===32))
      }
      if(effect===2)assert.ok(g.jobs.some(j=>j.healed===time))
      if(effect===3)assert.ok(until>time&&until-time<1)
      if(effect===4)assert.equal(g.jobs[1].rush,time+2)
      if(effect===5)assert.equal(boss.shield,65)
      if(effect===6)assert.equal(until,time+2.5)
    }
  }
  assert.equal(seen.size,7)
})

test('the local slow stays where the baton landed',()=>{
  assert.ok(inRange([100,100],[80,80]))
  assert.ok(!inRange([230,100],[80,80]))
})

test('arrival and cast survive other notifications but do not replay after unmuting',()=>{
  const g=scene(21)
  g.sound='late'
  assert.equal(g.arrivalCue,true)
  assert.equal(g.enemies.current.enteredAt,8)
  playCombat(g,null)
  assert.equal(g.arrivalCue,false)
  g.time=9
  supervise(g)
  assert.equal(g.castCue,g.imitation.hero)
  playCombat(g,null)
  assert.equal(g.castCue,null)
  assert.equal(g.sound,'late')
  assert.equal(g.imitation.time,9)
})
