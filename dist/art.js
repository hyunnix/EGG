// A paper-theatre illustration assembled from reusable ink drawings.
const ink = '#282226';
const paper = '#fff8ee';
const pink = '#e8a7b9';
const deepPink = '#be6a83';
const contour = 'M238 107C216 107 186 144 170 182C151 226 153 267 174 293C191 314 216 326 239 327C272 328 302 309 314 279C331 238 317 189 294 151C274 118 253 106 238 107Z';
const path = (d,fill='none',width=1.5,extra='') => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ellipse=(cx,cy,rx,ry,fill,width=1.2)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`;
const group = (transform,content)=>`<g transform="${transform}">${content}</g>`;
const repeat = (n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const use = (id,transform)=>`<use href="#eg-${id}" transform="${transform}"/>`;
const squareSpark = (x,y,size)=>group(`translate(${x} ${y}) scale(${size})`,path('M0-7Q.5-1 5 0Q1 1 0 7Q-.6 1-5 0Q-.7-1 0-7Z',paper,1.1));

function rose() {
  return path('M-22-3Q-29-9-24-17Q-18-22-13-20Q-14-26-7-27Q2-31 7-24Q16-27 21-21Q27-16 24-10Q32-6 27 2Q29 12 19 15Q18 24 8 23Q2 28-7 23Q-18 25-20 17Q-30 15-26 7Q-31 1-22-3Z',pink,2)
    +path('M-22-4Q-23-15-14-16Q-6-22 2-17Q9-21 17-15Q20-9 17-3M-23 5Q-20 12-10 14Q-2 21 9 16Q20 14 23 5M-17-7Q-12-13-6-11Q-.5-19 8-13Q16-12 16-5Q17 2 10 5M-20-3Q-22 4-11 8Q-6 14 1 13Q9 13 11 6Q20 4 22-3M-11 6Q-17 1-11-5Q-8-7-3-6Q-2-11 5-9Q12-8 11-2Q11 3 5 5Q2 9-4 6Q-10 6-11 0M-6-3Q-.5-6 3-2Q6-4 6 0Q5 4 0 3Q-5 4-6 0Q-7-2-3-2', 'none',1.6)
    +path('M-20 10l5 2m-3-5 6 3m5 8 7 1m12-34 4 3m-14-12 4 2m15 19-3 4m-31-22 5-2','none',.7);
}
function leaf() {
  return path('M0 0Q5-10 3-17L7-15Q8-25 2-36Q-8-30-11-20L-8-21Q-12-12-6-5Z',ink,1)
    +'<path d="M-2-3Q-4-16 2-32M-3-12l-4-7m5 2 6-7" stroke="'+paper+'" stroke-width="1" fill="none"/>';
}
function bouquet(x,y,scale,angle) {
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,use('leaf','translate(-10 3) rotate(-85)')+use('leaf','translate(-7 2) rotate(-42)')+use('leaf','translate(12 3) rotate(44)')+use('leaf','translate(11 4) rotate(88)')+use('rose','scale(.99)')+use('rose','translate(26 12) scale(.55)'));
}
function definitions() {
  return `<defs>
    <pattern id="eg-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="#55444b"/></pattern>
    <pattern id="eg-fine" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V4" stroke="${ink}" stroke-width=".8"/></pattern>
    <pattern id="eg-check" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(41)"><rect width="18" height="18" fill="${paper}"/><path d="M0 0h9v9H0zM9 9h9v9H9z" fill="${pink}"/><path d="M2 0v18M0 2h18" stroke="${ink}" stroke-width=".65"/></pattern>
    <clipPath id="eg-field"><ellipse cx="240" cy="219" rx="133" ry="168"/></clipPath>
    <clipPath id="eg-shell"><path d="${contour}"/></clipPath>
    <g id="eg-rose">${rose()}</g><g id="eg-leaf">${leaf()}</g>
  </defs>`;
}
function frame() {
  const lace = repeat(70,i=>{
    const a = i*2*Math.PI/70;
    const x=240+147*Math.cos(a), y=219+183*Math.sin(a);
    const angle = Math.atan2(147*Math.sin(a),183*Math.cos(a))*180/Math.PI+90;
    return group(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`,path('M-8 1Q-9-6-5-7Q-6-13 0-14Q6-14 5-8Q11-7 8 1Z',paper,1.45)+path('M-4-1Q-6-5-3-5Q-4-10 0-10Q4-9 2-5Q7-5 4-1','none',.85)+ellipse(0,-4,1,2,ink,.5));
  });
  const beads=repeat(110,i=>{
    const a=i*2*Math.PI/110;
    return ellipse((240+140*Math.cos(a)).toFixed(1),(219+175*Math.sin(a)).toFixed(1),1.6,1.6,paper,.55);
  });
  const scroll = path('M-2 110C-33 91-49 56-43 23C-38-8-76-21-80 4C-83 19-60 23-61 9C-61 3-68 2-68 8M-41 35C-54 20-68 33-66 44Q-65 56-55 52Q-49 48-54 45M-35 67Q-60 72-69 51Q-75 38-86 47Q-93 55-84 60M-54 67Q-67 75-63 84Q-59 91-55 85M-25 85Q-39 87-42 102', 'none',2.6)
    +path('M-42 47Q-52 29-57 34Q-61 40-42 47M-36 66Q-45 57-45 52Q-37 52-36 66M-65 32Q-71 25-75 29Q-75 35-65 32M-68 54Q-70 64-77 65Q-80 58-68 54M-53 74Q-51 84-45 85Q-45 78-53 74',ink,1);
  return group('translate(128 176) rotate(5)',scroll)+group('translate(352 176) scale(-1 1) rotate(5)',scroll)
    +lace+ellipse(240,219,147,183,pink,2.9)+ellipse(240,219,143.8,179,ink,1.3)+beads+ellipse(240,219,136,171.5,paper,1.4)
    +ellipse(240,219,133,168,'#f9dce1',1.8);
}
function ribbon() {
  const loop=path('M-2 2Q-28-22-52-27Q-62-30-65-16Q-66-9-70-3Q-74 4-65 10Q-46 24-10 10Z',pink,2.3)
    +path('M-63 6Q-53 2-38 4L-6 7Q-49 20-63 6Z',deepPink,1.4)
    +path('M-60-22Q-42-18-20-4M-61-17Q-48-16-38-12M-53-5Q-33-5-14 3M-60 1Q-45 0-33 2','none',.8);
  const tail=path('M-3 5C-25 24-52 38-71 27C-86 18-94 22-93 32C-91 49-66 59-51 55C-70 72-93 70-108 58L-105 75L-119 74C-95 94-56 88-39 63C-25 40-13 28 4 17Z',pink,2)
    +path('M-93 29Q-89 24-80 31Q-65 40-52 37Q-65 51-77 46Q-89 42-93 29Z',deepPink,1.2)
    +path('M-3 11Q-25 31-47 43M-42 58Q-63 87-103 76M-55 63Q-76 80-94 76','none',.9);
  return group('translate(240 49) rotate(-6)',group('translate(0 0) rotate(4)',tail)+group('scale(-1 1) rotate(-9)',tail)+loop+group('scale(-1 1) rotate(-6)',loop)+path('M-8-5Q-1-9 7-4L10 9Q4 16-5 13L-10 5Z',pink,2.2)+path('M-5-3Q0 2-1 10M4-2L7 7','none',.8));
}
function setting() {
  const rays=repeat(44,i=>{
    const angle=i*Math.PI*2/44;
    const x=(rx)=> (240+rx*Math.cos(angle)).toFixed(1);
    const y=(ry)=> (219+ry*Math.sin(angle)).toFixed(1);
    return path(`M${x(139)} ${y(173)}L${x(104+i%4*4)} ${y(130+i%3*8)}`,'none',i%4===0?1.3:.65);
  });
  return '<g clip-path="url(#eg-field)">'+rays+ellipse(240,327,59,8,'url(#eg-dots)',0)+
    [[150,142,1.1],[323,191,.8],[174,118,.9],[330,267,.9],[302,329,.65],[141,251,.7],[257,92,.62],[180,325,.7]].map(v=>squareSpark(...v)).join('')+'</g>';
}
function shell(stage) {
  const swirls = path('M163 188Q185 179 193 154Q204 127 221 126Q236 125 229 135Q224 140 221 135M178 168Q182 146 192 141Q200 137 198 143M310 201Q293 184 289 162Q282 144 270 141Q253 136 256 150Q259 155 263 151M289 173Q303 179 306 190M170 274Q185 304 220 306Q237 306 238 297Q236 291 231 295M312 268Q296 297 274 299Q254 302 256 291Q259 286 262 291','none',1.7);
  const band='M151 194Q239 246 327 187L327 227Q248 282 151 234Z';
  const center=group('translate(239 232)',path('M0 32C-6 21-31 12-31-6C-31-23-11-28 0-13C14-29 33-23 32-5C31 12 8 24 0 32Z',ink,1.7)+path('M0 24C-5 17-26 7-25-6C-24-19-10-21 0-7C11-21 26-20 26-6C25 7 7 18 0 24Z',paper,1.2)+path('M0 17C-4 12-20 3-19-6C-18-16-6-15 0-2C7-15 19-15 19-6C19 3 4 13 0 17Z',pink,1.3)+path('M0-6l-4 9h4l-2 8 7-12H1Z',ink,.9)+path('M0 32v7','none',1)+ellipse(0,41,3,3,paper)+path('M0 44l4 7-4 5-4-5Z',pink,1.2));
  const seams=repeat(18,i=>{
    const t=i/17;
    return group(`translate(${155+171*t} ${232+25*Math.sin(t*Math.PI)-9*t}) rotate(${23-53*t})`,path('M-5 0Q-6 8-2 8Q0 14 4 7Q9 7 6-1Z',paper,1)+ellipse(1,5,1.4,1.5,ink,.5));
  });
  return '<g class="eg-object">'+path(contour,paper,3.6)+'<g clip-path="url(#eg-shell)">'+
    path('M238 104C222 135 209 159 207 185C204 230 215 291 239 328C191 325 149 292 151 226C155 169 197 107 238 104Z','#f4cad4',1)+
    path('M255 106C284 152 302 206 292 252Q286 294 265 324Q305 306 320 272Q341 210 295 142Z','url(#eg-dots)',.8)+
    path('M236 106Q183 163 183 221Q179 288 221 325M251 106Q288 174 283 228Q283 284 254 326','none',1.4)+
    path('M242 99Q254 156 251 202M248 269Q247 300 240 324','none',.8)+swirls+
    group('translate(226 133) rotate(-13) scale(.32)',leaf())+group('translate(273 146) rotate(52) scale(.29)',leaf())+group('translate(202 299) rotate(-69) scale(.31)',leaf())+
    seams+path(band,ink,1.7)+path('M151 199Q239 250 327 193L327 221Q248 274 151 229Z','url(#eg-check)',1)+
    repeat(34,i=>{const t=i/33;return ellipse(153+174*t,195+25*Math.sin(Math.PI*t)-8*t,1.55,1.55,paper,.55);})+
    '</g>'+center+path('M217 112Q233 105 246 110M200 128Q188 141 180 158M170 270Q172 283 184 294','none',.85)+
    (stage==='hatching'?cracks():'')+'</g>';
}
function cracks(){
  return [
    'M229 108L227 134 236 140 224 155 231 166 216 182 219 199',
    'M224 155L210 148 202 153 194 145M230 166L249 158 254 165 270 159',
    'M309 288L289 274 293 261 279 253 287 236 272 229M289 274L273 281 266 276'
  ].map((d,i)=>'<g class="eg-fissure" style="--beat:'+(980+i*210)+'ms">'+
    path(d,'none',7,'style="stroke:#fffdfa" pathLength="1"')+
    path(d,'none',3.3,'pathLength="1"')+'</g>').join('');
}
function doll(guardian) {
  // Palette and signature vary with the saved profile while the ink stays consistent.
  const colors=(guardian?.visual?.palette || []).filter(v=>/^#[0-9a-f]{6}$/i.test(v));
  const fabric=colors[0] || pink;
  const signature=guardian?.visual?.symbol || 'ribbon';
  const eye=path('M-9-2Q-8-12 0-12Q8-11 8-1Q7 8 1 10Q-5 10-8 4Z',ink,1.4)+ellipse(-2,-6,3.1,3.8,paper,.3)+ellipse(3,4,1.8,1.8,paper,0)+path('M-9-3Q-11-1-14-5M-9-6Q-14-6-15-11M-6-10Q-10-13-10-15','none',1.6);
  const locks=path('M-25-26Q-49-42-55-23Q-68-9-60 9Q-50 25-53 38Q-55 48-64 41Q-64 60-48 59Q-61 71-66 62Q-60 86-40 71Q-28 66-30 44Q-20 55-23 63Q-11 49-24 27Z',ink,2);
  const sleeve=path('M-12 54Q-28 44-37 57Q-45 67-37 71Q-34 79-27 74Q-23 79-17 71Z',fabric,1.6)+path('M-37 72Q-45 73-52 62Q-54 56-59 58Q-62 60-57 65Q-66 60-66 64Q-67 71-55 77Q-42 87-26 76Z',paper,1.5);
  const hem=repeat(13,i=>{const t=i/12;return group(`translate(${-50+100*t} ${106+12*Math.sin(Math.PI*t)})`,path('M-5 0Q-6 6-2 6Q0 12 3 6Q8 7 6 0Z',paper,1)+ellipse(1,4,1,1,ink,0));});
  let emblem=path('M-7-3L0 0L7-4L6 4L0 2L-7 5Z',pink,1);
  if(signature==='crescent') emblem=path('M3-6Q-8 0 4 6Q-4 9-7 2Q-8-5 3-6Z',pink,1);
  if(signature==='four-point star') emblem=squareSpark(0,0,1);
  if(signature==='pearl') emblem=ellipse(0,0,5,5,paper,1.4);
  return group('translate(240 180)',locks+group('scale(-1 1)',locks)+path('M-23 104L-22 143Q-19 151-14 145L-9 110M9 110L9 143Q14 149 17 145L23 106',paper,1.8)+path('M-23 135l10 1-1 9q-2 9-16 7q-5-6 7-11zM9 135l11-1-2 8q12 5 8 10q-16 5-17-8z',ink,1.6)+
    sleeve+group('scale(-1 1)',sleeve)+hem+path('M-17 50Q-20 64-16 70Q-31 75-52 105Q-32 124 0 120Q30 127 53 106Q41 82 18 71L21 54Z',fabric,2.2)+path('M-18 75Q-26 94-34 110M-10 80Q-15 99-17 114M12 80Q23 99 25 116M19 78Q33 91 39 108','none',1.3)+path('M-17 69Q0 76 18 69L21 75Q2 83-19 76Z',ink,1)+
    path('M-21 49Q-20 65-4 63L0 56Q7 68 18 58L22 49Z',paper,1)+group('translate(0 61)',emblem)+
    path('M-40-10Q-45-47-3-52Q35-57 44-16L40 18Q29 41 3 48Q-22 46-36 27Q-42 15-40-10Z',paper,2.2)+
    path('M-42-3Q-52-31-32-51Q-16-64 6-59Q35-65 45-39Q54-20 40 3Q33-4 34-19Q24-7 9-5Q14-11 15-22Q5-8-11-6Q-8-12-6-18Q-19-7-27-6L-23-15Q-32-3-42-3Z',ink,1.7)+
    '<g fill="none" stroke="'+paper+'" stroke-width="1" stroke-linecap="round"><path d="M-39-23Q-37-41-16-49M-32-23Q-24-38-13-42M-2-32Q11-48 27-44M17-28Q29-37 34-40M-52-16Q-64-2-53 13M-44 30Q-39 42-46 49M54-16Q65 2 54 16M48 31Q41 43 47 51"/></g>'+
    '<g class="eg-eyes">'+group('translate(-19 11) scale(.92)',eye)+group('translate(18 10) scale(-.96 .96)',eye)+'</g>'+path('M-5 30Q0 35 6 29M1 21l-2 2','none',1.2)+path('M-33 23l-2 3m6-2-2 3m58-3-2 3m6-4-2 3','none',.8)+
    group('translate(26 -43) rotate(12) scale(.4)',rose())+path('M22-49Q13-66 6-58Q4-51 20-45M30-52Q38-69 48-60Q49-49 32-46',pink,1.3));
}
function room() {
  const wall=repeat(15,i=>path(`M${107+i*19} 49v269`,'none',.7));
  const window=group('translate(235 102)',path('M0 99V27C0-18 78-18 78 27V99Z',paper,3)+path('M5 94V27C5-11 73-11 73 27V94ZM39 0v94M4 40h70','none',1.7)+
    path('M-6-7Q15-18 39-8Q46 14 14 41L11 52Q16 72 0 100L-6 99Z',pink,1.4)+path('M85-7Q62-17 39-8Q40 18 64 38L68 51Q60 71 77 99L86 99Z',pink,1.4)+path('M-1-6Q3 22 12 39M7-6Q10 18 17 29M76-6Q76 22 66 37M69-5Q67 15 60 26M5 47l9 2m51-5 10 2','none',1));
  const table=group('translate(315 266)',ellipse(0,0,36,7,paper,1.6)+path('M-28 3L-31 40L-27 40L-20 5M24 3L29 40L32 40L29 2',ink,1)+path('M-12-12h17q0 12-9 12q-8 0-8-12ZM5-10q10-3 7 3q-2 4-8 3','none',1.6)+path('M-9-16q-3-3 1-6m5 6q-3-2 0-5','none',.85)+ellipse(-4,0,12,2,paper,1));
  return '<g clip-path="url(#eg-field)">'+wall+path('M100 309Q225 289 380 304V397H100Z','#f1becb',1.5)+repeat(6,i=>path(`M${97+i*42} 302l${(i-3)*17} 85`,'none',.7))+path('M102 324Q236 305 376 318M117 349Q239 335 365 344','none',.8)+window+table+
    group('translate(145 246)',path('M-18 37L-26 3Q-25-12-14-5Q-6-17 5-9Q20-19 22-5L20 22Q28 34 19 40L22 61H18L13 42H-7L-14 65H-18L-13 39Z',pink,2)+path('M-19 13Q0 2 17 11M-15 31Q1 25 18 28M-21 5Q-16 9-17 17','none',1))+'</g>';
}

const stages = ['listening','resonating','ready','hatching','encounter','room'];
export function artwork(stage='listening',guardian=null) {
  const current=stages.includes(stage)?stage:'listening';
  const isDoll=current==='encounter'||current==='room';
  const picture = isDoll
    ? group(current==='room' ? 'translate(8 50) scale(.86)' : 'translate(0 -4)', '<g class="eg-doll">'+doll(guardian)+'</g>')
    : shell(current);
  const accent = ['resonating', 'ready', 'hatching'].includes(current)
    ? '<g class="eg-resonance">'+[[151,180,1.4],[318,143,1.2],[332,236,1.1],[175,308,.8],[211,95,1.1]].map(v=>squareSpark(...v)).join('')+'</g>'
    : '';
  const adornments=bouquet(125,314,.82,-31)+bouquet(352,302,.61,17)+
    group('translate(240 382)',path('M-2-2Q-15 5-26 0Q-11 13 0 6Q12 13 26 0Q11 5 2-2Z',ink,1)+path('M0 5v16','none',1.4)+ellipse(0,14,2.8,3,paper)+path('M0 20l5 7-5 9-5-9Z',pink,1.5));
  return `<div class="artwork" data-egg-stage="${current}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 428" aria-hidden="true" focusable="false">${definitions()}${frame()}${current==='room'?room():setting()}${accent}${picture}${ribbon()}${adornments}</svg></div>`;
}
