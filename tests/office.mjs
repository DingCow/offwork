// Node 22+   node --test tests/*.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import {position,length,pitch} from '../office/route.js'
import {fling,advancePan,heldByPan,distanceAt,riding,panPoint,panPose} from '../office/pan.js'
import {poseAt,restGrip,gripOffset,sleevePath,releasePoint} from '../office/poses.js'
import {sprite} from '../office/crew.js'
import {profiles} from '../office/targeting.js'
import {paintAttacks} from '../office/actions.js'

function shift(...distances) {
  const jobs=distances.map((d,id)=>({
    id,boss:d<0,d:Math.abs(d),pt:position(Math.abs(d)),hp:100,reserved:0
  }))
  return {jobs,time:0,pushes:0}
}

function tick(game,steps=1,walk=0) {
  for(let i=0;i<steps;i++){
    game.time=Math.round((game.time+.05)*20)/20
    advancePan(game)
    for(const job of game.jobs){
      if(!heldByPan(game,job))job.d+=walk
      job.pt=position(job.d)
    }
  }
}

test('automatic throws pick the front live file, swipes never change targets',()=>{
  const game=shift(220,480,520,105)
  const [chosen,front,finished]=game.jobs
  finished.reserved=finished.hp
  assert.equal(fling(game,finished),false)
  assert.equal(fling(game,{...chosen}),false)
  assert.equal(fling(shift()),false)
  assert.equal(fling(game),true)
  assert.equal(game.pan.rider,front)
  const manual=shift(145,300)
  assert.equal(fling(manual,manual.jobs[0]),true)
  tick(manual,25)
  assert.equal(manual.jobs[1].d,300)
  assert.equal(manual.jobs[0].d,0)
})

test('throws follow bends, hit each crossed file once and spare adjacent lanes',()=>{
  const game=shift(965,836,792,722,626,589,473,353,100)
  const rider=game.jobs[0]
  fling(game)
  assert.ok(riding(game.pan,rider))
  for(let step=0;step<42;step++){
    const before=rider.d
    tick(game)
    assert.ok(rider.d<=before)
    assert.deepEqual(rider.pt,position(rider.d))
    assert.ok(Number.isFinite(rider.d))
  }
  assert.deepEqual(game.jobs.map(j=>j.d),[965-11*pitch,786,742,672,576,539,423,353,100])
  assert.equal(game.pushes,7)
  assert.ok(!game.pan)
  for(const job of game.jobs)assert.ok(!job.tumble && job.hp===100)
})

test('a flying file and its overlays follow one visual path without changing aim',()=>{
  const game=shift(301,236)
  fling(game)
  tick(game,7)
  const [rider,knocked]=game.jobs
  assert.ok(knocked.tumble)
  for(const job of [rider,knocked]){
    const pos=job.pt.slice()
    const now=game.time+.03
    const actor={position:{set(x,y){this.xy=[x,y]}},scale:{x:1,y:1}}
    assert.ok(panPose(game,job,actor,now,false))
    assert.deepEqual(panPoint(game,job,now,false),actor.position.xy)
    assert.notDeepEqual(actor.position.xy,pos)
    assert.deepEqual(panPoint(game,job,now,true),pos)
    assert.deepEqual(job.pt,pos)
  }
})

test('the boss stops the pan, a longer chain holds the boss longer, then movement resumes',()=>{
  const direct=shift(-150)
  fling(direct)
  const boss=direct.jobs[0]
  assert.equal(boss.dizzyUntil,1.2)
  tick(direct,10,2)
  assert.equal(boss.d,150)
  tick(direct,19,2)
  assert.ok(boss.d>150)

  const game=shift(580,490,421,-358,322)
  // A large time step must sweep the whole interval up to the supervisor.
  fling(game)
  game.time=1.5
  advancePan(game)
  assert.equal(game.pan.caught,game.jobs[3])
  assert.ok(game.jobs[3].dizzyUntil-game.time>boss.dizzyUntil)
  assert.equal(game.pan.hit.size,3)
  assert.equal(game.panCue,'clang')
  tick(game,10)
  assert.equal(game.jobs[4].d,322)
  assert.ok(game.jobs[0].d>=358)
  assert.ok(!game.pan)
  assert.ok(heldByPan(game,game.jobs[3]))
  tick(game,64)
  assert.ok(!heldByPan(game,game.jobs[3]))
})

test('a throw handles the doorway, a departing rider, and stronger concurrent knockback',()=>{
  for(const d of [0,1,56,230,length-.01]){
    const game=shift(d)
    fling(game)
    for(let i=0;i<150;i++){
      const at=distanceAt(game.pan,i/60)
      assert.ok(at>=0 && at<=d)
    }
    tick(game,46,1)
    assert.ok(game.jobs[0].d<length)
    assert.equal(game.pan,null)
  }
  const game=shift(401,319,250)
  fling(game)
  game.jobs.shift()
  tick(game,37)
  assert.equal(game.jobs[1].d,200)
  const overlap=shift(416,330)
  fling(overlap)
  tick(overlap,10)
  overlap.jobs[1].d=10
  tick(overlap,4)
  assert.equal(overlap.jobs[1].d,10)
})

test('each friend has a distinct outfit for every tier and a single articulated root',()=>{
  const tools=new Set()
  for(const name of Object.keys(profiles).filter(s=>!['蹲坑','闲逛','刷手机','聊天'].includes(s))){
    const looks=new Set()
    for(const gold of name.length===3?[false,true]:[false]){
      for(let level=1;level<=(gold?5:3);level++){
        const svg=sprite(name,level,gold)
        assert.doesNotMatch(svg,/undefined|NaN/)
        assert.match(svg,/class="figure"[\s\S]*class="feet"[\s\S]*class="torso"[\s\S]*class="grip"/)
        tools.add(svg.match(/data-tool="(\w+)"/)[1])
        const geometry=svg.replace(/data-level="\d+"/,'')
        assert.ok(!looks.has(geometry),name+' '+level)
        looks.add(geometry)
      }
    }
  }
  assert.equal(tools.size,7)
})

test('wind-up, contact and recovery stay attached, including the ice burst and baton turn',()=>{
  for(const tool of Object.keys(restGrip))for(const angle of [0,1.5,3.1,-1.9]){
    const motion={t:10,actor:[30,83],angle,interval:.33}
    if(tool==='ice')motion.stroke={duration:.05,life:.125}
    for(let frame=0;frame<=72;frame++){
      const age=frame/120,p=poseAt(tool,motion,10+age)
      const {hand,other}=gripOffset(tool,p.x,p.y,p.a)
      assert.deepEqual(p.hand,hand)
      if(tool==='keyboard')assert.deepEqual(p.other,other)
      const line=sleevePath([28,30],p.hand,'arm')
      assert.doesNotMatch(line,/NaN|undefined|Infinity/)
      assert.ok(releasePoint(tool,motion,age).every(Number.isFinite))
      assert.ok(Math.abs(p.lean)<14 && Math.abs(p.bob)<6)
      if(frame===72)assert.ok(Math.abs(p.a-restGrip[tool][2])<1e-6 && !p.flip)
    }
  }
})

test('all seven strike effects draw through impact at normal and accelerated intervals',()=>{
  // The canvas is separate from the DOM sprite. Check the real drawing
  // code for invalid coordinates, negative radii and unbalanced transforms.
  let depth=0
  const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--}},{
    get(obj,key){
      return obj[key]??((...args)=>{
        for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key)
        if(key==='arc')assert.ok(args[2]>=0)
      })
    }
  })
  for(const name of ['刘丁牧','张文庆','黄可可','黄智恒','刘博闻','刘琳','赖宏']){
    for(const interval of [.85,.27]){
      const origin=[80,83],actor=[30,83],target={pt:[150,33]}
      const motion={t:0,origin,actor,angle:-.4,maxed:true,gold:true,interval}
      const card={motion,name}
      const game={team:[0],leaders:[card],shots:[]}
      if(name==='黄智恒'){
        motion.stroke={angle:-.5,reach:109,duration:.1,life:.3,finish:true}
      }else game.shots.push({name,t:0,target,from:origin,maxed:true,gold:true,motion,radius:120})
      for(let f=0;f<40;f++){
        if(f===15)game.shots.length=0
        paintAttacks(ctx,game,f/60,assert.fail)
        assert.equal(depth,0)
      }
    }
  }
})
