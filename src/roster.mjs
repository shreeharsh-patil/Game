export const FIGHTERS = [
  {id:'deepam',name:'Deepam SchoolBoy',short:'DEEPAM',party:'Team Recess',move:'Book Barrage',line:'Class is in session!',color:'#2dcaaa',prop:'BOOK',desc:'Three flying schoolbooks, one final bell.'},
  {id:'shade',name:'Shade',short:'SHADE',party:'Night Shift',move:'Eclipse Break',line:'Lights out.',color:'#786bf2',prop:'ECLIPSE',desc:'A violet eclipse and a rapid spinning finish.'},
  {id:'hetav',name:'Hetav',short:'HETAV',party:'Tech Desk',move:'Latest Tech News',line:'Breaking tech news!',color:'#29ccff',prop:'NEWS',desc:'Read the headlines before they hit.'},
  {id:'kenneth',name:'Kenneth',short:'KENNETH',party:'Drone Club',move:'Drone Swarm',line:'Swarm mode!',color:'#4de8b2',prop:'DRONE',desc:'Five toy drones sweep the arena.'},
  {id:'abhishek',name:'Abhishek',short:'ABHISHEK',party:'Goodie Squad',move:'Ambassador Ke Samne',line:'Ambassador ke samne…',color:'#ff9f4c',prop:'GIFT',desc:'A six-second show of ribbon-wrapped surprises.',duration:6},
  {id:'aryan',name:'Aryan',short:'ARYAN',party:'Laptop Crew',move:'Mere Paas Claude Pro Max Hai',line:'Mere paas Claude Pro Max hai!',color:'#ed946d',prop:'CLAUDE',desc:'A laptop-powered burst of orange stars.'},
  {id:'tushar',name:'Tushar',short:'TUSHAR',party:'Call Squad',move:'Joshua Attack',line:'Joshua! Joshua!',color:'#ead75e',prop:'JOSHUA!',desc:'A phone call with a very loud answer.'},
  {id:'dwayne',name:'Dwayne',short:'DWAYNE',party:'Glitch Club',move:'Hack Attack',line:'Poori duniya ko hack kar dunga!',color:'#79ed72',prop:'GLITCH',desc:'Three fictional glitch pulses sweep the ring.'},
  {id:'dhruv',name:'Dhruv',short:'DHRUV',party:'Encore',move:'High Note Encore',line:'One more chorus!',color:'#f76cc2',prop:'NOTE',desc:'A rising vocal riff and a final high note.'},
];
export const STAGES = [
  {id:'pcce',name:'PCCE GOA',accent:'#2f819d'},
  {id:'sansad',name:'SANSAD',accent:'#e18a47'},
  {id:'jantar',name:'JANTAR MANTAR',accent:'#d75a44'},
  {id:'road',name:'DESI SADAK',accent:'#d8a355'},
];
export const FIGHTER_BY_ID = Object.fromEntries(FIGHTERS.map(f => [f.id,f]));
