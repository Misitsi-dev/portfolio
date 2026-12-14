const tabs=[...document.querySelectorAll('[role="tab"]')];
const panels=[...document.querySelectorAll('[role="tabpanel"]')];
const pictures=[...document.querySelectorAll('.strip')];
const output=document.querySelector('#turn-count');
const label=document.querySelector('#preview-number');
let current=0;
const indexOf=i=>(i+tabs.length)%tabs.length;
const pad=n=>String(n).padStart(2,'0');
function select(index,focus=false){
 const target=indexOf(index);
 if(target!==current){
   for(const [i,p] of pictures.entries()){
     p.classList.toggle('is-current',i===target);
     p.classList.toggle('is-old',i===current);
     p.classList.toggle('wave',i===target);
   }
   for(const [i,t] of tabs.entries()){
     t.tabIndex=i===target?0:-1;
     t.setAttribute('aria-selected',String(i===target));
     panels[i].hidden=i!==target;
   }
   current=target;
   output.textContent=pad(current+1)+' / '+pad(tabs.length);
   label.textContent=pad(current+1);
 }
 if(focus)tabs[target].focus();
}
for(const [i,tab] of tabs.entries()){
 tab.addEventListener('click',()=>select(i));
 tab.addEventListener('keydown',e=>{
   const keys={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1};
   if(!Object.prototype.hasOwnProperty.call(keys,e.key))return;
   e.preventDefault();
   select(keys[e.key],true);
 });
}
document.querySelector('#prev').addEventListener('click',()=>select(current-1));
document.querySelector('#next').addEventListener('click',()=>select(current+1));
