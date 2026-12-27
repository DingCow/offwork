import {sprite} from './crew.js'
import {silverForms} from './names.js'

const quips = {
  刷手机: '自拍杆一伸，隔壁也入镜。',
  蹲坑: '全公司唯一的单人办公室。',
  聊天: '消息免打扰，八卦秒回。',
  闲逛: '只要走得快，就像有事干。',
  刘丁牧: '键盘一拍，需求就扁了。',
  刘博闻: '工资刚到账，卡先飞了。',
  张文庆: '章一盖，锅就归别人了。',
  黄智恒: '空调一开，遥控器都结冰了。',
  黄可可: '什么都可，加班不可。',
  刘琳: '今天我请客，发票记得开。',
  赖宏: '警察！都别动，我自己转。'
}
const styles = {
  close:'近战 · 单体重击', line:'中距 · 直线连戳', priority:'远程 · 优先打主管',
  sweep:'近战 · 范围打击', spin:'近战 · 旋转群攻'
}

const skills = {
  刘丁牧:'喊来临时工，一起清文件',
  刘博闻:'有队友就模仿，独自打全场',
  张文庆:'一章盖下，全场受伤',
  黄智恒:'冻住全场，文件原地罚站',
  黄可可:'附近同事出手加快',
  刘琳:'清文件有机会多赚人情',
  赖宏:'把前排往回推，再减速'
}

export function detail({name,lv}, {style}, short=false) {
  const skill=short?{
    刘丁牧:'召来临时工',刘博闻:'模仿队友绝招',张文庆:'盖章打全场',黄智恒:'冻住全场',黄可可:'给附近同事加速'
  }[name]:name==='黄可可'&&lv>=3
    ? (lv===5?'全员打得更快、更痛':'附近同事打得更快、更痛')
    : skills[name]
  const line=skill?`<div class="signature">${short?'升金后':''}${skill}</div>`:''
  return `<div class="card-copy">${quips[name]}${line}
    <small>${styles[style]}</small></div>`
}

export function award(name,{level=1,gold=false,short=false,form}={}) {
  // Records from previous versions had only a boolean short flag.
  if(name==='黄可'){name='黄可可';short=true;form='黄可'}
  const label = short ? (silverForms(name).includes(form)?form:name.slice(1)) : name
  const earned = Object.hasOwn(quips,name)
  return `<div class="award">
    <div class="award-title">最佳员工</div>
    <div class="portrait">
      ${gold&&level===5?'':`<svg class="crown" viewBox="0 0 24 14" aria-hidden="true" shape-rendering="crispEdges">
        <path fill="#321c49" d="M0 2h4v2h2v2h2V4h2V0h4v4h2v2h2V4h2V2h4v6h-2v6H2V8H0z"/>
        <path fill="#ffbd39" d="M2 4h2v2h2v2h3V6h2V2h2v4h2v2h3V6h2V4h2v4h-2v4H4V8H2z"/>
        <path fill="#fff7ae" d="M4 9h16v2H4z"/><path fill="#ff526e" d="M11 7h2v3h-2z"/>
      </svg>`}
      ${earned?sprite(name,level,gold):'<i class="office-cat"></i>'}
    </div>
    <strong>${earned?label:'全员摸鱼'}</strong>
  </div>`
}
