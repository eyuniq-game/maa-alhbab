/* v2.2: 10 ألعاب لوحات وألغاز جديدة + حيوية + إبقاء مكعب CSS */
let __p=0,__f=0;function ok(c,n){if(c)__p++;else{__f++;console.log('FAIL: '+n)}}
const html=require('fs').readFileSync(__dirname+'/../app/assets/index.html','utf8');
ok(GAMES.length===44,'44 games total, got '+GAMES.length);
ok(CATS.length===7&&CATS.some(c=>c.id==='board'),'7 categories incl board');
const NEW=['g2048','mines','hangman','snake','checkers','connect4','sliding','mancala','sudoku','woodblocks'];
NEW.forEach(id=>{const g=gameById(id);
 ok(!!g&&!!ENGINES[id]&&!!PTS[id]&&!!ICONS[g.ic],'catalog+engine+pts+icon: '+id)});
ok(html.indexOf('confetti')>=0&&html.indexOf('heroStats')>=0&&html.indexOf('cat-board')>=0,'lively hero + category cards');
ok(html.indexOf('three')<0,'no three.js');
S.players=[{name:'أيوب',team:0},{name:'يوسف',team:1}];S.mode='solo';S.kids=false;
function fresh(id){introCfg={rounds:1,timer:60,diff:1};startGame(id);clearTimers();return G}

/* 2048: دمج وحساب */
fresh('g2048');G.b=[2,2,4,4,0,0,0,0,0,0,0,0,0,0,0,0];G.score=0;g2048Dir('left');
ok(G.b[0]===4&&G.b[1]===8&&G.score===12,'2048 merge 2+2,4+4 score12 got '+G.b.slice(0,2)+'/'+G.score);
G.b=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];ok(!g2048AnyMove(),'2048 dead board detected');
G.score=1200;g2048Finish();ok(G.pts[0]===3&&G.phase==='done','2048 finish pts');

/* mines: أول ضغطة آمنة + فوز */
fresh('mines');mineTap(40);
ok(G.mines&&!G.mines[40]&&mineNeighbors(40).every(j=>!G.mines[j]),'mines first tap safe zone');
ok(G.mines.filter(Boolean).length===10,'mines count 10');
G.open=G.mines.map(m=>!m);G.open[G.mines.indexOf(false)]=false;mineTap(G.mines.indexOf(false));
ok(G.phase==='done'&&G.pts[0]===3,'mines win +3');

/* hangman: كلمات قابلة للتخمين + فوز وخسارة */
ok(HANG_WORDS.every(w=>w[0].split('').every(c=>HANG_LETTERS.indexOf(c)>=0)),'hangman words guessable letters');
fresh('hangman');G.word='براد';G.guessed=[];G.wrong=0;
['ب','ر','ا','د'].forEach(c=>hangTap(c));
ok(G.phase==='done'&&G.pts[0]===4,'hangman clean win +4');
fresh('hangman');G.word='براد';G.guessed=[];G.wrong=0;
['ت','ث','ج','ح','خ','ذ'].forEach(c=>hangTap(c));
ok(G.phase==='done'&&G.pts[0]===0,'hangman lose at 6 wrong');

/* snake: حركة وأكل وموت ومنع الرجوع */
fresh('snake');snakeDir('right');
ok(G.phase==='play','snake starts on direction');
const head0=G.snake[0];G.food=head0+1;snakeTick();
ok(G.apples===1&&G.snake.length===4,'snake eats and grows');
snakeDir('left');ok(G.nextDir[0]===1,'snake no reverse');
G.snake=[14,13,12];G.dir=[1,0];G.nextDir=[1,0];G.food=0;snakeTick();
ok(G.phase==='done','snake wall death');clearTimers();

/* checkers: أكل إجباري وسلسلة وترقية وفوز */
fresh('checkers');ok(G.phase==='play'&&G.b.filter(v=>v>0).length===12&&G.b.filter(v=>v<0).length===12,'checkers setup 12v12');
G.b=Array(64).fill(0);G.b[5*8+2]=1;G.b[4*8+3]=-1;G.cur=1;G.sel=null;G.chain=null;
let legal=chkMovesFor(G.b,1,null);
ok(legal.capture&&legal.list.length===1,'checkers mandatory capture only');
chkTap(5*8+2);chkTap(3*8+4);
ok(G.b[4*8+3]===0&&G.b[3*8+4]===1,'checkers capture applied');
fresh('checkers');G.b=Array(64).fill(0);G.b[1*8+2]=1;G.b[7*8+7]=-1;G.cur=1;G.sel=null;G.chain=null;
chkTap(1*8+2);chkTap(0*8+1);
ok(G.b[1]===2,'checkers kinging');
fresh('checkers');G.b=Array(64).fill(0);G.b[5*8+2]=1;G.b[4*8+3]=-1;G.cur=1;G.sel=null;G.chain=null;
chkTap(5*8+2);chkTap(3*8+4);
ok(G.phase==='done'&&G.pts[G.pa]===3,'checkers win when opponent wiped');

/* connect4: سقوط وفوز قطري */
fresh('connect4');G.b=Array(42).fill(0);G.cur=1;
c4Tap(0);ok(G.b[5*7+0]===1&&G.cur===-1,'connect4 drop + turn');
G.b=Array(42).fill(0);G.cur=1;G.phase='play';
G.b[5*7+0]=1;G.b[4*7+1]=1;G.b[3*7+2]=1;G.b[5*7+1]=-1;G.b[5*7+2]=-1;G.b[4*7+2]=-1;
G.b[5*7+3]=-1;G.b[4*7+3]=-1;G.b[3*7+3]=-1;
c4Tap(3);ok(G.b[2*7+3]===1&&G.phase==='won','connect4 diagonal win');

/* sliding: خلط قابل للحل + فوز */
fresh('sliding');
ok(G.b.slice().sort((a,b)=>a-b).join()=== '0,1,2,3,4,5,6,7,8','sliding permutation');
G.b=[1,2,3,4,5,6,7,0,8];G.moves=0;slideTap(8);
ok(G.phase==='done'&&G.pts[0]>=3,'sliding win');

/* mancala: دور إضافي وأكل ونهاية */
fresh('mancala');ok(G.b.reduce((s,v)=>s+v,0)===48,'mancala 48 stones');
mancalaTap(2);ok(G.b[6]===1&&G.cur===0,'mancala extra turn from store');
fresh('mancala');G.b=[0,0,0,0,1,0,0,5,0,0,0,0,0,0];G.cur=0;mancalaTap(4);
ok(G.b[6]===6&&G.b[7]===0,'mancala capture opposite pit');
fresh('mancala');G.b=[0,0,0,0,0,1,20,0,0,0,0,0,1,20];G.cur=0;mancalaTap(5);
ok(G.phase==='done','mancala end sweep');

/* sudoku: حل صحيح + فوز + غلطات */
fresh('sudoku');
function sudokuValid(sol){for(let k=0;k<9;k++){const row=[],col=[],box=[];
 for(let j=0;j<9;j++){row.push(sol[k*9+j]);col.push(sol[j*9+k]);
  box.push(sol[(Math.floor(k/3)*3+Math.floor(j/3))*9+(k%3)*3+j%3])}
 const t='123456789';
 if(row.sort().join('')!==t||col.sort().join('')!==t||box.sort().join('')!==t)return false}return true}
ok(sudokuValid(G.sol),'sudoku solution valid');
ok(G.b.every((v,i)=>!v||v===G.sol[i]),'sudoku givens match solution');
const empty=G.b.indexOf(0);G.sel=empty;
/* v2.4: الغلط هو التعارض مع الصف/العمود/المربع، ماشي مخالفة حل واحد */
const conflictNum=G.b[Math.floor(empty/9)*9+((empty%9)+1)%9]||G.sol[empty];
sudokuNum(conflictNum===G.sol[empty]?(G.sol[empty]===9?1:G.sol[empty]+1):conflictNum);
ok(G.errors===1||G.b[empty]!==0,'sudoku conflict counts or alternative accepted');
G.b=G.sol.slice();const last=40;G.b[last]=0;G.given[last]=false;G.sel=last;sudokuNum(G.sol[last]);
ok(G.phase==='done'&&G.pts[0]===3,'sudoku win');

/* woodblocks: وضع ومسح صف ونهاية */
fresh('woodblocks');G.b=Array(64).fill(0);G.tray=[[[0,0]],[[0,0]],[[0,0]]];G.used=[false,false,false];
woodPick(0);woodTap(0);ok(G.b[0]===1&&G.used[0],'wood place piece');
G.b=Array(64).fill(0);for(let c=1;c<8;c++)G.b[c]=1;
G.tray=[[[0,0]],[[0,0]],[[0,0]]];G.used=[false,false,false];G.score=0;
woodPick(0);woodTap(0);
ok(G.b.slice(0,8).every(v=>!v)&&G.score>=11,'wood row clear + score');
G.b=Array(64).fill(1);G.b[0]=0;G.tray=[[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0]]];
G.used=[false,false,false];G.selPiece=-1;
ok(!G.tray.some(s=>woodFits(G.b,s)),'wood no-fit detection');

/* بدء كل الألعاب 44 */
S.players=[{name:'أيوب',team:0},{name:'يوسف',team:1},{name:'مريم',team:0},{name:'سارة',team:1},{name:'عمر',team:0}];
let started=0;
GAMES.forEach(g=>{try{introCfg={rounds:1,timer:30,diff:1};startGame(g.id);clearTimers();
 if(G&&G.gameId===g.id)started++}catch(e){console.log('START FAIL '+g.id+': '+e.message)}});
ok(started===44,'all 44 games start '+started+'/44');
clearTimers();
console.log('v2.2: '+__p+' passed, '+__f+' failed');globalThis.__v22fail=__f;
