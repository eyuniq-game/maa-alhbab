/* v2.4: منع التكرار + توسعة البنوك + إصلاحات منطق */
let __p=0,__f=0;function ok(c,n){if(c)__p++;else{__f++;console.log('FAIL: '+n)}}
function setPlayers(n){S.players=Array.from({length:n},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));
 S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false;S.favs=[];S.recent=[];S.used={};sessionUsedWords=[]}
function stageHTML(){return document.querySelector('#stage').innerHTML||''}
setPlayers(6);

/* ===== أ) منع التكرار: كيس مخلوط ===== */
(function(){
 const bank=['أ','ب','ج','د','ه','و','ز','ح'];
 const first=Array.from({length:8},()=>drawFrom('testbag',bank));
 ok(new Set(first).size===8,'bag: n draws all distinct');
 const second=Array.from({length:8},()=>drawFrom('testbag',bank));
 ok(new Set(second).size===8,'bag: second cycle all distinct');
 ok(first[7]!==second[0],'bag: no immediate repeat across refill');
 const seq=first.concat(second);
 ok(seq.every((v,i)=>i===0||v!==seq[i-1]),'bag: 2n no adjacent repeat');
 /* بقاء عبر إعادة تحميل: الحالة محفوظة في localStorage */
 const saved=JSON.parse(localStorage.getItem('mh_used'));
 ok(saved.testbag&&saved.testbag.v===2&&Array.isArray(saved.testbag.bag),'bag: persisted in mh_used');
 const remaining=saved.testbag.bag.length;
 const drawnBefore=drawFrom('testbag',bank);
 const saved2=JSON.parse(localStorage.getItem('mh_used'));
 ok(saved2.testbag.bag.length===remaining-1||remaining===0,'bag: draw consumes persisted bag');
 /* ترحيل الذاكرة القديمة: مصفوفة مؤشرات */
 S.used={legacy:[0,1,2]};
 const rest=Array.from({length:5},()=>drawFrom('legacy',bank));
 ok(new Set(rest).size===5&&rest.every(v=>['د','ه','و','ز','ح'].indexOf(v)>=0),
    'bag: legacy used indices migrated, remaining drawn first: '+rest.join(','));
 /* بصمة محتوى: تغيير البنك يعيد الكيس */
 S.used={};
 const a=drawFrom('fp',['x','y','z']);
 const b=Array.from({length:3},()=>drawFrom('fp',['x','y','z','w']));
 ok(new Set(b).size===3,'bag: fingerprint change resets safely');
 /* تباعد القيم المكررة (خاصة موزونة) */
 S.used={};
 const pool=['خاصة','خاصة','خاصة','خاصة','خاصة','خاصة','أ','ب','ج','د','ه','و','ز','ح','ط','ي'];
 const seq2=Array.from({length:16},()=>drawFrom('weighted',pool));
 let spaced=true;
 seq2.forEach((v,i)=>{if(v==='خاصة'&&seq2.slice(Math.max(0,i-4),i).indexOf('خاصة')>=0&&i<12)spaced=false});
 ok(spaced,'bag: duplicated custom value spaced by cooldown: '+seq2.join(','));
 /* wordFrom بلا حرق: الاستبعاد يبدّل أعمق */
 setPlayers(4);introCfg={rounds:1,timer:60,diff:1};startGame('mime');clearTimers();
 G.usedWords=BANK.actions.slice(0,20);
 const w=wordFrom(['actions']);
 ok(G.usedWords.indexOf(w)>=0&&BANK.actions.slice(0,20).indexOf(w)<0,'wordFrom: session exclusion respected');
 /* randomGame لا يعيد نفس اللعبة */
 setPlayers(6);let prev=null,repeat=false;
 for(let i=0;i<30;i++){randomGame();if(introId===prev)repeat=true;prev=introId}
 ok(!repeat,'randomGame: never same game twice in a row');
 /* النسخة الاحتياطية تشمل used */
 S.used={testbag:{v:2,fp:'8:abc',bag:[1,2],last:'أ',cool:[]}};
 const parsed=backupParse(backupExportText());
 ok(parsed&&parsed.used&&parsed.used.testbag&&parsed.used.testbag.bag.length===2,'backup includes used bags');
})();

/* ===== ب) أحجام البنوك وعدم تكرارها ===== */
(function(){
 const key=x=>typeof x==='string'?x:JSON.stringify(x);
 const mins={knowq:40,majority:40,estimate:60,statements:60,whous:45,truth:45,dare:45,
  taboo:70,bombCats:55,flags:45,topics:40,plantedPairs:60};
 Object.keys(mins).forEach(k=>{
  ok(BANK[k].length>=mins[k],'bank size '+k+'='+BANK[k].length+' >= '+mins[k]);
  ok(new Set(BANK[k].map(key)).size===BANK[k].length,'bank no dup '+k);
 });
 ['cities','foods','jobs','objects','animals','actions','places'].forEach(k=>{
  ok(new Set(BANK[k]).size===BANK[k].length,'bank no dup '+k+' ('+BANK[k].length+')');
 });
 ok(BANK.statements.filter(s=>s.v).length===BANK.statements.filter(s=>!s.v).length,
    'statements balanced true/false '+BANK.statements.filter(s=>s.v).length+'/'+BANK.statements.filter(s=>!s.v).length);
 ok(HANG_WORDS.length>=130,'hangman >=130: '+HANG_WORDS.length);
 ok(new Set(HANG_WORDS.map(w=>w[0])).size===HANG_WORDS.length,'hangman no dup');
 ok(HANG_WORDS.every(w=>w[0].split('').every(c=>HANG_LETTERS.indexOf(c)>=0)),'hangman letters guessable');
 const sig=BANK.flags.map(f=>JSON.stringify([f.c,f.v||0,f.s||'',f.col||'',f.disc||'']));
 ok(new Set(sig).size===sig.length,'flags visual signatures unique (tunisia/turkey fixed)');
 ok(BANK.plantedPairs.every(p=>p[0]!==p[1]),'planted pairs distinct sides');
})();

/* ===== ج) إصلاحات منطق رئيسية ===== */
(function(){
 /* غمزة: ضغط الغامز لا يكشف، يعامل كسقوط */
 setPlayers(5);introCfg={rounds:1,timer:60,diff:1};startGame('wink');clearTimers();
 G.phase='play';render();
 const other=(G.winker+1)%5;G.lock=0;winkFall(other);
 ok(!G.alive[other]&&G.phase==='play','wink: normal fall works with confirm');
 /* سودوكو قبول بديل غير متعارض */
 setPlayers(2);startGame('sudoku');clearTimers();
 G.b=Array(81).fill(0);G.given=Array(81).fill(false);G.errors=0;G.sel=0;
 sudokuNum(5);
 ok(G.b[0]===5&&G.errors===0,'sudoku: non-conflicting alternative accepted');
 G.sel=1;sudokuNum(5);
 ok(G.errors===1&&G.b[1]===0,'sudoku: row conflict rejected');
 /* بازل قابل للحل: تبديلات قانونية من المرتب */
 for(let t=0;t<20;t++){introCfg={rounds:1,timer:60,diff:t%3};startGame('sliding');clearTimers();
  const n=G.n,arr=G.b.filter(v=>v);
  let inv=0;for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if(arr[i]>arr[j])inv++;
  const blankRowFromBottom=n-Math.floor(G.b.indexOf(0)/n);
  const solvable=n%2===1?inv%2===0:(inv+blankRowFromBottom)%2===1;
  if(!solvable){ok(false,'sliding solvable trial '+t);break}
  if(t===19)ok(true,'sliding: 20 shuffles all solvable');
  ok(!G.b.every((v,i)=>v===(i+1)%(n*n)),'sliding: not already solved '+t);
 }
 /* صناديق عدالة */
 setPlayers(5);introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
 ok(G.boxes.length===10&&G.turnsLeft===10,'boxes: boxes = equal turns for 5 players');
 setPlayers(3);startGame('boxes');clearTimers();
 ok(G.boxes.length===6&&G.turnsLeft===6,'boxes: boxes = equal turns for 3 players');
 /* estimate تعادل الثاني + منع سالب */
 setPlayers(4);introCfg={rounds:3,timer:60,diff:1};startGame('estimate');clearTimers();
 G.q={q:'؟',a:100,u:''};G.guesses=[100,90,110,50];G.phase='verdict';G.verdictHTML=null;render();
 ok(G.pts[0]===3&&G.pts[1]===1&&G.pts[2]===1&&G.pts[3]===0,
    'estimate: tied second both +1, got '+G.pts.join(','));
 /* مافيا تسكيت: الأهداف بلا مافيا وبلا النفس */
 setPlayers(9);introCfg={rounds:1,timer:60,diff:1};startGame('mafia');clearTimers();
 G.roles=['boss','silencer','sheriff','doctor','sniper','nurse','citizen','citizen','citizen'];
 G.alive=S.players.map(()=>true);G.cycle=2;
 mafiaNightBegin();clearTimers();
 /* نمشيو حتى دور المسكّت (1) */
 G.step=1;G.revealed=true;G.nightStage='act';G.actionIdx=0;render();
 const html=stageHTML();
 ok(html.indexOf('mafiaNightPick(0)')<0&&html.indexOf('mafiaNightPick(1)')<0,
    'mafia: silence targets exclude mafia and self');
 /* مات الجميع = تعادل */
 G.alive=S.players.map(()=>false);
 ok(mfWinCheck()==='draw','mafia: all dead is draw');
 /* مزاد أول مزايدة 1 وإعادة سحب */
 setPlayers(4);introCfg={rounds:1,timer:60,diff:1};startGame('auction');clearTimers();
 ok(G.bid===0&&G.leader===-1,'auction: first bid can be 1');
 const cat0=G.cat;G.active=[false,false,false,false];render();
 ok(G.active.every(Boolean)&&G.bid===0,'auction: all pass redraws category');
 /* ثعبان ذيل مغادر + اتجاه قاتل أولاً */
 setPlayers(2);introCfg={rounds:1,timer:60,diff:1};startGame('snake');clearTimers();
 snakeDir('left');
 ok(G.phase==='ready','snake: lethal first direction rejected');
 G.phase='play';G.snake=[16,17,32,31];G.dir=[0,1];G.nextDir=[0,1];G.food=0;G.apples=0;
 /* الرأس 16 (1,1) يتحرك لتحت إلى 31 وهو الذيل المغادر */
 snakeTick();clearTimers();
 ok(G.phase==='play'&&G.snake[0]===31,'snake: vacating tail cell is safe');
 /* finish بصفر بلا فائز */
 setPlayers(4);introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
 G.pts=[0,0,0,0];finishGame('اختبار');
 ok(G.result.noWinner&&G.result.winners.length===0,'finish: zero points, nobody declared winner');
 /* استئناف يعيد _cardWord */
 setPlayers(4);introCfg={rounds:1,timer:60,diff:1};startGame('mime');clearTimers();
 saveAndExit();window._cardWord=null;resumeSnapshot();clearTimers();
 ok(typeof window._cardWord==='function','resume: _cardWord rebound');
})();

console.log('v2.4: '+__p+' passed, '+__f+' failed');
globalThis.__v24fail=__f;
