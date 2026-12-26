// Node 22+   node --test tests/gameplay.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { capacity, desk, deskAt, pitch } from '../office/route.js'
import { waves } from '../office/enemies.js'
import { recordHit } from '../office/feedback.js'
import { award } from '../office/inspect.js'
import { sprite } from '../office/crew.js'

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

test('only the last five waves bunch up, without changing count or payout',()=>{
  assert.equal(waves.reduce((sum,w)=>sum+w.count,0),381)
  assert.equal(waves.reduce((sum,w)=>sum+w.budget,0),234)
  for(const [i,w] of waves.entries()){
    const times=Array.from({length:w.count},(_,j)=>w.at(j))
    assert.equal(times[0],0)
    assert.ok(times.at(-1)<19)
    assert.ok(times.slice(1).every((v,j)=>v>times[j]))
    if(i<10)times.forEach((v,j)=>assert.equal(v,j*19/w.count))
    else{
      assert.ok(times[1]<19/w.count)
      assert.equal(times[6],6*19/w.count)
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
