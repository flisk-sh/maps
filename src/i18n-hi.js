// Hindi for maps.flisk.si/hi/. English stays the source text and the default at /: the Worker serves the same page at /hi/ with
// lang="hi", and a small script (the same idea as chat.flisk.si/hi/) swaps every exact English string it knows for the Hindi one,
// in the page and in what public/app.js, trips.js and dayout.js draw later. Strings it does not know stay English (place names,
// street names and turn-by-turn sentences come from map data and are not touched). Nothing here picks the language for a
// visitor: no redirect, no browser-language guess.

export const HI = {
  'Map': 'नक्शा',
  'Satellite': 'सैटेलाइट',
  'Switch to satellite': 'सैटेलाइट पर जाएँ',
  'Switch to map': 'नक्शे पर जाएँ',
  'Search maps.flisk.si': 'maps.flisk.si में खोजें',
  'Day out ideas': 'घूमने के विचार',
  'Dropped pin': 'छोड़ा गया पिन',
  'Place': 'जगह',
  'Directions': 'रास्ता',
  'Website': 'वेबसाइट',
  'Call': 'कॉल करें',
  'Share': 'साझा करें',
  'Search': 'खोजें',
  'Ask': 'पूछें',
  'Advanced search with chat.flisk.si': 'chat.flisk.si से उन्नत खोज',
  'Copy coordinates': 'निर्देशांक कॉपी करें',
  'Coordinates copied': 'निर्देशांक कॉपी हो गए',
  'Link copied': 'लिंक कॉपी हो गया',
  'Close': 'बंद करें',
  'Cancel': 'रद्द करें',
  'Done': 'हो गया',
  'Looking up website, phone and photos…': 'वेबसाइट, फ़ोन और फ़ोटो खोजी जा रही हैं…',
  'Map data © OpenStreetMap contributors': 'नक्शे का डेटा © OpenStreetMap योगदानकर्ता',
  'Start': 'शुरुआत',
  'Start from your location': 'अपनी जगह से शुरू करें',
  'Swap start and destination': 'शुरुआत और मंज़िल बदलें',
  'Type a start, or click the map': 'शुरुआत लिखें, या नक्शे पर क्लिक करें',
  'Your location': 'आपकी जगह',
  'use my location': 'मेरी जगह इस्तेमाल करें',
  'End': 'अंत',
  'Finding the best route…': 'सबसे अच्छा रास्ता खोजा जा रहा है…',
  'No route found': 'कोई रास्ता नहीं मिला',
  'Routing failed, try again': 'रास्ता खोजना विफल रहा, फिर कोशिश करें',
  'Search failed, try again': 'खोज विफल रही, फिर कोशिश करें',
  'Try another way': 'दूसरा तरीका आज़माएँ',
  'includes a ferry': 'इसमें फ़ेरी शामिल है',
  'Waiting for your location…': 'आपकी जगह का इंतज़ार है…',
  'Rerouting': 'नया रास्ता खोजा जा रहा है',
  'Rerouting…': 'नया रास्ता खोजा जा रहा है…',
  'You have arrived': 'आप पहुँच गए हैं',
  'Arrive in': 'पहुँचने में',
  'In': 'आगे',
  'Report': 'रिपोर्ट करें',
  'Report here:': 'यहाँ रिपोर्ट करें:',
  'Report a problem here': 'यहाँ समस्या की रिपोर्ट करें',
  'Road closed': 'सड़क बंद',
  'Blocked': 'रुकावट',
  'Road works': 'सड़क का काम',
  'Accident': 'दुर्घटना',
  'Thanks, reported': 'धन्यवाद, रिपोर्ट हो गई',
  'Too many reports, try later': 'बहुत ज़्यादा रिपोर्ट, बाद में कोशिश करें',
  'Could not send the report': 'रिपोर्ट नहीं भेजी जा सकी',
  'Monday': 'सोमवार',
  'Tuesday': 'मंगलवार',
  'Wednesday': 'बुधवार',
  'Thursday': 'गुरुवार',
  'Friday': 'शुक्रवार',
  'Saturday': 'शनिवार',
  'Sunday': 'रविवार',
  'Public holidays': 'सार्वजनिक छुट्टियाँ',
  "Who's going": 'कौन जा रहा है',
  'Adults': 'वयस्क',
  'One adult fewer': 'एक वयस्क कम',
  'One adult more': 'एक वयस्क और',
  'Younger': 'छोटा',
  'Older': 'बड़ा',
  'Under 1': '1 साल से कम',
  'When': 'कब',
  'Weather': 'मौसम',
  'What do you feel like?': 'आपका मन क्या करने का है?',
  'Change': 'बदलें',
  'Only this season': 'सिर्फ़ इसी मौसम में',
  'Left out, and why': 'छोड़े गए, और क्यों',
  'Not what you picked': 'आपकी पसंद के अनुसार नहीं',
  'Close day out ideas': 'घूमने के विचार बंद करें',
  'Indoor': 'घर के अंदर',
  'Partly indoor': 'आंशिक रूप से घर के अंदर',
  'Outdoor': 'खुले में',
  'All ages': 'सभी उम्र',
  'Theme park': 'थीम पार्क',
  'Swimming pool': 'स्विमिंग पूल',
  'Water park': 'वॉटर पार्क',
  'Safari park': 'सफ़ारी पार्क',
  'Zoo': 'चिड़ियाघर',
  'Petting farm': 'पालतू जानवरों का फ़ार्म',
  'Aquarium': 'एक्वेरियम',
  'Museum': 'संग्रहालय',
  'Ice rink': 'आइस रिंक',
  'Playground': 'खेल का मैदान',
  'Indoor playground': 'इनडोर खेल का मैदान',
  'Climbing': 'चढ़ाई',
  'Bowling': 'बॉलिंग',
  'Trampoline park': 'ट्रैम्पोलिन पार्क',
  'Sight': 'दर्शनीय स्थल',
  'National park': 'राष्ट्रीय उद्यान',
  'Places come from OpenStreetMap, with ages, indoor or outdoor and seasons as the map has them; a few are checked by hand. Check opening times before you go.':
    'जगहें OpenStreetMap से आती हैं, उम्र, घर के अंदर या बाहर और मौसम वैसे ही जैसे नक्शे में हैं; कुछ को हाथ से जाँचा गया है। जाने से पहले खुलने का समय देख लें।',
};

// Patterns for strings with a number in them. Each is [regex, (match) => Hindi]; the functions are sent to the browser as source, so they
// use nothing from this file.
export const HI_PATTERNS = [
  [/^Child (\d+)$/, (m) => 'बच्चा ' + m[1]],
  [/^(\d+) years?$/, (m) => m[1] + ' साल'],
  [/^Ages (\d+)\+$/, (m) => m[1] + '+ साल की उम्र'],
  [/^Report a problem here: (.+)$/, (m) => 'यहाँ समस्या की रिपोर्ट करें: ' + m[1]],
];

// Plain JS for the browser, sent only with the translated page. The dictionary is JSON and the patterns are rebuilt from their source.
// It swaps text nodes and the placeholder, title and aria-label attributes (also on nodes added later), and adds a small "English"
// link back to /. It sets window.__LANG and window.__t for the app. The map canvas is left alone.
export const langScript = (code, dict, patterns) => {
  const pats = patterns.map(([re, fn]) => `[${re.toString()},${fn.toString()}]`).join(',');
  return `(function(){var D=${JSON.stringify(dict).replace(/</g, '\\u003c')},P=[${pats}];
window.__LANG='${code}';
var SKIP=['SCRIPT','STYLE','TEXTAREA','INPUT','CODE','PRE'],busy=false,ATTRS=['placeholder','title','aria-label'];
function tr(s){var k=s.trim();if(!k)return s;var v=Object.prototype.hasOwnProperty.call(D,k)?D[k]:undefined;if(v===undefined){for(var i=0;i<P.length;i++){var m=P[i][0].exec(k);if(m){v=P[i][1](m);break;}}}
  return v===undefined?s:s.replace(k,function(){return v;});}
function skip(n,at){for(var e=n.nodeType===1?n:n.parentNode;e&&e.nodeType===1;e=e.parentNode){if(!at&&SKIP.indexOf(e.tagName.toUpperCase())>=0)return true;
  if(e.id==='map'||e.id==='langsw')return true;}return false;}
window.__t=function(s){return typeof s==='string'&&s?tr(s):s;};
function fix(root){if(busy)return;busy=true;try{
  if(root.nodeType===3){if(!skip(root)){var t=tr(root.nodeValue);if(t!==root.nodeValue)root.nodeValue=t;}return;}
  if(root.nodeType!==1)return;
  var w=document.createTreeWalker(root,5),n=w.currentNode;
  while(n){if(n.nodeType===3){if(!skip(n)){var t2=tr(n.nodeValue);if(t2!==n.nodeValue)n.nodeValue=t2;}}
    else if(n.nodeType===1&&!skip(n,1)){for(var i=0;i<3;i++){var a=n.getAttribute(ATTRS[i]);if(a){var t3=tr(a);if(t3!==a)n.setAttribute(ATTRS[i],t3);}}}
    n=w.nextNode();}
}finally{busy=false;}}
function start(){document.documentElement.lang='${code}';fix(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')fix(m.target);else if(m.type==='attributes')fix(m.target);else m.addedNodes.forEach(fix);});})
    .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  var a=document.createElement('a');a.href='/';a.id='langsw';a.lang='en';a.hreflang='en';a.textContent='English';
  a.style.cssText='position:fixed;right:10px;bottom:6px;z-index:5;font:12px/1 system-ui,sans-serif;color:#333;opacity:.8;text-decoration:underline;background:#fffc;padding:2px 4px;border-radius:4px';
  document.body.appendChild(a);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();})();`;
};
export const hiScript = () => langScript('hi', HI, HI_PATTERNS);
