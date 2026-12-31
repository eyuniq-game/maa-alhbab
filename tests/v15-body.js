/* اختبارات v1.5: بدء الألعاب 34 + الإضافات */
let __pass=0,__fail=0;const __fails=[];
function ok(c,name){if(c)__pass++;else{__fail++;__fails.push(name);console.log('FAIL: '+name)}}
function setPlayers(n){S.players=Array.from({length:n},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false;S.favs=[];S.recent=[]}
function appHTML(){return document.querySelector('#app').innerHTML||''}
function stageHTML(){return document.querySelector('#stage').innerHTML||''}
setPlayers(6);
/* كل لعبة: شرح + بدء + مرحلة غير فارغة */
ok(GAMES.length===44,'44 games, got '+GAMES.length);
GAMES.forEach(g=>{
  openGame(g.id);
  ok(appHTML().indexOf(g.n)>=0&&appHTML().indexOf('كيفاش كتلعب')>=0,'intro '+g.id);
  introCfg={rounds:1,timer:60,diff:1};
  startGame(g.id);clearTimers();
  ok(G&&G.gameId===g.id,'start '+g.id);
  ok(stageHTML().trim().length>0,'stage not empty '+g.id+' phase '+G.phase);
  ok(S.recent[0]===g.id,'recent updated '+g.id);
});
/* مفضلة */
setPlayers(4);go('home');toggleFav('mime');
ok(S.favs.indexOf('mime')>=0&&appHTML().indexOf('المفضلة عندكم')>=0,'favorite section on home');
toggleFav('mime');ok(S.favs.indexOf('mime')<0,'favorite toggle off');
/* تراجع عن آخر نقطة */
introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
addPts(1,3);addPts(2,-1);ok(G.pts[1]===3&&G.pts[2]===-1,'addPts');
undoLastPoint();ok(G.pts[2]===0,'undo last point');
undoLastPoint();ok(G.pts[1]===0,'undo second point');
/* إعادة سريعة بنفس الإعدادات */
introCfg={rounds:5,timer:90,diff:2};startGame('mime');clearTimers();
G.result={ranked:[],winners:[{name:'لاعب1'}],detail:'',tie:false};
quickReplay();clearTimers();
ok(G.gameId==='mime'&&G.cfg.rounds===5&&G.cfg.timer===90,'quick replay keeps cfg');
/* غمزة: اتهام بلا prompt */
setPlayers(5);introCfg={rounds:1,timer:60,diff:1};startGame('wink');clearTimers();
G.phase='play';render();
const winker=G.winker,other=(winker+1)%5;
G.lock=0;winkAccuse(winker);
ok(G.phase==='accusePick'&&stageHTML().indexOf('شكون كيتهم')>=0,'wink accuse picker');
G.lock=0;winkAccuseBy(other);
ok(G.pts[other]===3,'wink correct accuse +3');
/* مبارزة وإكس أو: اختيار الزوج مع أكثر من جوج */
setPlayers(4);introCfg={rounds:1,timer:60,diff:1};startGame('duel');clearTimers();
ok(G.phase==='pair','duel pair picker with 4 players');
G.lock=0;duelPick(2);G.lock=0;duelPick(3);
ok(G.a===2&&G.b===3&&G.phase==='question','duel pair chosen 2v3');
startGame('vanishingxo');clearTimers();
ok(G.phase==='pair','xo pair picker with 4 players');
G.lock=0;xoPick(1);G.lock=0;xoPick(3);
ok(G.px===1&&G.po===3&&G.phase==='play','xo pair chosen');
/* كم تعرفني: الخيارات من نفس السؤال */
startGame('knowme');clearTimers();
const kq=BANK.knowq.find(x=>x.q===G.q);
ok(!!kq&&G.options.every(o=>kq.o.indexOf(o)>=0),'knowme options match question');
/* الصور المتشابهة: وقت البدء ما كيتصفّرش مع الرسم */
introCfg={rounds:1,timer:60,diff:1};startGame('similar');clearTimers();
G.phase='play';G.tStarted=false;render();clearTimers();
const t0=G.startedAt;render();clearTimers();
ok(G.startedAt===t0,'similar startedAt stable across renders');
/* إنسان حيوان جماد: علامة مختارة باينة */
startGame('categories');clearTimers();
G.answers=S.players.map(()=>['أمين','أسد','باب','أكادير','أتاي']);G.phase='review';G.marks={};
catMark(0,0,2);
ok(stageHTML().indexOf('mini sel')>=0,'categories selected mark visible');
/* المزاد: أول مزايدة ممكنة هي 1 (v2.4) */
startGame('auction');clearTimers();
ok(G.bid===0&&G.leader===-1,'auction opens at bid 0 (first bid 1, v2.4)');
/* تعادل عادل */
setPlayers(4);introCfg={rounds:3,timer:60,diff:1};startGame('fastest');clearTimers();
G.times=[200,200,300,null];G.round=1;fastestFinish();clearTimers();
ok(G.pts[0]===2&&G.pts[1]===2,'fastest tie both +2');
startGame('balance');clearTimers();
G.times=[10,10,5,5];balanceFinish();clearTimers();
ok(G.pts[0]===3&&G.pts[1]===3&&G.pts[2]===1&&G.pts[3]===1,'balance tie shares places');
startGame('treasure');clearTimers();
G.results=[4,4,7,null];treasureFinish();clearTimers();
ok(G.pts[0]===1&&G.pts[1]===1,'treasure tie both bonus');
/* لون ورمز اللاعب */
setPlayers(3);const c0=pColor(0);cycleLook(0);
ok(pColor(0)!==c0,'player color cycles');
/* إحصائيات لكل لعبة بعد النهاية */
setPlayers(2);S.stats={plays:0,byGame:{},wins:{},gameWins:{}};
introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
G.pts=[5,1];finishGame('اختبار');
ok(S.stats.byGame.boxes===1&&S.stats.gameWins.boxes['لاعب1']===1,'per-game stats recorded');
/* مؤقّت قابل للضبط في ألعاب الأسرار وكلشي كيمثّل */
setPlayers(5);openGame('spy');
ok(appHTML().indexOf('جوج دقايق')>=0,'spy timer options in intro');
openGame('allact');
ok(appHTML().indexOf('شحال عندكم من الوقت')>=0,'allact timer options in intro');
openGame('vault');
ok(appHTML().indexOf('شحال من جولة')>=0,'vault rounds options in intro');
console.log('V15 TESTS pass='+__pass+' fail='+__fail);
if(__fails.length)console.log(__fails.join(' | '));
