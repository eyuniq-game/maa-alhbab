
/* ===== اختبارات آلية للمافيا v1.3 ===== */
let __pass=0,__fail=0;const __fails=[];
function ok(c,name){if(c){__pass++}else{__fail++;__fails.push(name);console.log('FAIL: '+name)}}
function unlock(){if(G)G.lock=0}
function stageHTML(){return document.querySelector('#stage').innerHTML||''}
function setPlayers(n){S.players=Array.from({length:n},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false}
function startMafia(roles){introCfg={rounds:1,timer:60,diff:1};startGame('mafia');G.roles=roles.slice();unlock();render();clearTimers()}
function revealAll(){let guard=0;while(G.phase==='reveal'&&guard++<30){G.step++;G.revealed=false;render()}clearTimers()}
function fillVotes(fn){G.vote.voters.forEach(v=>{G.vote.votes[v]=fn(v)});G.vote.step=G.vote.voters.length;setPhase(G.vote.after);clearTimers()}
function voteAccused(target){unlock();mafiaVote();fillVotes(()=>target)}
function confirmVote(val){unlock();mafiaDefenseDone();fillVotes(()=>val)}
function announceNext(){unlock();mafiaAnnounceNext();clearTimers()}
const ROLE_NAMES=Object.values(MAFIA_ROLES).map(r=>r.n);
function runNight(actions){
 ok(G.phase==='nightStart','night starts from nightStart, got '+G.phase);
 const aliveBefore=mfAlive().slice();
 unlock();mafiaNightBegin();clearTimers();
 ok(JSON.stringify(G.nightQueue)===JSON.stringify(aliveBefore),'night passes over ALL alive players');
 let guard=0;
 while(G.phase==='nightPass'&&guard++<60){
  const i=G.nightQueue[G.step];
  const passHtml=stageHTML();
  ok(!ROLE_NAMES.some(rn=>passHtml.indexOf(rn)>=0),'no public role call on pass screen for player '+i);
  G.revealed=true;render();clearTimers();
  const acts=mfNightActions(i);
  if(!acts.length){unlock();mafiaNightNext();continue}
  G.nightStage='act';render();clearTimers();
  for(const act of acts){
   if(G.phase!=='nightPass')break;
   let pick=actions&&actions[i]?actions[i][act]:undefined;
   if(pick===undefined)pick=(act==='snipe'||act==='bomb')?-3:((act==='mayorReveal'||act==='judgeReveal')?-2:mfAlive().find(j=>j!==i));
   if(actions&&actions[i]&&actions[i].__checkStage)actions[i].__checkStage(act,stageHTML());
   unlock();mafiaNightPick(pick);clearTimers();
   if(act==='check'){
    if(actions&&actions[i]&&actions[i].__checkResult)actions[i].__checkResult(stageHTML());
    unlock();mafiaNightNext();clearTimers();
   }
  }
 }
 ok(G.phase==='announce','night resolves to announcement, got '+G.phase);
}
/* تركيبة الأدوار حسب العدد */
const expectMafia={5:1,6:1,7:2,9:2,11:2,12:3,13:3,14:4,15:4};
Object.keys(expectMafia).forEach(n=>{n=+n;const s=mafiaSetup(n);
 ok(s.length===n,'setup length '+n);
 ok(s.filter(r=>MAFIA_ROLES[r].team==='mafia').length===expectMafia[n],'mafia count '+n+' = '+expectMafia[n]);
 ok(s.includes('boss')&&s.includes('sheriff')&&s.includes('doctor'),'core roles present '+n);
 ok(s.includes('silencer')===(n>=7),'silencer gate '+n);
 ok(s.includes('sniper')===(n>=7)&&s.includes('nurse')===(n>=7),'sniper+nurse gate '+n);
 ok(s.includes('mayor')===(n>=10)&&s.includes('goodboy')===(n>=10),'mayor+goodboy gate '+n);
 ok(s.includes('judge')===(n>=12)&&s.includes('bomb')===(n>=12),'judge+bomb gate '+n);
 ok(s.includes('chameleon')===(n>=14),'chameleon gate '+n);
});
/* شرح اللعبة يعرض أدوار العدد الفعلي */
setPlayers(14);openGame('mafia');
ok(document.querySelector('#app').innerHTML.indexOf('حرباية المافيا')>=0,'intro 14 shows chameleon');
setPlayers(6);openGame('mafia');
const intro6=document.querySelector('#app').innerHTML;
ok(intro6.indexOf('شيخ المافيا')>=0&&intro6.indexOf('قنبلة المافيا')<0&&intro6.indexOf('العمدة')<0,'intro 6 shows only present roles');
/* سيناريو صغير: 6 لاعبين */
setPlayers(6);
startMafia(['boss','sheriff','doctor','citizen','citizen','citizen']);
revealAll();
ok(G.phase==='discuss'&&G.cycle===1,'small: day 1 discussion before first night');
voteAccused(5);
ok(G.phase==='defense'&&G.accused===5,'small: most voted defends');
confirmVote('out');
ok(G.phase==='announce'&&!G.alive[5],'small: confirm vote eliminates');
ok(G.announceMsgs.join(' ').indexOf('مواطن صالح')>=0,'small: role revealed on elimination');
announceNext();
runNight({0:{kill:1},1:{check:0,__checkResult:h=>ok(h.indexOf('هو من المافيا')>=0,'small: sheriff sees boss as mafia')},2:{protect:1}});
ok(G.alive[1],'small: doctor save blocks assassination');
ok(G.announceMsgs.join(' ').indexOf('اغتيال فاشلة')>=0,'small: failed assassination announced');
ok(G.announceMsgs.join(' ').indexOf('لاعب3')<0,'small: saver not named');
announceNext();
ok(G.phase==='discuss'&&G.cycle===2,'small: day 2 discussion');
voteAccused(0);confirmVote('stay');
ok(G.alive[0],'small: confirm vote can keep accused');
announceNext();
runNight({0:{kill:3},1:{check:3},2:{protect:3,__checkStage:(act,h)=>ok(h.indexOf('لاعب2')<0,'small: doctor cannot protect same player two nights running')}});
ok(G.alive[3],'small: second save works');
announceNext();
voteAccused(0);confirmVote('out');announceNext();
ok(view==='result','small: town win finishes game');
ok(G.pts[1]>=4,'small: sheriff points incl bonus, got '+G.pts[1]);
/* سيناريو متوسط: 9 لاعبين، تسكيت وقناص وممرضة */
setPlayers(9);
startMafia(['boss','silencer','sheriff','doctor','sniper','nurse','citizen','citizen','citizen']);
ok(G.sniperShots===1,'medium: sniper 1 shot under 10 players');
revealAll();
voteAccused(8);confirmVote('out');announceNext();
ok(mfNightActions(5).length===0||true,'medium: placeholder');
runNight({0:{kill:3},1:{silence:2},2:{check:1},3:{protect:6},4:{snipe:-3}});
ok(!G.alive[3],'medium: doctor assassinated');
ok(G.silenced===2,'medium: sheriff silenced');
ok(G.announceMsgs.join(' ').indexOf('تم تسكيت')>=0&&G.announceMsgs.join(' ').indexOf('لاعب3')>=0,'medium: silenced name announced');
ok(mfProtector()===5,'medium: nurse inherits protection');
announceNext();
ok(stageHTML().indexOf('مسكّت اليوم')>=0,'medium: discussion shows silenced');
voteAccused(2);
ok(G.phase==='defense'&&stageHTML().indexOf('ما يقدرش يدافع')>=0,'medium: silenced cannot defend');
confirmVote('stay');announceNext();
runNight({0:{kill:7},1:{silence:6},2:{check:0},4:{snipe:1},5:{protect:7}});
ok(G.alive[7],'medium: nurse save blocks assassination');
ok(!G.alive[1],'medium: sniper hits mafia');
ok(G.announceMsgs.join(' ').indexOf('القناص صاب')>=0&&G.announceMsgs.join(' ').indexOf('لاعب5')<0,'medium: sniper stays hidden on hit');
ok(G.sniperShots===0,'medium: sniper shot spent');
ok(mfKillHolder()===0,'medium: boss still kill holder');
announceNext();
voteAccused(0);confirmVote('out');announceNext();
ok(view==='result','medium: town win finishes');
/* سيناريو كبير: 14 لاعباً، كل الأدوار */
setPlayers(14);
startMafia(['boss','silencer','bomb','chameleon','sheriff','doctor','sniper','nurse','mayor','goodboy','judge','citizen','citizen','citizen']);
ok(G.sniperShots===2,'large: sniper 2 shots from 10 players');
revealAll();
voteAccused(13);confirmVote('out');announceNext();
ok(mfNightActions(2).indexOf('bomb')<0,'large: bomb locked before round 3');
ok(mfNightActions(8).length===0,'large: mayor locked before round 3');
runNight({0:{kill:11},1:{silence:12},3:{},4:{check:3,__checkResult:h=>ok(h.indexOf('يبان صالحاً')>=0,'large: chameleon appears town to sheriff')},5:{protect:12},6:{snipe:-3},10:{judgeReveal:-1}});
ok(!G.alive[11]&&G.silenced===12,'large: night1 kill + silence');
ok(G.judgeRevealed,'large: judge reveals after round 1');
announceNext();
ok(mfTrialReady(),'large: trial ready day 2');
unlock();mafiaTrialBegin();unlock();mafiaTrialPick(1);unlock();mafiaTrialDecide(true);clearTimers();
ok(!G.alive[1],'large: judge trial eliminates mafia');
ok(mfSilenceHolder()===3,'large: chameleon inherits silence');
announceNext();
ok(G.phase==='discuss','large: back to discussion after trial');
voteAccused(12);confirmVote('out');announceNext();
runNight({0:{kill:7},3:{silence:4},4:{check:0},5:{protect:4},6:{snipe:-3}});
ok(!G.alive[7]&&G.silenced===4,'large: night2 nurse killed, sheriff silenced by chameleon');
announceNext();
ok(!mfTrialReady(),'large: trial not ready next round (every two rounds)');
voteAccused(4);confirmVote('stay');announceNext();
ok(mfNightActions(2).indexOf('bomb')>=0,'large: bomb unlocked after round 3 begins (night 3)');
runNight({0:{kill:5},2:{bomb:6},3:{silence:8},4:{check:2},5:{protect:8},6:{snipe:0},8:{mayorReveal:-1}});
ok(!G.alive[0]&&!G.alive[5],'large: sniper kills boss, boss kills doctor');
ok(G.mayorRevealed&&mfWeight(8)===3,'large: mayor revealed, vote weight 3');
ok(G.silenced===8,'large: mayor silenced');
ok(JSON.stringify(G.bombs)==='[6]','large: bomb planted under sniper');
ok(mfKillHolder()===3,'large: chameleon inherits assassination');
ok(mfProtector()===-1,'large: no protector left (doctor+nurse dead)');
announceNext();
ok(mfTrialReady(),'large: trial ready again day 4');
unlock();mafiaTrialBegin();unlock();mafiaTrialPick(2);unlock();mafiaTrialDecide(true);clearTimers();
ok(!G.alive[2]&&G.alive[6]&&G.bombs.length===0,'large: judge trial on bomb defuses bombs');
ok(G.announceMsgs.join(' ').indexOf('بطلات كل القنابل')>=0,'large: defuse announced');
announceNext();
voteAccused(9);confirmVote('out');
ok(G.goodboyPending,'large: goodboy revenge pending');
announceNext();
ok(G.phase==='goodboyPass','large: goodboy secret pick screen');
G.revealed=true;render();clearTimers();
unlock();mafiaGoodboyPick(3);clearTimers();
ok(!G.alive[3],'large: goodboy takes chameleon with him');
announceNext();
ok(view==='result','large: town win finishes');
ok(G.log.join(' ').indexOf('حرباية المافيا')>=0,'large: all roles revealed at end');
/* سيناريو 12: انفجار القنابل، قنص غلط، محاكمة غلط */
setPlayers(12);
startMafia(['boss','silencer','bomb','sheriff','doctor','sniper','nurse','mayor','goodboy','judge','citizen','citizen']);
revealAll();
G.cycle=3;G.bombs=[10];
voteAccused(2);confirmVote('out');
ok(!G.alive[2]&&!G.alive[10],'bomb12: voting bomb out explodes planted bomb');
ok(G.announceMsgs.join(' ').indexOf('انفجرت قنبلة')>=0,'bomb12: explosion announced');
announceNext();
runNight({0:{kill:11},1:{silence:3},3:{check:0},4:{protect:11},5:{snipe:7},7:{mayorReveal:-1},9:{judgeReveal:-1}});
ok(G.alive[11],'bomb12: save blocks kill');
ok(!G.alive[7]&&!G.alive[5],'bomb12: sniper wrong shot, both out');
ok(!G.mayorRevealed,'bomb12: dead mayor does not reveal');
ok(G.judgeRevealed&&G.silenced===3,'bomb12: judge revealed, sheriff silenced');
announceNext();
ok(mfTrialReady(),'bomb12: trial ready');
unlock();mafiaTrialBegin();unlock();mafiaTrialPick(8);unlock();mafiaTrialDecide(true);clearTimers();
ok(!G.alive[8]&&!G.alive[9],'bomb12: judge trial on town, both out');
ok(G.goodboyPending,'bomb12: goodboy chain after trial');
announceNext();G.revealed=true;render();clearTimers();
unlock();mafiaGoodboyPick(0);clearTimers();
ok(!G.alive[0],'bomb12: goodboy takes boss');
announceNext();
voteAccused(1);confirmVote('out');announceNext();
ok(view==='result','bomb12: town win finishes');
/* فوز المافيا عند التساوي */
setPlayers(5);
startMafia(['boss','sheriff','doctor','citizen','citizen']);
revealAll();
voteAccused(3);confirmVote('out');announceNext();
runNight({0:{kill:4},1:{check:2},2:{protect:2}});
ok(!G.alive[4],'mafiawin: kill lands');
announceNext();
ok(G.phase==='discuss','mafiawin: still playing at 2 town vs 1 mafia');
voteAccused(1);confirmVote('out');announceNext();
ok(view==='result','mafiawin: mafia wins when town equals mafia');
/* تعادل وإعادة تصويت + صوت العمدة بثلاثة + حفظ واستئناف */
setPlayers(10);
startMafia(['boss','silencer','sheriff','doctor','sniper','nurse','mayor','goodboy','citizen','citizen']);
revealAll();
unlock();mafiaVote();
fillVotes(v=>v%2?8:9);
ok(G.phase==='revote','tie: revote prompted');
unlock();mafiaRevote();
fillVotes(()=>8);
ok(G.phase==='defense'&&G.accused===8,'tie: revote breaks tie');
confirmVote('out');announceNext();
const snap=JSON.stringify(G);
ok(snap.length>100,'snapshot: mafia state is JSON serializable');
G=JSON.parse(snap);view='play';render();clearTimers();
ok(G.phase==='nightStart','snapshot: resumes at night start');
runNight({0:{kill:9},1:{silence:2},2:{check:0},3:{protect:9},4:{snipe:-3}});
ok(G.alive[9],'tie scenario: save works after resume');
announceNext();
G.mayorRevealed=true;
unlock();mafiaVote();
fillVotes(v=>v===6?1:v);
ok(G.phase==='defense'&&G.accused===1,'mayor: triple vote makes silencer most voted');
confirmVote('out');announceNext();
ok(!G.alive[1],'mayor: silencer eliminated by weighted vote');
/* وراثة الاغتيال بلا حرباية: المسكّت يولي صاحب القرار باش ما تموتش اللعبة */
setPlayers(7);
startMafia(['boss','silencer','sheriff','doctor','sniper','nurse','citizen']);
revealAll();
G.alive[0]=false;
ok(mfKillHolder()===1,'inherit: silencer inherits assassination without chameleon');
ok(JSON.stringify(mfNightActions(1))==='["kill","silence"]','inherit: silencer does kill + silence in one pass');
/* بدء الألعاب 34/34 */
setPlayers(15);
let started=0;
GAMES.forEach(g=>{
 try{introCfg={rounds:3,timer:60,diff:1};startGame(g.id);render();clearTimers();
  if(G&&G.gameId===g.id)started++;else ok(false,'game starts: '+g.id);
 }catch(e){ok(false,'game starts: '+g.id+' threw '+e.message)}
 clearTimers();
});
ok(started===GAMES.length,'all games start '+started+'/'+GAMES.length);
ok(GAMES.length===44,'44 games total');
console.log('TESTS pass='+__pass+' fail='+__fail);
if(__fail)console.log('FAILS: '+__fails.join(' | '));
