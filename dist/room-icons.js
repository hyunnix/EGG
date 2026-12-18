// Little enamel charms and porcelain pieces for the tea table.
const heart='<path fill="#ee91b4" d="M20 28C15 24 8 20 12 15Q15 11 20 16Q25 11 28 15C32 20 25 24 20 28Z"/>';
const bow='<path fill="#f6acc6" d="M20 7Q7-2 10 9Q9 15 20 9Q32 15 30 8Q32-1 20 7Z"/><circle cx="20" cy="8" r="2.5"/>';
const shapes={
  talk:'<path fill="#fce0e9" d="M11 30Q3 27 4 17Q5 5 21 5Q37 6 36 18Q36 31 19 31L9 36Z"/>'+heart,
  play:'<path fill="#ffd6e6" d="M20 2L26 12 38 15 29 24 31 37 20 31 9 37 11 24 2 15 14 12Z"/>'+heart+'<path d="M6 4v6M3 7h6"/>',
  journal:'<path fill="#e989ad" d="M5 5H32V34H5Q2 34 3 30V10Q3 6 5 5Z"/><path d="M8 5H34V31H8Q3 31 3 34M10 5V31M14 10H29M14 27H29"/><path fill="#ec91b2" d="M23 31v7l4-3 4 3v-7"/><g transform="translate(5 4) scale(.8)">'+heart+'</g>',
  mirror:'<path fill="#f4a9be" d="M18 24L16 36Q20 40 24 36L22 24"/><ellipse cx="20" cy="16" rx="13" ry="14" fill="#fbd8e6"/><ellipse cx="20" cy="16" rx="10" ry="11"/><path d="M14 17l7-8M16 21l9-11"/><g transform="translate(0 20)">'+bow+'</g>',
  profile:'<ellipse cx="20" cy="21" rx="14" ry="16" fill="#f7bcd4"/><ellipse cx="20" cy="21" rx="11" ry="13"/><path fill="#271e23" d="M13 29Q13 26 18 25Q12 23 14 16Q18 10 24 15L25 19L27 21L24 22L23 25Q20 26 26 30Q21 35 13 29Z"/>'+bow
};
export function roomMenu(active){
  return '<nav class="room-tools" aria-label="Room activities">'+Object.entries({talk:'Talk',play:'Play',journal:'Diary',mirror:'Magic Mirror',profile:'Profile'}).map(([id,label])=>{
    const state=['talk','play'].includes(id)?'aria-pressed="'+(active===id)+'"':'aria-expanded="false" aria-haspopup="dialog"';
    return '<button data-action="'+id+'" '+state+'><svg aria-hidden="true" viewBox="0 0 40 40" fill="#fffdfa" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">'+shapes[id]+'</svg>'+label+'</button>';
  }).join('')+'</nav>';
}
function cup(side,picked,won){
  const label=side==='left'?'Left cup':'Right cup';
  const lifted=picked===side;
  const prize=won?'<circle cx="60" cy="67" r="10" fill="#e5cde6"/><circle cx="57" cy="63" r="4" stroke="none"/><path d="M75 48v13m-6-6h12"/>':
    '<path d="M49 61l12-5 10 5v12l-12 4-10-5zM49 61l10 5 12-5M59 66v10"/><path stroke-width="1" d="M52 66v1m3 3v1m10-2v1"/>';
  return '<button class="cup'+(lifted?' lifted':'')+'" data-action="cup-'+side+'" aria-label="'+label+(lifted?(won?', pearl':', sugar cube'):'')+'" '+(picked?'disabled':'')+'>'+
    '<svg viewBox="0 0 120 88" aria-hidden="true" stroke="#231920" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="#fffdfa">'+
    '<ellipse cx="60" cy="73" rx="47" ry="10" fill="#f6bed4"/><ellipse cx="60" cy="71" rx="41" ry="7"/>'+(lifted?prize:'')+
    '<g class="porcelain"><path d="M87 65C118 69 113 31 89 48L92 53C106 43 111 65 87 60Z"/>'+
    '<path d="M42 34Q60 30 78 34Q98 42 98 68Q60 77 22 68Q22 42 42 34Z"/>'+
    '<path fill="#f7b2cd" d="M23 60Q60 68 97 60L98 68Q60 77 22 68Z"/>'+
    '<ellipse cx="60" cy="34" rx="19" ry="4" fill="#f6b0c5"/><g transform="translate(40 29)">'+heart+'</g>'+
    '<path d="M34 54h10m-5-5v10m37-5h10m-5-5v10M29 65q3 4 6 0t6 1t6 1t6 1t6 0t6 0t6 0t6-1t6-1t6-1" fill="none" stroke-width="1.3"/></g></svg></button>';
}
export function teaTable(picked,won){
  return '<div class="tea-table">'+cup('left',picked,won)+cup('right',picked,won)+'</div>';
}
