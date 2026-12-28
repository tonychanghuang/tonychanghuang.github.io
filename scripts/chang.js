'use strict';
window.Chang=(()=>{
  const ids=['designer','educator','researcher'];
  const classes=['design','education','research'];
  const tones=['#bb2b1f','#986600','#1939b0'];
  const enText={
    labels:['Designer','Educator','Researcher'],notes:'Notes',about:'About',home:'Home',
    pic:'Digital illustration',next:'Next quotation',play:'Resume changing quotations',pause:'Pause changing quotations',touch:'Tap to preview, then tap again or use the arrow to enter.',
    read:'Read more',back:'Back to',close:'Close',view:'View image',pdf:'Open PDF',pauseMedia:'Pause',sections:'Sections',more:'More',date:'Project status',edition:'Made at'
  };
  const zhText={
    labels:['设计师','教育者','研究者'],notes:'随笔',about:'关于',home:'首页',
    pic:'数字插图',next:'换一句',play:'继续自动换句',pause:'暂停自动换句',touch:'轻点预览，再点一次或点箭头进入。',
    read:'阅读全文',back:'返回',close:'关闭',view:'查看大图',pdf:'打开 PDF',pauseMedia:'暂停',sections:'身份导航',more:'更多页面',date:'项目状态',edition:'生成于'
  };
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pick=(value,lang)=>Array.isArray(value)?value[lang==='zh'?1:0]:value;
  function assetURL(url){
    if(typeof url!=='string'||!/^assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:jpe?g|webp|png|gif|svg|mp4|webm|pdf)$/i.test(url))throw new Error('Invalid media path: '+url);
    return url;
  }
  // Every photo has a small and a medium copy beside it, made by tools/images.cjs.
  // Cards and reading pages load those. The original loads only when a visitor enlarges the picture.
  const copies=url=>/\.jpe?g$/i.test(url)?['s','m'].map(k=>url.replace(/(\.\w+)$/,'-'+k+'$1')):[];
  function picture(url,sizes){
    const [small,medium]=window.changReviewFiles?[]:copies(url).map(assetURL);
    return ' src="'+assetURL(url)+'"'+(small?' srcset="'+small+' 960w, '+medium+' 1600w" sizes="'+sizes+'"':'');
  }
  function parseRoute(hash){
    const [name,slug,mode]=hash.replace(/^#/,'').split('/');
    if(name==='about'||name==='home'||![...ids,'notes'].includes(name))return {name:name==='about'?'about':'home',item:0,full:false};
    const list=window.Chang[name].items;
    const i=list.findIndex((p,n)=>p.id===slug||String(n+1)===slug);
    return {name,item:Math.max(0,i),full:i>=0&&mode==='read'};
  }
  return {ids,classes,tones,enText,zhText,esc,pick,assetURL,copies,picture,parseRoute};
})();
// One composition per visit. Calendar and local clock values stay in memory.
function makeEdition(at){
  const hours=at.getHours(), minutes=at.getMinutes(), seconds=at.getSeconds(), ms=at.getMilliseconds();
  const day=Math.floor(at.getTime()/86400000);
  const fract=x=>x-Math.floor(x);
  // Read the same instant at three scales so that two consecutive visits can differ.
  const u=fract((hours+minutes/60)/24+ms*.618034+seconds*.218+day*.4142);
  const v=fract(minutes/60+seconds*.173205+ms*.414214+day*.618);
  const w=fract(seconds/60+ms*.236068+hours*.071+day*.127);
  const pick=(i)=>fract((i+1)*u+(i*i+1)*v+(i*3+2)*w);
  return {
    stamp:at.getTime(),cover:Math.floor(pick(24)*3),
    // The seven typefaces in a new order. Chang and the three titles are dealt one each.
    faces:[0,1,2,3,4,5,6].map(n=>[pick(27+n),n]).sort((a,b)=>a[0]-b[0]).map(pair=>pair[1]),
    clock:at.toTimeString().slice(0,8)+'.'+String(ms).padStart(3,'0'),
    band:{twist:[1,1.5,1.5,2][Math.floor(u*4)],delta:pick(4)*2.5-1.1,
          tilt:pick(5)*1.06-.48,peak:pick(2)*2.3-1.34,radius:89+pick(6)*35,lean:56*pick(7)-28,threads:55+2*Math.floor(pick(3)*9)},
    book:{leaves:22+Math.floor(14*v),reach:2*pick(8)-1,lean:pick(9)*2-1,
          curl:pick(10)*2-1,bow:pick(13)*2-1,expo:.86+pick(11)*.66,spread:pick(12)*2-1},
    mesh:{cycles:3.9+w*1.46,phase:pick(16)*1.75-.14,drift:pick(14)*2-1,depth:.178+pick(15)*.101,offset:pick(18)*.42-.21,
          side:pick(17)*.40-.28,lean:pick(20)*2-1,tilt:pick(19)*2-1}
  };
}
let edition=makeEdition(new Date());
function renewEdition(){
  // Even quick re-entries on a coarse system clock receive a fresh composition.
  edition=makeEdition(new Date(Math.max(Date.now(),edition.stamp+1)));
}
// Project only the outermost animated points back into the available space.
// The centre follows the hand freely and there is no abrupt clipping at the edges.
function softEdges(frame){
  if(!frame)return (x,y)=>[x,y];
  const [sx,sy,ox,oy]=frame;
  function squeeze(p,mid,start,margin){
    const q=p-mid,amount=Math.abs(q)-start;
    if(amount<=0)return p;
    return mid+Math.sign(q)*(start+margin*Math.tanh(amount/margin));
  }
  return (x,y)=>[(squeeze(x*sx+ox,450,397,45)-ox)/sx,(squeeze(y*sy+oy,300,237,48)-oy)/sy];
}
function designerArt(t, strength, mx, my, frame) {
  const limit=softEdges(frame);
  const P=edition.band;
  const { sin, cos, PI } = Math;
  const bend = strength * (.45 * sin(t * 1.32) + .55 * mx);
  const rise = strength * (28 * cos(t * 1.44) + 32 * my);
  const N = 128, K = P.threads;
  let first = '', second = '';
  const rows = [];
  const X = 450 + 32 * bend, Y = 300 + .53 * rise - 9 * bend;
  const sx = 1.058, sy = .935 - .024 * strength;
  for (let i = 0; i < N; i++) {
    const a = i * PI * 2 / N;
    const phase = P.twist * a + P.delta + bend + .22 * sin(2*a+.3);
    const x = 450 + 266 * cos(a) + 42 * sin(2*a+.6) + rise * .56 * sin(3*a);
    const y = 300 + (147+P.lean*.3) * sin(a) - (49+P.lean) * cos(a) + 51 * sin(3*a+P.peak) + 25 * sin(2*a+.48) + rise * sin(2*a);
    const w = P.radius + 15 * sin(2*a+1.8) + strength * 19 * cos(3*a - 1.56*t);
    const dx = w * (cos(a)*cos(phase) + .13 * sin(phase));
    const dy = w * (.62*sin(a)*cos(phase) + .94*sin(phase));
    rows.push([X + sx * (x - 493), Y + sy * (y - 295), sx * dx, sy * dy, sx * cos(a+1.2), sy * sin(a+.23)]);
  }
  const ct=cos(P.tilt*.62),st=sin(P.tilt*.62);
  for (let j = 0; j < K; j++) {
    const f = j * 2 / (K-1) - 1, arc = (1-f*f)*19;
    let path = 'M';
    for (let i = 0; i <= N; i++) {
      const [x,y,dx,dy,n,m] = rows[i % N];
      const s = i === N && P.twist%1 ? -f : f;
      const rx=x+dx*s+arc*n-450, ry=y+dy*s+arc*m-300;
      const [a1,b1]=limit(450+ct*rx-st*ry,300+st*rx+ct*ry);
      path += a1.toFixed(1)+','+b1.toFixed(1)+' ';
    }
    if (j%2) second += path;
    else first += path;
  }
  return [first, second];
}
function educatorArt(t, strength, mx, my, frame) {
  const limit=softEdges(frame);
  const P=edition.book;
  const ink = ['', ''];
  const pt = (x,y) => {const [a,b]=limit(x,y);return a.toFixed(1)+' '+b.toFixed(1)+' ';};
  const curve = p => 'M' + pt(p[0],p[1]) + 'C' + pt(p[2],p[3]) + pt(p[4],p[5]) + pt(p[6],p[7]);
  for (const side of [-1, 1]) {
    const right = side > 0;
    const count = P.leaves+(right?4:-1);
    // u selects a leaf from the stack, z follows its spine towards the reader.
    function leaf(u, z) {
      const lift = strength * (1.12 + .74*Math.sin(t*1.56 - 3.8*u + side*.8) + .59*side*mx - .32*my);
      const w = u + lift*(u*.06 + .11*Math.sin(3*u)) + side*(z-.5)*.12*u;
      const x = 390 + 102*z+P.lean*(.5-z)*135, y = 301 + 219*z - (35+19*P.bow)*u+P.curl*21*Math.sin(u*4+1);
      const span = (right ? 355-36*P.lean : 328+34*P.lean) + 26*u - (right ? 146 : 149)*(1+.33*P.spread+.16*P.curl*side)*w*w - 14*z*side;
      const rise = (right ? 59 : 29) + (right ? 149 : 137)*(1+.30*P.reach*side+.21*P.bow)*w*w;
      const bow = Math.sin(z*Math.PI)*(1+P.curl*.6);
      const a = (right ? 177 : 162) - 96*w + 33*bow + strength*34*Math.sin(t*1.53-4*u+side);
      const b = (right ? 122+P.curl*34 : 90+P.bow*35) + (right ? 79 : 96)*w - 21*bow;
      const d = right ? 250 - 34*w : Math.min(232 - 34*w, span - 12);
      const e = (right ? 115 : 81) + (right ? 49 : 110)*w;
      return [x,y, x+side*a,y-b, x+side*d,y-e, x+side*span,y-rise];
    }
    for (let i=0; i<=count; i++) {
      const u = (i/count)**P.expo;
      const back = leaf(u,0), front = leaf(u,1), mid = leaf(u,.5);
      ink[i%4 ? 1 : 0] += curve(front);
      ink[1] += curve(back);
      // The two free corners follow quadratic arcs as the paper twists.
      const ex = (4*mid[6] - back[6] - front[6])/3;
      const ey = (4*mid[7] - back[7] - front[7])/3;
      ink[1] += curve([back[6],back[7], ex+back[6]/3,ey+back[7]/3,
                       ex+front[6]/3,ey+front[7]/3, front[6],front[7]]);
      if (i>0 && i<count) ink[1] += curve(leaf(1,(i/count)**.78));
    }
  }
  return ink;
}
function researcherArt(t, strength, mx, my, frame) {
  const limit=softEdges(frame);
  const P=edition.mesh;
  const {sin,cos,exp}=Math;
  const cx=P.offset*(1-strength)+strength*(.77*Math.tanh(1.58*mx)+.11*sin(t*1.13));
  const cy=P.side*(1-strength)+strength*(.71*Math.tanh(2.2*my-.21*mx)+.12*cos(t*.96));
  let warp="",weft="";
  const phase=strength*(.81*sin(1.18*t)+mx*.32);
  function vertex(u,v){
    const a=u-cx,b=v-cy;
    const squeeze=.31*exp(-a*a*12.31-b*b*4);
    u-=squeeze*a; v-=squeeze*b;
    const x=.522+(.389+.028*v)*u-(.087+P.tilt*.046)*v+.012*sin(3.7*v+2*u+phase)-.009*v*v;
    let z=.094*cos(P.cycles*(u+(.24+.1*P.lean)*v)+P.phase+phase)+.065*sin((3.02+P.lean*.59)*u-1.9*v+P.drift*.7-.44*phase)+.035*(u-v)+.026*u*u+.024*cos(3.8*v+u)+.026*u*v*v;
    const d=(u-cx)*(u-cx)*21.84+(v-cy)*(v-cy)*5.75;
    z-=(P.depth+strength*(.068+.061*cos(1.91*t)))*exp(-d);
    z+=strength*(.091*sin(5*u+3*v-t*2.13)*cos(1.8*u-1.6*v)+.038*sin(3.5*Math.sqrt(d+.02)-2.8*t)*exp(-.31*d));
    const y=.466+.238*v+(.066+P.tilt*.051)*u-z;
    const [a1,b1]=limit(450+834.3*(x-.5),300+556.2*(y-.485));
    return a1.toFixed(1)+','+b1.toFixed(1)+' ';
  }
  for(let j=0;j<=111;j++){
    const u=j*2/111-1;warp+='M';
    for(let i=0;i<=43;i++)warp+=vertex(u,i*2/43-1);
  }
  for(let j=0;j<=109;j++){
    const v=j*2/109-1;weft+='M';
    for(let i=0;i<=67;i++)weft+=vertex(i*2/67-1,v);
  }
  return [warp,weft];
}
// Fit once, before animating. The shape can then breathe without camera movement.
function frameFor(d,i){
  const nums=(d[0]+d[1]).match(/[-+]?(?:\d*\.)?\d+/g).map(Number);
  let l=1e5,t=l,r=-l,b=-l;
  for(let q=0;q<nums.length;q+=2){
    const x=nums[q],y=nums[q+1];
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  const w=[766,782,790][i],h=[467,459,468][i];
  const sx=w/(r-l),sy=h/(b-t);
  return [sx,sy,450-(l+r)*sx/2,300-(t+b)*sy/2];
}
// Chinese excerpts, source, original English rendering, English credit.
// An image, a question, a trace of history. Do not turn these into instructions.
window.Chang.verses = [
  ['天地有大美而不言。','《莊子·知北遊》','Heaven and earth have great beauty, yet speak no word.','Zhuangzi, Knowledge Wandered North'],
  ['行到水窮處，坐看雲起時。','王維《終南別業》','I walk to where the stream ends, then sit and watch the clouds arise.','Wang Wei, My Retreat at Mount Zhongnan'],
  ['人閒桂花落，夜靜春山空。','王維《鳥鳴澗》','At rest, I hear the osmanthus fall. Night is still, the spring hills empty.','Wang Wei, Birdsong Ravine'],
  ['明月松間照，清泉石上流。','王維《山居秋暝》','Moonlight among the pines, clear water over stone.','Wang Wei, Autumn Evening in the Hills'],
  ['潮平兩岸闊，風正一帆懸。','王灣《次北固山下》','At full tide the banks draw wide apart. One sail hangs in a fair wind.','Wang Wan, Beneath Mount Beigu'],
  ['此中有真意，欲辨已忘言。','陶淵明《飲酒》','There is a truth in this. I go to speak, and the words are gone.','Tao Yuanming, Drinking Wine'],
  ['問君何能爾？心遠地自偏。','陶淵明《飲酒》','How can it be so quiet here? A distant heart makes any place remote.','Tao Yuanming, Drinking Wine'],
  ['我見青山多嫵媚，料青山見我應如是。','辛棄疾《賀新郎》','How lovely the green hills seem to me. I fancy they see me so.','Xin Qiji, To the Tune of He Xin Lang'],
  ['寄蜉蝣於天地，渺滄海之一粟。','蘇軾《前赤壁賦》','Mayflies between heaven and earth, a grain of millet on the sea.','Su Shi, The First Ode to the Red Cliff'],
  ['人生到處知何似，應似飛鴻踏雪泥。','蘇軾《和子由澠池懷舊》','What trace do our travels leave? A wild goose’s print in melting snow.','Su Shi, Remembering Mianchi'],
  ['不知江月待何人，但見長江送流水。','張若虛《春江花月夜》','Whom does the river moon await? I see only the river flowing on.','Zhang Ruoxu, A Moonlit Night on the Spring River'],
  ['今人不見古時月，今月曾經照古人。','李白《把酒問月》','We cannot see the moon of old, yet this moon shone on those before us.','Li Bai, Asking the Moon over Wine'],
  ['山圍故國周遭在，潮打空城寂寞回。','劉禹錫《石頭城》','Hills still ring the old capital. The tide strikes an empty city and withdraws.','Liu Yuxi, Stone City'],
  ['舊時王謝堂前燕，飛入尋常百姓家。','劉禹錫《烏衣巷》','The swallows of the old great houses now fly beneath humbler eaves.','Liu Yuxi, Black Robe Lane'],
  ['閣中帝子今何在？檻外長江空自流。','王勃《滕王閣詩》','Where is the prince who kept this hall? Beyond the rail the river flows alone.','Wang Bo, The Pavilion of Prince Teng'],
  ['青山依舊在，幾度夕陽紅。','楊慎《臨江仙》','The green hills stand as ever. How many sunsets have turned them red?','Yang Shen, To the Tune of Lin Jiang Xian']
];
window.Chang.designer = {
  intro: ['I design objects and installations that respond to a footstep, a hand or a change in touch.', '我做装置和物件，关注它们如何回应一步落脚、一次触碰，以及手上力度的变化。'],
  heading: ['Selected work', '作品选集'],
  empty: ['In preparation.', '整理中。'],
  items: []
};
window.Chang.educator = {
  intro: ['I teach design at the Hubei Institute of Fine Arts.', '我在湖北美术学院教设计。'],
  heading: ['Teaching projects', '教学项目'],
  empty: ['In preparation.', '整理中。'],
  items: []
};
window.Chang.researcher = {
  "intro": [
    "I study how touch shapes artistic expression when artists work with physical materials and in virtual reality.",
    "我研究艺术家使用实体材料和在虚拟现实中创作时，触觉如何影响他们的表达。"
  ],
  "heading": [
    "Research projects",
    "科研项目"
  ],
  "items": [
    {
      "id": "touch",
      "title": [
        "Touch and artistic expression",
        "触觉与艺术表达"
      ],
      "status": [
        "Doctoral research · In progress",
        "博士研究 · 在研"
      ],
      "image": "assets/researcher/mesh.jpg",
      "alt": [
        "A fine cobalt mesh dips into a hollow at its centre.",
        "钴蓝色的细密网面在中央下陷。"
      ],
      "summary": [
        "How do artists judge the pressure of a mark when the surface beneath their hand disappears?",
        "当手下的画面不再有可触摸的表面，艺术家如何判断落笔的轻重？"
      ],
      "paragraphs": [
        [
          "A drawn line records only part of a gesture. I am interested in the pressure, resistance and movement that an artist feels while making that line, and in how those sensations inform the next mark.",
          "一条线只记录了动作的一部分。我关心的是，画下这条线时，艺术家感受到怎样的压力、阻力与运动，以及这些感觉如何影响下一笔。"
        ],
        [
          "My doctoral research at Winchester School of Art, University of Southampton, asks how artists describe the relationship between these sensations and their expressive intentions.",
          "我在南安普顿大学温彻斯特艺术学院的博士研究关注艺术家如何描述这些感受与表达意图之间的关系。"
        ],
        [
          "What becomes of a familiar gesture when an artist moves from a physical studio into virtual reality?",
          "从实体工作室进入虚拟现实，艺术家熟悉的创作手势会发生什么变化？"
        ],
        [
          "Consider the final moment of a stroke. A brush leaves the paper. A hand drawing in the air might pause, turn or release a controller button. What tells the artist that the stroke is finished?",
          "想象一笔结束的瞬间。毛笔离开纸面，在空中画画的手则可能停住、转向，或松开控制器的按键。艺术家凭什么判断这一笔已经结束？"
        ],
        [
          "I want to understand what artists carry across these settings, which movements they adapt and how they describe those adjustments in their own terms.",
          "我想了解艺术家在两个环境之间延续了哪些经验，调整了哪些动作，又如何用自己的语言解释这些调整。"
        ],
        [
          "Which sensations would artists want a drawing tool to give back to the hand?",
          "一支用于虚拟现实创作的画笔，应该把哪些感觉传回艺术家手中？"
        ],
        [
          "A tool might signal contact, suggest resistance or mark a change in texture. Each possibility raises a question about when feedback helps an artist make a decision.",
          "工具可以提示接触、传递阻力，或表现肌理的变化。每一种可能都引出同一个问题，反馈在什么时候能帮助艺术家作出判断？"
        ],
        [
          "I am particularly interested in moments when an artist wants less feedback. What should a tool leave open to interpretation?",
          "我尤其好奇，艺术家在什么时刻反而希望减少反馈。一件工具应该为自己的想象留下多少空间？"
        ]
      ],
      "kind": "project",
      "year": 2026,
      "media": [
        {
          "type": "image",
          "src": "assets/researcher/transition.svg",
          "alt": [
            "Two blue surfaces echo the same gesture at different scales.",
            "两片蓝色曲面以不同尺度呼应同一动作。"
          ],
          "label": [
            "From the studio to VR",
            "从工作室到虚拟现实"
          ]
        },
        {
          "type": "image",
          "src": "assets/researcher/trace.svg",
          "alt": [
            "A group of blue lines loops back across itself.",
            "一组蓝色曲线折返，彼此交叠。"
          ],
          "label": [
            "Tools for the hand",
            "手中的工具"
          ]
        }
      ]
    }
  ]
};
// Notes that Chang has approved, newest first.
// New conversations and photographs belong in drafts/ until then.
window.Chang.notes = {
  heading: ['Notebook', '随笔'],
  empty: ['In preparation.', '整理中。'],
  items: [
    {
      id: 'golden-age-of-bespoke',
      date: '2026-12-28',
      author: 'Chang Huang',
      title: ['The Golden Age of Bespoke Digital Mimicry', '数字拟态的黄金定制时代'],
      summary: ['AI is like a fine sword. It still takes a master to wield it.', 'AI 就像一把宝剑，还得高手用。'],
      paragraphs: [
        ['Since GPT-6.3 and Claude 5.6 came out, I’ve generated and developed a small app almost every day for the past three days. It made me realise that the grand ambitions we once had can all become real with the support of AI. It only comes down to whether you dare to imagine it, dare to make it, and dare to trigger the decision, right?',
         '自从 GPT-6.3 和 Claude 5.6 上线以来，我在过去 3 天几乎每天都生成、开发了一个小程序。所以我感慨，曾经的雄心壮志，都可以在 AI 的支持之下落地实现，只是你敢不敢想，敢不敢做，敢不敢 trigger the decision，对吧？'],
        ['Take my first one. In a single evening I generated the first application I’ve ever made on my own, socialsoniclab.com. It looks at how much the human body takes part in sound healing, and it’s a commercial project that grew out of that research.',
         '就像我第一个，就是 1 个晚上，生成了我人生第一个自主生成的 application，就是 socialsoniclab.com。主要做的就是在声音疗愈的范围内，人的身体产生了多少参与，是由这样子的一个科研所衍生出来的一个商业项目。'],
        ['The second I generated yesterday. It’s a project that settled out of many years of teaching, called spacexlab (www.spacexlab.cn), and it’s about children’s education. I took the modular exploration of aerospace in SpaceX and turned it into science teaching aids and knowledge, a kind of electronic LEGO-style toy and a platform for parents and children to interact.',
         '那第 2 个项目呢，就是昨天我生成的，一个长期教育沉淀下来的项目，叫 spacexlab（www.spacexlab.cn）。这个项目就是关于少儿教育的。我把 SpaceX 里模块化的、航空航天的相关探索，转化成了科学教具和知识，做成电子乐高式的这种玩具和亲子互动平台。'],
        ['Then the third, which is today’s. I generated a manager for my own research resources. It can monitor and feed back the time, frequency, depth and inner connections of the research I do each day, and it organises the related notes too. So on the third day, it actually took about an hour to generate this whole platform.',
         '那第 3 个，也就是今天，我生成了我自己的科研资源的管理器。这个管理器可以监控、反馈我每天做的科研的时间、频率、深度和内在联系，还有相关的笔记的整理。所以实际上第 3 天差不多花了 1 个小时的时间，生成了以上这样子的全套的平台。'],
        ['With this platform, I can keep a better grasp of the state of my own learning. There’s actually a lot of research showing that managing yourself while being monitored works better than relying on awareness alone.',
         '根据这个平台，我就可以更好地去把握相关的学习状态。其实是有大量的科研证明的，在监控的状态下去进行自我管理，效果比单靠意识是要好的。'],
        {quote: ['So I feel that in the future, every single person really can develop their own tools, to serve themselves.',
                 '所以我感觉，未来真的每一个人都可以去开发自己的工具，为自己服务。']},
        {heading: ['An amplifier', '放大器']},
        ['Having done these three projects, my first and most direct feeling is that, in terms of efficiency and results, AI has actually given us a chance to accelerate. But if you haven’t thought things through, it magnifies that too. It can speed you up in exactly the wrong direction. So for better or worse, it seems to be an amplifier. Of course, it also has some ability to correct itself, so at the level of basic intelligence, it does give us the possibility of analysis.',
         '这 3 个项目其实做下来，我的第一直观感受就是，在效率、效果层面，实际上给了我们一个加速的机会。但是如果你没有想好，它也会放大，就是它实际上会加速你南辕北辙的可能。所以实际上好与坏，它仿佛是一个放大器。当然，它实际上也有一个自动纠错的能力，所以对于基础的智能来讲，它其实给了我们一个分析的可能性。'],
        {heading: ['A safety net', '托底']},
        ['Take today. I met a teacher for a coffee and heard something really interesting. Students who don’t like studying will pay a ghostwriter, and they may have no idea what the assignment was even about. Ask them a question and the answer has nothing to do with it. But the students who use AI can still answer a little. That’s because AI gives them different options and helps them with the analysis, so they have taken part.',
         '就像今天，我跟一位老师约了一杯咖啡，他跟我讲了一个特别有意思的事情，就是不爱学习的同学们会花钱在外面聘枪手，但实际上他可能压根都不知道作业的内容，答非所问。但是呢，用 AI 的学生们呢，却还能回答出一点点。原因是因为 AI 会给他不同的选项，会帮他做分析，他是有参与的。'],
        ['So AI has really put a safety net under the student who hasn’t studied properly. Because AI, at least in the future, is bound to become a more mature agent, one that goes further in steadying and guiding the more vulnerable, who move a little slower, or, let’s say, the people below the “kill line” (question mark here).',
         '所以实际上，AI 真正给这个没有好好学习的学生做了一个托底。因为 AI 自身，至少未来一定会作为一个更成熟的智能体，会更进一步地去规范和引导相对缓慢的这个弱势群体，或者说“斩杀线”以下的人（此处打问号）。'],
        ['So it reveals one possible future. The worst students, or those who don’t like studying, and even people who may one day fall below the ordinary level of understanding in life, work or love, or below the kill line, may actually be the ones who benefit. I think it’s possible. But for people who want to break through, who want to pursue excellence, or who are in a state of competition, I think AI may ask more of its users.',
         '所以其实它揭示了未来的一种可能性，就是学渣，或者说不爱学习的学生，甚至将来在生活、事业、感情上相对低于普通认知水平，或低于斩杀线的人群，反而确实是福利。在我看来有可能。但是对于想突破、想追求卓越，或者是处于竞争状态下的这种群体，我觉得 AI 可能会对使用者提出更高要求。'],
        {heading: ['A sword needs a master', '宝剑还得高手用']},
        ['Let me blow my own trumpet for a moment and take my current situation as an example. My daughter was born this year. I’m very happy, of course, but there’s pressure too. At the same time, my parents are getting older. So there are greater financial needs to face, and I have no choice but to create more economic value, which means I have to hold myself to a higher standard. So AI as a mere tool for efficiency is definitely not enough.',
         '自吹自擂一下，例如我现在的状态。女儿今年出生，当然很幸福哈，但是也有压力。同时，对吧，父母年纪大了，所以其实要去面对更高的经济方面的需求，不得不去创造更多的经济价值，那就意味着我得去追求更高的标准。所以 AI 仅仅作为一个效率的工具，肯定是不够的。'],
        ['So if you want to use it better, it’s really like a fine sword. It still takes a master to wield it. How do you become a master? The little bit of real insight I’ve gained from this round of practice is this. Compared with people of the previous era, the ones who simply used the internet and searched on Baidu, you must have a stronger logical framework and body of knowledge. You also need a more rigorous, or more thorough, standard of judgement. Only then can you make better use of this instrument, this sword.',
         '所以如果为了更好地用它，它其实就像一把宝剑，还得高手用。所以如何成为高手，我认为，至少我这一轮实践下来得到的一点点真知灼见就是，相比于上一个时代的，或者说单纯用互联网的人群、用百度搜索的人群，你一定要有更强的逻辑框架和知识体系。同时，你还要有一个更严谨，或者说更周到的判断标准。这样子使用下来，你才能够更好地使用好这个器，或者是这把宝剑。'],
        ['So in the end it’s still a demand on yourself. The arrival of AI means that excellent people will need to ask more of themselves in the soft abilities, the ones you can’t see.',
         '所以实际上还是对自身的一个要求。AI 的出现，会让优秀的人在软性的、看不见的能力上面，需要有更高的要求。'],
        {heading: ['Why “digital mimicry”', '为什么叫数字拟态']},
        ['So AI is really taking on part of all the functions humans will have in the future. Or you could say it’s building a whole new division of labour together with us. That has forced me to reflect on education today. A supervisor from my postgraduate days also brought up the word “relocate”, and we ourselves are relocating too.',
         '所以实际上，AI 是参与了未来人类全部职能中的一部分，或者是说，跟人类共同构建的一个全新的分工。这个让我就不得不反思当下的教育了。我研究生时代的一位导师也提及了 relocate，包括我们自身也在 relocate。'],
        ['Why does the title of this piece say digital mimicry? Because the digital, as a tool, is really simulating a human state. It shares part of people’s work, or frees up some efficiency. But at the core, in judgement, from initiating to deciding to reviewing, I believe people have to stay in control, at least at this stage.',
         '我今天这个文章的标题，为什么叫数字拟态？是数字它作为一个工具，它其实是在模拟人的一种状态，分担人的一部分工作，或者是说解放一部分效率。但是在内核上，在判断力上，从发起到决定到审查，我认为人是要去把控的，至少在这个阶段。'],
        {heading: ['A dragon without its head', '缺了龙头']},
        ['I also believe that outstanding creation in the future can’t be separated from real situations (which is also one of the reasons I work on touch). Only in a real situation can you truly initiate a better need, ask better, more accurate and more precise questions, and come up with a deeper judgement. Otherwise AI is a dragon without its head, in a state of having no master.',
         '而且我也相信，未来卓越的创造也一定是脱离不了真实的场景的（当然，这也是为什么我要做触觉的原因之一）。因为在真实的场景里，你才能够真正地发起一个更好的需求，提出更高质量的、准确的、精准的问题，并拿出更深刻的评判。否则 AI 就是缺了龙头，对，就有一种无主的状态。'],
        ['If you don’t understand real parents and real children, if you don’t understand how they are together, AI can’t possibly help you do it well. If you don’t understand healing, if you haven’t done a great deal of research, you won’t make a good carpet either. None of this is something AI can do for you.',
         '如果你不了解真正的家长和孩子，你不了解亲子，AI 是不可能帮你做得好的。如果你不了解疗愈，你没有做过大量的科研，你的地毯也是做不好的。这些都不是 AI 能帮你做的。'],
        ['But it can be your safety net. It can find the latest research. From a few scattered words of yours, it can help you trace the heights humanity has reached before, the peak that relates to your question. But it can’t take you any higher. And if you want to achieve something, whether academic, political or especially economic, it has to be higher, because that is work that belongs to the future.',
         '但是它可以给你托底。它可以找到最新的科研成果，它可以基于你的只言片语，去帮你梳理曾经人类出现过的高度，相关的那一座高峰，但你不可能更高了。而你如果要获得不论是学术上、政治上，特别是经济上的一个成果的话，它一定是得更高的，因为它做的是未来的事情。'],
        {heading: ['The measure of human nature', '人性的尺度']},
        ['AI can anticipate the future, but it can’t grasp it precisely. And you, as the user, have to be responsible for whether your judgement of the future is right or wrong. You have to bear it.',
         'AI 它可以预判未来，但它不可能精准地把握未来。而你作为使用者，你得对未来判断的对与错负责呀，你得承担呐。'],
        ['So AI will give you part of the truth, but some of it may be judgement, or prediction. That kind of prediction is really like fortune-telling, or like all those analyses and research forecasting platforms.',
         '所以 AI 会提供给你一部分真实，但也有可能是一部分判断，或者是预判。这种预判其实就像算命的，或者就像各种分析和这种科研预测平台一样。'],
        ['So if you look at AI from this angle, then in essence, or from the standpoint of human nature, not much has changed.',
         '所以如果是从这个角度来审视 AI，那本质上，或者是说从人性的角度，依然没有多大变化。'],
        {quote: ['In the past, and even in the future, the measure of human nature is still here, and you have to hold on to it yourself.',
                 '过去甚至未来，人性的尺度依然在这里，得靠自己去把握。']},
        ['Perhaps that, at least, is my own summary.', '这也许至少是我自己的总结吧。']
      ],
      photos: [
        {
          src: 'assets/notes/one-thread.jpg',
          after: 1, size: [1774, 887],
          alt: ['Against a golden sky, one red thread becomes a sound wave above a round carpet, an orbit around a modular rocket, and a line joining points above an open book. It ends in a needle.',
                '金色天空下，一根红线在圆形地毯上方变成声波，绕着模块火箭变成轨道，又在翻开的书上方连起一个个圆点，最后穿进一枚针。'],
          caption: ['One thread, three shapes · AI illustration', '一根线，三种样子 · AI 插画']
        },
        {
          src: 'assets/notes/hx-atlas.jpg',
          after: 4, size: [1912, 1884],
          alt: ['A reading journal page in HX Atlas, with a timeline of the day’s notes, an estimate of the reading time and a bar chart of the past 14 days.',
                'HX Atlas 的阅读日历页面，上面有当天批注的时间轴、估算的阅读时长和过去 14 天的柱状图。'],
          caption: ['HX Atlas, my research manager · Demo with simulated records', 'HX Atlas，我的科研资源管理器 · 体验版，模拟记录']
        }
      ],
      reflection: {
        title: ['Who is mimicking whom?', '最后是谁在模拟谁？'],
        paragraphs: [
          ['The first half asks whether you dare. The second warns that AI can speed you up in exactly the wrong direction. The two pull against each other. The first project took an evening and the third about an hour, but research and long years of teaching were already underneath them. Daring looks to me like the last step rather than the first.',
           '前半篇问的是“敢不敢”，后半篇提醒没想好就会“加速你南辕北辙”，这两句在互相拉扯。第一个项目用了一个晚上，第三个用了一个小时，可底下早就垫着科研和长期的教学。所以在我看来，“敢”更像最后一步，不是第一步。'],
          ['I have doubts about the safety net. Being able to answer a little shows contact with the material, not that it has been learned. In an experiment with nearly a thousand high school students in Turkey, those who practised maths with a plain GPT-4 chat scored 48% better in practice. Once it was taken away, they scored 17% worse in the exam than students who had never had it. A version built with safeguards for learning largely avoided that loss. So whether AI catches a student depends on how it is designed.',
           '“托底”这一段我有保留。答得出一点，说明接触过，不等于学会了。土耳其有近千名高中生参加过一项实验，用普通 GPT-4 对话界面练数学的学生，练习成绩高出 48%。把 AI 拿走再考试，他们反而比从没用过的学生低 17%。换成专门为学习加了保护的版本，这个损失大体上就没有了。所以 AI 能不能托住一个学生，要看它怎么设计。'],
          ['Disliking study and living on the edge are also two different things. In games, the “kill line” is the point where health is so low that one blow ends it. When people use it about society, they mostly mean money and the lack of any cushion against bad luck. Help with an assignment does not supply either. The question mark in the text is in the right place.',
           '另外，不爱学习和生活脆弱是两回事。“斩杀线”在游戏里指血量低到一击就倒，用到社会上，说的多半是缺钱、扛不住意外。这些靠 AI 讲解作业补不上。正文在这里打了个问号，我觉得打得对。'],
          ['“It can’t take you any higher” may be too absolute. AI has already predicted the structures of many proteins that no laboratory had measured. Whether that counts as higher can be argued. The line about responsibility seems to me the stronger one. Someone has to answer for the result, and that cannot be handed over.',
           '“你不可能更高了”也许说得绝对了些。AI 已经预测出许多实验室从没测定过的蛋白质结构，这算不算更高，可以争论。在我看来，更站得住的是讲承担的那一句。结果总要有人负责，这件事交不出去。'],
          ['At the foot of the HX Atlas page is a small line. It says that the estimate misses silent reading, and that the span from first to last record is not time spent in focus. I like that honesty. The tool can count annotations, but not the moment something becomes clear. The research on monitoring says it helps to watch your progress towards a goal. It does not say how to measure depth. Suppose that in three months you add a few extra notes to make the bars taller. Is the digital simulating you by then, or are you simulating the digital?',
           'HX Atlas 页面底下有一行小字，说估算会漏掉静读，首末跨度也不等于专注时长。我喜欢这份诚实。它数得出批注，数不出想通的那一刻。关于自我监测的研究说的是，盯着目标的进度有用，并没有说深度该怎么量。假如三个月后，你为了让柱子高一点，多写了几条批注，那时候是数字在模拟你，还是你在模拟数字？']
        ]
      },
      reading: {
        title: ['Projects and further reading', '项目与延伸阅读'],
        links: [
          {
            title: ['Soundscape Carpet', '声景地毯'],
            url: 'https://socialsoniclab.com/',
            description: ['The first project. Walk across a carpet and hear streams, wind and birdsong.', '第一个项目。在地毯上走，走到哪里，就听见哪里的溪流、风声和鸟鸣。']
          },
          {
            title: 'spacexlab',
            url: 'https://www.spacexlab.cn/',
            description: ['The second project, a family space expedition in eight chapters and nineteen experiments. An independent project with no affiliation with SpaceX.',
                           '第二个项目，八个章节、十九个实验的亲子太空探索。独立项目，与 SpaceX 公司没有关联。']
          },
          {
            title: 'Does Monitoring Goal Progress Promote Goal Attainment?',
            url: 'https://eprints.whiterose.ac.uk/id/eprint/91437/',
            description: ['Harkin and colleagues, *Psychological Bulletin*, 2016. A review of 138 experiments on monitoring your own progress.',
                           'Harkin 等人，《心理学公报》，2016 年。汇总了 138 项实验，看监测自己的进度有没有用，英文。']
          },
          {
            title: 'Without Guardrails, Generative AI Can Harm Education',
            url: 'https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education/',
            description: ['Knowledge at Wharton on the maths experiment in Turkey, published in *PNAS* in 2025.', '沃顿商学院对土耳其那项数学实验的介绍，论文 2025 年发表于《美国国家科学院院刊》，英文。']
          },
          {
            title: ['The kill line', '斩杀线'],
            url: 'https://mzh.moegirl.org.cn/%E6%96%A9%E6%9D%80%E7%BA%BF',
            description: ['Where the gaming term comes from and how its meaning spread. In Chinese.', '萌娘百科条目，讲这个游戏术语的来历和后来的用法。']
          }
        ]
      }
    },
    {
      id: 'the-matrix-again',
      date: '2026-12-26',
      author: 'Chang Huang',
      title: ['The Matrix, Twenty Years Later', '20年后的黑客帝国'],
      summary: ['AI as the compound interest on everything human intelligence has achieved.', 'AI 的存在，是人类所有智慧成果的复利效应。'],
      paragraphs: [
        ['At the tail end of 2026, I watched *The Matrix* once again. What struck me is that, more than twenty years ago, the film was already stressing that AI had stolen control from humanity, and that human life might be confined to a space held hostage by AI, seeking nothing more than the pleasures of the senses.',
         '今天站在 2026 年的尾巴上，又一次看了《黑客帝国》。我感觉，这部电影在 20 多年前就已经强调了，人类被 AI 窃取了控制权，人类的生命可能被局限在 AI 所挟制的空间中，寻求感官乐趣而已。'],
        ['But the film had already answered the question of what the senses are. They may be nothing more than a kind of neural signal, an instruction from the brain.',
         '但电影其实已经回答了感官是什么。感官可能就是大脑的一种神经信号指令而已。'],
        ['Of course, we’re all now trying to strengthen our own abilities by developing tools. Our ability to innovate, to transform things, to compete, right? But when it comes to ethical review, I suddenly realised today that the phrase “for human good” isn’t empty. It’s real. Just as in *The Matrix*, humanity will eventually be swallowed up by the illusions it has built for itself.',
         '当然，我们现在都在追求通过开发工具来强化自身的能力，创新能力、改造能力，还有竞争力，对吧？但是说到道德审查，我今天突然发现，for human good 这种说法不是虚的，是真实的。就像《黑客帝国》这部电影里，人类终究会被自己所营造的虚幻所吞噬。'],
        ['That’s how it feels to watch this film again after twenty years. As a teenager, I saw *The Matrix* more as a dreamlike act of imagination. Now, to my own surprise, I can really feel that AI surpassing the intelligence of all humankind is already inevitable.',
         '这是我 20 年之后再看这部电影的感受。十几岁的时候，感觉《黑客帝国》更多的是一种梦幻般的想象，而现在，我竟然真实地感受到，AI 的智力超越全人类，已经是一种必然了。'],
        ['Because I think AI exists as a kind of compound interest on everything human intelligence has ever achieved, and we humans can’t keep up. It’s like principal and profit. The profit is already many, many times the principal, magnified by leverage.',
         '因为我觉得，AI 的存在是人类所有智慧成果的一种复利效应，而人类自身是跟不上的。就像本金和利润，利润已经超过本金很多很多倍了，被杠杆放大了。'],
        ['So I think we should re-examine everything. Because AI exists, we look again at the value of life, the value of growth, the meaning of existence, and so on.',
         '所以我觉得，我们应该重新审视所有的东西。因为 AI 的存在，我们要重新审视生命的价值、成长的价值、存在的意义等等。'],
        {heading: ['Bodhisattvas fear causes', '菩萨畏因，众生畏果'], book: ['The Matrix Reloaded · 2003', '《黑客帝国 2：重装上阵》 · The Matrix Reloaded · 2003']},
        ['“You didn’t come here to make the choice. You’ve already made it. You’re here to try to understand why you made it.” That’s what the Oracle says in *The Matrix Reloaded* to Neo, the hero, the saviour the films call The One.',
         '“You didn’t come here to make the choice. You’ve already made it. You’re here to try to understand why you made it.” 你来这里不是为了做选择，你早就选好了。你来，是想弄明白自己为什么这样选。这句话，就是先知在《黑客帝国 2：重装上阵》里，对主角 Neo，也就是电影里所称呼的救世主 The One 说的。'],
        ['When I heard that line, what I felt most was, isn’t that just how it is? The circumstances each of us is in are already the result of decisions we once made. It’s like the Buddhist saying, “Bodhisattvas fear causes, ordinary beings fear effects.”',
         '其实当时听到这句话，我最大的感受就是，何尝不是呢？每个人所处的环境，已经是他曾经做过的决定的结果。就像佛教里有一句话，叫“菩萨畏因，众生畏果”。'],
        ['So my main point is this. Whether we’re planning or designing, perhaps we should stop to consider that our subconscious may hold many decisions we don’t know about. And perhaps it’s only through reading and learning that you find those who came before have already given you the answer.',
         '所以其实我想说的重点是，不论是我们做规划、做设计，也许都应该去考虑一下，我们潜意识里可能还有很多决断是我们不知道的。也许也只有在阅读、学习的过程之中，才会发现，前人已经给了你答案。'],
        {heading: ['Not touch for touch’s sake', '不是为了触觉而触觉']},
        ['There’s something else I want to say. Thinking about the research I’m doing on touch, I found this film gave me an interesting insight too. Most of the time, nearly everything we have really is built on vision. But this film goes beyond vision itself. It’s about neural signals. And only your own conviction, by which I mean looking inwards, knowing yourself and firmly believing in yourself, can truly free you from the limits the outside world may place on you.',
         '另外我还想说，结合我目前在做的触觉研究，这部电影也给了我一个很有意思的启示。我们所有的东西，绝大部分情况下确实是以视觉作为基础的，但是这部电影其实超出了视觉本身，它讲的是一种神经信号。而只有自身的信念，也就是内视，对自己的认知，对自身坚定的认可，才能够真正超脱于外界可能给你的局限。'],
        ['So the way I see it, the film can also give me some guidance right now. I’m not working on touch for touch’s sake. I still need to think firmly, clearly and on a large scale about what inspiration this offers the broader field, what contribution it makes, and even what impact it might have. If I limit myself to helping artists make an artistic expression, I may end up missing much of the other scenery.',
         '所以在我看来，它也能够给现在的我一种指导。我并不是为了触觉而触觉，还是要坚定、清晰、宏观地去思考，这对于 broader field 有什么样的 inspiration，有什么样的 contribution，甚至会产生什么样的 impact。如果我只局限在帮助艺术家去做艺术化的表达，有可能反而忽略了更多别的风景。'],
        ['Like today, when I came across psychophysics, research on fabrication and on tactile materials. I also saw that many people have already done what I wanted to do. If anything, they’ve pushed me to really think about things that lie further in the future, that last longer and have more universal value.',
         '就像今天，我看到了 psychophysics，也就是心理物理学，关于 fabrication、关于触觉材料的研究。我还看到，已经有很多人完成了我想做的，他们反而激发了我，真的得去思考更未来、更长远、更有普世价值的东西。'],
        ['So whether you’re doing research or making creative work, in the end you still have to long for truth, goodness and beauty. They may sound terribly unreal, but their value is very real. It’s just that we need a rigorous, scientific methodology to support them, and that’s what I’m in the middle of learning. So next, I must settle down, digest all this and put it into practice.',
         '所以不论是做科研还是做创作，最终还是要向往真善美的。虽然这些听起来特别虚妄，但是它确实有真真实实的价值，只不过我们要以非常严谨而科学的方法论去做支撑，而这也是我现在正在学的过程。所以接下来一定要沉下心，把这些东西消化落实。'],
        {quote: ['What the future puts in front of us isn’t really resources or knowledge. It’s whether you can truly, independently, take charge of each of your days.',
                 '实际上，未来摆在我们面前的不是资源和知识，而是你能不能真正独立地掌控自己的每一天。']},
        {heading: ['Smith the gatekeeper', '守门人史密斯']},
        ['I mentioned the Oracle earlier. There’s one more character I’d very much like to bring up, and that’s Smith. To me, it’s Smith who really stands for another human trait, or a state of mind.',
         '前面说到了先知，其实另外还有一个角色，我是非常想提及的，那就是史密斯（Smith）。我认为，他其实才真正代表着另外一种人类的特质，或者说是心理状态。'],
        ['The first film had already brought up something that, twenty years later, is an important part of ethics review at major universities in Europe and America. The gatekeeper. In the film, Morpheus says that agents like Smith are the gatekeepers of the Matrix. The word isn’t good or bad in itself. In practice, though, he’s someone who holds a great deal of power.',
         '其实在第一部里面，就已经提及了 20 年后欧美主流大学伦理审查里的一个重要环节，gatekeeper，也就是守门人。墨菲斯在电影里说，史密斯这样的特工，就是矩阵的 gatekeeper。这个词其实并没有褒义和贬义，但实际上，他是一个非常具有权柄的人。'],
        ['In the films he’s a supervisor, a monitor, and even a kind of virus himself. Isn’t antivirus software just another kind of virus? So he’s a double-edged sword. Once he has a mind of his own and can think independently, he too wants to break free and take control, right? And yet what he’s actually doing is limiting human freedom.',
         '他在电影里面是监督者、监控者，甚至他自身也是一种病毒。杀毒软件难道不也是另外一种病毒吗？所以他其实是一把双刃剑。他自己具备所谓的灵智、独立思考之后，也想超脱出来，想获得控制权，对吗？但是实际上，他又是在限制人类的自由。'],
        ['As I see it, if you carry this over to real life, people like Smith also stand for a certain psychology. I wouldn’t call him a bad person. But in a real workplace, I think he may be a parasite, a parasitic beast. So could it be that he’s the true symbol of human degradation at its most extreme? A self-protection mechanism that grows out of people losing their abilities, and the will to think for themselves, because of AI? And this force may even stifle and suppress those who are naturally free-spirited or creative.',
         '在我看来，反射到真实的生命里，史密斯这一类也代表了一种心理。我不会称他为一种坏人，但是在真实生活的职场上面，我认为他可能是一种寄生者、寄生兽。所以，他会不会才真正象征着人类极致的 degradation，退化？因为 AI 而退化了能力，退化了思考的主动性，之后衍生出来的一种自我保护机制呢？反而，这种 force 甚至会扼杀和压制那些 naturally 就有自由解放的天性，或者是有创造力的人类。'],
        ['And isn’t Neo, in turn, a spokesperson for self-determination theory and for theories of creativity? Of course, a theory here is also a way of thinking, a kind of initiative, of personal agency.',
         'Neo 又何尝不是自我决定理论和创造力相关理论的代言人呢？当然，理论在这里也是一种思想，一种主动性，一种自我能动性。'],
        {heading: ['How do we face AI?', '如何面对 AI']},
        ['So, having written this far, thought this far and talked this far, what I really want to talk about is how we face AI today. How do we benefit from it, from its efficiency, its wealth of information and the precision of its statistics? At the same time, as it develops, we’re very likely to see more and more problems of body and mind. I think the odds of that are certain to soar.',
         '所以其实整篇文章写到这儿，想到这儿，说到这儿，我更想说的还是我们当今如何面对 AI。如何既 benefit from it，受益于它的效率，受益于它的信息情报的发达，受益于它统计结果的精准，但同时呢，我们又极有可能会随着它的发展，身心问题频出，这个概率，我认为一定会飙升。'],
        ['So in the future, how to better expand and strengthen our own mental power may be at the core of it all, along with the thinking, the creativity and even the physical support that grow out of it.',
         '所以未来，如何更好地去扩展或者是强大自身的这种精神力，也许会是一个核心，包括它衍生出来的思维、创造，甚至是物理层面的支撑。'],
        ['Nobody wants to turn into a giant baby, right? That reminds me of another book, Wu Zhihong’s *Nation of Giant Infants*. So all of these things connect, even the famous Japanese manga and anime *Parasyte*. As for the connections and extensions, I’ll leave those to you, the person who may be reading this now.',
         '谁都不想变成巨婴吧？这让我又想起了一本书，武志红的《巨婴国》。所以这几件事都连接起来了，甚至还有日本著名的动漫《寄生兽》。这方面的连接和延展，就交给可能正在阅读的你吧。']
      ],
      photos: [
        {
          src: 'assets/notes/code-rain.jpg',
          after: 1, size: [1774, 887],
          alt: ['Greek columns, each taller than the last, stand on a chequered floor. The tallest breaks up into falling green code. A small gold column stands before the sun, and a red and a blue pill lie in front.',
                '棋盘格地面上，希腊柱一根比一根高，最高的一根碎成绿色的代码雨。最小的金色柱子立在太阳前，近处有一红一蓝两粒药丸。'],
          caption: ['Code rain · AI illustration', '代码雨 · AI 插画']
        },
        {
          src: 'assets/notes/matrix-poster.jpg',
          after: 3, size: [760, 1000], small: true,
          alt: ['Poster for The Matrix, four figures in dark clothes and sunglasses against green falling code.',
                '《黑客帝国》海报，四个戴墨镜、穿深色衣服的人站在绿色的代码雨前。'],
          caption: ['Poster for The Matrix (1999). Rights belong to the film’s owners.', '《黑客帝国》（1999）电影海报，版权归片方所有']
        },
        {
          src: 'assets/notes/matrix-birth-of-ai.jpg',
          after: 5, size: [1440, 1920],
          alt: ['Three subtitled stills. Morpheus, in a red leather chair, tells Neo that in the early 21st century all of mankind celebrated the birth of A.I.',
                '三格带字幕的剧照。墨菲斯坐在红色皮椅上告诉尼奥，21 世纪早期，全人类一起庆祝 A.I. 的诞生。'],
          caption: ['Stills from The Matrix (1999). Rights belong to the film’s owners.', '《黑客帝国》（1999）剧照，版权归片方所有']
        },
        {
          src: 'assets/notes/matrix-oracle.jpg',
          after: 8, size: [1206, 1334],
          alt: ['A subtitled still. On a park bench the Oracle offers Neo a red candy, and they talk about whether he still has a choice.',
                '带字幕的剧照。先知坐在长椅上递给尼奥一颗红色的糖，两人谈起他还有没有选择。'],
          caption: ['Still from The Matrix Reloaded (2003). Rights belong to the film’s owners.', '《黑客帝国 2：重装上阵》（2003）剧照，版权归片方所有']
        },
        {
          src: 'assets/notes/matrix-spoon.jpg',
          after: 12, size: [1195, 2350],
          alt: ['Four subtitled stills. Neo studies a spoon while a boy in a robe tells him that there is no spoon, and that only he himself bends.',
                '四格带字幕的剧照。尼奥端详一把汤匙，披着长袍的男孩告诉他，汤匙不存在，改变的是他自己。'],
          caption: ['Stills from The Matrix (1999). Rights belong to the film’s owners.', '《黑客帝国》（1999）剧照，版权归片方所有']
        },
        {
          src: 'assets/notes/matrix-smiths.jpg',
          after: 20, size: [1206, 676],
          alt: ['Rows of identical Agent Smiths in black suits and sunglasses stand in the rain.', '一排排一模一样的史密斯，穿黑西装、戴墨镜，站在雨里。'],
          caption: ['Still from The Matrix Revolutions (2003). Rights belong to the film’s owners.', '《黑客帝国 3：矩阵革命》（2003）剧照，版权归片方所有']
        },
        {
          src: 'assets/notes/matrix-smith-shirt.jpg',
          after: 21, size: [430, 640], small: true,
          alt: ['Agent Smith printed on a black T-shirt, with his line about mammals below.', '印在黑色 T 恤上的史密斯，下面是他那段关于哺乳动物的台词。'],
          caption: ['Smith on a T-shirt. Every mammal finds a balance with its surroundings, he says, but humans do not.', 'T 恤上的史密斯。他说，每一种哺乳动物都会和周围的环境保持平衡，人类却不会。']
        }
      ],
      reflection: {
        title: ['Who is in control?', '控制权在谁手里？'],
        paragraphs: [
          ['The piece opens with AI stealing control and ends by asking whether you can take charge of your own days. I read both as the same question. In the film, people built the machines and the machines built the illusion. Perhaps control slips away earlier than the illusion, at the moment we hand over our decisions.',
           '开头说 AI 窃取了控制权，结尾问能不能掌控自己的每一天，我觉得问的是同一件事。影片里，人造出了机器，虚幻是机器造的。控制权也许丢得比虚幻更早，就在人把决定交出去的那一刻。'],
          ['I see two things differently. “Inevitable” seems too soon to me. AI already beats people at many tasks, but whether it will surpass all of humankind in every respect is still disputed. And conviction can mislead us just as the senses can. The later line about rigorous, scientific methods seems to me the stronger safeguard.',
           '有两处我的看法不同。“必然”说得早了些。AI 在不少任务上已经胜过人，但会不会在所有方面超越全人类，仍有争论。另外，感官会骗人，信念也会。后面讲的严谨而科学的方法论，在我看来更靠得住。'],
          ['The Oracle’s line adds another problem. If the choice has already been made, what is left for us to control? “Bodhisattvas fear causes” offers one answer. Every decision today is a cause of what comes later, so the time for care is when we decide. Still, our circumstances are not all of our own choosing. Birth, luck and other people’s decisions are part of them too.',
           '先知那句话又添了一个难题。如果选择早就做好了，人还能掌控什么？“菩萨畏因”给了一个回答。今天的每个决定都是以后的因，所以谨慎要放在做决定的时候。不过环境也不全是自己选出来的，出身、运气和别人的决定都算在里面。'],
          ['In the first film Smith compares humankind to a virus. In the sequels, he is the one who keeps copying himself. That turn suits the parasite metaphor, and it also suggests looking for the Smith in ourselves first. I would add that a gatekeeper in ethics review is often there to protect people, so what matters is whether the gatekeeper can be questioned too. And there is not yet enough evidence to say that problems of body and mind are certain to soar.',
           '史密斯在第一部里把人类比作病毒，到了续集，不断复制的却是他自己。这一转很配“寄生”的比喻，也提醒我们先看看自己身上有没有史密斯。我想补充一点，伦理审查里的 gatekeeper 常常也在保护人，所以要看守门的人自己能不能被质疑。至于身心问题“一定会飙升”，目前的证据还不够下定论。'],
          ['Psychophysics studies how physical stimuli relate to what we feel. In the film, Cypher knows his steak isn’t real and still asks to go back into the Matrix. If touch could be simulated that well, would research on touch bring people closer to reality, or make the illusion more comfortable?',
           '心理物理学研究的，正是物理刺激和主观感受之间的关系。电影里的塞弗明知牛排是假的，还是要求回到虚拟世界。假如触觉也能模拟得这么逼真，触觉研究会让人更靠近真实，还是让虚幻变得更舒服？']
        ]
      },
      reading: {
        title: ['Further reading', '延伸阅读'],
        links: [
          {
            title: 'The Experience Machine',
            url: 'https://iep.utm.edu/experience-machine/',
            description: ['Robert Nozick’s thought experiment asks whether we would plug into a machine that gives us any experience we want. Internet Encyclopedia of Philosophy.',
                           '哲学家罗伯特·诺齐克的“体验机”思想实验。如果一台机器能给你任何想要的体验，你愿意接上去吗？《互联网哲学百科全书》条目，英文。']
          },
          {
            title: 'The Matrix Reloaded',
            url: 'https://en.wikiquote.org/wiki/The_Matrix_Reloaded',
            description: ['The full exchange between Neo and the Oracle, on Wikiquote.', '尼奥和先知这段对话的完整台词，维基语录，英文。']
          },
          {
            title: ['Bodhisattvas fear causes', '菩萨畏因'],
            url: 'https://www.drbachinese.org/online_reading_simplified/dharma_talks/kaishrlu-6/volume6-ce-02.htm',
            description: ['A talk that explains the saying, from the Dharma Realm Buddhist Association. In Chinese.', '法界佛教总会收录的开示，解释菩萨为什么畏因，众生为什么畏果。']
          },
          {
            title: 'Psychophysics',
            url: 'https://en.wikipedia.org/wiki/Psychophysics',
            description: ['An overview of how physical stimuli relate to the sensations they produce.',
                           '维基百科条目，讲物理刺激与它引起的感觉之间的关系，英文。']
          },
          {
            title: ['Self-determination theory', '自我决定理论'],
            url: 'https://en.wikipedia.org/wiki/Self-determination_theory',
            description: ['An overview of the theory of motivation and the choices people make on their own.', '维基百科条目，讲人的动机和自主选择，英文。']
          },
          {
            title: ['Parasyte', '寄生兽'],
            url: 'https://en.wikipedia.org/wiki/Parasyte',
            description: ['About the manga by Hitoshi Iwaaki and its adaptations.', '维基百科条目，介绍岩明均的漫画和改编作品，英文。']
          }
        ]
      }
    },
    {
      id: 'three-books',
      date: '2026-12-25',
      author: 'Chang Huang',
      location: 'Winchester',
      title: ['Three Books from the Past Ten Years', '10年以来的3本书'],
      summary: ['McLuhan, Merleau-Ponty and the handbook from Delft.', '麦克卢汉、梅洛-庞蒂，还有代尔夫特的那本工具书。'],
      paragraphs: [
        ['It’s Christmas Day, 2026, and I’m writing the first note for my website. I wanted to start with three books that have had quite an influence on me.',
         '今天想发我个人网站的首篇 Notes，刚好是 2026 年圣诞节。其实首篇我最想谈谈的是三本书，因为这三本书对我的影响还挺大的。'],
        {heading: ['01 Marshall McLuhan', '01　麦克卢汉'], book: 'Marshall McLuhan & Quentin Fiore · The Medium Is the Massage · 1967'},
        ['The first person who comes to mind, naturally, is Marshall McLuhan. And then there’s that line of his, “The medium is the message.”',
         '第一个想到的，自然而然就是麦克卢汉。还有他的那句话，“The medium is the message.” 媒介即讯息。'],
        ['How do I put it? What I took from this book was a way of looking at art and design through communication studies, or more broadly, the humanities and social sciences, especially sociology. To me, art and design are both a message we send out into the world and a medium for doing so.',
         '怎么说呢，这本书给我最大的一个认知，就是让我从传播学的角度，或者说从人文社科，尤其是社会学的角度，来看待艺术与设计。因为我觉得，艺术设计本身也是传递给世界的一种信息、一种媒介。'],
        ['So I think there’s more to it than an artist expressing themselves. The way I see it, an artist’s expression is personal. I’m not saying there’s anything wrong with that. But for someone unfamiliar with it, there’s a bit of a barrier. That’s the polite way of putting it. To be blunt, we can get a little set in our ways.',
         '所以我觉得它并不单是艺术家的表达。艺术家的表达，其实在我看来是个人的，没有说它不好。相对而言，对于不熟悉它的人来说，它多少有一些门槛。当然，这是好听的说法。说难听点，也会有些固步自封。'],
        ['But if you approach making art as a form of communication, you keep asking yourself, how will people understand this work? What might it open up for them? Of course, art itself has been moving in that direction too. Contemporary art puts a lot of emphasis on the audience taking part, doesn’t it?',
         '但如果从传播学的角度去做艺术，艺术家时时刻刻都会去想，社会怎么理解这件作品？它能给人什么启迪？当然，艺术本身也在往这个方面发展。所谓当代艺术，本身也在强调观众的参与，对吧？'],
        ['That’s quite a change from some of the oil paintings of the last century. They served the rich and powerful, sometimes simply as a visual record, a decoration or a sign of luxury.',
         '这跟上个世纪有些油画就不太一样了。那些画为达官贵人服务，甚至纯粹用来记录影像、做装饰，作为奢华的一种象征。'],
        ['So what I care about is what art does, its social function, and how its human value can reach and benefit everyone. I’d even call that its “sense of design”. I think it was this conviction that gradually drew me towards becoming a designer.',
         '所以，我在意的其实是艺术的这种功能性，这种社科功能性和这种人文普惠。我甚至会把这定义为艺术的“设计感”。我觉得，正是从这个价值观出发，我才慢慢开始转向做设计师。'],
        {heading: ['02 Maurice Merleau-Ponty', '02　梅洛-庞蒂'], book: ['The World of Perception', '《知觉的世界》 · The World of Perception']},
        ['Speaking of becoming a designer, I think most of us born in the ’90s who went into design in China were influenced by *The Design of Everyday Things* in one way or another. For me, though, that book was a side branch.',
         '说到设计，我觉得至少在中国，我们这一代 90 后设计师，多少都受到了《设计心理学》的影响吧。但其实对我来说，《设计心理学》是一个旁支。'],
        ['One of the concepts in *The Design of Everyday Things* is affordance, a term coined by the ecological psychologist James J. Gibson. I also see close connections with phenomenology and psychophysics. It was in that second phase, around the time I went abroad, that I started paying attention to affordances.',
         '《设计心理学》里有个概念叫可供性（affordance），最早由生态心理学家詹姆斯·吉布森（J. J. Gibson）提出。而可供性呢，我觉得它跟现象学、心理物理学这两个学科都有很深的联系。在第二个阶段，也就是差不多在我出国之后吧，我就开始关注可供性了。'],
        ['It’s quite something, isn’t it, how many philosophers, psychologists, aestheticians and theorists came out of Europe and America in the mid to late twentieth century.',
         '其实很感慨哈，上个世纪中后期，欧美出了太多的哲学家、心理学家、美学家、理论家。'],
        ['That influence was there in the background. So my second choice isn’t *The Design of Everyday Things* after all. In those years I kept coming back to a book by the French phenomenologist Maurice Merleau-Ponty, *The World of Perception*. Both that book and McLuhan’s had a huge influence on me.',
         '当然，这个影响其实是隐性的。第二本书反而不是《设计心理学》。第二本对我影响特别大的，是法国现象学大师梅洛-庞蒂的《知觉的世界》。那几年我一直在看这本书。它和上一本麦克卢汉的书，我觉得对我影响都很大。'],
        ['Later, as I got more interested in design, two things caught my attention. One was psychology, looking inwards, searching within. The other was looking outwards at the influence of our surroundings. So the second book was about how to understand this world we perceive.',
         '后来慢慢转向设计，我就开始关注两件事。一个是往内走、内求的心理学，一个就是往外看，关注环境的影响。所以第二本书，就是看如何去理解这个感知的世界。'],
        ['And when you look inwards, that voice inside you matters too. That second book was really, really, really important to me.',
         '当然，往内求，内心的这种声音也很重要，对吧？我觉得第二本书是蛮、蛮、蛮重要的。'],
        {heading: ['03 The handbook from Delft', '03　代尔夫特的那本工具书']},
        ['The third book was much more technical. It was a handbook, actually, and it had a huge influence on me. This one had little to do with values. I think it was a textbook from Delft University of Technology. Was it called *Design Methodology* or something like that?',
         '第三本书相对而言就非常偏技术了。其实是一本工具书，对我影响甚大。这回就无关乎价值观了。应该是荷兰代尔夫特理工大学的一本教科书吧。叫那个……《设计方法论》还是什么？'],
        ['That book was where I finally found a knife, a knife and fork. It showed me how to digest all this.',
         '那本书让我真正找到了刀子，找到了刀叉，让我知道怎么把这些东西吃下去。'],
        {quote: ['Or maybe it was a torch to help me find my way. Just because you have a light inside you doesn’t mean you can find the lighthouse.',
                 '或者说，是一盏探路灯吧。你心中有光，不代表你能找到那个灯塔。']},
        ['On a practical level, that book made me realise how many ways there are to take something apart, like Cook Ding carving up an ox. Right?',
         '在技术层面，这本书真正让我知道，哦，这个世界上有这么多“庖丁解牛”的方法。Right？'],
        ['It was only later that I realised all three were introductory books. During my master’s and PhD, I began to see just how many different methodologies there were.',
         '当然，这三本书，后来我才发现，其实都是初级的。到了硕博阶段，我才知道，原来这个世界上还有各种不同的方法论。'],
        ['I just wanted to take a moment to say that, in fifteen years of studying, these are the three books that have had the biggest influence on me.',
         '我只想感慨一下，过去十五年的学习里，其实这三本书是对我影响最大的。'],
        {heading: ['Hand, heart, head', '手、心、脑']},
        ['So gradually I came up with a theory of my own, I suppose. Hand, heart, head. The three of them together. Make. Be a maker, right?',
         '所以后来我就逐渐形成了自己的一套理论吧，就是手、心、脑，三合一。Make，就 be a maker，对吧？'],
        ['And the words I put alongside hand, heart and head are *idea*, *fact* and *concept*.',
         '手、心、脑对应的，我觉得就是 idea 和 fact，还有 concept，对吧？'],
        ['An *idea*, for me, is a good thought, something worth saying.', '*idea* 其实更多的就是有一个好的点子、好的内容。'],
        ['*Fact* is about what’s objectively there. You have to see things as they are. Whether you’re making art or doing design, if you lose touch with reality, with the soil you’re rooted in, you won’t get very far.',
         '*fact* 对应的就是客观事实。你要如实观照。不论是搞艺术还是搞设计，你脱离了真实，脱离了土壤，其实你是走不远的。'],
        ['Then there’s *concept*. You need your own sense of what you value. All the work you do in art and design, in literature and creative practice, is there to guide.',
         '然后再就是 *concept*，你要有自己的价值取向。因为你做所有的艺术与设计、文学与创作，都是为了去引导。'],
        ['You’re a searchlight, you’re a navigator, you’re a compass, right? So you have to guide. You really can’t do that without a concept.',
         '你是探照灯，你是导航器，你是指南针，对吧？所以你得去引导。你没有这个 concept，其实是不可能的。'],
        ['So it’s two triangles put together to form a six-pointed star.', '所以，是两个三角形拼成的一个六芒星。'],
        ['And gradually, I suppose, that six-pointed star became a system of my own for teaching, creating and communicating.',
         '慢慢地，这个六芒星就成了我自己的一套教学、创作，或者说交流的体系吧。']
      ],
      photos: [
        {
          src: 'assets/notes/lighthouse.jpg',
          after: 1, size: [1774, 887],
          alt: ['Pages turn into waves beneath a lighthouse beam.', '书页化作海浪，远处的灯塔投来一束橙光。'],
          caption: ['Finding the way · AI illustration', '探路灯 · AI 插画']
        },
        {
          src: ['assets/notes/hand-heart-head-en.svg', 'assets/notes/hand-heart-head-zh.svg'],
          after: 30, size: [360, 355], small: true,
          alt: ['Two overlapping triangles', '两个三角形叠成六芒星'],
          caption: ['Sketch 01 / Hand, heart, head', '草图 01 / 手、心、脑']
        }
      ],
      reflection: {
        title: ['Who gets to turn the beam?', '谁来转动那束光？'],
        paragraphs: [
          ['What stayed with me in the third section was the torch. By the time I reached the six-pointed star, the light had shifted. At first, someone is looking for a way forward, borrowing a little light from a book to find a lighthouse. Then, talking about *concept*, the author says, “You’re a searchlight.”',
           '我读到第三本书时，记住了“探路灯”。读到六芒星，才发现灯换了位置。前面是一个人在找路，想借一本书看清远处的灯塔。后面讲到 concept，作者说，“你是探照灯”。'],
          ['That leaves me with a question. Early on, the author cares deeply about the audience taking part. By the end, the artist has a responsibility to guide. Suppose someone in an interactive exhibition turns the beam towards a place the artist never meant to illuminate. Would the artist be willing to follow them and take a look?',
           '这里我想追问一句。开头谈艺术，作者很在意观众的参与。到了结尾，创作者又得去引导。假如在一件互动作品里，观众把那束光转向了作者没打算照亮的地方，作者愿不愿意跟过去看一眼？']
        ]
      },
      reading: {
        title: ['Books and side paths', '书和旁支'],
        links: [
          {
            title: 'The Medium Is the Massage',
            url: 'https://books.google.com/books/about/The_Medium_is_the_Massage.html?id=TX62zwEACAAJ',
            description: ['The 1967 edition by Marshall McLuhan and Quentin Fiore. The title uses *Massage*.',
                          '1967 年版书目。麦克卢汉与昆廷·菲奥里合著，书名用的是 *Massage*。']
          },
          {
            title: 'The Medium Is the Message',
            url: 'https://web.mit.edu/allanmc/www/mcluhan.mediummessage.pdf',
            description: ['Chapter one of *Understanding Media* (1964). The phrase uses *Message*. PDF hosted by MIT.',
                          '《理解媒介》（1964）第一章。那句“媒介即讯息”用的是 *Message*。MIT 收录的英文原文，PDF。']
          },
          {
            title: 'The World of Perception',
            url: 'https://books.google.com/books/about/The_World_of_Perception.html?id=oZF_AgAAQBAJ',
            description: ['The book grew out of seven talks Merleau-Ponty gave on French radio in 1948.',
                          '《知觉的世界》源自梅洛-庞蒂 1948 年在法国电台做的七次讲座。']
          },
          {
            title: 'Affordances and Design',
            url: 'https://jnd.org/affordances-and-design/',
            description: ['Don Norman revisits Gibson’s idea of affordance and asks how what we can do differs from what we perceive we can do.',
                          '唐·诺曼回顾吉布森提出的可供性，讨论“能做什么”和“看得出能做什么”之间的区别。']
          },
          {
            title: 'Delft Design Guide',
            url: 'https://research.tudelft.nl/en/publications/delft-design-guide-design-strategies-and-methods/',
            description: ['*A possible match for the third book.* TU Delft’s record for its 2013 guide to design strategies and methods. The exact book remains unconfirmed.',
                          '第三本书的候选书目　代尔夫特理工大学收录的 2013 年版设计方法指南，尚不能确定是否为文中那一本。']
          }
        ]
      }
    },
    {
      id: 'technology-in-design-education',
      date: '2026-12-25',
      author: 'Chang Huang',
      title: ['Thinking about Technology in Design Education', '设计教育的技术思考'],
      summary: ['Technology is an extension of the human body.', '技术本身是人的身体的一种延展、伸展。'],
      paragraphs: [
        ['On bringing technology into education, I think technology itself is a kind of extension, a stretching out, of the human body. It’s part of the body, right? So I think technology is still very necessary. But more than that, what we really need to evaluate is whether the technology people develop can truly become hands and feet, and grow out from there to do things as naturally as an arm moves its own fingers, right?',
         '关于教育的技术化思考，我觉得技术本身是人的身体的一种延展、伸展，是 part of the body，对吧？所以我觉得技术还是非常有必要的。但更多的，其实是要去评估人开发的技术，是否真的能变成手和脚，衍生出来去做一些如臂使指的事情，right？']
      ],
      reflection: {
        title: ['Is it still a hand if it decides for itself?', '会自己拿主意的，还算手吗？'],
        paragraphs: [
          ['This passage doesn’t stop at whether to use technology. It asks whether the technology has grown onto the body. But hands and feet don’t make up their own minds, and AI does. McLuhan also warned that an extension can numb the ability it extends. Is a tool that makes its own decisions still an extension of the body?',
           '这段话没有停在“要不要用技术”，而是问技术有没有长到身上。不过手和脚不会自己拿主意，AI 会。麦克卢汉也提醒过，延伸会让原来的能力变麻木。一个会自己做决定的工具，还算身体的延伸吗？']
        ]
      }
    }
  ]
};
window.Chang.about = {
  name: 'Chang',
  bio: [
    ['I teach design at the Hubei Institute of Fine Arts. I am also a PhD researcher at Winchester School of Art, University of Southampton.', '我在湖北美术学院教设计，也在英国南安普顿大学温彻斯特艺术学院攻读设计学博士。'],
    ['I am interested in what the body notices before we find words for it. In Forest Carpet, that begins with the sound of a footstep. In my research, it begins with an artist’s hand.', '我好奇的是，在我们找到合适的词去描述一种感受之前，身体已经察觉到了什么。在《森林地毯》里，我从一声脚步开始。在研究里，我从艺术家的手开始。']
  ],
  email: ''
};
'use strict';
// The calendar indexes local editorial dates. Never import a conversation or image automatically.
window.Chang.journal=(()=>{
  const {notes,esc,pick,picture}=window.Chang;
  const pad=n=>String(n).padStart(2,'0');
  const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const today=key(new Date());
  const sorted=notes.items.map((p,i)=>({...p,index:i})).sort((a,b)=>b.date.localeCompare(a.date));
  const available=new Map();
  for(const p of sorted)available.set(p.date,1+(available.get(p.date)||0));
  let month=(sorted[0]?.date||today).slice(0,7),filter='',query='',limit=10;
  const copy={
    en:['All notes','Today','Previous month','Next month','Search notes','No notes here yet.','Show more','Draft example','AI commentary','A reading by AI, separate from the author’s text.','Generated from the text','Photo','Back to notes','Mon Tue Wed Thu Fri Sat Sun','Notes','View image','Read','Text draft','Original words'],
    zh:['全部随笔','今天','上个月','下个月','搜索随笔','这里还没有随笔。','显示更多','示例草稿 · 待确认','AI 点评','以下是 AI 的理解，和作者原文分开呈现。','根据文字生成的图案','照片','返回随笔','一 二 三 四 五 六 日','随笔','查看大图','阅读','整理稿 · 待确认','当时的原话']
  };
  function dateLabel(date,lang,short=false){
    const d=new Date(date+'T12:00:00');
    return d.toLocaleDateString(lang==='zh'?'zh-CN':'en-GB',{year:short?undefined:'numeric',month:short?'short':'long',day:'numeric'});
  }
  function label(m,l){
    return new Date(m+'-01T12:00:00').toLocaleDateString(l==='zh'?'zh-CN':'en-GB',{year:'numeric',month:'long'});
  }
  const loc=(a,l)=>esc(pick(a,l));
  // *Words* between asterisks are set in italics, for titles of books and for terms.
  const rich=(a,l)=>loc(a,l).replace(/\*([^\s*](?:[^*]*[^\s*])?)\*/g,'<i>$1</i>');
  // Every word of a note can be searched, whichever part it stands in. Addresses of links are left out.
  const words=v=>Array.isArray(v)?v.map(words).join(' '):v&&typeof v==='object'?words(Object.keys(v).filter(k=>k!=='url').map(k=>v[k])):String(v??'');
  const text=p=>words([p.date,p.author,p.location,p.title,p.summary,p.paragraphs,p.verbatim,p.reflection,p.reading,(p.photos||[]).map(f=>f.caption)]).replace(/\*/g,'').toLowerCase();
  function calendar(l){
    const t=copy[l],[y,m]=month.split('-').map(Number),offset=(new Date(y,m-1,1).getDay()+6)%7;
    const count=new Date(y,m,0).getDate();
    let html='<div class="calTop"><button data-move="-1" aria-label="'+t[2]+'">←</button><button class="month" data-month="'+month+'" aria-pressed="'+(filter===month)+'">'+label(month,l)+'</button><button data-move="1" aria-label="'+t[3]+'">→</button></div><div class="days">'+t[13].split(' ').map(c=>'<span>'+c+'</span>').join('')+'<span></span>'.repeat(offset);
    for(let i=1;i<=count;i++){
      const date=month+'-'+pad(i),n=available.get(date)||0;
      html+='<button class="day'+(n?' written':'')+(today===date?' today':'')+'" data-day="'+date+'" aria-label="'+dateLabel(date,l)+' · '+n+(l==='zh'?' 篇':n===1?' note':' notes')+'" aria-pressed="'+(filter===date)+'">'+i+'</button>';
    }
    return html+'</div>';
  }
  function match(){
    const q=query.trim().toLowerCase();
    return sorted.filter(p=>(!filter||p.date.startsWith(filter))&&(!q||text(p).includes(q)));
  }
  function listings(l){
    const t=copy[l],res=match(),isFiltered=Boolean(filter||query);
    let title=filter?(filter.length===7?label(filter,l):dateLabel(filter,l)):t[0];
    if(query)title+=' · “'+esc(query)+'”';
    let html='<div class="journalLabel"><span>'+title+'</span>'+(isFiltered?'<button data-clear="1">'+t[0]+' ×</button>':'')+'</div>';
    if(!res.length)return html+'<p class="empty">'+(sorted.length?t[5]:loc(notes.empty,l))+'</p>';
    for(const p of res.slice(0,limit)){
      const badge=p.sample?t[7]:p.draft?t[17]:'';
      const thumb=p.photos?.[0];
      html+='<a class="entryRow" href="#notes/'+p.id+'/read"><time datetime="'+p.date+'">'+dateLabel(p.date,l)+'</time><div><h2>'+loc(p.title,l)+'</h2><p>'+loc(p.summary,l)+'</p>'+(badge?'<small>'+badge+'</small>':'')+'</div>'+(thumb?'<img alt="" loading="lazy"'+picture(pick(thumb.src,l),'(max-width: 635px) 22vw, 17vw')+'>':'<span class="thumb" aria-hidden="true">'+art(p,true)+'</span>')+'<span class="entryArrow" aria-hidden="true">↗</span></a>';
    }
    if(limit<res.length)html+='<button class="more" data-more="1">'+t[6]+'</button>';
    return html;
  }
  function index(l){
    const t=copy[l];
    // An empty notebook has nothing to search.
    const find=sorted.length?'<label class="find"><svg width="19" height="19" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="9" r="7"/><path d="M14 14L21 21"/></svg><input id="searchNotes" type="search" autocomplete="off" maxlength="100" value="'+esc(query)+'" placeholder="'+t[4]+'" aria-label="'+t[4]+'"></label><div class="findFilters"><button data-clear="1">'+t[0]+'</button><button data-today="1">'+t[1]+'</button></div>':'';
    return '<article class="journal"><div class="journalHead"><div class="journalName"><h1>'+t[14]+'</h1>'+find+'</div><section class="calendar" aria-label="'+label(month,l)+'">'+calendar(l)+'</section></div><div class="entries" aria-live="polite">'+listings(l)+'</div></article>';
  }
  function bind(root,getLang){
    root.addEventListener('input',e=>{
      if(e.target.id!=='searchNotes')return;
      query=e.target.value;limit=10;
      root.querySelector('.entries').innerHTML=listings(getLang());
    });
    root.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn||!btn.closest('.journal'))return;
      const a=btn.dataset,l=getLang();let more=false;
      if(a.move){
        const [y,m]=month.split('-').map(Number);
        month=key(new Date(y,m-1+Number(a.move),1)).slice(0,7);filter=month;
      }else if(a.day)filter=filter===a.day?'':a.day;
      else if(a.month)filter=filter===month?'':month;
      else if(a.today){filter=today;month=today.slice(0,7);}
      else if(a.clear){query=filter='';month=(sorted[0]?.date||today).slice(0,7);}
      else if(a.more){limit+=10;more=true;}
      else return;
      if(!more)limit=10;
      const target=['day','move','month'].find(k=>a[k]);
      const box=root.querySelector('#searchNotes');if(box)box.value=query;
      const cal=root.querySelector('.calendar');
      cal.innerHTML=calendar(l);cal.setAttribute('aria-label',label(month,l));
      root.querySelector('.entries').innerHTML=listings(l);
      if(target)cal.querySelector('[data-'+target+'="'+a[target]+'"]')?.focus({preventScroll:true});
    });
  }
  // The same Chinese text always yields the same drawing, even in English view.
  function art(p,mini=false){
    const text=p.paragraphs.filter(Array.isArray).map(a=>a[1]).join('。').replace(/\*/g,'');
    const parts=text.split(/[。，、？！；：\n…]+/).filter(Boolean);
    const len=parts.map(s=>Array.from(s).length);if(!len.length)len.push(1);
    const seed=Array.from(text).reduce((s,ch,i)=>(s+(i+1)*ch.codePointAt(0))%8191,0)/8191;
    const form=p.visual?.form||['leaf','orbit','thread'][Math.floor(3*seed)];
    const colour={leaf:'#966506',thread:'#192fa1',orbit:'#bd361c'}[form]||'#192fa1';
    const lines=mini?12:Math.min(80,28+len.length*2);
    let d='';
    const n=x=>Number(x.toFixed(2));
    if(form==='orbit'){
      const count=Math.min(42,Math.max(1,text.split(/[。？！]+/).filter(Boolean).length));
      for(let i=0;i<count;i++){
        const theta=(i-(count-1)/2)*Math.min(9,42/count);
        const a=136+((len[i%len.length]*11)%110);
        d+='<ellipse cx="360" cy="154" rx="'+a+'" ry="'+(24+64*seed+i*2)+'" transform="rotate('+n(theta)+' 360 154)"/>';
      }
      d+='<circle cx="'+n(325+seed*60)+'" cy="151" r="9" fill="currentColor"/>';
    }else{
      const weights=Array.from({length:lines},(_,i)=>Math.min(25,len[i%len.length])+3);
      const total=weights.reduce((s,v)=>s+v,0);let progress=0;
      for(let i=0;i<lines;i++){
        const u=progress/total;progress+=weights[i];
        const angle=u*6.28+seed*4;
        let path='';
        if(form==='leaf'){
          const x=n(98+510*u),y=n(184+48*Math.sin(u*5+seed));
          path='M'+x+' '+y+' C'+n(x-145*u)+' '+n(15+Math.cos(angle)*38)+' '+n(335+184*Math.sin(angle))+' '+n(25+80*u)+' '+n(349+68*u)+' 270 Q'+n(488+116*u)+' '+n(143+80*u)+' '+x+' '+y;
        }else{
          for(let j=0;j<=96;j++){
            const a=j*Math.PI/48,r=1+.22*Math.cos(a*3+angle);
            const x=360+236*Math.cos(a)*r+44*Math.sin(2*a+seed*6);
            const y=152+80*Math.sin(2*a+angle*.24)+31*Math.cos(a*3+angle);
            path+=(j?'L':'M')+n(x)+' '+n(y);
          }
        }
        d+='<path d="'+path+'"/>';
      }
    }
    return '<svg viewBox="0 0 720 306" aria-hidden="true" color="'+colour+'" fill="none" stroke="currentColor" stroke-width="'+(mini?3.4:1.16)+'" stroke-linejoin="round">'+d+'</svg>';
  }
  // A paragraph is a pair of texts. A heading may name the book it is about, a quote is a line to dwell on.
  function part(a,l){
    if(Array.isArray(a))return '<p class="writing">'+rich(a,l)+'</p>';
    if(a.quote)return '<p class="writing pull">'+rich(a.quote,l)+'</p>';
    return '<h2 class="part">'+loc(a.heading,l)+'</h2>'+(a.book?'<p class="book">'+rich(a.book,l)+'</p>':'');
  }
  function article(p,l){
    const t=copy[l],badge=p.sample?t[7]:p.draft?t[17]:'';
    let html='<article class="reader noteStory"><div class="pageTitle"><a class="return" href="#notes">← '+t[12]+'</a><h1>'+loc(p.title,l)+'</h1><p class="meta"><time datetime="'+p.date+'">'+dateLabel(p.date,l)+'</time>'+[p.author,p.location,badge].filter(Boolean).map(x=>' · '+loc(x,l)).join('')+'</p></div>';
    const after=n=>{
      const photos=(p.photos||[]).filter(x=>x.after===n);
      let out='';
      const sizes='(max-width: 635px) 72vw, '+(photos.length>1?'min(46vw, 500px)':'min(92vw, 1000px)');
      if(photos.length)out+='<div class="photoSet '+(photos.length>1?'paired':'')+'">'+photos.map(f=>{
        // Its size lets the page keep the place free, so that the text does not jump when a picture arrives.
        const img='<img loading="lazy"'+picture(pick(f.src,l),sizes)+(f.size?' width="'+Number(f.size[0])+'" height="'+Number(f.size[1])+'"':'')+' alt="'+loc(f.alt,l)+'">';
        return '<figure class="plate'+(f.small?' small">'+img:'"><button aria-label="'+t[15]+'" type="button" class="zoom">'+img+'<span aria-hidden="true">＋</span></button>')+(f.caption?'<figcaption class="credit">'+loc(f.caption,l)+'</figcaption>':'')+'</figure>';
      }).join('')+'</div>';
      if(p.visual!==false&&!photos.length&&n===(p.visual?.after??1)&&(!p.photos?.length||p.visual?.after!==undefined)){
        out+='<figure class="writingArt">'+art(p)+'<figcaption>'+loc(p.visual?.label||t[10],l)+'</figcaption></figure>';
      }
      return out;
    };
    html+=after(0);
    p.paragraphs.forEach((para,i)=>{html+=part(para,l)+after(i+1);});
    if(p.verbatim)html+='<blockquote><small>'+t[18]+'</small>'+loc(p.verbatim,l)+'</blockquote>';
    const remark=Array.isArray(p.reflection)?{paragraphs:p.reflection}:p.reflection;
    if(remark?.paragraphs?.length)html+='<aside class="annotation" aria-label="'+t[9]+'"><small>'+t[8]+'</small>'+(remark.title?'<h2>'+loc(remark.title,l)+'</h2>':'')+remark.paragraphs.map(s=>'<p>'+rich(s,l)+'</p>').join('')+'</aside>';
    if(p.reading?.links?.length)html+='<section class="sources"><h2>'+loc(p.reading.title,l)+'</h2><ul>'+p.reading.links.map(a=>'<li><a href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">'+loc(a.title,l)+' ↗</a>'+(a.description?'<p>'+rich(a.description,l)+'</p>':'')+'</li>').join('')+'</ul></section>';
    const next=sorted[(sorted.indexOf(sorted.find(n=>n.id===p.id))+1)%sorted.length];
    html+='<nav class="after"><a href="#notes">← '+t[12]+'</a>'+(next&&next.id!==p.id?'<a href="#notes/'+next.id+'/read">'+loc(next.title,l)+' →</a>':'')+'</nav></article>';
    return html;
  }
  return {article,index,bind,art,dateLabel,match};
})();
'use strict';
const {ids,classes,tones,enText,zhText,verses,parseRoute,esc,pick,assetURL,picture}=window.Chang;
const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel));
const home=$('#home'), inside=$('#inside'), routes=all('.role'), art=$('#art');
const layers=all('.layer'), paths=layers.map(group=>Array.from(group.children));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const generators=[designerArt,educatorArt,researcherArt];
const resting=[],viewFrames=[];
let current=edition.cover, lang='en', c=enText, activePage='home';
let motion=0, speed=0, tx=0,ty=0,px=0,py=0,clock=0,frame=0,previous=0,touchTimer=0,armed=-1;
function draw(i,d){paths[i][0].setAttribute('d',d[0]);paths[i][1].setAttribute('d',d[1]);}
// No visit repeats the one before it, not even after a reload. The tab keeps five digits for this,
// the last cover and the last four faces, and forgets them when it closes.
let [lastCover=-1,...faces]=recallVisit();
function recallVisit(){
  try{const kept=sessionStorage.getItem('visit');return /^[0-2][0-6]{4}$/.test(kept)?[...kept].map(Number):[];}catch{return [];}
}
function composeHome(fresh){
  if(fresh)renewEdition();
  current=edition.cover;
  if(current===lastCover)current=(current+1+edition.stamp%2)%3;
  lastCover=current;
  // Chang and the three titles wear four different faces, and each word changes its own.
  const free=[...edition.faces];
  faces=[0,1,2,3].map(k=>free.splice(free.findIndex(n=>n!==faces[k]),1)[0]);
  [$('.brand'),...routes].forEach((el,k)=>{el.dataset.face=String(faces[k]);});
  try{sessionStorage.setItem('visit',[lastCover,...faces].join(''));}catch{}
  generators.forEach((fn,i)=>{
    const d=resting[i]=fn(0,0,0,0);
    const [sx,sy,x,y]=viewFrames[i]=frameFor(d,i);
    layers[i].setAttribute('transform','matrix('+sx+' 0 0 '+sy+' '+x+' '+y+')');
    draw(i,d);
  });
  art.dataset.edition=edition.clock;
}
composeHome(false);
// Translate the ink within its fixed pointer target. It can pass under the top heading.
const upright=matchMedia('(orientation: portrait), (max-width: 560px)');
function drift(amount,x,y,t){
  const vertical=upright.matches;
  const dx=amount*((vertical?3.9:5.3)*x+1.1*Math.sin(1.08*t));
  const dy=amount*(vertical?(5.8+13*y+5.6*Math.sin(t*1.55)):(6.4*y+2.7*Math.sin(1.33*t)));
  const angle=amount*(x*3.7+Math.sin(t*1.06)*1.95);
  art.style.setProperty('--dx',dx.toFixed(2)+'%');
  art.style.setProperty('--dy',dy.toFixed(2)+'%');
  art.style.setProperty('--turn',angle.toFixed(2)+'deg');
  art.style.setProperty('--growth',(1+amount*(vertical?.054:.04)).toFixed(3));
}
function stopFrame(){
  if(frame)cancelAnimationFrame(frame);
  motion=speed=frame=previous=0;px=py=tx=ty=0;drift(0,0,0,0);
  draw(current,resting[current]);
}
function tick(now){
  frame=0;
  if(document.hidden||home.hidden||reduced.matches){stopFrame();return;}
  if(previous && now-previous<16){frame=requestAnimationFrame(tick);return;}
  let dt=previous?Math.min((now-previous)/1000,.08):.025;previous=now;
  clock+=dt;
  px+=(tx-px)*(1-Math.exp(-dt*7.6));py+=(ty-py)*(1-Math.exp(-dt*7.6));
  motion+=(speed-motion)*(1-Math.exp(-dt*(speed?7.2:3.6)));
  if(!speed&&motion<.006){stopFrame();return;}
  drift(motion,px,py,clock);
  draw(current,generators[current](clock,motion,px,py,viewFrames[current]));
  frame=requestAnimationFrame(tick);
}
function activate(i,run=true){
  clearTimeout(touchTimer);
  if(current!==i){
    current=i;motion=0;px=py=0;clock=0;
    draw(i,resting[i]);
  }
  layers.forEach((el,j)=>el.classList.toggle('current',j===i));
  routes.forEach((el,j)=>el.dataset.selected=String(j===i));

  speed=run&&!reduced.matches?1:0;
  if(speed&&!frame&&!home.hidden)frame=requestAnimationFrame(tick);
  if(!speed)stopFrame();
}
function settle(){speed=0;tx=ty=0;}
function pulse(i){
  activate(i);touchTimer=setTimeout(settle,3500);
}
function aim(el,e){
  const r=el.getBoundingClientRect();
  const limit=n=>Math.max(-1,Math.min(n,1));
  tx=limit(2*(e.clientX-r.left)/r.width-1);ty=limit(2*(e.clientY-r.top)/r.height-1);
}
let touch=false;
routes.forEach((el,i)=>{
  el.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch')return;
    touch=false;activate(i);aim(el,e);
  });
  el.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){aim(el,e);if(!speed&&!reduced.matches)activate(i);}});
  el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')settle();});
  el.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';});
  el.addEventListener('focus',()=>{if(!touch&&el.matches(':focus-visible'))activate(i);});
  el.addEventListener('blur',()=>{if(!touch)settle();});
  el.addEventListener('click',e=>{
    if((touch||e.pointerType==="touch")&&e.detail!==0&&armed!==i&&!e.target.closest('svg')){
      e.preventDefault();armed=i;pulse(i);
    }else{armed=-1;touch=false;}
  });
});
art.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){activate(current);aim(art,e);}});
art.addEventListener('pointermove',e=>{aim(art,e);if(!speed&&!reduced.matches)activate(current);});
art.addEventListener('pointerdown',e=>{
  aim(art,e);
  if(e.pointerType==='touch')pulse(current);else activate(current);
});
art.addEventListener('pointerup',e=>{if(e.pointerType==='touch')pulse(current);});
function touchArea(){
  const fits=document.documentElement.scrollHeight<=window.innerHeight+2;
  art.style.setProperty('touch-action',fits?'none':'pan-y');
}
window.addEventListener('resize',touchArea);
art.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')settle();});
art.addEventListener('pointercancel',settle);
window.addEventListener('blur',settle);
window.addEventListener('keydown',e=>{touch=false;if(e.key==='Escape'&&!home.hidden){stopFrame();}else if(e.key==='Escape'&&home.hidden){if(document.querySelector('dialog[open]'))return;location.hash='home';}});
reduced.addEventListener('change',()=>{stopFrame();if(reduced.matches)paused=true;showQuote();});

let idx=Math.floor(Math.random()*verses.length),paused=reduced.matches,qTimer,fadeTimer;
const quote=$('#verses');
let holdTimer,held=false;
function schedule(){
  clearTimeout(qTimer);
  if(!paused&&!home.hidden&&!document.hidden)qTimer=setTimeout(nextQuote,26000);
}
function showQuote(){
  clearTimeout(fadeTimer);
  const v=verses[idx],offset=lang==='en'?2:0;
  $('#line').textContent=v[offset];$('#source').textContent=v[offset+1];
  const hint=lang==='zh'?'轻点换句，长按或按空格键'+(paused?'恢复轮换':'暂停轮换'):
    'Click for the next line. Hold or press Space to '+(paused?'resume.':'pause.');
  quote.title=hint;
  quote.setAttribute('aria-description',hint);
  quote.classList.remove('fade');
  schedule();
}
function nextQuote(){
  clearTimeout(qTimer);clearTimeout(fadeTimer);
  idx=(idx+1+Math.floor(Math.random()*(verses.length-1)))%verses.length;
  if(reduced.matches){showQuote();return;}
  quote.classList.add('fade');fadeTimer=setTimeout(showQuote,380);
}
function togglePause(){
  paused=!paused;
  showQuote();
  $('#quoteStatus').textContent=lang==='zh'?(paused?'引文已暂停':'引文继续轮换'):(paused?'Quotations paused':'Quotations resumed');
}
quote.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false)return;
  held=false;
  clearTimeout(holdTimer);
  holdTimer=setTimeout(()=>{held=true;togglePause();},560);
});
for(const event of ['pointerup','pointercancel','pointerleave','blur']){
  quote.addEventListener(event,()=>clearTimeout(holdTimer));
}
quote.addEventListener('click',e=>{
  if(held&&e.detail!==0){held=false;return;}
  held=false;nextQuote();
});
quote.addEventListener('keydown',e=>{
  if(e.key===' '){e.preventDefault();if(!e.repeat)togglePause();}
});
$('.quote').addEventListener('pointerenter',()=>clearTimeout(qTimer));
$('.quote').addEventListener('pointerleave',schedule);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFrame();clearTimeout(qTimer);}else schedule();});

function mark(on){return on?' aria-current="page"':'';}
function say(v){return esc(pick(v,lang));}
function media(src,alt,status,css=''){
  return '<figure class="plate '+css+'"><button class="zoom" type="button" aria-label="'+c.view+'"><img'+picture(src,'(max-width: 635px) 72vw, min(92vw, 1250px)')+' alt="'+say(alt)+'" decoding="async"><span aria-hidden="true">＋</span></button><figcaption class="credit">'+say(status||[enText.pic,zhText.pic])+'</figcaption></figure>';
}
function about(){
  const data=window.Chang.about;
  const spiral=Array.from({length:19},(_,i)=>'<ellipse cx="300" cy="300" rx="260" ry="80" transform="rotate('+i*180/19+' 300 300)"/>').join('');
  const contact=data.email&&/^[a-z0-9_.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(data.email)?'<p class="contact"><a href="mailto:'+esc(data.email)+'">'+esc(data.email)+' ↗</a></p>':'';
  return '<article class="detail extra"><div><p class="meta">'+c.about+'</p><h1>'+esc(data.name)+'</h1>'+data.bio.map(s=>'<p class="blurb">'+say(s)+'</p>').join('')+contact+'</div><svg aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="#c63420" stroke-width="1.45">'+spiral+'<circle cx="300" cy="300" r="7" fill="#c63420"/></svg></article>';
}
function projectCard(name,p,heading){
  const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arrow"/></svg>';
  // Slightly less than the real width, so that phones and laptops settle for the small copy.
  const sizes='(max-width: 635px) 72vw, (max-width: 990px) 45vw, '+(name==='researcher'?'38vw':'27vw');
  const cover=p.image?'<img loading="lazy" decoding="async"'+picture(p.image,sizes)+' alt="'+say(p.alt)+'">':
    '<span class="paperCover" aria-hidden="true">'+say(p.venue||p.title)+'</span>';
  return '<a class="projectCard" href="#'+name+'/'+p.id+'/read">'+
    '<div class="cover">'+cover+'</div><div class="cardText">'+
    '<p class="cardMeta">'+say(p.status)+'</p><'+heading+'>'+say(p.title)+arrow+'</'+heading+'>'+
    '<p class="cardSummary">'+say(p.summary)+'</p></div></a>';
}
function researchGroup(data,kind){
  const projects=data.items.filter(p=>p.kind===kind);
  const years=[...new Set(projects.map(p=>p.year))].sort((a,b)=>b-a);
  const heading=kind==='project'?data.heading:['Publications','论文发表'];
  const empty=kind==='project'?['No projects listed yet.','暂无收录的项目。']:['No publications listed yet.','暂未收录论文。'];
  const groups=years.map(year=>{
    const items=projects.filter(p=>p.year===year);
    return '<div class="yearGroup"><h3>'+year+'</h3><div class="projectGrid">'+items.map(p=>projectCard('researcher',p,'h4')).join('')+'</div></div>';
  }).join('');
  return '<section class="researchGroup"><h2>'+say(heading)+'</h2>'+(groups||'<p class="archiveEmpty">'+say(empty)+'</p>')+'</section>';
}
function section(name,j){
  const data=window.Chang[name];
  const grid=name==='researcher'?researchGroup(data,'project')+researchGroup(data,'publication'):
    data.items.length?'<div class="projectGrid" role="group" aria-label="'+say(data.heading)+'">'+data.items.map(p=>projectCard(name,p,'h2')).join('')+'</div>':
    '<section class="researchGroup"><h2>'+say(data.heading)+'</h2><p class="archiveEmpty">'+say(data.empty)+'</p></section>';
  return '<div class="collection"><header class="collectionHead"><div class="large"><h1 class="'+classes[j]+'" data-face="'+faces[j+1]+'">'+c.labels[j]+'</h1></div>'+
    '<p class="blurb">'+say(data.intro)+'</p></header>'+grid+'</div>';
}
function reference(p){
  if(p.kind!=='publication')return '';
  const citation=[p.authors,p.venue].filter(Boolean).map(say).join(' · ');
  const doi=p.doi?'<a class="doi" rel="noopener noreferrer" target="_blank" href="https://doi.org/'+p.doi.split('/').map(encodeURIComponent).join('/')+'">DOI '+esc(p.doi)+' ↗</a>':'';
  return citation||doi?'<div class="citation">'+citation+doi+'</div>':'';
}
function moreMedia(m){
  if(m.type==='video'){
    const poster=m.poster?' poster="'+assetURL(m.poster)+'"':'';
    return '<figure><video src="'+assetURL(m.src)+'"'+poster+' controls playsinline preload="metadata" aria-label="'+say(m.label)+'"></video><figcaption class="credit">'+say(m.label)+'</figcaption></figure>';
  }
  if(m.type==='pdf')return '<a class="fileLink" href="'+assetURL(m.src)+'" target="_blank" rel="noopener noreferrer">'+say(m.label)+' · PDF ↗</a>';
  return media(m.src,m.alt,m.label);
}
function article(name,j,n){
  const data=window.Chang[name],p=data.items[n],category=c.labels[j];
  const idx=(n+1)%data.items.length,next=data.items[idx];
  return '<article class="reader"><div class="pageTitle"><a class="return" href="#'+name+'">← '+category+'</a><h1>'+say(p.title)+'</h1><p class="meta">'+(p.year?p.year+' · ':'')+say(p.status)+'</p>'+reference(p)+'<p class="lead">'+say(p.summary)+'</p></div>'+
  (p.image?media(p.image,p.alt,p.credit,'heroPlate'):'')+
  '<div class="prose">'+(p.paragraphs||[]).map(s=>'<p>'+say(s)+'</p>').join('')+'</div>'+
  (p.media||[]).map(moreMedia).join('')+
  '<nav class="after"><a href="#'+name+'">← '+category+'</a>'+(idx===n?'':'<a href="#'+name+'/'+next.id+'/read">'+say(next.title)+' →</a>')+'</nav></article>';
}
const lightbox=document.createElement('dialog');
lightbox.className='lightbox';
lightbox.innerHTML='<button type="button" class="dismiss">×</button><img alt="">';
document.body.append(lightbox);
lightbox.addEventListener('click',()=>lightbox.close());
lightbox.addEventListener('close',()=>{lightbox.querySelector('img').removeAttribute('src');document.body.classList.remove('locked');});
inside.addEventListener('click',e=>{
  const button=e.target.closest('.zoom');
  if(!button)return;
  const img=button.querySelector('img'),big=lightbox.querySelector('img');
  big.src=img.src;big.alt=img.alt;
  lightbox.querySelector('button').setAttribute('aria-label',c.close);
  lightbox.setAttribute('aria-label',img.alt);
  lightbox.showModal();document.body.classList.add('locked');
});
function render(reset=false,freshHome=false,languageOnly=false){
  const {name,item,full}=parseRoute(location.hash),j=ids.indexOf(name);
  const switched=activePage!==name;
  const previousItem=inside.dataset.article;
  inside.dataset.article=full&&j>=0?String(item):'';
  if(lightbox.open)lightbox.close();
  activePage=name;
  c=lang==='zh'?zhText:enText;
  document.documentElement.lang=lang==='zh'?'zh-Hans':'en';
  document.body.classList.toggle('inner',name!=='home');
  document.body.classList.toggle('journaling',name==='notes'&&!full);
  home.hidden=name!=='home';inside.hidden=!home.hidden;
  $('.jump').hidden=!home.hidden;
  $('.jump').setAttribute('aria-label',c.sections);
  $('.siteLinks').setAttribute('aria-label',c.more);
  $('.brand').setAttribute('aria-label','Chang · '+c.home);
  const entry=window.Chang[name]?.items?.[item];
  document.title='Chang — '+(full&&entry?pick(entry.title,lang):j>=0?c.labels[j]:name==='home'?c.labels.join(' · '):c[name]);
  for(const key of ['notes','about']){
    const link=$('#'+key+'Link');
    if(!link)continue; // During an update an older page can meet this script.
    link.title=c[key];link.setAttribute('aria-label',c[key]);
    if(name===key)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  $('.jump').innerHTML=c.labels.map((s,i)=>'<a href="#'+ids[i]+'"'+mark(i===j)+'>'+s+'</a>').join('');
  const language=$('#language'),toChinese=lang==='en';
  language.textContent=toChinese?'中':'EN';
  language.lang=toChinese?'zh-Hans':'en';
  language.title=toChinese?'切换到中文':'Switch to English';
  language.setAttribute('aria-label',language.title);
  routes.forEach((el,i)=>{el.querySelector('span').textContent=c.labels[i];el.setAttribute('aria-label',c.labels[i]+(matchMedia('(pointer: coarse)').matches?' · '+c.touch:''));});
  if(!languageOnly||name!=='home'){
    armed=-1;clearTimeout(touchTimer);stopFrame();
  }
  document.body.style.setProperty('--active',tones[j]||'#1a1a18');
  if(j>=0)activate(j,false);
  if(name==='home'){
    inside.textContent='';
    if(switched||freshHome)composeHome(true);
    if(!languageOnly)activate(current,false);
  }
  else if(name==='about')inside.innerHTML=about();
  else if(name==='notes')inside.innerHTML=full?window.Chang.journal.article(entry,lang):window.Chang.journal.index(lang);
  else inside.innerHTML=full?article(name,j,item):section(name,j);
  if(reset){
    let target;
    if(!switched&&j>=0&&!full&&previousItem){
      const prior=window.Chang[name].items[Number(previousItem)];
      if(prior)target=inside.querySelector('a[href="#'+name+'/'+prior.id+'/read"]');
    }
    if(target)target.scrollIntoView({block:'center'});
    else window.scrollTo(0,0);
    if(home.hidden)(target||inside).focus({preventScroll:true});
  }
  showQuote();
  if(!home.hidden)touchArea();
}
window.Chang.journal.bind(inside,()=>lang);
$('#language').addEventListener('click',()=>{lang=lang==='en'?'zh':'en';render(false,false,true);});
$('.brand').addEventListener('click',e=>{
  if(activePage!=='home'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  render(true,true);
});
window.addEventListener('pageshow',e=>{
  if(e.persisted&&activePage==='home'&&parseRoute(location.hash).name==='home')render(true,true);
});
window.addEventListener('hashchange',()=>render(true));
render();
