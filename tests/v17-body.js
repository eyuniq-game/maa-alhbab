/* اختبارات v1.7: لمة كاملة، كلمات خاصة، فرق متوازنة، بطولة، أوسمة، اهتزاز تمرير */
let __pass=0,__fail=0;const __fails=[];
function ok(c,name){if(c)__pass++;else{__fail++;__fails.push(name);console.log('FAIL: '+name)}}
let vibLog=[];
global.AndroidBridge={vibrate:ms=>vibLog.push(ms),shareText:()=>{}};
function setPlayers(n){
 S.players=Array.from({length:n},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));
 S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false;S.favs=[];S.recent=[];
 S.reduceMotion=false;S.sound=false;S.vib=true;S.passVib=true;
 S.stats={plays:0,byGame:{},wins:{},gameWins:{}};
 S.custom={words:[],places:[],questions:[]};S.badges={};S.history=[];S.used={};
 lamma=null;tourney=null;tourneyPick=null;NEWBADGES=[];PODIUMS={};vibLog=[];lastPassSig='';
 lammaCfg={count:5,pick:false,selected:[]};customTab='words';
}
function appHTML(){return document.querySelector('#app').innerHTML||''}
function finishWith(gameId,pts){
 introCfg={rounds:1,timer:60,diff:1};startGame(gameId);clearTimers();
 G.pts=pts.slice();finishGame('اختبار');clearTimers();
}

ok(GAMES.length===44,'44 games preserved');

/* ===== الشاشات الجديدة كتترندر ===== */
setPlayers(5);
go('home');ok(appHTML().indexOf('كلماتكم الخاصة')<0&&appHTML().indexOf('بطولة إقصائية')<0,'v1.9: games page clean, no custom/tourney entries');
go('playhub');ok(appHTML().indexOf('وضع اللمة')>=0&&appHTML().indexOf('بطولة إقصائية')>=0&&appHTML().indexOf('لعبة على الحظ')>=0,'v1.9: play hub has lamma/tourney/random');
go('lammaSetup');ok(appHTML().indexOf('وضع اللمة')>=0&&appHTML().indexOf('شحال من لعبة')>=0,'lamma setup renders');
go('settings');ok(appHTML().indexOf('كلماتكم الخاصة')>=0&&appHTML().indexOf('تصدير واستيراد')>=0&&appHTML().indexOf('id="customNew"')>=0,'v1.9: custom words inside settings');
go('tourney');ok(appHTML().indexOf('بطولة إقصائية')>=0&&appHTML().indexOf('بداو البطولة')>=0,'tourney setup renders');
go('players');ok(appHTML().indexOf('وزّعو فرق متوازنة')>=0,'players has balance button');
go('scores');ok(appHTML().indexOf('أوسمة اللمة')>=0,'scores has badges summary');
go('settings');ok(appHTML().indexOf('اهتزاز تمرير التيليفون')>=0&&appHTML().indexOf('<b>2.4</b>')>=0,'settings passVib + version 2.4 (updated)');
openProfile(0);ok(appHTML().indexOf('الأوسمة')>=0&&appHTML().indexOf('أول فوز')>=0&&appHTML().indexOf('ملك المافيا')>=0,'profile renders badges');

/* ===== وضع اللمة: اختيار، نقاط مجمعة، ترتيب حي، بطل وتتويج ===== */
setPlayers(4);
S.scores={'لاعب1':100,'لاعب2':50};
lammaCfg={count:5,pick:true,selected:['boxes','duel']};
startLammaNow();
ok(lamma&&lamma.queue.join(',')==='boxes,duel'&&view==='intro','lamma selected queue order + intro');
ok(appHTML().indexOf('اللمة: لعبة 1 من 2')>=0,'intro shows lamma context');
finishWith('boxes',[5,1,0,0]);
ok(lamma.played===1&&lamma.results.length===1&&lamma.results[0].winner==='لاعب1','lamma records game 1');
ok(lammaScores().find(x=>x.name==='لاعب1').pts===5,'lamma score is delta not lifetime total');
ok(appHTML().indexOf('ترتيب اللمة حتى دابا')>=0&&appHTML().indexOf('اللعبة الجاية في اللمة')>=0,'result shows live lamma ranking + next');
lammaNext();
ok(view==='intro'&&introId==='duel','lamma next opens next game intro');
finishWith('duel',[0,4,0,0]);
ok(lamma.done===true&&lamma.played===2,'lamma completes');
ok((S.badges['لاعب1']||{}).lammaChamp>0,'lamma champion badge (5 vs 5? p1=5 p2=1+4=5 tie both)');
ok((S.badges['لاعب2']||{}).lammaChamp>0,'tied lamma champion also badged');
view='lammaFinal';render();
ok(appHTML().indexOf('تتويج بطل اللمة')>=0&&appHTML().indexOf('podium-lamma-stage')>=0,'lamma final podium');
ok(appHTML().indexOf('شنو وقع في اللمة')>=0,'lamma final recap');

/* لمة عشوائية: العدد، بلا تكرار، تنوع أصناف */
setPlayers(6);
const q=buildLammaQueue(5);
ok(q.length===5&&new Set(q).size===5,'random lamma queue 5 unique');
const cats=q.map(id=>gameById(id).cat);
ok(cats.every((c,i)=>i===0||c!==cats[i-1]),'random lamma avoids same category twice in a row: '+cats.join(','));

/* تخطي + إنهاء مبكر بتأكيد */
setPlayers(4);
lammaCfg={count:3,pick:true,selected:['boxes','duel','vault']};
startLammaNow();
lammaSkipCurrent(false);
ok(lamma.skipped===1&&lamma.idx===1&&introId==='duel','skip current game advances');
ok(lamma.results[0].skipped===true,'skip recorded in results');
lammaEndEarly();
ok(view==='lammaFinal'&&lamma.done&&lamma.endedEarly,'early end goes to final');
ok(!(S.badges['لاعب1']||{}).lammaChamp,'no champion badge when 0 games played');
ok(appHTML().indexOf('سالات قبل وقتها')>=0,'final notes early end');

/* تخطي اللعبة الجاية من النتيجة */
setPlayers(4);
lammaCfg={count:3,pick:true,selected:['boxes','duel','vault']};
startLammaNow();
finishWith('boxes',[3,0,0,0]);
lammaSkipNext();
ok(lamma.skipped===1&&introId==='vault','skip next from result jumps to third game');

/* ===== كلماتكم الخاصة ===== */
setPlayers(4);
ok(customAdd('words','زقزوقة اللمة')===true,'custom add word');
ok(customAdd('words','زقزوقة اللمة')===false,'custom dedupe');
customAdd('places','قهوة الحومة');customAdd('questions','شنو أغرب حاجة وقعات ليك معانا؟');
ok(customTotal()===3,'custom total');
ok(customForGame('mime')&&customForGame('spy')&&customForGame('truthdare')&&customForGame('whous'),'custom routed to right games');
ok(!customForGame('mafia')&&!customForGame('taboo'),'custom not forced into mafia/taboo');
const pool=customPool(BANK.objects,S.custom.words);
ok(pool.filter(x=>x==='زقزوقة اللمة').length>=3,'custom word weighted in pool');
S.kids=true;
ok(customPool(BANK.objects,S.custom.words).indexOf('زقزوقة اللمة')<0&&!customForGame('mime'),'kids mode excludes custom');
S.kids=false;
/* wordFrom كيجيب الكلمة الخاصة بالصح (عشوائية مضبوطة) */
let seed=42;const realRandom=Math.random;
Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
introCfg={rounds:1,timer:60,diff:1};startGame('mime');clearTimers();
let hits=0;for(let i=0;i<90;i++){if(i%10===0)G.usedWords=[];if(wordFrom(['actions','jobs','animals','objects'])==='زقزوقة اللمة')hits++}
Math.random=realRandom;
ok(hits>=5,'custom word actually drawn in mime pool, hits='+hits);
/* تعديل وحذف وتصدير/استيراد */
global.prompt=()=>'كلمة معدلة';
customEdit('words',0);
ok(S.custom.words[0]==='كلمة معدلة','custom edit');
global.prompt=()=>null;
const exp=customExportText();
ok(exp.indexOf('[كلمات]')>=0&&exp.indexOf('[بلايص]')>=0&&exp.indexOf('[أسئلة]')>=0,'export format headers');
S.custom={words:[],places:[],questions:[]};
let r=customImportText(exp);
ok(r.added===3&&customTotal()===3,'import restores all');
r=customImportText(exp);
ok(r.added===0&&r.skipped===3,'re-import dedupes');
r=customImportText('# تعليق\n[كلمات]\nجديدة وحدة\n[أسئلة]\nسؤال جديد؟');
ok(r.added===2&&S.custom.words.indexOf('جديدة وحدة')>=0,'import merges partial text');
customDelete('words',S.custom.words.indexOf('جديدة وحدة'));
ok(S.custom.words.indexOf('جديدة وحدة')<0,'custom delete');
go('custom');ok(appHTML().indexOf('كلمة معدلة')>=0,'custom list renders items');

/* ===== فرق متوازنة ===== */
setPlayers(4);
S.scores={'لاعب1':50,'لاعب2':40,'لاعب3':30,'لاعب4':20};
let bal=balanceTeams();
ok(S.mode==='teams'&&bal.teams[0].length===2&&bal.teams[1].length===2,'balance counts 2v2');
ok(bal.totals[0]===70&&bal.totals[1]===70,'snake draft equalizes prior points 70/70, got '+bal.totals.join('/'));
setPlayers(5);
S.scores={'لاعب1':50,'لاعب2':40,'لاعب3':30,'لاعب4':20,'لاعب5':10};
bal=balanceTeams();
ok(Math.abs(bal.teams[0].length-bal.teams[1].length)<=1,'balance count diff <=1 for 5');
ok(Math.abs(bal.totals[0]-bal.totals[1])<=15,'balance strength close for 5: '+bal.totals.join('/'));
setPlayers(5);
bal=balanceTeams();
ok(Math.abs(bal.teams[0].length-bal.teams[1].length)<=1&&S.mode==='teams','no prior points: random balanced count');

/* ===== بطولة إقصائية ===== */
setPlayers(5);
S.scores={'لاعب1':50,'لاعب2':40,'لاعب3':30,'لاعب4':20,'لاعب5':10};
tourneySeed='points';startTourney();
ok(tourney&&tourney.rounds[0].length===4,'tourney 5 players -> bracket of 4 matches');
ok(tourney.rounds[0].filter(m=>m.bye).length===3,'top seeds get byes');
let cur=tourneyCurrent();
ok(cur&&cur.match.a==='لاعب4'&&cur.match.b==='لاعب5','only 4v5 plays first round');
tourneyConfirmWinner();
ok(!cur.match.winner,'confirm without pick does nothing');
tourneyScore(0,1);tourneyScore(0,1);tourneyScore(1,1);
ok(cur.match.sa===2&&cur.match.sb===1,'match score steppers');
tourneyPick={r:cur.r,m:cur.m,side:1};tourneyConfirmWinner();
ok(tourney.rounds.length===2&&tourney.rounds[1].length===2,'semifinals built');
let guard=0;
while(!tourney.champion&&guard++<10){
 cur=tourneyCurrent();if(!cur)break;
 tourneyPick={r:cur.r,m:cur.m,side:0};tourneyConfirmWinner();
}
ok(tourney.champion==='لاعب1','tourney champion is top seed when a-side always wins');
ok((S.badges['لاعب1']||{}).tourneyChamp>0&&S.stats.tourneyWins['لاعب1']===1,'tourney champion badge + stat');
ok(!!load('tourney',null),'tourney persisted locally');
go('tourney');ok(appHTML().indexOf('بطل البطولة: لاعب1')>=0&&appHTML().indexOf('النهائي')>=0,'tourney final renders bracket');
/* بطولة 4 على الحظ */
setPlayers(4);tourneySeed='random';startTourney();
ok(tourney.rounds[0].length===2&&tourney.rounds[0].every(m=>m.a&&m.b&&!m.bye),'tourney 4 players no byes');

/* ===== أوسمة ===== */
setPlayers(4);
finishWith('boxes',[5,1,0,0]);
ok((S.badges['لاعب1']||{}).firstWin>0,'first win badge');
ok(G.result.newBadges.some(x=>x.id==='firstWin'),'new badge shown in result data');
ok(appHTML().indexOf('أوسمة جديدة')>=0,'result shows new badges card');
finishWith('boxes',[5,1,0,0]);finishWith('boxes',[5,1,0,0]);
ok((S.badges['لاعب1']||{}).streak3>0&&S.stats.streak['لاعب1'].cur===3,'streak 3 badge');
finishWith('boxes',[0,9,0,0]);
ok(S.stats.streak['لاعب1'].cur===0,'streak resets on loss');
finishWith('boxes',[5,0,0,0]);finishWith('boxes',[5,0,0,0]);finishWith('boxes',[5,0,0,0]);
finishWith('boxes',[5,0,0,0]);finishWith('boxes',[5,0,0,0]);
ok((S.badges['لاعب1']||{}).streak5>0,'streak 5 badge');
/* ملك المافيا */
setPlayers(5);
S.stats.gameWins={mafia:{'لاعب1':2}};
finishWith('mafia',[6,1,1,0,0]);
ok((S.badges['لاعب1']||{}).mafiaKing>0,'mafia king at 3 mafia wins');
/* أسرع رد فعل */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('fastest');clearTimers();
G.times=[200,300,null,450];G.pts=[2,0,0,0];finishGame('اختبار');clearTimers();
ok((S.badges['لاعب1']||{}).fastFinger>0&&S.stats.bestFast['لاعب1']===200,'fast finger badge + best time');
ok(!(S.badges['لاعب2']||{}).fastFinger,'300ms does not earn fast finger');
/* مخمّن اللمة */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('mime');clearTimers();
G.correct=5;cardAward(1);clearTimers();
ok((S.badges['لاعب2']||{}).guessMaster>0,'guess master badge at 5 guessed');
/* مبارز كامل */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('duel');clearTimers();
G.a=0;G.b=1;G.score=[2,0];duelQuestion();G.buzzed=0;
duelAnswer(G.options.indexOf(G.answer));clearTimers();
ok((S.badges['لاعب1']||{}).duelPerfect>0,'perfect duel 3-0 badge');
/* صياد الكنز */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('treasure');clearTimers();
G.step=0;G.digs=2;G.treasure=5;G.size=5;G.results=[];
digTap(5);clearTimers();
ok((S.badges['لاعب1']||{}).treasureHunter>0,'treasure hunter badge <=3 digs');
/* رفيق اللمة */
setPlayers(4);ensureStats();S.stats.playedBy={'لاعب1':9};
finishWith('boxes',[1,0,0,0]);
ok((S.badges['لاعب1']||{}).veteran10>0,'veteran 10 badge');
/* ملف اللاعب + تبديل السمية كينقل الأوسمة */
openProfile(0);
ok(appHTML().indexOf('رفيق اللمة')>=0&&appHTML().indexOf('تفتح في')>=0,'profile shows unlocked badge with date');
global.prompt=()=>'سمية جديدة';
renamePlayer(0);global.prompt=()=>null;
ok(S.players[0].name==='سمية جديدة'&&(S.badges['سمية جديدة']||{}).veteran10>0,'rename migrates badges');

/* ===== اهتزاز تمرير التيليفون ===== */
setPlayers(5);
introCfg={rounds:1,timer:60,diff:1};startGame('spy');clearTimers();render();
ok(vibLog.length===1&&vibLog[0]===50,'secret pass buzzes once short');
render();
ok(vibLog.length===1,'same pass screen re-render does not re-buzz');
G.step=1;G.revealed=false;render();
ok(vibLog.length===2,'next player pass buzzes again');
S.passVib=false;G.step=2;G.revealed=false;render();
ok(vibLog.length===2,'passVib off = no pass buzz');
S.passVib=true;S.vib=false;G.step=3;G.revealed=false;render();
ok(vibLog.length===2,'vib off = no pass buzz');
S.vib=true;clearTimers();
/* تصويت سرّي */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('whous');clearTimers();
voteGameStart();render();
ok(vibLog.length===1,'secret vote pass buzzes');
castVote(1);render(); /* v2.4: منع التصويت على النفس في شكون فينا */
ok(vibLog.length===2,'next voter pass buzzes');
clearTimers();

/* ===== حفظ واستئناف مع اللمة ===== */
setPlayers(4);
lammaCfg={count:2,pick:true,selected:['boxes','duel']};
startLammaNow();
introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
saveAndExit();
ok(lamma&&lamma.queue.length===2,'lamma kept after save-and-exit');
resumeSnapshot();clearTimers();
ok(G&&G.gameId==='boxes'&&lammaCurrent('boxes'),'snapshot resumes game inside lamma');

/* بدء الألعاب 34/34 ما تزال */
setPlayers(6);
let started=0;
GAMES.forEach(g=>{
 try{introCfg={rounds:3,timer:60,diff:1};startGame(g.id);render();clearTimers();
  if(G&&G.gameId===g.id)started++;
 }catch(e){console.log('START FAIL '+g.id+': '+e.message)}
});
ok(started===44,'all 44 games start, got '+started);

console.log('V17 TESTS pass='+__pass+' fail='+__fail);
if(__fails.length)console.log(__fails.join(' | '));
globalThis.__v17fail=__fail;
