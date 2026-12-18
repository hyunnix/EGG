import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY,fresh,localProvider,review,editAnswer,confirmWish,load,save,opening} from '../dist/model.js';

function journal(){
  const values=new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
function draft(){
  return review({...fresh(),stage:'talk',turns:[{topic:'aspiration',question:opening,answer:'Design costumes.'}]});
}
function birth(){const s=draft();return confirmWish(s,s.wish,true);}
test('the egg opens with the required question and adapts without confusing costumes and costs',()=>{
  assert.equal(localProvider.prompt([]).text,opening);
  assert.match(localProvider.prompt(draft().turns).text,/Design costumes/);
  assert.equal(localProvider.prompt([{topic:'aspiration',answer:'The cost makes it tricky'}]).topic,'distance');
  assert.equal(localProvider.prompt([{topic:'aspiration',answer:'I should be a designer'}]).topic,'ownership');
});
test('skipped answers are optional and edits regenerate the proposed wish',()=>{
  const s=editAnswer(draft(),0,'Make space to explore.');
  assert.equal(s.wish.description,'Make space to explore.');
  assert.equal(editAnswer(s,0,'').wish.description,'');
});
test('review and a nonblank explicitly confirmed wish are required',()=>{
  const s=draft();
  assert.equal(s.guardian,null);
  assert.throws(()=>confirmWish(s,s.wish,false));
  assert.throws(()=>confirmWish({...s,stage:'talk'},s.wish,true));
  assert.throws(()=>confirmWish(s,{title:'wish',description:' '},true));
});
test('an invalid generator result leaves the reviewed wish editable',()=>{
  const s=draft();
  assert.throws(()=>confirmWish(s,s.wish,true,{generate:()=>({})}));
  assert.equal(s.guardian,null);
  assert.equal(editAnswer(s,0,'A revised wish').wish.description,'A revised wish');
});
test('awakening and encounter restore the original profile after reload',()=>{
  const db=journal();
  const sealed=save(db,birth());
  assert.deepEqual(load(db),sealed);
  save(db,{...load(db),stage:'encounter'});
  assert.deepEqual(load(db).guardian,sealed.guardian);
  assert.throws(()=>confirmWish(load(db),sealed.wish,true));
  assert.throws(()=>editAnswer(load(db),0,'change'));
});
test('ordinary saves cannot erase or replace a sealed origin',()=>{
  const db=journal(),s=save(db,birth());
  const changed=structuredClone(s);changed.guardian.origin.wish.description='Something else';
  assert.throws(()=>save(db,changed));
  assert.throws(()=>save(db,{...fresh(),revision:s.revision}));
  assert.deepEqual(load(db).guardian.origin,s.guardian.origin);
});
test('stale tabs cannot replace a newly hatched guardian',()=>{
  const db=journal(),s=save(db,draft());
  const first=save(db,confirmWish(s,s.wish,true));
  assert.throws(()=>save(db,confirmWish(s,s.wish,true)));
  assert.deepEqual(load(db),first);
});
test('corrupt records are preserved and explicit deletion leaves a fresh journal',()=>{
  const db=journal();db.setItem(KEY,'invalid');
  assert.throws(()=>load(db));assert.equal(db.getItem(KEY),'invalid');
  db.removeItem(KEY);assert.deepEqual(load(db),fresh());
});

test('entering the room after reveal preserves identity on refresh, including older profiles',async()=>{
  const {enterRoom}=await import('../dist/model.js');
  assert.throws(()=>enterRoom(fresh()));
  const db=journal(),s=birth();
  delete s.guardian.origin.symbol; // November journals stored the symbol on visual.
  const encounter=save(db,{...s,stage:'encounter'});
  save(db,enterRoom(encounter));
  assert.equal(load(db).stage,'room');
  assert.deepEqual(load(db).guardian,encounter.guardian);
});
test('changing a preference in the room preserves the whole immutable origin',()=>{
  const db=journal(),s=save(db,{...birth(),stage:'room'});
  const next=structuredClone(s);
  next.guardian.personality.preferences.push('striped teacups');
  save(db,next);
  assert.deepEqual(load(db).guardian.origin,s.guardian.origin);
});
test('provider exceptions give a recoverable message before any birth takes place',()=>{
  const s=draft();
  assert.throws(()=>confirmWish(s,s.wish,true,{generate(){throw Error('unavailable')}}),/Your wish is saved/);
  assert.equal(s.guardian,null);
});
test('a bookmarked draft survives closing and reopening the conversation',()=>{
  const db=journal();
  save(db,{...fresh(),stage:'talk',pendingAnswer:'A thought still in progress'});
  assert.equal(load(db).pendingAnswer,'A thought still in progress');
});
test('an uncertain answer opens a curiosity prompt',()=>{
  assert.equal(localProvider.prompt([{topic:'aspiration',answer:'I don’t know.'}]).topic,'curiosity');
});

test('opening choices lead to different questions and reply sets',()=>{
  const openingTurn=localProvider.prompt([]);
  assert.equal(openingTurn.choices.length,4);
  const follow=openingTurn.choices.map(answer=>localProvider.prompt([{topic:'aspiration',answer}]));
  assert.equal(new Set(follow.map(q=>q.text)).size,4);
  assert.equal(new Set(follow.map(q=>q.choices.join('|'))).size,4);
});
test('changing an earlier answer discards dependent turns and the old letter',()=>{
  const s=draft();
  s.turns.push({topic:'inner',question:'What would you keep?',answer:'My sketchbook.'});
  const next=editAnswer(s,0,'Someone loved and understood.');
  assert.equal(next.turns.length,1);
  assert.doesNotMatch(next.wish.description,/sketchbook/);
  assert.match(localProvider.prompt(next.turns).text,/understood/);
  assert.deepEqual(editAnswer(s,0,s.turns[0].answer),s);
});
test('a completed branch offers the five dimensions and carries the wish into birth',()=>{
  const state={...fresh(),stage:'talk'};
  for(let i=0;i<5;i++){
    const q=localProvider.prompt(state.turns);
    state.turns.push({topic:q.topic,question:q.text,answer:q.choices[0]});
  }
  assert.deepEqual(state.turns.map(t=>t.topic),['aspiration','meaning','distance','acceptance','inner']);
  const letter=review(state);
  assert.match(letter.wish.description,/brave/);
  assert.match(letter.wish.description,/exploring/);
  assert.deepEqual(confirmWish(letter,letter.wish,true).guardian.origin.wish,letter.wish);
});
