/* keyboard sizing lives in kb1786.js */
/* v1664: .xkb only while a text field is focused */
(()=>{const r=document.documentElement,f=()=>{const a=document.activeElement;r.classList.toggle("xkb",!!a&&a.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=file])"))};
addEventListener("focusin",f);addEventListener("focusout",()=>setTimeout(f,100))})();
