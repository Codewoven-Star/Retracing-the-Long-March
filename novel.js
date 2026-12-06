// Visual novel presentation layer. Story, saves and ending rules remain in app.js.
let beatIndex=0,beats=[],typingTimer=null,autoTimer=null,autoRead=false,fullLine='',isTyping=false;
const nativeRender=render;
const toolsBar=document.createElement('div');toolsBar.className='novel-tools';toolsBar.innerHTML='<button id="autoRead">自动播放：关</button><button id="instantText">文字：逐字</button><button id="novelLog">回顾剧情</button><button id="novelSave">存档 / 设置</button>';$('game').appendChild(toolsBar);
let instant=false;
const speaker=document.createElement('div');speaker.id='speakerName';$('sceneTitle').after(speaker);
const feedback=document.createElement('div');feedback.id='choiceFeedback';$('sceneText').before(feedback);
function stopLine(){clearInterval(typingTimer);clearTimeout(autoTimer);isTyping=false}
function segments(text){return (text.match(/[^。！？]+[。！？]?/g)||[text]).reduce((a,s)=>{if(a.length&&a[a.length-1].length+s.length<100)a[a.length-1]+=s;else a.push(s);return a},[])}
function scheduleAuto(){clearTimeout(autoTimer);if(autoRead&&!$('panel').open&&!$('guide').open&&!$('nextBtn').hidden)autoTimer=setTimeout(()=>{if(!$('panel').open&&!$('guide').open)advanceBeat()},Math.max(2200,fullLine.length*65))}
function revealLine(){clearInterval(typingTimer);isTyping=false;$('sceneText').textContent=fullLine;scheduleAuto()}
function paintBeat(){stopLine();const n=S.nodes[state.node];if(!n)return;const b=beats[beatIndex];fullLine=b.text;$('speakerName').textContent=b.name;$('sceneText').textContent='';$('dialogue').hidden=true;$('sceneTitle').hidden=true;const choosing=!!n.choices&&beatIndex===beats.length-1;$('choices').hidden=!choosing;document.body.classList.toggle('choosing',choosing);$('nextBtn').hidden=choosing;$('nextBtn').textContent=beatIndex<beats.length-1?'继续':'继续前行';$('nextBtn').onclick=advanceBeat;$('progressText').textContent=`${beatIndex+1} / ${beats.length} 段 · 点击对话继续`;
const charByName={'阿远':n.char,'老陈':5,'连长':7,'瑞金大娘':3};const portrait=`assets/char${charByName[b.name]??n.char}.webp`;if($('character').getAttribute('src')!==portrait)$('character').src=portrait;
$('choiceFeedback').textContent='';if(n.result&&beatIndex===0){const c=S.nodes[n.parent].choices.find(x=>x.key===n.result);$('choiceFeedback').textContent=`选择回响 · 信仰践行 +${c.points}`+(state.mode==='sandbox'?` · 补给 ${c.supply>0?'+':''}${c.supply} · 协作 +${c.cohesion}`:'')}
if(instant||window.matchMedia('(prefers-reduced-motion: reduce)').matches){revealLine()}else{isTyping=true;let i=0;typingTimer=setInterval(()=>{$('sceneText').textContent=fullLine.slice(0,++i);if(i>=fullLine.length)revealLine()},25)}}
function advanceBeat(){if(!active||state.node==='end')return;if(isTyping){revealLine();return}if(beatIndex<beats.length-1){beatIndex++;paintBeat()}else{const n=S.nodes[state.node];if(!n.choices)move(n.next)}}
render=function(){stopLine();$('choices').hidden=false;$('sceneTitle').hidden=false;$('dialogue').hidden=false;document.body.classList.remove('choosing');nativeRender();document.body.classList.add('novel-active');if(state.node==='end'){$('speakerName').textContent='征途终章';$('choiceFeedback').textContent='';return}const n=S.nodes[state.node];beats=segments(n.text).map(text=>({name:'旁白',text}));for(const [name,line] of n.dialogue||[])for(const text of segments(line))beats.push({name,text});beatIndex=0;paintBeat()};
const nativeHome=home;home=function(){stopLine();document.body.classList.remove('novel-active','choosing');nativeHome()};$('homeBtn').onclick=home;
$('sceneText').onclick=advanceBeat;$('sceneText').setAttribute('title','点击补全文字，再次点击继续');
$('autoRead').onclick=()=>{autoRead=!autoRead;$('autoRead').textContent='自动播放：'+(autoRead?'开':'关');if(autoRead&&!isTyping)scheduleAuto();else clearTimeout(autoTimer)};
$('instantText').onclick=()=>{instant=!instant;$('instantText').textContent='文字：'+(instant?'即时':'逐字');if(isTyping)revealLine()};
$('novelSave').onclick=settings;$('novelLog').onclick=()=>{showPanel('本幕剧情回顾',beats.slice(0,beatIndex+1).map(b=>`<div class="dialogue"><b>${esc(b.name)}</b><p>${esc(b.text)}</p></div>`).join(''))};
for(const id of ['panel','guide'])$(id).addEventListener('close',()=>{if(autoRead&&!isTyping)scheduleAuto()});
