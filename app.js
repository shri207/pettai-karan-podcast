const player = document.getElementById('spotify-player');
document.querySelectorAll('[data-episode]').forEach(button => button.addEventListener('click', () => {
 player.src = 'https://open.spotify.com/embed/episode/' + button.dataset.episode + '?utm_source=generator&theme=0';
 player.title = button.dataset.title + ' — Spotify player';
 const status = document.getElementById('player-status');
 status.replaceChildren(document.createTextNode('Selected: ' + button.dataset.title + '. Press play in the Spotify player. '));
 const link = document.createElement('a'); link.href='https://open.spotify.com/episode/'+button.dataset.episode;link.target='_blank';link.rel='noopener';link.textContent='Open in Spotify';status.append(link);
 document.getElementById('listen').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}));
document.getElementById('share').addEventListener('click', async () => {
 const data = {title:'Pettai Karan Podcast',text:'No Hierarchy Just Creativity',url:'https://open.spotify.com/show/5AqzIn8r01BJOK4QCBQoNj'};
 try { if(navigator.share) await navigator.share(data); else {await navigator.clipboard.writeText(data.url);document.getElementById('share-status').textContent='Podcast link copied!';} } catch(e) {if(e.name!=='AbortError')document.getElementById('share-status').textContent='Share: '+data.url;}
});

document.querySelectorAll('[data-copy-url]').forEach(button => button.addEventListener('click', async () => {
 const status = document.getElementById('social-status');
 const url = button.dataset.copyUrl;
 try {
  await navigator.clipboard.writeText(url);
  status.textContent = button.dataset.social + ' link copied. Paste it into your browser or app.';
 } catch {
  status.replaceChildren(document.createTextNode('Copy this ' + button.dataset.social + ' link: '));
  const field = document.createElement('input');
  field.type = 'text'; field.readOnly = true; field.value = url;
  field.setAttribute('aria-label', button.dataset.social + ' link to copy');
  status.append(field); field.focus(); field.select();
 }
}));
