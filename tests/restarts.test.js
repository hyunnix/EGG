import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,KEY,DEMO_KEY,localProvider,review,confirmWish,save,load,startOver,restartDemo,localDemoAvailable,opening} from '../dist/model.js';

test('every reachable authored reply and custom-answer detour has four distinct choices',()=>{
  const seen=new Set(), topics=new Set();
  function visit(turns){
    const q=localProvider.prompt(turns);
    // Routing depends on the topics covered and the last reply.
    const route=JSON.stringify([[...new Set(turns.map(t=>t.topic))].sort(),turns.at(-1)?.answer]);
    if(seen.has(route))return;
    seen.add(route);topics.add(q.topic);
    assert.equal(q.choices.length,4,q.text);
    assert.equal(new Set(q.choices.map(s=>s.trim().toLowerCase())).size,4,q.text);
    assert.ok(q.choices.every(s=>s.trim().length>0));
    for(const answer of [...q.choices,'','I should make art','I have no idea','It costs money','I sketch on paper']){
      visit([...turns,{topic:q.topic,answer}]);
    }
  }
  visit([]);
  assert.deepEqual([...topics].sort(),['acceptance','aspiration','curiosity','distance','inner','meaning','ownership','reflection']);
});

test('Start Over clears the complete draft at either pre-birth stage',()=>{
  for(const stage of ['talk','review']){
    const reset=startOver({...fresh(),stage,revision:12,pendingTurn:2,pendingAnswer:'draft',turns:[{answer:'old'}],wish:{title:'old',description:'words'}});
    assert.deepEqual(reset,{...fresh(),revision:12,stage:'talk'});
    assert.equal(localProvider.prompt(reset.turns).text,opening);
  }
});

test('a demo reset after birth touches only the demo journal and rejects stale writes',()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const initial=review({...fresh(),stage:'talk',turns:[{topic:'aspiration',answer:'Make paper worlds.'}]});
  const birth=()=>confirmWish(initial,initial.wish,true);
  const personal=birth();
  personal.guardian.relationship.memories.push('Tea in the parlour');
  save(storage,personal);
  const original=data.get(KEY);
  const trial=save(storage,{...birth(),stage:'room'},DEMO_KEY);
  assert.throws(()=>startOver(trial));
  assert.throws(()=>startOver(load(storage)));
  assert.throws(()=>save(storage,{...fresh(),revision:load(storage).revision}));
  assert.throws(()=>confirmWish(load(storage),initial.wish,true));
  const reset=restartDemo(storage,trial.revision);
  assert.deepEqual(load(storage,DEMO_KEY),{...fresh(),revision:reset.revision});
  assert.throws(()=>save(storage,trial,DEMO_KEY));
  assert.throws(()=>restartDemo(storage,trial.revision));
  assert.equal(data.get(KEY),original);
});

test('demo tools are available only on loopback hosts',()=>{
  for(const host of ['localhost','127.0.0.1','[::1]'])assert.ok(localDemoAvailable(host));
  for(const host of ['egg.example','localhost.example',''])assert.equal(localDemoAvailable(host),false);
});
