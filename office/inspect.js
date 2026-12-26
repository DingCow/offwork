import {sprite} from './crew.js'

const quips = {
  刷手机: '自拍杆一伸，隔壁也入镜。',
  蹲坑: '全公司唯一的单人办公室。',
  聊天: '消息免打扰，八卦秒回。',
  闲逛: '只要走得快，就像有事干。',
  刘丁牧: '键盘一拍，需求就扁了。',
  刘博闻: '工资刚到账，卡先飞了。',
  张文庆: '章一盖，锅就归别人了。',
  黄智恒: '空调一开，遥控器都结冰了。',
  黄可: '已读，已批，已拎包。',
  刘琳: '今天我请客，发票记得开。',
  赖宏: '警察！都别动，我自己转。'
}
const styles = {
  close:'近战 · 单体重击', line:'中距 · 直线连戳', priority:'远程 · 优先打主管',
  sweep:'近战 · 范围打击', spin:'近战 · 旋转群攻'
}

export function detail({name}, {style}) {
  return `<div class="card-copy">${quips[name]}
    <small>${styles[style]}</small></div>`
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
