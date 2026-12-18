import {fresh,KEY,DEMO_KEY,startOver,restartDemo,localDemoAvailable,localProvider,review,editAnswer,enterRoom,confirmWish,load,save} from './model.js';
import {artwork} from './art.js';
import {roomMenu,teaTable} from './room-icons.js';
import {rosette,flourish} from './ornaments.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,cls='secondary')=>'<button class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const primary=(action,label)=>button(action,label,'primary');
const eyebrow=s=>'<div class="eyebrow">'+s+'</div>';
let state,broken=false;
const local=localDemoAvailable(location.hostname);
const demo=local && new URLSearchParams(location.search).get('demo')==='1';
const journalKey=demo?DEMO_KEY:KEY;
if(demo) $('footer span').textContent='♡  DEMO · LOCAL SIMULATION';
try {state=load(localStorage,journalKey);} catch {broken=true;state=fresh();}
const modal=$('#modal');
let noticeTimer;
function announce(msg){
  clearTimeout(noticeTimer);
  const target=$(modal.open?'.warning':'#notice');
  target.textContent=msg;
  if(msg && target.id==='notice')noticeTimer=setTimeout(()=>target.textContent='',5000);
}
function dialog(html,kind='panel'){
  modal.dataset.kind=kind;
  $('.warning').textContent='';
  $('#dialogContent').innerHTML=html;
  const title=$('#dialogContent h2');
  title.tabIndex=-1;
  modal.setAttribute('aria-label',title.textContent);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  title.focus({preventScroll:true});
}
modal.addEventListener('close',()=>{
  document.querySelectorAll('.room-tools [aria-expanded]').forEach(el=>el.setAttribute('aria-expanded','false'));
});
function wishPage(wish){
  return '<section class="keepsake">'+eyebrow('Sealed at birth')+'<h3>'+esc(wish.title)+'</h3><p>'+esc(wish.description)+'</p></section>';
}
function sealLetter(wish){
  dialog(flourish()+'<h2>Hatch this wish?</h2><section class="keepsake"><h3>'+esc(wish.title)+'</h3><blockquote>'+esc(wish.description)+'</blockquote></section>'+
    '<p>This egg can hatch only once, and your guardian will always carry this wish.</p>'+
    '<div class="actions">'+button('journal','Review answers')+primary('confirm','Hatch My Egg')+'</div>', 'seal');
}
function dismiss(){if($('#modal').open)$('#modal').close();}
let cursor=Number.isInteger(state.pendingTurn) && state.turns[state.pendingTurn]?state.pendingTurn:null, pearlSide=null, roomLine='', activity='',picked=null;
const quiet=(id,text)=>button(id,text,'textbutton');
const bubble=(label,line)=>'<div class="bubble"><span class="speaker">'+esc(label)+'</span><p tabindex="-1">'+esc(line)+'</p></div>';
function currentPrompt(){
  return localProvider.prompt(cursor===null ? state.turns : state.turns.slice(0,cursor));
}
function conversation(){
  const q=currentPrompt();
  const previous=state.turns[cursor];
  const line=previous?.question || q.text;
  const choices=q.choices.map((answer,i)=>button('pick-'+i,esc(answer),previous?.answer===answer?'option selected':'option')).join('');
  const backFrom=cursor??state.turns.length;
  return bubble('The listening egg',line)+'<div class="choices">'+choices+'</div><div class="minor">'+
    (backFrom>0?quiet('previous','‹ Previous'):'')+quiet('custom',state.pendingAnswer && cursor===null?'Continue my written draft':'Answer in my own words')+quiet('skip','Skip')+
    (state.turns.length?quiet('review','Read my wish ›'):'')+'</div>';
}
function render(focus=false){
  const {stage,guardian,turns,wish}=state;
  document.body.dataset.stage=stage;
  document.body.dataset.activity=activity;
  const visual=({awakening:'hatching',encounter:'encounter',room:'room'})[stage] || (turns.some(t=>t.answer)?'resonating':'listening');
  $('#scene').innerHTML=artwork(visual,guardian);
  const name=guardian?.personality.name;
  if(stage==='room'){
    const greet=document.createElement('button');
    greet.dataset.action='greet';
    greet.setAttribute('aria-label','Greet '+name);
    greet.title='Greet '+name;
    $('#scene .artwork').append(greet);
  }
  let view;
  if(broken)view=bubble('Wish journal','Your journal could not be opened.')+button('privacy','Manage saved data');
  else if(stage==='arrival')view='<h1>The Guardian of My Potential</h1>'+flourish()+'<p class="invitation">A little wish is waiting to be born.</p>'+primary('begin','Begin My Story');
  else if(stage==='talk')view=conversation();
  else if(stage==='review'){
    view='<article class="letter">'+flourish()+'<h2>'+esc(wish.title||'My Origin Wish')+'</h2><p>'+esc(wish.description||'What wish would you like me to carry?')+'</p></article><div class="choices">'+
      (wish.title.trim()&&wish.description.trim()?primary('accept','Yes, that’s my wish'):'')+quiet('revise','Edit wish')+quiet('continue','Keep talking')+'</div>';
  } else if(stage==='awakening')view=bubble('The egg','Then… I think I’m ready to meet you.');
  else if(stage==='encounter')view=bubble(name,guardian.personality.firstLine)+primary('room','Enter our room');
  else {
    let content='';
    if(activity==='talk')content=button('tea','Share a cup of tea');
    if(activity==='play')content=teaTable(picked,picked===pearlSide);
    view=bubble(name,roomLine||'The tea is steeping. There’s a seat for you by the window.')+
      (content?'<div class="activity">'+content+'</div>':'')+roomMenu(activity==='tea'?'talk':activity);
  }
  $('#page').innerHTML=view;
  if(focus){const line=$('#page .bubble p')||$('#page h2');line?.setAttribute('tabindex','-1');line?.focus({preventScroll:true});}
}
async function locked(work){if(navigator.locks) return navigator.locks.request(journalKey,work);return work();}
async function commit(next){state=await locked(()=>save(localStorage,next,journalKey));announce('');dismiss();render(true);}
function history(){
 let body='<h2>'+(state.guardian?'Diary':'Wish journal')+'</h2>';
 if(state.guardian)body+=wishPage(state.guardian.origin.wish);
 if(!state.turns.length)body+='<p>Your conversation will appear here as you go.</p>';
 state.turns.forEach((t,i)=>{body+='<div class="entry"><p><strong>'+esc(t.question)+'</strong></p><p>'+esc(t.answer||'Skipped')+'</p>'+(!state.guardian?button('edit-'+i,'Edit this response','textbutton'):'')+'</div>';});
 dialog(body,'book');
}
const draft=()=>({title:$('#title').value.trim(),description:$('#description').value.trim()});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let busy=false;
async function interact(task){
  if(busy)return;
  busy=true;
  try{await task();}
  catch(error){announce(error.message);}
  finally{busy=false;}
}
async function addTurn(answer,trigger){
  const scene=$('#scene');
  dismiss();
  trigger?.classList.add('pressed');
  scene.classList.add('listening');
  try{
    await wait(reduced()?145:235);
    await recordTurn(answer);
  }finally{
    scene.classList.remove('listening');
    trigger?.classList.remove('pressed');
  }
}
async function recordTurn(answer){
  if(state.guardian || !['review','talk'].includes(state.stage))return;
  let next;
  if(cursor!==null) next={...editAnswer(state,cursor,answer),stage:'talk'};
  else{
    const q=currentPrompt();
    next={...state,stage:'talk',pendingAnswer:'',wish:null,turns:[...state.turns,{topic:q.topic,question:q.text,answer}]};
  }
  if(cursor!==null && state.turns[cursor]?.answer===answer && cursor+1<state.turns.length){
    cursor++;dismiss();render(true);return;
  }
  cursor=null;next={...next,pendingTurn:null,pendingAnswer:''};
  if(next.turns.at(-1)?.topic==='inner'||next.turns.at(-1)?.topic==='reflection')next=review(next);
  await commit(next);
}
function customAnswer(){
  const value=cursor===(state.pendingTurn??null) && state.pendingAnswer ? state.pendingAnswer : state.turns[cursor]?.answer;
  dialog('<h2>Your own words</h2><form id="reply"><label for="answer">'+esc(currentPrompt().text)+'</label><textarea required maxlength="1800" id="answer">'+esc(value||'')+'</textarea><button class="primary">Share with the egg</button> '+button('pause','Bookmark draft').replace('<button ','<button type="button" ')+'</form>');
  $('#answer').focus();
}
function editWish(){
 const wish=state.wish;
 dialog('<h2>Revise your letter</h2><form id="wish"><label for="title">Wish title</label><input required maxlength="120" id="title" value="'+esc(wish.title)+'"><label for="description">Your wish</label><textarea required maxlength="2000" id="description">'+esc(wish.description)+'</textarea><button class="primary">Keep these words</button></form>');
}
async function action(a,triggerButton){
 if(triggerButton.closest('.room-tools') && ['profile','journal','mirror'].includes(a)){
   triggerButton.setAttribute('aria-expanded','true');
 }
 if(a==='close'){dismiss();return;}
 if(a==='start-over' && !state.guardian)dialog('<h2>Start over?</h2><p>Clear your answers and unconfirmed wish, and return to the first question?</p>'+button('close','Keep my draft')+' '+button('clear-draft','Start Over'));
 if(a==='clear-draft'){
   const next=startOver(state);
   await commit(next);
   cursor=null;render(true);
 }
 if(a==='demo-menu' && local){
   const controls=demo?button('restart-prompt','Restart Demo')+' '+button('leave-demo','Return to my story'):button('open-demo','Open demo');
   dialog('<h2>Demo tools</h2><p>The demo has its own journal on this device.</p>'+controls);
 }
 if(a==='open-demo' && local)location.assign('?demo=1');
 if(a==='leave-demo' && demo)location.assign(location.pathname);
 if(a==='restart-prompt' && demo)dialog('<h2>Restart Demo?</h2><p>Clear the demo journal and return to Welcome?</p>'+button('close','Keep playing')+' '+button('restart-demo','Restart Demo'));
 if(a==='restart-demo' && demo){await locked(()=>restartDemo(localStorage,state.revision));location.reload();return;}
 if(a==='menu')dialog('<h2>My storybook</h2><div class="choices">'+button('pause','Bookmark &amp; pause')+button('privacy','Privacy &amp; saved data')+button('about','About EGG')+(!state.guardian && ['talk','review'].includes(state.stage)?button('start-over','Start Over'):'')+(local?button('demo-menu','Demo tools'):'')+'</div>');
 if(a==='about')dialog('<h2>About EGG</h2><p>EGG — The Guardian of My Potential is an interactive companion project for MSTU 5003/5013 at Teachers College, Columbia University. A guardian takes shape around a wish you choose to keep.</p><p>This prototype uses simulated conversation and locally generated characters. The art and dialogue are original.</p>');
 if(a==='privacy')dialog('<h2>Your saved data</h2><p>This prototype saves your replies, wish and guardian in this browser on this device. Anyone with access to this browser profile can read them. No conversation or video is sent to an AI provider.</p>'+button('delete-prompt','Delete my local data'));
 if(a==='delete-prompt')dialog('<h2>Delete this journal?</h2><p>This permanently removes your saved conversation, wish and guardian from this browser. This cannot be undone.</p>'+button('delete','Permanently delete my data'));
 if(a==='delete'){await locked(()=>localStorage.removeItem(journalKey));location.reload();return;}
 if(a==='journal'){
   history();
 }
 if(a.startsWith('edit-') || a==='previous'){
   cursor=a==='previous'?(cursor??state.turns.length)-1:Number(a.slice(5));
   if(!state.turns[cursor])return;
   dismiss();if(state.stage==='review')await commit({...state,stage:'talk'});else render(true);
 }
 if(a.startsWith('pick-'))await addTurn(currentPrompt().choices[Number(a.slice(5))],triggerButton);
 if(a==='custom')customAnswer();
 if(a==='revise')editWish();
 if(a==='accept')sealLetter(state.wish);
 if(a==='greet' && state.stage==='room'){
   const greetings={
     curious:'Did you hear that? I think the teacups just whispered something.',
     'quietly bold':'I waved first this time. Did you see?',
     dreamy:'Oh. I was following a cloud. It looked a little like you.',
     stubborn:'I said I’d wait by the window. And here I am.'
   };
   roomLine=greetings[state.guardian.personality.traits[0]] || 'Oh. I didn’t hear you come in.';
   activity='';
   render(true);
   $('#scene .artwork').classList.add('greeting');
 }
 if(a==='talk'){
   activity='talk';
   roomLine=state.guardian.personality.opinions[0];
   render(true);
 }
 if(a==='play'){
   activity='play';
   picked=null;
   roomLine='I hid a pearl beneath a teacup. Which one shall we lift?';
   pearlSide=Math.random()<.5?'left':'right';
   render(true);
 }
 if(a.startsWith('cup-') && activity==='play' && !picked){
   picked=a.slice(4);
   const won=picked===pearlSide;
   const table=$('.activity');
   table.innerHTML=teaTable(picked,won);
   await wait(reduced()?50:330);
   roomLine=won?'There it is! A little pearl for our tea table.':'Just a sugar cube! The pearl was under the other cup.';
   const line=$('.bubble p');
   line.textContent=roomLine;
   line.focus({preventScroll:true});
   table.insertAdjacentHTML('beforeend',quiet('play','Play again'));
 }
 if(a==='mirror')dialog(eyebrow('In development')+'<h2>Magic Mirror</h2><p>The mirror is covered for now. Live fashion isn’t available in this version.</p>'+button('close','Back to the room'));
 if(a==='room' && state.stage==='encounter')await commit(enterRoom(state));
 if(a==='tea' && state.stage==='room'){
   activity='tea';
   roomLine='I was just '+state.guardian.personality.habits[0]+'. I saved the chipped cup for myself. I like the shape of its handle.';
   render(true);
 }
 if(a==='profile' && state.guardian){
   const g=state.guardian;
   dialog(eyebrow('Guardian profile')+'<h2>'+esc(g.personality.name)+'</h2>'+wishPage(g.origin.wish)+
     '<section class="chapter"><h3>At birth</h3><p>'+esc(g.origin.symbol||g.visual.symbol)+' · '+esc(g.origin.belief)+'</p>'+quiet('origin','Our Origin Wish')+'</section>'+
     '<section class="chapter"><h3>These days</h3><p>'+esc(g.personality.traits.join(' and '))+'. Fond of '+esc(g.personality.interests.join(', '))+'.</p><p>'+esc(g.visual.fashionDNA)+'.</p></section>','book');
 }
 if(a==='pause'){
   if(state.stage==='talk' && $('#answer')){
     const text=$('#answer').value;
     await commit({...state,pendingAnswer:text,pendingTurn:cursor});
   }
   dismiss();
   announce('Bookmark placed. Your story is saved in this browser.');
 }
 if(a==='begin')await commit({...state,stage:'talk'});
 if(a==='skip')await addTurn('',triggerButton);
 if(a==='review'){cursor=null;await commit(review(state));}
 if(a==='continue'){cursor=null;await commit({...state,stage:'talk'});}
 if(a==='confirm' && state.stage==='review' && $('#modal').open){
   await commit(confirmWish(state,state.wish,true));
   await reveal();
 }
 if(a==='resume' && state.stage==='awakening'){render();await reveal();}
 if(a==='origin'){const g=state.guardian;dialog('<h2>'+esc(g.origin.wish.title)+'</h2><blockquote>'+esc(g.origin.wish.description)+'</blockquote><p class="small">Carried by '+esc(g.personality.name)+' since '+new Date(g.origin.born).toLocaleDateString()+'.</p>','book');}
}
// The origin was sealed before playback. Resuming never generates a second guardian.
async function reveal(){
  const still=reduced();
  const scene=$('#scene');
  const footer=$('footer');
  footer.inert=true;
  try{
    await wait(still?1450:1900);
    scene.innerHTML=artwork('encounter',state.guardian);
    scene.classList.add('unveiled');
    $('#page').replaceChildren();
    await wait(still?480:780);
    await commit({...state,stage:'encounter'});
  }catch(error){
    $('#page').innerHTML=primary('resume','Meet my guardian');
    throw error;
  }finally{
    scene.classList.remove('unveiled');
    footer.inert=false;
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-action]');
  if(target)interact(()=>action(target.dataset.action,target));
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  interact(async ()=>{
    if(e.target.id==='reply'){
      const answer=$('#answer').value.trim();
      if(answer)await addTurn(answer);
      else announce('Write a few words, or skip this thought.');
    }
    if(e.target.id==='wish'){
      const wish=draft();
      if(!wish.title||!wish.description){announce('Give your wish a title and a few words before hatching.');return;}
      await commit({...state,wish});
    }
  });
});
window.addEventListener('storage',e=>{if(e.key===journalKey || e.key===null)location.reload();});
document.querySelectorAll('.flower').forEach(el=>el.innerHTML=rosette());
render();
if(state.stage==='awakening' && !broken)interact(reveal);
