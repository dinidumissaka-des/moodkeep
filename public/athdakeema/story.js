/* The sample memory. Words carry [text, start, end] in seconds, taken from a transcript of narration.mp3.
   Positions are in artwork units: the illustration is 960 x 1920. */
const LAYERS = {
  tech:  { name: 'Technique and procedure', short: 'Steps',   colour: '#b9553a', hint: 'What do your hands do, in what order?' },
  sens:  { name: 'Sensory judgement',       short: 'Senses',  colour: '#c98a2b', hint: 'How do you know it is right?' },
  mem:   { name: 'Memory and emotion',      short: 'Memory',  colour: '#2f7f78', hint: 'Who was there, and how did it feel?' },
  story: { name: 'Story and narrative',     short: 'Story',   colour: '#8a3f4d', hint: 'What happened that you still talk about?' },
  tool:  { name: 'Tools and materials',     short: 'Tools',   colour: '#7a5637', hint: 'What did you hold in your hands?' },
  place: { name: 'Place and culture',       short: 'Place',   colour: '#4d7a52', hint: 'Where and when was this?' },
  adapt: { name: 'Adaptation and preference', short: 'Changes', colour: '#6a5a8c', hint: 'What do you do differently now?' },
};
const ICONS = {
  tech: '<path d="M5 19V9l4-4 4 4v10M13 12l3-3 3 3v7M3 19h18"/>',
  sens: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
  mem: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  story: '<path d="M4 6c3-1.5 6-1 8 1 2-2 5-2.5 8-1v12c-3-1.5-6-1-8 1-2-2-5-2.5-8-1zM12 7v12"/>',
  tool: '<path d="M9 3h6v6H9zM4 6h5M15 6h5M7 9h10l1 9H6zM9 21h6"/>',
  place: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  adapt: '<path d="M4 8h14l-3.5-3.500M20 16H6l3.5 3.5"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

const SAMPLE = {
  id: 'sample', title: 'Sunday string hoppers', place: 'Kandy, late 1990s', audio: 'narration.mp3', ambience: 'ambience.mp3',
  scenes: [
    { layer: 'place', from: 0, to: 11.2, cam: [425, 40, 535, 330], show: [330, -40, 720, 500], act: 'mist',
      ask: 'Mist is still sitting on the lake. Wipe it away.',
      done: 'Our kitchen in Kandy, and the road down to the lake. Late 1990s, a Sunday.' },
    { layer: 'mem', from: 11.2, to: 27.2, cam: [40, 100, 500, 530], show: [-80, 40, 700, 680], act: 'find',
      ask: 'Four jasmine flowers each hold a piece of this morning. Pick them.',
      done: 'She said it every single time.',
      pins: [
        { x: 262, y: 225, text: 'My aunt, sleeves rolled up.' },
        { x: 505, y: 300, text: 'Sunday mornings, before church.' },
        { x: 110, y: 310, text: 'Warm, noisy, everyone hungry.' },
        { x: 385, y: 565, text: '“Don’t press too hard, they’ll go flat.”', clip: [23.45, 26] } ] },
    { layer: 'tech', from: 27.2, to: 38.6, cam: [500, 370, 460, 480], show: [380, 330, 720, 600], act: 'press', near: [590, 540, 356, 335],
      ask: 'Your turn. Hold the press, and let go before the mat is too full.',
      done: 'In circles, from the middle out. That one is good.' },
    { layer: 'story', from: 38.6, to: 49.3, cam: [40, 775, 900, 450], show: [-60, 700, 1080, 620], act: 'choose', lead: [600, 1140], crackAt: 40.24,
      ask: 'The press is broken and everyone is hungry. Find something in this kitchen that could do its job.',
      pins: [
        { x: 283, y: 1000, w: 200, h: 420, name: 'The broken press', text: 'Split right down the block. There is no strength left in it.' },
        { x: 72, y: 1015, w: 120, h: 150, name: 'The basket of dough', text: 'The dough is ready. It only needs a way through.' },
        { x: 790, y: 960, w: 210, h: 290, name: 'The plastic bag', right: true, text: 'A plastic bag with the corner cut off. Slower, but it works. The same thin strings, and nobody went hungry.' } ] },
    { layer: 'tool', from: 49.3, to: 60.65, cam: [35, 775, 570, 460], show: [-60, 700, 760, 620], act: 'find',
      ask: 'Touch the press to see why it was made this way.',
      done: 'Every part of it was there for a reason.',
      pins: [
        { x: 325, y: 872, w: 580, h: 90, name: 'The handle', text: 'The handle. Long enough to push with your body, not your wrist.' },
        { x: 280, y: 1200, w: 215, h: 74, name: 'The holes', text: 'The holes. Small and even, so the strings come out thin and steam evenly.' },
        { x: 290, y: 1045, w: 110, h: 220, name: 'The crack', text: 'The crack. It ran the whole length of the block that morning.' } ] },
    { layer: 'sens', from: 60.65, to: 71.7, cam: [390, 1085, 400, 460], show: [220, 1010, 740, 640], act: 'steam', lead: [330, 1690],
      ask: 'No clock here. Each basket went on at a different time. Touch them, and find the one that is ready.',
      pins: [
        { x: 585, y: 1138, w: 250, h: 58, name: 'The top basket', look: 'steam-1.webp', text: 'Not yet. Still shiny and wet looking.' },
        { x: 585, y: 1201, w: 250, h: 58, name: 'The second basket', look: 'steam-2.webp', text: 'Almost. The shine starts to go at the edges.' },
        { x: 585, y: 1264, w: 250, h: 58, name: 'The third basket', look: 'steam-3.webp', right: true, text: 'Ready. Matte all over, and it springs back. Take them out now.' },
        { x: 585, y: 1328, w: 250, h: 58, name: 'The bottom basket', look: 'steam-4.webp', text: 'Too far. Dry and stiff, and the edges crack.' } ] },
    { layer: 'adapt', from: 71.7, to: 79.3, cam: [30, 1445, 900, 430], show: [-80, 1360, 1120, 640], act: 'find',
      ask: 'What changes, and what stays? Touch the water pot, the plates, and the hands.',
      pins: [
        { x: 893, y: 1785, w: 150, h: 170, name: 'The water pot', text: 'If the dough keeps sticking: warm water and a spoon of oil, instead of hot water. Only a spoon, or they turn greasy.' },
        { x: 420, y: 1732, w: 220, h: 80, name: 'The plate of string hoppers', text: 'If there is no press: a piping bag with a small nozzle. Same thin strings, but it takes longer.' },
        { x: 735, y: 1625, w: 90, h: 90, name: 'The hands', text: 'The tools and the water can change. The feel of the dough is what stays.' } ] },
  ],
  words: [["It",0.08,0.16],["was",0.24,0.4],["the",0.48,0.56],["late",0.72,0.88],["nineteen",0.96,1.36],["nineties.",1.44,2.2],["Our",2.4,2.56],["kitchen,",2.6,3.2],["in",3.28,3.36],["Kandy.",3.44,4.32],["Sunday",4.4,4.72],["mornings,",4.8,5.52],["before",5.68,5.84],["church.",5.92,6.8],["Warm,",6.88,7.68],["noisy,",7.76,8.64],["and",8.8,8.96],["everyone",9.04,9.52],["hungry.",9.6,10.03],["My",11.44,11.6],["aunt",11.68,11.92],["would",12.04,12.16],["already",12.24,12.64],["be",12.72,12.8],["there,",12.88,13.36],["sleeves",13.44,13.84],["rolled",13.92,14.16],["up.",14.28,14.96],["She",15.08,15.2],["poured",15.24,15.52],["warm",15.6,15.84],["water",15.92,16.24],["slowly,",16.32,17.2],["and",17.28,17.36],["kneaded,",17.39,18.08],["until",18.24,18.4],["the",18.48,18.56],["dough",18.6,18.8],["was",18.92,19.04],["soft,",19.12,19.76],["like",19.84,19.92],["an",20.0,20.08],["earlobe.",20.2,21.12],["And",21.2,21.28],["she",21.4,21.52],["always",21.6,21.92],["said",22.04,22.16],["the",22.24,22.32],["same",22.4,22.64],["thing.",22.72,23.2],["Don't",23.52,23.76],["press",23.88,24.0],["too",24.08,24.24],["hard.",24.32,25.04],["They'll",25.08,25.2],["go",25.28,25.44],["flat.",25.68,25.95],["I",27.28,27.36],["was",27.4,27.44],["about",27.52,27.76],["twelve",27.84,28.24],["when",28.32,28.4],["I",28.48,28.56],["first",28.68,28.8],["tried",28.88,29.12],["it.",29.24,29.84],["The",29.92,30.0],["rice",30.16,30.32],["had",30.44,30.56],["soaked",30.64,30.96],["overnight.",31.12,32.0],["We",32.08,32.16],["ground",32.32,32.48],["it",32.56,32.64],["fine,",32.88,33.17],["and",33.23,33.28],["let",33.36,33.44],["it",33.52,33.6],["dry.",33.76,34.48],["Then",34.56,34.64],["you",34.72,34.88],["press,",35.12,35.52],["in",35.64,35.76],["circles,",35.92,36.48],["from",36.56,36.64],["the",36.72,36.8],["middle",36.96,37.12],["out.",37.2,37.55],["One",38.72,38.88],["morning,",38.96,39.68],["the",39.76,39.84],["press",40.0,40.16],["cracked",40.24,40.56],["in",40.64,40.72],["half.",40.92,41.76],["Everybody",41.84,42.32],["stopped.",42.56,43.36],["But",43.44,43.52],["nobody",43.6,43.84],["went",43.92,44.08],["hungry.",44.2,45.12],["We",45.2,45.28],["cut",45.36,45.44],["the",45.52,45.6],["corner",45.76,45.92],["off",46.0,46.08],["a",46.12,46.16],["plastic",46.2,46.56],["bag,",46.64,47.12],["and",47.2,47.28],["piped",47.36,47.6],["them",47.68,47.76],["through",47.88,48.0],["that.",48.16,48.35],["It",49.44,49.52],["was",49.56,49.6],["a",49.68,49.84],["beautiful",50.12,50.4],["old",50.52,50.64],["thing,",50.72,51.12],["that",51.2,51.28],["press.",51.36,52.24],["A",52.32,52.4],["long",52.48,52.72],["handle,",52.8,53.36],["so",53.44,53.52],["you",53.6,53.68],["push",53.76,53.84],["with",53.92,54.0],["your",54.08,54.16],["body,",54.32,54.64],["not",54.72,54.88],["your",54.92,54.96],["wrist.",55.04,55.92],["And",56.0,56.08],["small,",56.16,56.72],["even",56.88,57.04],["holes,",57.12,57.68],["so",57.8,57.92],["every",58.0,58.24],["string",58.32,58.72],["steams",58.8,59.12],["the",59.2,59.28],["same.",59.44,59.68],["Then,",60.72,61.28],["the",61.32,61.36],["steam.",61.52,62.56],["You",62.64,62.68],["don't",62.72,62.88],["watch",63.0,63.12],["the",63.16,63.2],["clock.",63.28,64.0],["You",64.04,64.08],["watch",64.16,64.4],["the",64.44,64.48],["shine.",64.64,65.6],["When",65.64,65.68],["it",65.76,65.84],["goes,",65.92,66.56],["when",66.64,66.72],["they",66.76,66.8],["are",66.88,66.96],["matte",67.04,67.36],["all",67.44,67.6],["over,",67.68,68.16],["and",68.2,68.24],["spring",68.4,68.72],["back",68.84,68.96],["to",69.0,69.04],["your",69.12,69.2],["finger,",69.36,70.0],["they",70.08,70.16],["are",70.2,70.24],["ready.",70.32,70.59],["That's",71.81,71.92],["when",71.96,72.0],["I",72.16,72.27],["understood.",72.37,73.36],["It",73.44,73.52],["was",73.6,73.68],["the",73.76,73.92],["dough,",73.96,74.48],["not",74.56,74.72],["the",74.8,74.88],["press,",75.08,75.32],["that",75.36,75.44],["mattered.",75.52,76.56],["Now",76.72,76.88],["I",76.93,76.99],["make",77.04,77.12],["them",77.2,77.28],["on",77.36,77.4],["Sundays,",77.44,78.24],["the",78.4,78.52],["same",78.64,78.72],["way.",78.88,79.2]]
};
