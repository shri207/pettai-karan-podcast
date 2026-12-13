(() => {
 const endpoint = '/api/podcast-feed';
 let busy = false;
 let signature = '';
 const text = (node, name) => node.getElementsByTagName(name)[0]?.textContent?.trim() || '';
 const safeURL = value => { try {const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}};
 const plain = value => new DOMParser().parseFromString(value, 'text/html').body.textContent.trim();
 const node = (tag, className, value) => {const el=document.createElement(tag);el.className=className;if(value)el.textContent=value;return el;};
 function card(item, featured) {
  const title=text(item,'title');
  const link=safeURL(text(item,'link'));
  const enclosure=item.getElementsByTagName('enclosure')[0];
  const audio=safeURL(enclosure?.getAttribute('url')||'');
  if(!title || (!link&&!audio))return null;
  const image=safeURL(item.getElementsByTagName('itunes:image')[0]?.getAttribute('href')||'') || 'assets/cover.jpg';
  const article=node('article',featured?'featured live-episode':'episode-row live-episode');
  const img=node('img','');img.src=image;img.alt=title;img.loading='lazy';
  const art=node('a',featured?'episode-image':'live-art');art.href=link||audio;art.append(img);article.append(art);
  const copy=node('div',featured?'featured-copy':'row-copy');
  if(featured)copy.append(node('p','meta','LATEST EPISODE'));
  copy.append(node('h3','',title));
  if(featured)copy.append(node('p','',plain(text(item,'description')).slice(0,300)));
  const date=new Date(text(item,'pubDate'));
  if(!Number.isNaN(date.valueOf())){const time=node('time','episode-meta',date.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}));time.dateTime=date.toISOString();copy.append(time);}
  const action=node('a','button light','Listen to episode');action.href=link||audio;copy.append(action);
  if(audio){const player=node('audio','episode-audio');player.controls=true;player.preload='none';player.src=audio;player.setAttribute('aria-label',title);copy.append(player);}
  article.append(copy);return article;
 }
 async function refresh() {
  if(busy || document.hidden)return;
  busy=true;
  try {
   const response=await fetch(endpoint+'?refresh='+Math.floor(Date.now()/(5*60*1000)),{cache:'no-cache',signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw new Error('Feed unavailable');
   const xml=await response.text();
   const doc=new DOMParser().parseFromString(xml,'application/xml');
   if(doc.querySelector('parsererror'))throw new Error('Invalid feed');
   const items=Array.from(doc.getElementsByTagName('item')).sort((a,b)=>(Date.parse(text(b,'pubDate'))||0)-(Date.parse(text(a,'pubDate'))||0)).slice(0,30);
   if(!items.length)throw new Error('Empty feed');
   if(xml!==signature){
    const cards=items.map((item,i)=>card(item,i===0)).filter(Boolean);
    if(!cards.length)throw new Error('No playable episodes');
    const section=document.getElementById('episodes');
    const featured=section.querySelector('.featured');
    const list=section.querySelector('.episode-list');
    const latest=cards.shift();latest.className='featured live-episode';
    featured.replaceWith(latest);list.replaceChildren(...cards);signature=xml;
   }
   document.getElementById('episode-sync-status').textContent='Episodes updated automatically from the podcast feed.';
  } catch {
   document.getElementById('episode-sync-status').textContent='Showing saved episodes. Visit Spotify for the latest releases.';
  } finally {busy=false;}
 }
 refresh();setInterval(refresh,5*60*1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
