(() => {
 const links = [...document.querySelectorAll('.repertoire a')];
 const panels = [...document.querySelectorAll('.rep-panel')];
 function showGroup() {
   const anchor = document.getElementById(location.hash.slice(1));
   const group = anchor?.closest('.rep-panel') || panels[0];
   for (const panel of panels) {
     if (panel !== group) panel.querySelectorAll('audio').forEach(player => player.pause());
     panel.hidden = panel !== group;
   }
   for (const link of links) {
     if (link.hash === '#' + group.id) link.setAttribute('aria-current', 'true');
     else link.removeAttribute('aria-current');
   }
   if (anchor?.matches('.take')) requestAnimationFrame(() => anchor.scrollIntoView({block:'start'}));
 }
 if (links.length) {
   links.forEach(link => link.addEventListener('click', event => {
     if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
     event.preventDefault();
     if (location.hash !== link.hash) history.pushState(null, '', link.hash);
     showGroup();
   }));
   window.addEventListener('hashchange', showGroup);
   showGroup();
 }
})();
