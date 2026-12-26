/* The illustrated stories. Words carry [text, start, end] in seconds, taken from a transcript of each recording.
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
  id: 'sample', pick: 'String hoppers', thumb: 'pick-hoppers.webp', title: 'Sunday string hoppers', place: 'Kandy, late 1990s', audio: 'narration.mp3', ambience: 'ambience.mp3', music: 'music-hoppers.mp3',
  about: 'A memory of an aunt’s kitchen in Kandy, told aloud. Listen, and the picture fills with colour. Touch it, and it answers.',
  credit: 'A fictional sample. The voice is an AI placeholder and the artwork is AI-generated.',
  art: 'art.webp', untold: 'art-untold.jpg', map: 'art-map.webp', mist: [400, 0, 560, 420], extras: 'kitchen',
  marks: [[760, 160], [330, 250], [765, 660], [775, 960], [280, 1010], [580, 1230], [480, 1690]],
  scenes: [
    { layer: 'place', from: 0, to: 11.2, cam: [425, 40, 535, 330], show: [330, -40, 720, 500], act: 'mist', keep: [[560, 100, 200, 170]],
      ask: 'Mist is still sitting on the lake. Wipe it away.',
      done: 'Our kitchen in Kandy, and the road down to the lake. Late 1990s, a Sunday.' },
    { layer: 'mem', from: 11.2, to: 27.2, cam: [40, 100, 500, 530], show: [-80, 40, 700, 680], act: 'find', keep: [[230, 150, 200, 200]],
      ask: 'Four jasmine flowers each hold a piece of this morning. Pick them.',
      done: 'She said it every single time.',
      pins: [
        { x: 262, y: 225, text: 'My aunt, sleeves rolled up.' },
        { x: 505, y: 300, text: 'Sunday mornings, before church.' },
        { x: 110, y: 310, text: 'Warm, noisy, everyone hungry.' },
        { x: 385, y: 565, text: '“Don’t press too hard, they’ll go flat.”', clip: [23.45, 26] } ] },
    { layer: 'tech', from: 27.2, to: 38.6, cam: [500, 370, 460, 480], show: [380, 330, 720, 600], act: 'press', near: [590, 540, 356, 335], keep: [[690, 430, 180, 170], [650, 600, 230, 250]],
      ask: 'Your turn. Hold the press, and let go before the mat is too full.',
      done: 'In circles, from the middle out. That one is good.' },
    { layer: 'story', from: 38.6, to: 49.3, cam: [40, 775, 900, 450], show: [-60, 700, 1080, 620], act: 'choose', lead: [600, 1140], crackAt: 40.24,
      ask: 'The press is broken and everyone is hungry. Find something in this kitchen that could do its job.',
      pins: [
        { x: 283, y: 1000, w: 200, h: 420, name: 'The broken press', sound: 'press', text: 'Split right down the block. There is no strength left in it.' },
        { x: 72, y: 1015, w: 120, h: 150, name: 'The basket of dough', sound: 'leaf', text: 'The dough is ready. It only needs a way through.' },
        { x: 790, y: 960, w: 210, h: 290, name: 'The plastic bag', sound: 'paper', right: true, text: 'A plastic bag with the corner cut off. Slower, but it works. The same thin strings, and nobody went hungry.' } ] },
    { layer: 'tool', from: 49.3, to: 60.65, cam: [35, 775, 570, 460], show: [-60, 700, 760, 620], act: 'find',
      ask: 'Touch the press to see why it was made this way.',
      done: 'Every part of it was there for a reason.',
      pins: [
        { x: 325, y: 872, w: 580, h: 90, name: 'The handle', sound: 'press', text: 'The handle. Long enough to push with your body, not your wrist.' },
        { x: 280, y: 1200, w: 215, h: 74, name: 'The holes', sound: 'swish', text: 'The holes. Small and even, so the strings come out thin and steam evenly.' },
        { x: 290, y: 1045, w: 110, h: 220, name: 'The crack', sound: 'crack', text: 'The crack. It ran the whole length of the block that morning.' } ] },
    { layer: 'sens', from: 60.65, to: 71.7, cam: [390, 1085, 400, 460], show: [220, 1010, 740, 640], act: 'steam', lead: [330, 1690], bed: 'sound-fire.mp3',
      ask: 'No clock here. Each basket went on at a different time. Touch them, and find the one that is ready.',
      pins: [
        { x: 585, y: 1138, w: 250, h: 58, name: 'The top basket', sound: 'steam', look: 'steam-1.webp', text: 'Not yet. Still shiny and wet looking.' },
        { x: 585, y: 1201, w: 250, h: 58, name: 'The second basket', sound: 'steam', look: 'steam-2.webp', text: 'Almost. The shine starts to go at the edges.' },
        { x: 585, y: 1264, w: 250, h: 58, name: 'The third basket', sound: 'steam', look: 'steam-3.webp', right: true, text: 'Ready. Matte all over, and it springs back. Take them out now.' },
        { x: 585, y: 1328, w: 250, h: 58, name: 'The bottom basket', sound: 'steam', look: 'steam-4.webp', text: 'Too far. Dry and stiff, and the edges crack.' } ] },
    { layer: 'adapt', from: 71.7, to: 79.3, cam: [30, 1445, 900, 430], show: [-80, 1360, 1120, 640], act: 'find', keep: [[20, 1470, 900, 170]],
      ask: 'What changes, and what stays? Touch the water pot, the plates, and the hands.',
      pins: [
        { x: 893, y: 1785, w: 150, h: 170, name: 'The water pot', sound: 'pour', text: 'If the dough keeps sticking: warm water and a spoon of oil, instead of hot water. Only a spoon, or they turn greasy.' },
        { x: 420, y: 1732, w: 220, h: 80, name: 'The plate of string hoppers', sound: 'clay', text: 'If there is no press: a piping bag with a small nozzle. Same thin strings, but it takes longer.' },
        { x: 735, y: 1625, w: 90, h: 90, name: 'The hands', sound: 'leaf', text: 'The tools and the water can change. The feel of the dough is what stays.' } ] },
  ],
  words: [["It",0.08,0.16],["was",0.24,0.4],["the",0.48,0.56],["late",0.72,0.88],["nineteen",0.96,1.36],["nineties.",1.44,2.2],["Our",2.4,2.56],["kitchen,",2.6,3.2],["in",3.28,3.36],["Kandy.",3.44,4.32],["Sunday",4.4,4.72],["mornings,",4.8,5.52],["before",5.68,5.84],["church.",5.92,6.8],["Warm,",6.88,7.68],["noisy,",7.76,8.64],["and",8.8,8.96],["everyone",9.04,9.52],["hungry.",9.6,10.03],["My",11.44,11.6],["aunt",11.68,11.92],["would",12.04,12.16],["already",12.24,12.64],["be",12.72,12.8],["there,",12.88,13.36],["sleeves",13.44,13.84],["rolled",13.92,14.16],["up.",14.28,14.96],["She",15.08,15.2],["poured",15.24,15.52],["warm",15.6,15.84],["water",15.92,16.24],["slowly,",16.32,17.2],["and",17.28,17.36],["kneaded,",17.39,18.08],["until",18.24,18.4],["the",18.48,18.56],["dough",18.6,18.8],["was",18.92,19.04],["soft,",19.12,19.76],["like",19.84,19.92],["an",20.0,20.08],["earlobe.",20.2,21.12],["And",21.2,21.28],["she",21.4,21.52],["always",21.6,21.92],["said",22.04,22.16],["the",22.24,22.32],["same",22.4,22.64],["thing.",22.72,23.2],["Don't",23.52,23.76],["press",23.88,24.0],["too",24.08,24.24],["hard.",24.32,25.04],["They'll",25.08,25.2],["go",25.28,25.44],["flat.",25.68,25.95],["I",27.28,27.36],["was",27.4,27.44],["about",27.52,27.76],["twelve",27.84,28.24],["when",28.32,28.4],["I",28.48,28.56],["first",28.68,28.8],["tried",28.88,29.12],["it.",29.24,29.84],["The",29.92,30.0],["rice",30.16,30.32],["had",30.44,30.56],["soaked",30.64,30.96],["overnight.",31.12,32.0],["We",32.08,32.16],["ground",32.32,32.48],["it",32.56,32.64],["fine,",32.88,33.17],["and",33.23,33.28],["let",33.36,33.44],["it",33.52,33.6],["dry.",33.76,34.48],["Then",34.56,34.64],["you",34.72,34.88],["press,",35.12,35.52],["in",35.64,35.76],["circles,",35.92,36.48],["from",36.56,36.64],["the",36.72,36.8],["middle",36.96,37.12],["out.",37.2,37.55],["One",38.72,38.88],["morning,",38.96,39.68],["the",39.76,39.84],["press",40.0,40.16],["cracked",40.24,40.56],["in",40.64,40.72],["half.",40.92,41.76],["Everybody",41.84,42.32],["stopped.",42.56,43.36],["But",43.44,43.52],["nobody",43.6,43.84],["went",43.92,44.08],["hungry.",44.2,45.12],["We",45.2,45.28],["cut",45.36,45.44],["the",45.52,45.6],["corner",45.76,45.92],["off",46.0,46.08],["a",46.12,46.16],["plastic",46.2,46.56],["bag,",46.64,47.12],["and",47.2,47.28],["piped",47.36,47.6],["them",47.68,47.76],["through",47.88,48.0],["that.",48.16,48.35],["It",49.44,49.52],["was",49.56,49.6],["a",49.68,49.84],["beautiful",50.12,50.4],["old",50.52,50.64],["thing,",50.72,51.12],["that",51.2,51.28],["press.",51.36,52.24],["A",52.32,52.4],["long",52.48,52.72],["handle,",52.8,53.36],["so",53.44,53.52],["you",53.6,53.68],["push",53.76,53.84],["with",53.92,54.0],["your",54.08,54.16],["body,",54.32,54.64],["not",54.72,54.88],["your",54.92,54.96],["wrist.",55.04,55.92],["And",56.0,56.08],["small,",56.16,56.72],["even",56.88,57.04],["holes,",57.12,57.68],["so",57.8,57.92],["every",58.0,58.24],["string",58.32,58.72],["steams",58.8,59.12],["the",59.2,59.28],["same.",59.44,59.68],["Then,",60.72,61.28],["the",61.32,61.36],["steam.",61.52,62.56],["You",62.64,62.68],["don't",62.72,62.88],["watch",63.0,63.12],["the",63.16,63.2],["clock.",63.28,64.0],["You",64.04,64.08],["watch",64.16,64.4],["the",64.44,64.48],["shine.",64.64,65.6],["When",65.64,65.68],["it",65.76,65.84],["goes,",65.92,66.56],["when",66.64,66.72],["they",66.76,66.8],["are",66.88,66.96],["matte",67.04,67.36],["all",67.44,67.6],["over,",67.68,68.16],["and",68.2,68.24],["spring",68.4,68.72],["back",68.84,68.96],["to",69.0,69.04],["your",69.12,69.2],["finger,",69.36,70.0],["they",70.08,70.16],["are",70.2,70.24],["ready.",70.32,70.59],["That's",71.81,71.92],["when",71.96,72.0],["I",72.16,72.27],["understood.",72.37,73.36],["It",73.44,73.52],["was",73.6,73.68],["the",73.76,73.92],["dough,",73.96,74.48],["not",74.56,74.72],["the",74.8,74.88],["press,",75.08,75.32],["that",75.36,75.44],["mattered.",75.52,76.56],["Now",76.72,76.88],["I",76.93,76.99],["make",77.04,77.12],["them",77.2,77.28],["on",77.36,77.4],["Sundays,",77.44,78.24],["the",78.4,78.52],["same",78.64,78.72],["way.",78.88,79.2]]
};

/* A real visit, told from the researcher's own notes. The seventh layer, Changes, is empty in those notes on purpose, so it has no scene. */
const TODDY = {
  id: 'toddy', pick: 'Toddy tapping', thumb: 'pick-toddy.webp', title: 'A Saturday with a toddy tapper', place: 'Moratuwa, Sri Lanka', audio: 'toddy-voice.mp3', ambience: 'toddy-ambience.mp3', music: 'music-toddy.mp3',
  about: 'A morning in a coconut grove by the sea. Listen, and the picture fills with colour. Touch it, and it answers.',
  credit: 'A real visit, from the researcher’s notes. The tapper agreed to be named. The voice and pictures are AI-made, not real likenesses.',
  end: 'All of it, in one picture. What has changed over the years is still missing. That is for Nimal uncle to tell, in his own words.',
  art: 'toddy.webp', untold: 'toddy-untold.jpg', map: 'toddy-map.webp', top: 86, mist: [430, 445, 530, 508], extras: 'grove',
  marks: [[694, 488], [385, 1130], [185, 540], [560, 306], [200, 186], [730, 1269], [490, 1575]],
  scenes: [
    { layer: 'place', from: 0, to: 14.3, cam: [430, 449, 530, 498], show: [330, 349, 780, 671], act: 'mist', lead: [500, 904], keep: [[770, 690, 180, 240]],
      ask: 'Sea mist is still over the beach. Wipe it away, and see who is coming.',
      done: 'A coconut grove by the sea, Moratuwa. Two friends, on a Saturday visit.' },
    { layer: 'tool', from: 14.3, to: 25.42, cam: [20, 967, 530, 383], show: [-110, 895, 780, 537], act: 'find', lead: [500, 1000],
      ask: 'His kit is resting on a log. Touch each thing.',
      pins: [
        { x: 165, y: 1120, w: 250, h: 249, name: 'The blue pot', sound: 'clay', text: 'The blue pot. Green rope, tied at the neck, holds it at his waist.' },
        { x: 388, y: 1110, w: 200, h: 192, name: 'The tool box', sound: 'knock', text: 'The wooden box. The tools stand upright, and it ties to his belt.' },
        { x: 230, y: 1269, w: 240, h: 105, name: 'The curved knife', sound: 'cut', text: 'The curved knife. He sharpens it by rubbing the blade along a wooden plank.' },
        { x: 460, y: 1223, w: 140, h: 81, name: 'The mallet', sound: 'knock', text: 'The thalanaya, a wooden mallet. You will need it at the top.' } ] },
    { layer: 'tech', name: 'The climb', from: 25.42, to: 36.6, cam: [10, 416, 330, 594], show: [-130, 310, 540, 814], act: 'climb', lead: [285, 933], keep: [[90, 480, 200, 260]],
      ask: 'Climb with him. Start at the lowest husk, and go up one at a time.',
      pins: [
        { x: 128, y: 970, w: 92, h: 59, name: 'The first foothold', sound: 'rope', text: 'First, a short prayer at the foot of the palm. A quiet way of facing the risk.' },
        { x: 92, y: 881, w: 88, h: 59, name: 'The second foothold', sound: 'rope', text: 'Each step is a coconut husk, tied one above the other.' },
        { x: 157, y: 807, w: 78, h: 54, name: 'The third foothold', sound: 'rope', text: 'He climbs barefoot.' },
        { x: 87, y: 766, w: 82, h: 56, name: 'The fourth foothold', sound: 'rope', text: 'Coir rope, wound round the trunk, holds each husk in place.' },
        { x: 98, y: 676, w: 82, h: 56, name: 'The fifth foothold', sound: 'rope', text: 'At least fifteen years of tapping. His experience is long.' } ] },
    { layer: 'story', from: 36.6, to: 51.55, cam: [250, 162, 690, 307], show: [130, 71, 930, 479], act: 'cross', lead: [640, 437], keep: [[345, 218, 142, 181]],
      ask: 'Walk him across the athura. Hold him to go on, and let go when the ropes start to swing.',
      done: 'Across. One rope for the feet, one for the hands, and balance that comes from long experience.' },
    { layer: 'tech', name: 'At the top', from: 51.55, to: 64.6, cam: [60, 90, 370, 316], show: [-70, -6, 600, 498], act: 'beat', lead: [395, 138], keep: [[100, 110, 270, 220], [295, 300, 85, 120]],
      ask: 'Beat the flower stalk with the mallet. Three days of it.',
      cut: 'Three days, and the stalk is ready to give sap. Now the knife. Touch the tip of the stalk.',
      drip: 'It drips. A pot hangs under each cut flower. Touch the pot to see the next morning.',
      done: 'About a litre of fresh toddy, by the next morning.' },
    { layer: 'sens', from: 64.6, to: 76.06, cam: [530, 967, 430, 469], show: [420, 895, 680, 632], act: 'find', lead: [560, 1125], keep: [[680, 1010, 260, 190]],
      ask: 'Touch the pour, the cloth and the bubbles. Put your ear close to the last one.',
      pins: [
        { x: 730, y: 1182, w: 66, h: 163, name: 'The pour', sound: 'pour', text: 'Out of the blue pot, into a larger vessel, the raa labba. It starts to ferment within hours, so nobody waits.' },
        { x: 868, y: 1340, w: 90, h: 144, name: 'The cloth', sound: 'leaf', text: 'The cloth, stretched over the top. All of the toddy goes through it.' },
        { x: 715, y: 1307, w: 180, h: 59, name: 'The bubbles', fizz: true, text: 'Just collected. Rich, sparkling, full of tiny sounds.' } ] },
    { layer: 'mem', from: 76.06, to: 87.15, cam: [30, 1417, 900, 469], show: [-90, 1336, 1140, 671], act: 'find', lead: [628, 1452],
      ask: 'Sit down with them. Touch the faces and the cup.',
      pins: [
        { x: 490, y: 1498, w: 130, h: 144, name: 'Nimal uncle', text: '“Putha, mewa fresh badu. Angata gunai.” This is freshly made, and good for the body.', clip: [81.12, 83.88] },
        { x: 240, y: 1518, w: 120, h: 105, name: 'The beard', sound: 'leaf', text: 'Drops on my beard.' },
        { x: 285, y: 1609, w: 74, h: 71, name: 'The cup', sound: 'clay', text: 'I was happy, and curious to drink.' },
        { x: 775, y: 1513, w: 150, h: 144, name: 'The friend', sound: 'leaf', text: 'We went together to see it and to learn. Then we sat down together, and drank it fresh.' } ] },
  ],
  words: [["It",0.15,0.16],["was",0.24,0.32],["a",0.4,0.48],["Saturday,",0.72,1.36],["early",1.48,1.6],["in",1.68,1.72],["the",1.76,1.84],["morning.",1.92,2.72],["A",2.8,2.88],["coconut",2.92,3.28],["grove",3.36,3.68],["by",3.76,3.84],["the",3.92,4.0],["sea,",4.12,4.48],["in",4.56,4.64],["Moratuwa.",4.72,5.68],["I",5.76,5.84],["went",5.92,6.0],["with",6.08,6.16],["a",6.24,6.32],["friend,",6.48,6.8],["to",6.84,6.88],["see",6.96,7.04],["toddy",7.12,7.36],["tapping,",7.4,8.0],["and",8.08,8.16],["to",8.2,8.24],["learn",8.32,8.48],["from",8.56,8.64],["it.",8.72,9.44],["There",9.52,9.76],["we",9.92,10.0],["met",10.08,10.24],["Nimal",10.32,10.56],["uncle.",10.68,11.36],["A",11.48,11.6],["very",11.68,11.92],["kind",12.0,12.32],["and",12.44,12.56],["generous",12.68,12.96],["person.",13.04,14.16],["His",14.36,14.4],["kit",14.52,14.64],["was",14.72,14.88],["resting",15.0,15.2],["on",15.28,15.36],["a",15.4,15.44],["log.",15.52,16.24],["A",16.28,16.32],["blue",16.4,16.56],["pot,",16.64,17.12],["with",17.2,17.28],["green",17.36,17.6],["rope",17.68,17.92],["tied",18.0,18.16],["at",18.24,18.32],["the",18.36,18.4],["neck.",18.48,19.2],["A",19.24,19.28],["wooden",19.36,19.52],["box",19.6,19.76],["of",19.84,20.0],["tools,",20.2,20.44],["to",20.48,20.56],["tie",20.64,20.72],["at",20.8,20.88],["his",20.96,21.04],["waist.",21.08,21.92],["And",21.96,22.0],["a",22.08,22.16],["curved",22.24,22.56],["knife,",22.76,23.12],["that",23.16,23.2],["he",23.28,23.36],["sharpens",23.44,23.84],["along",23.92,24.08],["a",24.16,24.2],["wooden",24.24,24.4],["plank.",24.56,25.36],["At",25.44,25.6],["the",25.64,25.68],["foot",25.76,25.92],["of",25.96,26.0],["the",26.08,26.16],["palm,",26.24,26.88],["he",26.96,27.04],["stopped",27.12,27.36],["for",27.44,27.52],["a",27.6,27.68],["short",27.8,27.92],["prayer.",28.0,28.8],["Then",28.88,28.96],["he",29.04,29.12],["climbed,",29.2,29.84],["barefoot,",29.92,30.64],["on",30.72,30.8],["coconut",30.88,31.2],["husks",31.28,31.68],["tied",31.76,32.0],["to",32.04,32.08],["the",32.16,32.24],["trunk",32.28,32.56],["with",32.64,32.72],["coir",32.8,33.04],["rope.",33.12,33.84],["He",33.88,33.92],["has",34.0,34.08],["been",34.16,34.24],["tapping",34.28,34.56],["for",34.64,34.72],["at",34.84,34.96],["least",35.12,35.28],["fifteen",35.32,35.68],["years.",35.76,36.56],["Between",36.64,36.88],["the",36.96,37.04],["palm",37.12,37.28],["tops,",37.36,37.84],["there",37.88,37.92],["are",38.0,38.16],["two",38.24,38.32],["ropes.",38.4,39.2],["One",39.28,39.36],["for",39.4,39.44],["the",39.52,39.6],["feet,",39.68,40.16],["and",40.2,40.24],["one",40.32,40.48],["for",40.52,40.56],["the",40.64,40.72],["hands.",40.92,41.52],["It",41.56,41.6],["is",41.68,41.76],["called",41.92,42.08],["the",42.16,42.24],["athura.",42.32,43.04],["Another",43.12,43.44],["man",43.56,43.68],["had",43.76,43.84],["an",43.92,44.0],["accident",44.08,44.48],["up",44.56,44.64],["there.",44.72,45.52],["Now",45.6,45.68],["he",45.72,45.76],["does",45.84,46.0],["not",46.08,46.16],["climb.",46.24,47.04],["He",47.12,47.2],["helps",47.32,47.48],["with",47.52,47.68],["collecting,",47.88,48.37],["and",48.43,48.48],["selling.",48.56,49.32],["The",49.36,49.44],["climbing",49.52,50.0],["is",50.08,50.16],["done",50.24,50.32],["by",50.4,50.48],["Nimal",50.52,50.72],["uncle.",50.8,51.52],["At",51.6,51.68],["the",51.76,51.84],["top,",52.0,52.32],["he",52.44,52.56],["beats",52.6,52.88],["the",52.92,52.96],["flower",53.12,53.28],["stalk",53.36,53.6],["with",53.68,53.76],["a",53.8,53.84],["wooden",53.92,54.16],["mallet,",54.2,54.72],["the",54.76,54.8],["thalanaya.",54.88,55.84],["Several",55.92,56.24],["minutes,",56.32,56.8],["over",56.92,57.04],["three",57.12,57.36],["days.",57.44,58.32],["Then",58.4,58.72],["comes",58.84,58.96],["the",59.0,59.04],["knife.",59.12,59.92],["A",59.96,60.0],["pot",60.08,60.24],["hangs",60.32,60.6],["under",60.64,60.88],["each",61.0,61.12],["cut",61.2,61.28],["flower.",61.36,62.05],["By",62.11,62.16],["the",62.2,62.24],["next",62.36,62.48],["morning,",62.56,63.09],["it",63.15,63.2],["holds",63.32,63.44],["about",63.56,63.68],["a",63.72,63.76],["litre.",63.88,64.48],["Back",64.64,64.8],["on",64.84,64.88],["the",64.92,64.96],["ground,",65.04,65.52],["the",65.6,65.68],["toddy",65.76,65.92],["is",66.0,66.16],["poured",66.2,66.4],["through",66.48,66.56],["a",66.64,66.72],["cloth.",66.92,67.52],["It",67.6,67.68],["starts",67.8,67.92],["to",68.0,68.08],["ferment",68.16,68.48],["within",68.64,68.8],["hours,",68.88,69.47],["so",69.49,69.52],["the",69.6,69.68],["work",69.8,69.92],["moves",70.04,70.16],["quickly.",70.24,70.89],["It",70.96,71.12],["was",71.28,71.44],["rich,",71.52,71.96],["and",72.0,72.24],["sparkling.",72.4,73.49],["Tiny",73.63,73.76],["sounds.",73.84,74.68],["Drops",74.72,74.96],["on",75.04,75.12],["my",75.2,75.28],["beard.",75.32,76.0],["We",76.08,76.24],["sat",76.36,76.48],["together,",76.52,77.09],["and",77.15,77.2],["drank",77.24,77.44],["it",77.52,77.6],["fresh.",77.68,78.44],["I",78.48,78.52],["was",78.56,78.72],["happy,",78.8,79.24],["and",79.28,79.52],["curious.",79.64,80.45],["He",80.51,80.56],["said,",80.64,81.12],["Putha,",81.16,81.71],["mewa",81.73,82.0],["fresh",82.12,82.24],["badu.",82.32,82.88],["Angata",82.96,83.2],["gunai.",83.28,83.84],["It",83.92,84.08],["means,",84.16,84.72],["this",84.8,84.88],["is",84.96,85.12],["freshly",85.28,85.52],["made,",85.6,86.08],["and",86.16,86.24],["good",86.32,86.4],["for",86.48,86.56],["the",86.6,86.64],["body.",86.8,87.2]]
};
const STORIES = [SAMPLE, TODDY, RICE];
