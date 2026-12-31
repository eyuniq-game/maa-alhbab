/* اختبارات v1.8: Hero افتتاحية مستقلة ثم صفحة الألعاب */
let __v18pass=0,__v18fail=0;
function ok(c,name){if(c)__v18pass++;else{__v18fail++;console.log('FAIL: '+name)}}
global.AndroidBridge={vibrate:()=>{},shareText:()=>{}};
function appHTML(){return document.querySelector('#app').innerHTML||''}
function navHTMLv(){return document.querySelector('#nav').innerHTML||''}
function btnCount(h){return (h.match(/<button/g)||[]).length}

/* الإقلاع على Hero وحدها */
ok(view==='hero','boot view is hero, got '+view);
let h=appHTML();
ok(h.indexOf('heroPage')>=0&&h.indexOf('مع الحباب')>=0,'hero title');
ok(h.indexOf('هاتف واحد، 44 لعبة، والضحك مضمون.')>=0,'hero line');
ok(h.indexOf('@eyuniq.one')>=0&&h.indexOf('heroInsta')>=0,'hero instagram visible');
ok(h.indexOf('العب دابا')>=0&&h.indexOf('enterGames()')>=0,'hero CTA العب دابا');
ok(btnCount(h)===1,'hero has exactly one button, got '+btnCount(h));
ok(h.indexOf('id="q"')<0&&h.indexOf('class="chips"')<0&&h.indexOf('class="game cat-')<0,'hero has no search/cats/game cards');
ok(navHTMLv()===''&&document.querySelector('#nav').style.display==='none','bottom nav hidden on hero');
ok(window.__back()===false&&view==='hero','back on hero exits (false)');

/* العب دابا -> صفحة الألعاب بكل ما فيها */
enterGames();
ok(view==='home','enterGames goes to games page');
h=appHTML();
ok(h.indexOf('id="q"')>=0&&h.indexOf('class="chips"')>=0,'games page search + cats');
ok((h.match(/class="game cat-/g)||[]).length===44,'games page 44 cards, got '+(h.match(/class="game cat-/g)||[]).length);
ok(h.indexOf('وضع اللمة')<0&&h.indexOf('لعبة على الحظ')<0&&h.indexOf('كلماتكم الخاصة')<0&&h.indexOf('بطولة إقصائية')<0,'v1.9: games page clean of big actions');
go('playhub');h=appHTML();
ok(h.indexOf('وضع اللمة')>=0&&h.indexOf('لعبة على الحظ')>=0&&h.indexOf('بطولة إقصائية')>=0,'v1.9: play hub entries');
go('home');h=appHTML();
ok(h.indexOf('heroPage')<0,'no hero block on games page');
ok(navHTMLv().length>0&&document.querySelector('#nav').style.display==='','bottom nav back on games page');

/* الرجوع: ألعاب -> Hero -> خروج، وباقي الصفحات -> ألعاب */
ok(window.__back()===true&&view==='hero','back from games returns to hero');
ok(window.__back()===false,'back from hero again exits');
enterGames();go('players');
ok(window.__back()===true&&view==='home','back from players goes to games');
go('settings');
ok(appHTML().indexOf('<b>2.4</b>')>=0,'settings version 2.4');

/* استئناف محفوظ لا يضيع ولا يحجب */
save('snapshot',{g:{gameId:'mime'},lamma:null});
view='hero';render();h=appHTML();
ok(btnCount(h)===1&&h.indexOf('ما كمّلتوهاش')>=0&&h.indexOf('صفحة اللعب')>=0,'hero notes saved game in play page, still one button');
enterGames();h=appHTML();
ok(h.indexOf('كمّلو اللعبة')<0,'v1.9: no resume card on games page');
go('playhub');h=appHTML();
ok(h.indexOf('كمّلو اللعبة')>=0,'v1.9: resume card on play hub');
ok(!!load('snapshot',null),'snapshot preserved through hero->games');
discardSnapshot();ok(!load('snapshot',null),'discard snapshot works');
lamma={queue:['mime','duel'],idx:0,done:false};
view='hero';render();h=appHTML();
ok(h.indexOf('لمة جارية')>=0&&btnCount(h)===1,'hero notes running lamma, still one button');
enterGames();go('playhub');h=appHTML();
ok(h.indexOf('كمّلو اللمة')>=0&&lamma&&lamma.queue.length===2,'v1.9: lamma resume preserved on play hub');
lamma=null;

/* بدء الألعاب 34/34 */
S.players=Array.from({length:6},(_,i)=>({name:'لاعب'+(i+1),team:i%2}));
S.kids=false;S.mode='solo';
let started=0;
GAMES.forEach(g=>{
 try{introCfg={rounds:3,timer:60,diff:1};startGame(g.id);render();clearTimers();
  if(G&&G.gameId===g.id)started++;else console.log('NOT STARTED '+g.id);
 }catch(e){console.log('START FAIL '+g.id+': '+e.message)}
});
ok(started===44&&GAMES.length===44,'all games start '+started+'/44');
G=null;view='hero';render();
ok(view==='hero'&&appHTML().indexOf('العب دابا')>=0,'return to hero at end');

console.log('v1.8: '+__v18pass+' passed, '+__v18fail+' failed');
globalThis.__v18fail=__v18fail;
