// Plain JS for the browser, sent only with a translated page. The dictionary is JSON and the patterns are rebuilt from their source.
// It swaps text nodes and the placeholder, title and aria-label attributes (also on nodes added later).
// It sets window.__LANG and window.__t for the app. The map canvas is left alone.
export const langScript = (code, dict, patterns) => {
  const pats = patterns.map(([re, fn]) => `[${re.toString()},${fn.toString()}]`).join(',');
  return `(function(){var D=${JSON.stringify(dict).replace(/</g, '\\u003c')},P=[${pats}];
window.__LANG='${code}';
var SKIP=['SCRIPT','STYLE','TEXTAREA','INPUT','CODE','PRE'],busy=false,ATTRS=['placeholder','title','aria-label'];
function tr(s){var k=s.trim();if(!k)return s;var v=Object.prototype.hasOwnProperty.call(D,k)?D[k]:undefined;if(v===undefined){for(var i=0;i<P.length;i++){var m=P[i][0].exec(k);if(m){v=P[i][1](m);break;}}}
  return v===undefined?s:s.replace(k,function(){return v;});}
function skip(n,at){for(var e=n.nodeType===1?n:n.parentNode;e&&e.nodeType===1;e=e.parentNode){if(!at&&SKIP.indexOf(e.tagName.toUpperCase())>=0)return true;
  if(e.id==='map')return true;}return false;}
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
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();})();`;
};
