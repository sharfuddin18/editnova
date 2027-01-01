const G=document.querySelector('#gate');
const still=()=>G.classList.contains('gold')||G.classList.add('plain-page');setTimeout(still,7000);
document.fonts.ready.then(()=>import('./welcome.js')).then(m=>m.story(G)).catch(still);
