// These numeric IDs are stored in previous runs. Keep them stable.
export const Perk = {
  Tea:0, Discount:1, Desks:2, GoldRate:3, Party:4, Flex:5, Remote:6, Rest:7,
  Paper:8, Phone:9, Gossip:10, Stroll:11, Away:12, Master:13, Referral:14,
  Holiday:15, Echo:16, Leave:17
}
export const unitPerks = [Perk.Paper,Perk.Phone,Perk.Gossip,Perk.Stroll]
export const perks = [
  {name:'请喝奶茶',text:'立刻拿到 12 人情',tier:'blue',icon:'coffee'},
  {name:'好人缘',text:'喊同事少花 2 人情',tier:'blue',icon:'coin'},
  {name:'借工位',text:'拿 2 把钥匙，多的换人情',tier:'blue',icon:'desk'},
  {name:'群里摇人',text:'更容易抽到金字',tier:'blue',icon:'card'},
  {name:'团建',text:'普通卡伤害提高 30%',tier:'purple',icon:'team'},
  {name:'弹性办公',text:'咖啡续杯更快',tier:'blue',icon:'clock'},
  {name:'远程办公',text:'全员打得更远',tier:'purple',icon:'target'},
  {name:'调休',text:'回血，满血改领 9 人情',tier:'blue',icon:'back'},
  {name:'带薪蹲坑',text:'厕纸能打到旁边的文件',tier:'blue',icon:'paper',unit:'蹲坑'},
  {name:'无限流量',text:'自拍杆多戳穿 2 份文件',tier:'blue',icon:'phone',unit:'刷手机'},
  {name:'八卦传播',text:'聊天消息多弹 2 次',tier:'blue',icon:'talk',unit:'聊天'},
  {name:'反向散步',text:'每转 3 圈，周围文件减速',tier:'blue',icon:'boot',unit:'闲逛'},
  {name:'领导出差',text:'好友更常放绝招',tier:'purple',icon:'case'},
  {name:'摸鱼大师',text:'满级普通卡每 3 下双倍伤害',tier:'purple',icon:'star'},
  {name:'内部推荐',text:'每喊 5 次，多送 1 个金字',tier:'purple',icon:'card'},
  {name:'带薪休假',text:'每波开场冻结 5 秒',tier:'gold',icon:'ice'},
  {name:'一人多岗',text:'让一位好友连放两次绝招',tier:'gold',icon:'echo'},
  {name:'提前下班',text:'回血，再免一次漏单',tier:'gold',icon:'exit'}
]
const ids = perks.map((_,id)=>id)
const basic = new Set(unitPerks.map(id=>perks[id].unit))

export function rewardText(id, game) {
  if(id===Perk.Rest)return game.late ? '恢复四分之一血量' : '满血，改领 9 人情'
  if(id===Perk.Desks)return game.keysNeeded===1 ? '拿 1 把钥匙和 12 人情' : '拿 2 把工位钥匙'
  if(id===Perk.Leave && !game.late)return '抵消一次漏单'
  return perks[id].text
}

export class PerkDraft {
  constructor(game) {
    this.g = game
  }
  picked = []
  earnedAt = []
  point = null
  rerolls = 1
  echo = -1
  echoes = 0
  referralProgress = 0
  pending = false
  letters = 0
  holidayUntil = 0
  holidays = 0
  shield = false
  waived = 0
  reduced = 0
  specials = 0
  hits = {paper:0, slow:0, bounce:0, pierce:0}

  get targets() {
    return this.g.team.filter(h=>h>=0 && !this.g.short.has(h))
  }
  get vacation() {
    return this.holidayUntil > this.g.time
  }
  get crew() {
    return this.g.slots.slice(0,20).filter(c=>c && basic.has(c.name))
  }
  eligible(id) {
    const g=this.g
    if(g.buff[id] && id!==Perk.Tea && id!==Perk.Rest)return false
    const {unit}=perks[id]
    if(unit)return this.crew.some(c=>c.name===unit)
    switch(id) {
      case Perk.Master:
      case Perk.Party:return this.crew.length>0
      case Perk.Echo:return this.targets.length>0
      case Perk.Away:return this.targets.some(h=>g.skillInterval(h)>0)
      case Perk.Desks:return g.keysNeeded>0
      case Perk.Referral:
      case Perk.GoldRate:return this.targets.length<g.leaders.length
      default:return true
    }
  }

  // Award the kill, not the wave change. A skipped first boss must not
  // downgrade the second boss's gold offer or mislabel the battle log.
  onDefeat(job,finalWave) {
    const g=this.g
    if(!job?.boss || job.hp>0 || job.origin!==g.wave || g.wave>=finalWave ||
        g.status!=='run' || this.earnedAt.includes(job.origin))return false
    this.point=job.pt
    this.offer()
    return true
  }
  offer(previous=[]) {
    const g=this.g
    const pool=ids.filter(id=>this.eligible(id))
    const choices=[]
    const gold=id=>perks[id].tier==='gold'
    const fresh=id=>!previous.includes(id)
    function add(accept,allowRepeat=false) {
      const available=pool.filter(id=>!choices.includes(id) && accept(id))
      let candidates=available.filter(fresh)
      if(!candidates.length && allowRepeat)candidates=available
      if(!candidates.length)return false
      choices.push(candidates[g.int(candidates.length)])
      return true
    }
    if(g.wave>=10)add(gold,true)
    else if(g.random()<.08)add(id=>id===Perk.Echo)
    add(id=>!!perks[id].unit)
    add(id=>perks[id].tier==='purple')
    while(choices.length<3){
      if(!add(id=>!gold(id),true))break
    }
    for(let j=choices.length-1;j>0;j--) {
      const i=g.int(j+1)
      ;[choices[j],choices[i]]=[choices[i],choices[j]]
    }
    g.options=choices
    g.status='pick'
  }
  reroll() {
    if(this.g.status!=='pick' || !this.rerolls)return false
    this.rerolls--
    this.offer(this.g.options)
    return true
  }
  pick(id,hero) {
    const g=this.g
    if(g.status!=='pick' || !g.options.includes(id) || !this.eligible(id))return false
    if(id===Perk.Echo) {
      if(!this.targets.includes(hero))return false
      this.echo=hero
    }
    this.picked.push(id)
    this.earnedAt.push(g.wave)
    g.buff[id]++
    if(id===Perk.Tea)g.earn(12)
    if(id===Perk.Desks)g.earn((2-g.giveKeys(2))*12)
    if(id===Perk.Away) {
      g.ready.forEach((at,h)=>{
        if(at>g.time)g.ready[h]=g.time+(at-g.time)*.75
      })
    }
    if(id===Perk.Flex && g.coffeeReady>g.time)g.coffeeReady=g.time+(g.coffeeReady-g.time)*.8
    if(id===Perk.Rest || id===Perk.Leave) {
      if(id===Perk.Leave)this.shield=true
      else if(!g.late)g.earn(9)
      const amount=Math.min(g.late,id===Perk.Rest?15:20)
      g.late-=amount
      this.reduced+=amount
    }
    this.point=null
    g.status='run'
    g.options=[]
    g.say(id===Perk.Desks ? '拿到工位钥匙，点锁开工位'
      : '已强化 · '+perks[id].name+(id===Perk.Echo?' · '+g.displayName(hero):''))
    return true
  }
  startWave() {
    if(this.g.buff[Perk.Holiday]) {
      this.holidayUntil=this.g.time+5
      this.holidays++
    }
  }
  block(cost) {
    if(!this.shield)return false
    this.waived=cost
    this.shield=false
    this.g.say('已抵消一次漏单')
    return true
  }
  snapshot() {
    const {picked,earnedAt,echo,echoes,letters,holidays,waived,reduced,shield,specials,hits}=this
    return {picked:[...picked],earnedAt:[...earnedAt],echo,echoes,letters,holidays,
      waived,reduced,shield,specials,hits:{...hits}}
  }
}
