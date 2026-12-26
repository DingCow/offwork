import {sprite} from './crew.js'

const quips = {
  刷手机: '手指在上班，本人在放假。',
  蹲坑: '全公司唯一的单人办公室。',
  聊天: '消息免打扰，八卦秒回。',
  闲逛: '只要走得快，就像有事干。',
  刘丁牧: '键盘一拍，需求就扁了。',
  刘博闻: '工资刚到账，卡先飞了。',
  张文庆: '章一盖，锅就归别人了。',
  黄智恒: '空调开到需求都冻住了。',
  黄可: '已读，已批，已拎包。',
  刘琳: '今天我请客，发票记得开。',
  赖宏: '老板说要周转，我就转了。'
}
const styles = {
  close:'单体重击', line:'直线穿透', priority:'优先打首领',
  sweep:'范围群攻', spin:'旋转群攻'
}

export function detail({name}, {style,range}) {
  const reach = range < 150 ? '近' : range < 200 ? '中' : '远'
  return `<div class="card-copy">${quips[name]}
    <small>${styles[style]} · ${reach}射程</small></div>`
}

export function award(name) {
  const earned = Object.hasOwn(quips,name)
  return `<div class="award">
    <div class="award-title">最佳员工</div>
    <div class="portrait">
      <svg class="crown" viewBox="0 0 24 14" aria-hidden="true" shape-rendering="crispEdges">
        <path fill="#321c49" d="M0 2h4v2h2v2h2V4h2V0h4v4h2v2h2V4h2V2h4v6h-2v6H2V8H0z"/>
        <path fill="#ffbd39" d="M2 4h2v2h2v2h3V6h2V2h2v4h2v2h3V6h2V4h2v4h-2v4H4V8H2z"/>
        <path fill="#fff7ae" d="M4 9h16v2H4z"/><path fill="#ff526e" d="M11 7h2v3h-2z"/>
      </svg>
      ${earned?sprite(name):'<i class="office-cat"></i>'}
    </div>
    <strong>${earned?name:'全员摸鱼'}</strong>
  </div>`
}
