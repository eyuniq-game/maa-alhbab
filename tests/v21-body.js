/* v2.1: مكعب ثلاثي + سلم مسافات + إصلاحات Impeccable */
let __p=0,__f=0;function ok(c,n){if(c)__p++;else{__f++;console.log('FAIL: '+n)}}
const html=require('fs').readFileSync(__dirname+'/../app/assets/index.html','utf8');
ok(html.indexOf('cubeScene')>=0&&html.indexOf('cf-front')>=0&&html.indexOf('cf-back')>=0,'cube faces');
ok(html.indexOf('identity/cube-ink.png')>=0,'original cube logo front');
ok(html.indexOf('--s4:16px')>=0,'spacing scale tokens');
ok(html.indexOf('.podiumCard:before')<0,'impeccable side stripe removed');
ok(html.indexOf('repeating-linear-gradient(0deg,var(--heroWeave)')<0,'impeccable weave stripes removed');
ok(typeof initCube3d==='function'&&typeof cubeApply==='function','cube js functions');
view='hero';render();
const H=document.querySelector('#app').innerHTML;
ok(H.indexOf('cubeScene')>=0&&H.indexOf('@eyuniq.one')>=0&&H.indexOf('العب دابا')>=0,'hero cube+tag+cta');
ok((H.match(/<button/g)||[]).length===1,'hero one button');
ok(GAMES.length===44,'44 games preserved');
console.log('v2.1: '+__p+' passed, '+__f+' failed');globalThis.__v21fail=__f;
