// Node 22+   node --test tests/*.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import {poseAt,restGrip,gripOffset,sleevePath,releasePoint} from '../office/poses.js'
import {sprite} from '../office/crew.js'
import {profiles} from '../office/targeting.js'
import {paintAttacks} from '../office/actions.js'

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
