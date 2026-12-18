// Ink motifs are drawn once and reused at different sizes throughout the book.
const rose = '<path fill="#eb96bd" d="M2-15Q12-19 16-10Q24-6 19 3Q22 14 11 16Q4 23-5 17Q-18 18-18 7Q-25-2-16-9Q-12-20 2-15Z"/><path fill="none" d="M-14-7Q-4-15 8-9Q18-3 12 6Q10 14 0 13Q-10 12-11 3Q-13-6-5-8M-5-5Q5-10 9-1Q7 7-1 7Q-8 5-5 0Q0-4 4 0"/>';
const leaves='<path fill="#171417" d="M-11 8Q-31 0-39 8Q-27 22-11 13M12 8Q29-6 42-2Q33 15 15 13"/>';
export function rosette(){return '<svg aria-hidden="true" viewBox="-43 -23 86 46"><g stroke="#171417" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+leaves+rose+'</g></svg>';}
export function flourish(){return '<svg class="flourish" aria-hidden="true" viewBox="0 0 220 28"><g fill="none" stroke="currentColor" stroke-width="1.3"><path d="M0 17Q18 3 43 15T84 15Q95 6 89 5Q81 5 86 12M220 17Q202 3 177 15T136 15Q125 6 131 5Q139 5 134 12"/><path fill="#eb96bd" d="M110 21Q93 10 100 6Q105 2 110 9Q116 2 121 6Q127 12 110 21Z"/></g></svg>';}
