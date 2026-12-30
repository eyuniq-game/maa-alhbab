/* اختبارات v1.6: مشهد تتويج الفائز في نتيجة اللعبة ونتيجة اللمة */
let __pass=0,__fail=0;const __fails=[];
function ok(c,name){if(c)__pass++;else{__fail++;__fails.push(name);console.log('FAIL: '+name)}}
function setPlayers(n){S.players=Array.from({length:n},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));S.scores={};S.teamScores=[0,0];S.mode='solo';S.kids=false;S.favs=[];S.recent=[];S.reduceMotion=false;S.stats={plays:0,byGame:{},wins:{},gameWins:{}};lamma=null;PODIUMS={}}
function appHTML(){return document.querySelector('#app').innerHTML||''}
function el(id){return document.getElementById(id)}

ok(GAMES.length===44,'44 games preserved, got '+GAMES.length);

/* الترتيب والتعادل: ترتيب تنازلي، رتبة مشتركة، فجوة الصدارة */
const items=podiumItems([
 {name:'أ',pts:3},{name:'ب',pts:9},{name:'ج',pts:9},{name:'د',pts:1},{name:'هـ',pts:-2}]);
ok(items.map(x=>x.name).join('')==='بجأدهـ','podium sorted desc, got '+items.map(x=>x.name).join(','));
ok(items[0].rank===1&&items[1].rank===1&&items[2].rank===3&&items[3].rank===4&&items[4].rank===5,
 'tie shares rank 1, next rank 3: '+items.map(x=>x.rank).join(','));
ok(items[0].winner&&items[1].winner&&items[0].tiedTop&&items[1].tiedTop&&!items[2].winner,'both tied are winners');
ok(items[2].gap===6&&items[4].gap===11,'gap to leader');
ok(podiumNote('game',items[0])==='متعادل في الصدارة','tie note');
ok(podiumNote('lamma',podiumItems([{name:'x',pts:5}])[0])==='بطل اللمة','lamma winner note');

/* بناء المشهد: فائز في الواجهة، بطاقة جانبية، احتفال، تلميح سحب */
setPlayers(5);
const html=podiumHTML('game','تتويج الفائز','اختبار',
 [{name:'أ',pts:3},{name:'ب',pts:9},{name:'ج',pts:9},{name:'د',pts:1},{name:'هـ',pts:-2}]);
ok(html.indexOf('podium-game-stage')>=0&&html.indexOf('podiumSide')>=0,'stage + side card rendered');
ok(html.indexOf('sideCounter')>=0&&html.indexOf('>9<')>=0,'big counter shows winner pts');
ok((html.match(/podiumCard front/g)||[]).length===1,'exactly one front card');
ok(html.indexOf('podiumSpark')>=0,'light celebration sparks for winner');
ok(html.indexOf('سحب')>=0,'swipe hint present');
ok(html.indexOf('id="podium-game-prev"')>=0&&/podium-game-prev"[^>]*disabled/.test(html),'prev disabled at start');
ok(PODIUMS.game.active===0&&PODIUMS.game.items[0].name==='ب','winner starts in front');

/* التنقل: خطوة، قفز، حدود، تحديث البطاقة الجانبية */
podiumStep('game',1);
ok(PODIUMS.game.active===1,'step to next');
ok(el('podium-game-rank').textContent==='#1','side rank stays #1 for tied second');
podiumGo('game',2,true);
ok(el('podium-game-rank').textContent==='#3'&&el('podium-game-name').textContent==='أ','side card follows front player');
ok(String(el('podium-game-counter').textContent)==='3','counter follows front player pts');
ok(el('podium-game-note').textContent==='الفرق مع الصدارة: 6','side note gap');
podiumStep('game',99);
ok(PODIUMS.game.active===4,'clamped at last');
ok(String(el('podium-game-counter').textContent)==='-2','negative pts counter');
podiumStep('game',-99);
ok(PODIUMS.game.active===0,'clamped at first');

/* السحب: يسار = التالي، يمين = السابق، سحب صغير = بلا تغيير */
podiumDragStart({clientX:220,pointerId:1},'game');
podiumDragMove({clientX:130,pointerId:1},'game');
podiumDragEnd({clientX:130,pointerId:1},'game');
ok(PODIUMS.game.active===1,'swipe left brings next to front');
podiumGo('game',4);
ok(PODIUMS.game.active===1,'click right after drag suppressed');
PODIUMS.game.suppressUntil=0;
podiumDragStart({clientX:100,pointerId:1},'game');
podiumDragMove({clientX:210,pointerId:1},'game');
podiumDragEnd({clientX:210,pointerId:1},'game');
ok(PODIUMS.game.active===0,'swipe right brings previous to front');
PODIUMS.game.suppressUntil=0;
podiumDragStart({clientX:100,pointerId:1},'game');
podiumDragMove({clientX:112,pointerId:1},'game');
podiumDragEnd({clientX:112,pointerId:1},'game');
ok(PODIUMS.game.active===0,'small drag does not change player');
PODIUMS.game.suppressUntil=0;

/* تقليل الحركة: بلا احتفال، عدّاد فوري */
S.reduceMotion=true;
ok(podiumSparksHTML('#A2482E')==='','no sparks with reduced motion');
const htmlRM=podiumHTML('game','تتويج الفائز','اختبار',[{name:'أ',pts:4},{name:'ب',pts:2}]);
ok(htmlRM.indexOf('class="podiumSpark"')<0,'podium html has no sparks when reduced');
podiumAnimate('game');
ok(String(el('podium-game-counter').textContent)==='4','counter instant when reduced');
S.reduceMotion=false;

/* تكامل نتيجة اللعبة: تعادل، تتويج، وزر المشاركة باقي */
setPlayers(4);
introCfg={rounds:1,timer:60,diff:1};startGame('boxes');clearTimers();
G.pts=[2,7,7,0];finishGame('اختبار');
ok(view==='result','finish goes to result');
ok(appHTML().indexOf('تتويج المتعادلين')>=0,'tie podium title in result');
ok(appHTML().indexOf('podium-game-stage')>=0,'game podium in result screen');
ok(appHTML().indexOf('شارك النتيجة')>=0,'share button remains');
ok(PODIUMS.game.items.map(x=>x.name).join(',')==='لاعب2,لاعب3,لاعب1,لاعب4',
 'result podium order: '+PODIUMS.game.items.map(x=>x.name).join(','));
ok(PODIUMS.game.items.map(x=>x.rank).join(',')==='1,1,3,4','result podium ranks with tie');

/* تكامل نتيجة اللمة: تتويج عام بالنقاط العامة */
lamma={queue:['boxes','mime','duel'],idx:2};
S.scores={'لاعب1':20,'لاعب2':7,'لاعب3':15,'لاعب4':7};
renderResult();
ok(appHTML().indexOf('تتويج بطل اللمة')>=0,'lamma podium title');
ok(appHTML().indexOf('podium-lamma-stage')>=0,'lamma podium in result screen');
ok(PODIUMS.lamma.items.map(x=>x.name).join(',')==='لاعب1,لاعب3,لاعب2,لاعب4',
 'lamma podium by total pts: '+PODIUMS.lamma.items.map(x=>x.name).join(','));
ok(PODIUMS.lamma.items[0].winner&&PODIUMS.lamma.items[2].rank===3&&PODIUMS.lamma.items[3].rank===3,
 'lamma winner + tied rank 3');

/* وضع الفريقين في تتويج اللمة */
S.mode='teams';S.teamScores=[5,12];
renderResult();
ok(PODIUMS.lamma.items[0].name==='الفريق الثاني'&&PODIUMS.lamma.items[0].pts===12,'teams lamma podium');
S.mode='solo';lamma=null;

console.log('V16 TESTS pass='+__pass+' fail='+__fail);
if(__fails.length)console.log(__fails.join(' | '));

globalThis.__v16fail=__fail;
