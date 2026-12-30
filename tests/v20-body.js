/* اختبارات v2.0: ممنوعة خاصة، بطولة بالمبارزة، نسخة شاملة، لمة ×2، أوسمة، تحدي الليلة + تفاعلات دقيقة */
let __p=0,__f=0;
function ok(c,name){if(c)__p++;else{__f++;console.log('FAIL: '+name)}}
global.AndroidBridge={vibrate:()=>{},shareText:()=>{}};
function H(){return document.querySelector('#app').innerHTML||''}
function resetState(){
 S.players=[{name:'أيوب',team:0},{name:'يوسف',team:1},{name:'مريم',team:0},{name:'سارة',team:1}];
 S.groups=[];S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false;S.night=false;
 S.reduceMotion=false;S.favs=[];S.recent=[];S.history=[];S.used={};S.badges={};
 S.custom={words:[],places:[],questions:[],taboo:[]};S.daily=null;
 S.stats={plays:0,byGame:{},wins:{},gameWins:{},playedBy:{},streak:{},bestFast:{},tourneyWins:{},lammaWins:{}};
 lamma=null;tourney=null;tourneyPick=null;duelForced=null;NEWBADGES=[];G=null;query='';catFilter='all';
 globalThis.confirm=()=>true;persist();
}
resetState();

/* 1) كلمات ممنوعة خاصة */
ok(customAdd('taboo','أتاي | كاس، سكر، نعناع')===true,'taboo custom add');
ok(S.custom.taboo[0]==='أتاي | كاس، سكر، نعناع','taboo normalized format');
ok(customAdd('taboo','بلا ممنوعات')===false,'taboo invalid rejected');
ok(customAdd('taboo','أتاي | كاس، سكر، نعناع')===false,'taboo dedupe');
ok(parseTabooEntry('البراد | أتاي؛ ماء, نار').f.length===3,'taboo separators parsed');
ok(customForGame('taboo')===true,'taboo custom routed to taboo game');
S.kids=true;ok(customForGame('taboo')===false&&customTabooEntries().length===0,'kids mode excludes custom taboo');S.kids=false;
const exp1=customExportText();
ok(exp1.indexOf('[ممنوعة]')>=0&&exp1.indexOf('أتاي | كاس')>=0,'taboo in custom export');
S.custom={words:[],places:[],questions:[],taboo:[]};
let r=customImportText(exp1);
ok(r.added===1&&S.custom.taboo.length===1,'taboo import restores');
r=customImportText('الكسكس | سميدة، خضرة');
ok(r.added===1&&S.custom.taboo.length===2,'bare taboo line auto-routed on import');
introCfg={rounds:1,timer:60,diff:1};startGame('taboo');clearTimers();
const drawn=new Set();
for(let i=0;i<220;i++)drawn.add(window._cardWord());
ok(drawn.has('أتاي')&&drawn.has('الكسكس'),'custom taboo words actually drawn in game');
G=null;

/* 2) مبارزة البطولة تلتقط بوحدها + اليدوي باقي */
resetState();
S.scores={'أيوب':40,'يوسف':30,'مريم':20,'سارة':10};
tourneySeed='points';startTourney();
let cur=tourneyCurrent();
ok(!!cur&&cur.match.a==='أيوب'&&cur.match.b==='سارة','tourney seeded match');
tourneyPlayDuel();
ok(view==='intro'&&introId==='duel'&&!!duelForced,'tourney duel opens intro with context');
ok(H().indexOf('مباراة بطولة')>=0,'intro announces tourney match');
introCfg.rounds=3;startGame('duel');clearTimers();
ok(G.cfg.rounds===1,'tourney duel forced to one duel');
ok(pName(G.a)==='أيوب'&&pName(G.b)==='سارة'&&G.phase==='question','duel pair forced, no pair pick');
G.score=[2,1];G.buzzed=0;G.options=[G.answer];G.lock=0;duelAnswer(0);
ok(!!G.tourneyResult&&G.tourneyResult.winner==='أيوب'&&G.tourneyResult.sa===3&&G.tourneyResult.sb===1,'duel result captured in session');
nextRoundOrFinish();
ok(view==='result'&&!!G.tourneyCaptured,'finish captures tourney result');
ok(tourney.rounds[0][cur.m].winner==='أيوب'&&tourney.rounds[0][cur.m].sa===3&&tourney.rounds[0][cur.m].sb===1,'bracket updated automatically');
ok(H().indexOf('تسجلات نتيجة البطولة بوحدها')>=0,'result announces auto capture');
cur=tourneyCurrent();
ok(!!cur,'next tourney match ready');
tourneyPick={r:cur.r,m:cur.m,side:1};tourneyScore(1,1);
const manualWinner=cur.match.b;
tourneyConfirmWinner();
ok(tourney.rounds[cur.r][cur.m].winner===manualWinner,'manual confirm still works as alternative');
G=null;tourney=null;

/* 3) نسخة احتياطية شاملة */
resetState();
S.scores={'أيوب':17,'مريم':9};S.teamScores=[3,4];
S.groups=[{name:'لمة الدار',players:[{name:'أيوب',team:0},{name:'مريم',team:1}]}];
S.badges={'أيوب':{firstWin:111,streak3:222},'مريم':{firstWin:333}};
S.custom={words:['زقزوقة'],places:['قهوة الحومة'],questions:['شنو أغرب حاجة؟'],taboo:['أتاي | كاس، سكر']};
S.history=[{game:'بلا هضرة',winner:'أيوب',detail:'',when:'اليوم'}];
const backup=backupExportText();
const parsed=JSON.parse(backup);
ok(parsed.app==='maa-alhbab'&&parsed.players.length===4&&parsed.custom.taboo.length===1&&parsed.groups.length===1,'backup export contains all sections');
resetState();
globalThis.confirm=()=>false;
let br=backupImportText(backup);
ok(br.ok===false&&br.reason==='cancelled'&&S.scores['أيوب']==null,'backup import cancelled by confirm, nothing replaced');
globalThis.confirm=()=>true;
br=backupImportText(backup);
ok(br.ok===true&&S.scores['أيوب']===17&&S.teamScores[1]===4,'backup import restores scores');
ok(badgeCount('أيوب')===2&&S.groups[0].name==='لمة الدار'&&S.custom.taboo[0]==='أتاي | كاس، سكر','backup restores badges/groups/taboo');
ok(backupImportText('نص عادي ماشي نسخة').ok===false,'invalid backup rejected');
const tampered=JSON.parse(backup);
tampered.badges={'أيوب':{firstWin:1,وسام_مزور:2}};
tampered.players.push({name:'أيوب',team:1});
br=backupImportText(JSON.stringify(tampered));
ok(br.ok===true&&badgeCount('أيوب')===1&&S.players.filter(p=>p.name==='أيوب').length===1,'backup sanitizes unknown badges and duplicate players');

/* 4) جولة أخيرة مضاعفة في اللمة */
resetState();
lammaCfg={count:2,pick:true,selected:['boxes','duel'],doubleFinal:true};
startLammaNow();
ok(lamma&&lamma.doubleFinal===true&&view==='intro','lamma doubleFinal stored');
startGame('boxes');clearTimers();G.pts=[1,0,0,0];finishGame('اختبار');
ok(G.pts[0]===1,'first lamma game not doubled');
lammaNext();startGame('duel');clearTimers();
G.pts=[2,1,0,-1];finishGame('اختبار');
ok(G.pts.join(',')==='4,2,0,-2','final lamma game doubled incl negatives');
ok(G.result.detail.indexOf('×2')>=0,'result detail announces doubling');
ok(lammaScores().find(x=>x.name==='أيوب').pts===5,'lamma standings include doubled final');
G=null;lamma=null;lammaCfg.doubleFinal=false;

/* 5) لوحة أكثر واحد عندو أوسمة */
resetState();
S.badges={'يوسف':{firstWin:1,streak3:2,mafiaKing:3},'أيوب':{firstWin:1},'مريم':{firstWin:1,streak3:2}};
const board=badgeLeaderboard();
ok(board[0].name==='يوسف'&&board[0].count===3&&board[1].name==='مريم','badge leaderboard sorted');
go('scores');
ok(H().indexOf('أكثر واحد عندو أوسمة')>=0&&H().indexOf('· الأكثر')>=0,'scores shows badge leaderboard');

/* 6) تحدي الليلة */
resetState();
const d1=ensureDaily();
ok(d1.date===todayKey()&&(d1.kind==='word'||d1.kind==='question')&&!!d1.text,'daily challenge created for today');
ok(ensureDaily()===d1,'daily challenge not regenerated same day');
go('playhub');
ok(H().indexOf('تحدي الليلة')>=0,'play hub shows daily challenge');
ok((H().match(/class="playAct/g)||[]).length===3,'play hub still exactly 3 big actions');
ok(dailyAward(0)===true&&(S.scores['أيوب']||0)===3,'daily award gives +3');
ok(dailyAward(1)===false&&(S.scores['يوسف']||0)===0,'daily cannot be awarded twice same day');
ok(S.history[0].game==='تحدي الليلة','daily recorded in history');
S.daily={date:'2000-01-01',kind:'word',text:'قديمة',pts:3,doneBy:'أيوب',doneAt:1};
const d2=ensureDaily();
ok(d2.date===todayKey()&&!d2.doneBy,'new day gets a fresh daily challenge');

/* 7) تفاعلات دقيقة: مظهر منساب + هيكل */
resetState();
go('settings');
ok(H().indexOf('S.night=!S.night;themeFlip(this)')>=0,'night toggle uses smooth flip');
S.night=!S.night;ok(themeFlip(null)===true&&S.night===true&&load('night',false)===true,'themeFlip flips and persists');
S.night=!S.night;ok(themeFlip(null)===false&&S.night===false,'themeFlip flips back');
ok(pageSkeleton('home')===true,'skeleton shows when motion allowed');
go('home');
ok((H().match(/class="game cat-/g)||[]).length===44,'games content present immediately under skeleton');
S.reduceMotion=true;
ok(motionOK()===false&&pageSkeleton('home')===false,'reduced motion: no skeleton');
S.reduceMotion=false;

/* 8) تغذية فورية أثناء الكتابة */
query='مافيا';renderHomeList();
ok(document.querySelector('#qHint').textContent.indexOf('لقينا')>=0,'search hint counts results live');
query='zzzz';renderHomeList();
ok(document.querySelector('#qHint').className.indexOf('bad')>=0,'search hint flags no results');
query='';renderHomeList();
ok(playerNameHint('أيوب')==='bad','player hint flags duplicate name');
ok(playerNameHint('زيدان')==='ok'&&document.querySelector('#newnameHint').textContent.indexOf('زيدان')>=0,'player hint previews new player');
ok(playerNameHint('')==='empty','player hint empty state');
S.custom.taboo=['أتاي | كاس، سكر'];
ok(customHint('بلا صيغة','taboo')==='bad','custom hint flags bad taboo format');
ok(customHint('أتاي | كاس، سكر','taboo')==='bad','custom hint flags duplicate');
ok(customHint('البراد | أتاي، ماء','taboo')==='ok','custom hint previews valid taboo');
ok(customHint('كلمة جديدة','words')==='ok','custom hint previews word');

/* 9) تكديس بصري: تتويج واختيار لاعب */
const flat=podiumCardParts(0,0),lifted=podiumCardParts(0,80);
ok(flat.transform!==lifted.transform&&lifted.transform.indexOf('translateY(-')>=0,'podium front card lifts while dragging');
ok(flat.boxShadow!==lifted.boxShadow,'podium shadow deepens while dragging');
resetState();
introCfg={rounds:1,timer:60,diff:1};startGame('duel');clearTimers();
G.lock=0;duelPick(1);render();
const stageHTML=document.querySelector('#stage').innerHTML||'';
ok(stageHTML.indexOf('opt sel')>=0&&stageHTML.indexOf('الأول، اختار الثاني')>=0,'duel first pick visually stacked/selected');
G=null;

/* 10) ضغط مطوّل للتأكيد */
resetState();
S.scores={'أيوب':9};S.teamScores=[2,2];
holdStart({preventDefault(){}},'scores',1000);
ok(holdTick('scores',1500)===false&&S.scores['أيوب']===9,'short hold does not reset scores');
ok(holdTick('scores',2400)===true&&S.scores['أيوب']==null&&S.teamScores.join(',')==='0,0','full hold resets scores');
S.scores={'أيوب':7};
holdStart({preventDefault(){}},'scores',5000);
holdEnd('scores');
ok(holdTap({detail:1},'scores')===false&&S.scores['أيوب']===7,'tap alone does not reset scores');
globalThis.confirm=()=>true;
ok(holdTap({detail:0},'scores')===true&&S.scores['أيوب']==null,'keyboard fallback confirm resets scores');
go('scores');
ok(H().indexOf('holdStart(event')>=0&&H().indexOf('الضغط المطوّل')>=0,'scores reset is long-press with hint');
go('settings');
ok(H().indexOf("holdStart(event,'factory')")>=0&&H().indexOf('رجّع التطبيق كيف كان')>=0,'factory reset is long-press');

/* بدء الألعاب 34/34 */
resetState();
let started=0;
GAMES.forEach(g=>{try{introCfg={rounds:3,timer:60,diff:1};startGame(g.id);render();clearTimers();if(G&&G.gameId===g.id)started++}catch(e){console.log('START FAIL '+g.id+': '+e.message)}});
ok(started===44&&GAMES.length===44,'all games start '+started+'/44');
G=null;view='hero';render();

console.log('v2.0: '+__p+' passed, '+__f+' failed');
globalThis.__v20fail=__f;
