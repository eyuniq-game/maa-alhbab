/* اختبارات v1.9: ترتيب الصفحات — كل وظيفة في موضع واحد */
let __p=0,__f=0;
function ok(c,name){if(c)__p++;else{__f++;console.log('FAIL: '+name)}}
global.AndroidBridge={vibrate:()=>{},shareText:()=>{}};
function H(){return document.querySelector('#app').innerHTML||''}
function NAV(){return document.querySelector('#nav').innerHTML||''}
function cnt(h,sub){return h.split(sub).length-1}
S.players=[{name:'أيوب',team:0},{name:'يوسف',team:1},{name:'مريم',team:0},{name:'سارة',team:1},{name:'خديجة',team:0},{name:'عمر',team:1}];
S.mode='solo';S.kids=false;S.favs=['mafia'];S.recent=['mime'];S.scores={'أيوب':12,'يوسف':7};
S.custom={words:[],places:[],questions:[]};S.history=[{game:'بلا هضرة',winner:'أيوب',detail:'',when:'اليوم'}];
S.groups=[];lamma=null;tourney=null;NEWBADGES=[];persist();

/* Hero وحدها */
view='hero';render();
ok(cnt(H(),'<button')===1&&H().indexOf('@eyuniq.one')>=0&&H().indexOf('العب دابا')>=0,'hero alone, one CTA');
ok(NAV()==='','nav hidden on hero');

/* شريط التنقل: خمسة أقسام بالترتيب */
enterGames();
const nav=NAV();
ok(cnt(nav,'<button')===5,'nav has 5 tabs');
const order=['الألعاب','اللعب','اللاعبين','النقاط','الإعدادات'].map(x=>nav.indexOf(x));
ok(order.every((v,i)=>v>=0&&(i===0||v>order[i-1])),'nav labels order games/play/players/scores/settings');
ok(nav.indexOf("go('home')")>=0&&nav.indexOf("go('playhub')")>=0&&nav.indexOf("go('players')")>=0&&nav.indexOf("go('scores')")>=0&&nav.indexOf("go('settings')")>=0,'nav targets');
ok(nav.indexOf('شنو لعبتو')<0&&nav.indexOf('الرئيسية')<0,'history/home labels gone from nav');

/* صفحة الألعاب نظيفة */
let h=H();
ok(h.indexOf('id="q"')>=0&&h.indexOf('class="chips"')>=0,'games: search+cats');
ok(cnt(h,'class="game cat-')===44,'games: 44 cards');
ok(h.indexOf('المفضلة عندكم')>=0&&h.indexOf('لعبناها مؤخراً')>=0,'games: fav+recent rows');
ok(h.indexOf('وضع اللمة')<0&&h.indexOf('بطولة إقصائية')<0&&h.indexOf('لعبة على الحظ')<0&&h.indexOf('كلماتكم الخاصة')<0,'games: no big actions stacked');
ok(h.indexOf('كمّلو')<0&&h.indexOf('أوسمة جديدة')<0&&h.indexOf('customNew')<0,'games: no ongoing/badges/custom');
toggleFav('mime');ok(S.favs.indexOf('mime')>=0,'fav toggle from games card works');toggleFav('mime');

/* صفحة اللعب: الأفعال الكبيرة + الجاري */
save('snapshot',{g:{gameId:'mime'},lamma:null});
lamma={queue:['mime','duel'],idx:0,done:false};
tourney={players:['أيوب','يوسف'],rounds:[[{a:'أيوب',b:'يوسف',winner:null,sa:0,sb:0}]],champion:null};
go('playhub');h=H();
ok(cnt(h,'class="playAct')===3,'play hub: exactly 3 big actions');
ok(h.indexOf('وضع اللمة')>=0&&h.indexOf('بطولة إقصائية')>=0&&h.indexOf('لعبة على الحظ')>=0,'play hub: lamma/tourney/random');
ok(h.indexOf('كمّلو اللمة')>=0&&h.indexOf('كمّلو البطولة')>=0&&h.indexOf('كمّلو اللعبة')>=0,'play hub: ongoing lamma/tourney/snapshot');
ok(h.indexOf('class="game cat-')<0&&h.indexOf('id="q"')<0,'play hub: no game cards/search');
ok(NAV().indexOf('class="on" onclick="go(\'playhub\')"')>=0,'nav active=play hub');
discardSnapshot();lamma=null;tourney=null;
startLamma();ok(view==='lammaSetup','startLamma from play hub -> setup');
ok(NAV().indexOf('class="on" onclick="go(\'playhub\')"')>=0,'nav active=play hub during lamma setup');
go('playhub');randomGame();ok(view==='intro','random game opens intro');
h=H();ok(h.indexOf('toggleFav')<0&&h.indexOf('S.kids=!S.kids')<0,'intro: no fav/kids duplicates');
ok(h.indexOf('بداو اللعب')>=0,'intro: start button');

/* اللاعبين والمجموعات فقط */
go('players');h=H();
ok(h.indexOf('كيفاش غادي تلعبو')>=0&&h.indexOf('وزّعو فرق متوازنة')>=0&&h.indexOf('مجموعات مخزّنة')>=0&&h.indexOf('id="newname"')>=0,'players: mode/balance/groups/add');
ok(h.indexOf('بطولة إقصائية')<0&&h.indexOf('openProfile')<0,'players: no tourney/profile duplicates');
document.querySelector('#newname').value='زيدان';addPlayer();
ok(S.players.length===7&&S.players[6].name==='زيدان','add player works');
removePlayer(6);ok(S.players.length===6,'remove player works');
balanceTeams();ok(S.mode==='teams','balance teams works');setMode('solo');

/* النقاط والأوسمة والملف والتاريخ */
NEWBADGES=[{name:'أيوب',id:'firstWin',seen:false}];
go('scores');h=H();
ok(h.indexOf('أوسمة جديدة تفتحات')>=0,'scores: new badges card moved here');
ok(h.indexOf('شارك الترتيب')>=0&&h.indexOf('رجّع النقاط للصفر')>=0&&h.indexOf('أوسمة اللمة')>=0&&h.indexOf('الأرقام ديالكم')>=0,'scores: ranking/badges/stats');
ok(h.indexOf('شنو لعبتو قبل')>=0&&h.indexOf("go('history')")>=0,'scores: history entry');
ok(h.indexOf('كلماتكم الخاصة')<0&&h.indexOf('customNew')<0,'scores: no custom');
openProfile(0);h=H();
ok(h.indexOf('الأوسمة')>=0&&h.indexOf('رجوع للنقاط')>=0&&h.indexOf('renamePlayer')<0,'profile: back to scores, no rename duplicate');
ok(NAV().indexOf('class="on" onclick="go(\'scores\')"')>=0,'nav active=scores during profile');
go('history');h=H();
ok(h.indexOf('بلا هضرة')>=0&&h.indexOf('رجوع للنقاط')>=0,'history renders with back to scores');
NEWBADGES=[];

/* الإعدادات بأقسام: كلماتكم ثم الصوت/الاهتزاز/المظهر/الأطفال */
go('settings');h=H();
const secOrder=['كلماتكم الخاصة','الصوت والاهتزاز','المظهر والحركة','وضع اللعب','على هاد التطبيق'].map(x=>h.indexOf(x));
ok(secOrder.every((v,i)=>v>=0&&(i===0||v>secOrder[i-1])),'settings sections order');
ok(h.indexOf('id="customNew"')>=0&&h.indexOf('customExportText')>=0&&h.indexOf('customImportText')>=0&&h.indexOf('تصدير واستيراد')>=0,'settings: custom add/export/import embedded');
['sound','vib','passVib','night','reduceMotion','kids'].forEach(k=>{
 ok(h.indexOf('S.'+k+'=!S.'+k)>=0,'settings toggle present: '+k);});
ok(h.indexOf('<b>2.4</b>')>=0&&h.indexOf('رجّع التطبيق كيف كان')>=0,'settings: version 2.4 + reset');
ok(NAV().indexOf('class="on" onclick="go(\'settings\')"')>=0,'nav active=settings');
/* إضافة/استيراد/حذف كلمة من الإعدادات نفسها */
ok(customAdd('words','زقزوقة اللمة')===true&&view==='settings'&&H().indexOf('زقزوقة اللمة')>=0,'custom add inside settings');
document.querySelector('#customImportText').value='[بلايص]\nقهوة الحومة\n[أسئلة]\nشنو أغرب حاجة؟';
customImport();
ok(S.custom.places.indexOf('قهوة الحومة')>=0&&S.custom.questions.length===1,'custom import inside settings');
customDelete('words',0);ok(S.custom.words.length===0,'custom delete inside settings');
customTab='words';

/* لا تكرار عبر الصفحات */
const pages={};
['home','playhub','players','scores','settings'].forEach(v=>{go(v);pages[v]=H()});
ok(Object.keys(pages).filter(v=>pages[v].indexOf('customNew')>=0).join()=== 'settings','custom editor only in settings');
ok(Object.keys(pages).filter(v=>pages[v].indexOf('S.night=!S.night')>=0).join()==='settings','night toggle only in settings');
ok(Object.keys(pages).filter(v=>pages[v].indexOf('S.kids=!S.kids')>=0).join()==='settings','kids toggle only in settings');
ok(Object.keys(pages).filter(v=>pages[v].indexOf('startLamma()')>=0).join()==='playhub','lamma entry only in play hub');
ok(Object.keys(pages).filter(v=>pages[v].indexOf('randomGame()')>=0).join()==='playhub','random entry only in play hub');
ok(Object.keys(pages).filter(v=>pages[v].indexOf('openProfile')>=0).join()==='scores','profile entry only in scores');

/* قائمة الوقوف بلا مفاتيح مكررة */
introCfg={rounds:1,timer:60,diff:1};startGame('mime');G.paused=true;render();h=H();
ok(h.indexOf('خزّن وخرج')>=0&&h.indexOf('S.vib=!S.vib')<0&&h.indexOf('S.sound=!S.sound')<0,'pause: save/exit, no vib/sound duplicates');
saveAndExit();ok(view==='playhub'&&!!load('snapshot',null),'saveAndExit lands on play hub with snapshot');
discardSnapshot();

/* الرجوع بين الصفحات */
const backMap=[['playhub','home'],['players','home'],['scores','home'],['settings','home'],['intro','home'],['lammaSetup','playhub'],['tourney','playhub'],['profile','scores'],['history','scores'],['home','hero']];
backMap.forEach(([from,to])=>{view=from;render();ok(window.__back()===true&&view===to,'back '+from+' -> '+to)});
ok(window.__back()===false&&view==='hero','back hero exits');

/* بدء الألعاب 34/34 */
let started=0;
GAMES.forEach(g=>{try{introCfg={rounds:3,timer:60,diff:1};startGame(g.id);render();clearTimers();if(G&&G.gameId===g.id)started++}catch(e){console.log('START FAIL '+g.id+': '+e.message)}});
ok(started===44,'all games start '+started+'/34');
G=null;view='hero';render();
console.log('v1.9: '+__p+' passed, '+__f+' failed');
globalThis.__v19fail=__f;
