/* v2.3: لوغو دائرة اللمة بدل لوغو المنصة، بلا تغيير منطق الألعاب */
let __p=0,__f=0;function ok(c,n){if(c)__p++;else{__f++;console.log('FAIL: '+n)}}
const html=require('fs').readFileSync(__dirname+'/../app/assets/index.html','utf8');
ok(html.indexOf('gameLogo')>=0&&html.indexOf('لوغو مع الحباب')>=0,'game logo svg present');
ok(html.indexOf('cube-ink')<0&&html.indexOf('lockup-ink')<0&&html.indexOf('مكعب EYUNIQ')<0,'no platform logo in app');
ok(GAMES.length===44,'44 games preserved');
view='hero';render();
const H=document.querySelector('#app').innerHTML;
ok(H.indexOf('gameLogo')>=0&&H.indexOf('@eyuniq.one')>=0&&H.indexOf('العب دابا')>=0,'hero logo+tag+cta');
console.log('v2.3: '+__p+' passed, '+__f+' failed');globalThis.__v23fail=__f;
