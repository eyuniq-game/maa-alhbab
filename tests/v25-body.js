/* v2.5: @eyuniq.one رابط إنستغرام مباشر بأيقونة حية مرسومة بالكود */
let __p=0,__f=0;function ok(c,n){if(c)__p++;else{__f++;console.log('FAIL: '+n)}}
const appHTML=()=>document.querySelector('#app').innerHTML||'';
const LINK='href="https://www.instagram.com/eyuniq.one/"';

ok(INSTA_URL==='https://www.instagram.com/eyuniq.one/','insta url exact');
const l=instaLink('heroInsta',32);
ok(l.indexOf(LINK)>=0&&l.indexOf('target="_blank"')>=0&&l.indexOf('rel="noopener noreferrer"')>=0,'link href+target+rel');
ok(l.indexOf('instaIc')>=0&&l.indexOf('instaDot')>=0&&l.indexOf('@eyuniq.one')>=0,'live icon + handle in link');
ok(l.indexOf('aria-label=')>=0,'link aria-label');

/* Hero */
view='hero';render();
ok(appHTML().indexOf('heroInsta')>=0&&appHTML().indexOf(LINK)>=0,'hero insta is direct link');

/* topbar: أي ظهور في العنوان الفرعي يولي رابط */
const tb=topbar('الألعاب','44 لعبة · @eyuniq.one');
ok(tb.indexOf(LINK)>=0&&tb.indexOf('instaIc')>=0,'topbar handle linked with icon');
ok(topbar('x').indexOf(LINK)>=0,'topbar default sub linked');

/* foot + settings */
ok(foot().indexOf(LINK)>=0,'foot linked');
go('settings');
ok(appHTML().indexOf(LINK)>=0&&appHTML().indexOf('<b>2.5</b>')>=0,'settings linked + version 2.5');

/* جسر Android: يمنع التنقل الداخلي ويفتح برا */
let opened=null;global.AndroidBridge={openUrl:u=>{opened=u}};
let prevented=false;
const r=openInsta({preventDefault:()=>{prevented=true}});
ok(r===false&&prevented&&opened===INSTA_URL,'android bridge opens externally');
global.AndroidBridge=undefined;
ok(openInsta({preventDefault:()=>{}} )===true,'web: normal anchor navigation');

console.log('v2.5: '+__p+' passed, '+__f+' failed');
globalThis.__v25fail=__f;
