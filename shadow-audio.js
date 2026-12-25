/* Shadow Protocol: Dissent — independent prerecorded audio system; original game.js untouched. */
(()=>{'use strict';
const button=document.getElementById('sound'),input=document.getElementById('command'),screen=document.getElementById('screen');
if(!button||!input||!screen)return;
const tracks=[['CIPHER PULSE','cipher-pulse'],['DARK SYNTH','dark-synth'],['HARDCORE','hardcore'],['TERMINAL AMBIENT','terminal-ambient']];
const effects=['hover','click','type','enter','success','error','open','idle','nav'];
const path='assets/audio/';let enabled=true,mode=0,volume=.78,unlocked=false,lastHover=0,lastType=0,lastIdle=0;
const music=new Audio(path+tracks[0][1]+'.wav');music.loop=true;music.preload='auto';music.volume=.58;
const sounds={};for(const name of effects){sounds[name]=Array.from({length:name==='type'?4:3},()=>{const a=new Audio(path+name+'.wav');a.preload='auto';return a})}
const positions={};
const controls=document.createElement('span');controls.className='shadow-audio-controls';controls.innerHTML='<button type="button" id="shadow-music-mode" aria-label="Change soundtrack">♫ CIPHER PULSE</button><label class="shadow-volume-label" for="shadow-volume">VOL</label><input id="shadow-volume" type="range" min="0" max="100" value="78" aria-label="Sound volume">';
button.insertAdjacentElement('afterend',controls);const modeButton=document.getElementById('shadow-music-mode'),volumeInput=document.getElementById('shadow-volume');
function label(){button.textContent='SOUND '+(enabled?'ON':'OFF');button.setAttribute('aria-pressed',String(enabled));button.title=enabled?'Click to turn all sound OFF':'Click to turn all sound ON';modeButton.textContent='♫ '+tracks[mode][0];}
function setVolume(){music.volume=enabled?volume*.76:0;for(const [name,arr] of Object.entries(sounds))for(const a of arr)a.volume=enabled?Math.min(1,volume*(name==='idle'?.3:name==='type'?.46:.85)):0;}
function play(name){if(!enabled||!unlocked||document.hidden)return;const arr=sounds[name];if(!arr)return;const idx=positions[name]||0;positions[name]=(idx+1)%arr.length;const a=arr[idx];try{a.pause();a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function start(){if(!enabled||document.hidden)return;setVolume();if(music.paused){const p=music.play();if(p&&p.catch)p.catch(()=>{});}}
function unlock(){if(!enabled)return;unlocked=true;start();}
function stop(){music.pause();music.currentTime=0;for(const arr of Object.values(sounds))for(const a of arr){a.pause();a.currentTime=0;}}
label();setVolume();
// Capture-phase ownership prevents game.js's older toggle handler from inverting the state.
button.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();enabled=!enabled;label();if(!enabled)stop();else{unlocked=true;start();play('success');}input.focus();},true);
modeButton.addEventListener('click',()=>{mode=(mode+1)%tracks.length;music.pause();music.src=path+tracks[mode][1]+'.wav';music.load();label();unlock();play('success');});
volumeInput.addEventListener('input',()=>{volume=Number(volumeInput.value)/100;setVolume();});
// User gesture is required by browser autoplay rules. Enable on first pointer/key gesture.
document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true);
document.addEventListener('pointerover',e=>{if(!e.target.closest('button,a,summary,input'))return;const now=performance.now();if(now-lastHover>135){lastHover=now;play('hover');}},true);
document.addEventListener('click',e=>{if(e.target.closest('#sound,#shadow-music-mode'))return;if(e.target.closest('button,a,summary'))play('click');},true);
input.addEventListener('keydown',e=>{const now=performance.now();if(e.key==='Enter')play('enter');else if(e.key.length===1&&now-lastType>48){lastType=now;play('type');}else if(e.key==='ArrowUp'||e.key==='ArrowDown')play('nav');},true);
const observer=new MutationObserver(mutations=>{if(!enabled)return;let good=false,bad=false,other=false;for(const m of mutations)for(const node of m.addedNodes){if(node.nodeType!==1||!node.classList?.contains('line'))continue;other=true;if(node.classList.contains('good')||/MILESTONE UNLOCKED|MISSION COMPLETE|SUCCESS|SCORE \+/i.test(node.textContent||''))good=true;if(node.classList.contains('bad')||/SYNTAX ERROR|DENIED|INVALID/i.test(node.textContent||''))bad=true;}if(good)play('success');else if(bad)play('error');else if(other)play('open');});observer.observe(screen,{childList:true});
setInterval(()=>{if(!enabled||!unlocked||document.hidden)return;const now=performance.now();if(now-lastIdle>22000){lastIdle=now;play('idle');}},6500);
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(enabled&&unlocked)start();});window.addEventListener('pagehide',()=>music.pause());
})();
