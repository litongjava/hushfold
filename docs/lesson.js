const $ = id => document.getElementById(id);
const video = document.querySelector('video');
const cases = [
  {
    question: ['Mika covers the amount on a receipt but leaves “Paid North Studio” in the image. What can a reader still learn?', '米卡遮住了收据金额，但图片里还写着“已付款给北方工作室”。读者还能知道什么？'],
    options: [['Nothing about the payment', '这笔付款的任何信息都看不到'], ['The recipient’s name', '收款人名称'], ['The exact amount', '确切金额']],
    answer: 1,
    why: ['Each copy matters. The image still identifies the recipient even if the post never mentions a name.', '所有副本都要检查。即使帖子正文没提名字，图片仍然透露了收款人。']
  },
  {
    question: ['A forum user posts “That public deposit address is mine.” What did the post add?', '有人在论坛发帖说：“这个公开的充值地址是我的。”这句话新增了什么信息？'],
    options: [['A link between an account and a wallet', '论坛账号与钱包之间的关联'], ['A public list of every transfer inside the pool', '池内所有转账的公开清单'], ['Nothing, since the address was public', '没有，地址本来就公开']],
    answer: 0,
    why: ['An address can already be visible on-chain. Claiming it publicly adds a link to a social identity.', '链上本来就可能看得到地址。公开承认地址属于自己，会把它与社交身份联系起来。']
  },
  {
    question: ['A dashboard shows a pool total of 60,000 demo units. Can a reader tell how much Jo holds from that figure alone?', '面板显示池内共有 60,000 个模拟单位。读者只看这个数字，能知道小乔持有多少吗？'],
    options: [['Yes, Jo owns all 60,000', '能，60,000 全属于小乔'], ['Yes, divide it equally among all users', '能，把总额按人数平分即可'], ['No, it describes the whole pool', '不能，这是整个池子的总额']],
    answer: 2,
    why: ['A public aggregate does not give an individual balance. A personal dashboard screenshot might.', '公开总额不能说明个人余额，但个人账户截图可能会透露余额。']
  },
  {
    question: ['A payment inside the shielded pool hides its amount on-chain. Who could still share the amount in a post?', '屏蔽池内一笔转账的金额未在链上公开。谁仍可能在帖子里透露金额？'],
    options: [['Anyone who reads the pool total', '任何能看到池内总额的人'], ['Either participant in the payment', '这笔付款的任一方'], ['Nobody, because the transfer is shielded', '没人，因为转账受到屏蔽保护']],
    answer: 1,
    why: ['The participants know the payment. Shielding does not control what they publish or hide all processing metadata from services.', '付款双方知道这笔交易。屏蔽技术既不能控制他们发布什么，也不能向处理服务隐藏所有元数据。']
  }
];

let lang = navigator.language.toLowerCase().startsWith('zh') ? 1 : 0;
let scene = 0, index = 0, score = 0;
const tried = new Set();
const text = pair => pair[lang];

// Programmatic text tracks work from file: without fetching local VTT files.
const tracks = ['en','zh-Hans'].map((locale, i) => {
  const track = video.addTextTrack('subtitles', ['English','中文'][i], locale);
  track.mode = 'hidden';
  for (const [start,end,...lines] of captions) track.addCue(new VTTCue(start,end,lines[i]));
  track.oncuechange = sync;
  return track;
});

function sync() {
  scene = Math.max(0, captions.findLastIndex(([start]) => start <= video.currentTime));
  $('number').textContent = `${text(['Scene','片段'])} ${scene+1} / ${captions.length}`;
  $('caption').textContent = captions[scene][2+lang].replace('\n',lang ? '' : ' ');
  $('back').disabled = scene === 0;
  $('forward').disabled = scene === captions.length-1;
}
video.addEventListener('seeked',sync);
video.addEventListener('timeupdate', () => {
  if (video.currentTime < captions[scene][0] || video.currentTime >= captions[scene][1]) sync();
});
$('back').onclick = () => {video.currentTime = captions[scene-1][0]};
$('forward').onclick = () => {video.currentTime = captions[scene+1][0]};

function draw() {
  const item = cases[index];
  const correct = tried.has(item.answer);
  const done = correct && index === cases.length-1;
  $('step').textContent = `${text(['Practice','练习'])} ${index+1} / ${cases.length}`;
  $('score').textContent = `${text(['First try','首次答对'])} ${score} / ${cases.length}`;
  $('question').textContent = text(item.question);
  $('answers').replaceChildren(...item.options.map((pair,i) => {
    const btn = document.createElement('button');
    btn.dataset.letter = 'ABC'[i];
    btn.textContent = text(pair);
    btn.disabled = correct || tried.has(i);
    if (tried.has(i)) btn.className = i === item.answer ? 'good' : 'bad';
    btn.onclick = () => {
      if (!tried.size && i === item.answer) score++;
      tried.add(i);
      draw();
      (tried.has(item.answer) ? $('next') : $('answers').querySelector(':enabled')).focus({preventScroll:true});
    };
    return btn;
  }));
  $('feedback').textContent = !tried.size ? '' :
    text(correct ? ['Correct. ', '答对了。'] : ['Try again. ', '再试一次。']) + text(item.why) +
    (done ? text([` First try: ${score}/${cases.length}.`, ` 首次答对 ${score}/${cases.length} 题。`]) : '');
  $('next').hidden = !correct;
  $('next').textContent = text(done ? ['Practice again ↺','重新练习 ↺'] : ['Next case →','下一题 →']);
}

$('next').onclick = () => {
  if (!tried.has(cases[index].answer)) return;
  index = (index+1) % cases.length;
  if (index === 0) score = 0;
  tried.clear();
  draw();
  $('question').focus();
};

function localize() {
  document.documentElement.lang = text(['en','zh-Hans']);
  $('language').lang = text(['zh-Hans','en']);
  $('language').textContent = text(['中文','English']);
  const home = document.querySelector('header a span');
  home.lang = document.documentElement.lang;
  home.textContent = text(['← Exercises', '← 英文练习']);
  document.title = text(['Hushfold · Privacy practice','Hushfold · 隐私练习']);
  $('headline').textContent = text(['What did the screenshot give away?', '截图还透露了什么？']);
  $('lead').textContent = text(['Watch a support post change, then test your judgment on four new cases.', '看看一份求助草稿是怎么修改的，再用四个新案例检验自己的判断。']);
  $('notice').textContent = text(['Fictional data · Authorized synthetic English narration · Scores clear on reload · No uploads or wallets · Not an anonymity guarantee', '虚构案例 · 经授权合成的英文旁白 · 刷新即清除成绩 · 无需上传或钱包 · 不保证匿名']);
  $('back').setAttribute('aria-label',text(['Previous scene','上一片段']));
  $('forward').setAttribute('aria-label',text(['Next scene','下一片段']));
  video.setAttribute('aria-label',text(['Hushfold walkthrough in English','Hushfold 英文演示']));
  sync();
  draw();
}
$('language').onclick = () => { lang = 1-lang; localize() };
localize();
