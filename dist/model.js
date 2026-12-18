import {withReplies} from './dialogue.js';
export const KEY = 'egg.sanctuary.v1';
export const DEMO_KEY = 'egg.demo.v1';
export const opening = 'If you could become any version of yourself, who would you want to be?';
export const fresh = () => ({version:1, revision:0, stage:'arrival', turns:[], wish:null, guardian:null});
const topics = ['aspiration','meaning','distance','acceptance','inner'];
function excerpt(text) { return text.length > 68 ? text.slice(0,65)+'…' : text; }

// Local simulation. The production provider will return the same turn and profile shapes.
export const localProvider = {
  prompt(turns) {
    if (!turns.length) return withReplies('aspiration',opening,turns);
    const answered = new Set(turns.map(t=>t.topic));
    const last = turns.at(-1).answer;
    let topic = topics.find(x=>!answered.has(x)) || 'reflection';
    if (/figuring it out|not sure|don.t know|unsure|no idea/i.test(last) && !answered.has('curiosity')) topic='curiosity';
    else if (/expect|should|supposed/i.test(last) && !answered.has('ownership')) topic='ownership';
    else if (/\b(money|time|costs?|afford)\b/i.test(last) && !answered.has('distance')) topic='distance';
    const texts = {
      curiosity:'What is something you recently wanted to try, even just for an afternoon?',
      meaning:last ? 'What matters most to you about these words? “'+excerpt(last)+'”' : 'Is there something you would like this wish to make room for?',
      distance:'What, if anything, makes that possibility difficult to explore right now?',
      acceptance:'What part of who you are today would you like to bring along?',
      inner:'If the path changes, what wish would you still want to keep?',
      ownership:'Which part of that expectation, if any, feels like your own wish?',
      reflection:'Is there anything you would change or add before we put your wish into words?'
    };
    return withReplies(topic,texts[topic],turns);
  },
  propose(turns) {
    const answers=turns.filter(t=>t.answer.trim());
    const core=answers.findLast(t=>['inner','ownership','reflection'].includes(t.topic)) || answers[0];
    const first=answers.find(t=>t.topic==='aspiration');
    if(first && core && first!==core){
      const beginning=first.answer.startsWith('Someone ') ? 'I want to be '+first.answer.replace(/^Someone /,'someone ') : first.answer;
      return {title:'My Origin Wish',description:beginning+' '+core.answer};
    }
    return {title:'My Origin Wish',description:core?.answer || ''};
  },
  generate(wish,turns,id,born) {
    const seed=Array.from(JSON.stringify([wish,turns.map(t=>t.answer)])).reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261);
    const pick=(list,shift)=>list[(seed>>>shift)%list.length];
    const name=pick(['Lu','Ori','Ni','Ao','Ve','Me'],0)+pick(['mi','velle','rin','lo','ka'],6);
    const symbol=pick(['crescent','ribbon','four-point star','pearl'],9);
    const habit=pick(['collecting crooked buttons','sketching clouds','sorting tiny shells','folding paper wings'],12);
    const trait=pick(['curious','quietly bold','dreamy','stubborn'],16);
    const introductions={curious:'Was that your voice through the shell? I kept a little space beside me for it.', 'quietly bold':'I packed one thing for the journey. This '+symbol+' is yours to hold if you like.', dreamy:'I dreamed my shell was a room with two chairs. Shall we see if I was close?', stubborn:'My ribbon came untied three times on the way out. I wore it anyway.'};
    const firstLine='I’m '+name+'. '+introductions[trait];
    return {origin:{id,born,symbol,wish:{...wish},belief:'A wish can take an unexpected shape.',anchor:symbol+' keeper of '+wish.title},
      personality:{name,traits:[trait,'observant'],strengths:['noticing details'],imperfections:['hesitates over introductions'],style:'small, concrete observations',interests:[habit],preferences:['uneven little treasures'],habits:[habit],opinions:['A crooked seam can be worth keeping.'],firstLine},
      visual:{appearance:'a tiny ink-drawn guardian in a rose atelier dress',symbol,palette:[pick(['#e896b4','#e8b9bc','#eab0cb','#edc8c4'],20),'#f5f1ee'],silhouette:'bell skirt',accessories:[symbol],features:['scalloped hem'],fashionDNA:'layered cotton, black ribbon piping and a '+symbol+' motif'},
      relationship:{memories:[],conversations:[],experiences:[],developments:[],preferences:[],changes:[]}};
  }
};
export function review(state) {
  if(state.guardian || !['talk','review'].includes(state.stage)) throw Error('A wish can only be reviewed before hatching.');
  return {...state,stage:'review',wish:state.wish || localProvider.propose(state.turns)};
}
export function editAnswer(state,index,answer) {
  if(state.guardian || !['talk','review'].includes(state.stage) || !state.turns[index]) throw Error('This page is sealed.');
  if(state.turns[index].answer===answer.trim())return state;
  const turns=[...state.turns.slice(0,index),{...state.turns[index],answer:answer.trim()}];
  return {...state,turns,pendingAnswer:'',wish:localProvider.propose(turns)};
}
export function enterRoom(state) {
  if(state.stage!=='encounter' || !state.guardian) throw Error('Meet your guardian before entering the room.');
  return {...state,stage:'room'};
}
export function confirmWish(state,wish,confirmed,provider=localProvider) {
  if(!confirmed || state.stage!=='review' || state.guardian || !wish.title.trim() || !wish.description.trim()) throw Error('Review and explicitly confirm a written wish first.');
  const clean={title:wish.title.trim(),description:wish.description.trim()};
  let guardian;
  try {
    guardian=provider.generate(clean,state.turns,crypto.randomUUID(),new Date().toISOString());
  } catch {
    throw Error('Your egg could not hatch this time. Your wish is saved. Please try again.');
  }
  if (!validGuardian(guardian) || JSON.stringify(guardian.origin.wish)!==JSON.stringify(clean)) throw Error('Generation failed. Your wish is still editable.');
  return {...state,stage:'awakening',wish:clean,guardian};
}
function validGuardian(g) {
  const words = value => typeof value === 'string' && value.trim().length > 0;
  const lists = (object,keys) => keys.every(key=>Array.isArray(object?.[key]) && object[key].every(words));
  const fields = (object,keys) => keys.every(key=>words(object?.[key]));
  return fields(g?.origin,['id','born','belief','anchor']) && fields(g.origin.wish,['title','description'])
    && fields(g.personality,['name','style','firstLine'])
    && lists(g.personality,['traits','strengths','imperfections','interests','preferences','habits','opinions'])
    && fields(g.visual,['appearance','symbol','silhouette','fashionDNA'])
    && lists(g.visual,['palette','accessories','features']) && g.visual.palette.length >= 2
    && ['memories','conversations','experiences','developments','preferences','changes'].every(key=>Array.isArray(g.relationship?.[key]));
}
export function load(storage,key=KEY) {
  const raw=storage.getItem(key);
  if(raw===null) return fresh();
  const state=JSON.parse(raw);
  if(state.version!==1 || !Number.isInteger(state.revision) || !Array.isArray(state.turns) || !['arrival','talk','review','awakening','encounter','room'].includes(state.stage) || (['awakening','encounter','room'].includes(state.stage) ? !validGuardian(state.guardian) : state.guardian!==null)) throw Error('This saved journal could not be read.');
  return state;
}
export function save(storage,state,key=KEY) {
  const previous=load(storage,key);
  if(previous.revision!==state.revision) throw Error('Your journal changed in another tab. Reload to continue.');
  if(previous.guardian && (JSON.stringify(previous.guardian.origin)!==JSON.stringify(state.guardian?.origin) || !['awakening','encounter','room'].includes(state.stage))) throw Error('The guardian’s origin is sealed.');
  const next={...state,revision:state.revision+1};
  storage.setItem(key,JSON.stringify(next));
  return next;
}

export function startOver(state) {
  if(state.guardian || !['talk','review'].includes(state.stage)) throw Error('Only an unhatched conversation can start over.');
  return {...fresh(),revision:state.revision,stage:'talk'};
}

export function localDemoAvailable(hostname) {
  return ['localhost','127.0.0.1','[::1]'].includes(hostname);
}

export function restartDemo(storage,revision) {
  const current=load(storage,DEMO_KEY);
  if(current.revision!==revision) throw Error('The demo changed in another tab. Reload before restarting.');
  const next={...fresh(),revision:revision+1};
  storage.setItem(DEMO_KEY,JSON.stringify(next));
  return next;
}
