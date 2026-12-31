/* Public website runtime: shared theme, navigation, announcements and published collections. */
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {getFirestore,doc,getDoc,collection,getDocs,query,where,orderBy} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
const config={apiKey:'AIzaSyCIM65DyrhHLrm8gVZAH2GxOVgdZTN-kh4',authDomain:'educator-387b4.firebaseapp.com',projectId:'educator-387b4',storageBucket:'educator-387b4.firebasestorage.app',messagingSenderId:'594353862636',appId:'1:594353862636:web:56ee7feb764efc52b432c9'};
const app=getApps().length?getApps()[0]:initializeApp(config),db=getFirestore(app);
async function readDoc(c,id){try{const s=await getDoc(doc(db,c,id));return s.exists()?s.data():null}catch(e){return null}}
async function readPublished(c){try{const q=query(collection(db,c),where('status','==','published'));const s=await getDocs(q);return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return []}}

function applyPageOverrides(data){if(!data)return;const textTargets=[...document.querySelectorAll('[data-cms-key]')];for(const [key,value] of Object.entries(data.textOverrides||{})){const target=textTargets.find(el=>el.dataset.cmsKey===key);if(!target||typeof value!=='string')continue;const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())if(walker.currentNode.nodeValue.trim())nodes.push(walker.currentNode);if(nodes.length){nodes[0].nodeValue=value;nodes.slice(1).forEach(node=>node.nodeValue='')}else target.append(document.createTextNode(value))}const images=[...document.querySelectorAll('[data-cms-image-key]')];for(const [key,value] of Object.entries(data.imageOverrides||{})){const img=images.find(el=>el.dataset.cmsImageKey===key);if(!img||!value)continue;if(value.hidden){img.style.display='none';continue}if(value.src)img.src=value.src;if(value.alt!==undefined)img.alt=value.alt}}
function applyTheme(t){if(!t)return;document.body.style.backgroundColor='#FFFFFF';const header=document.querySelector('.header');if(header&&t.header)header.style.setProperty('background-color',t.header,'important');const footer=document.querySelector('footer');if(footer&&t.footer){footer.style.setProperty('background-color',t.footer,'important');footer.style.setProperty('color','#FFFFFF','important')}const ticker=document.querySelector('.pg-ticker');if(ticker)ticker.style.setProperty('--pg-ticker-color',t.ticker||'#B58A43');const announcement=document.querySelector('.pg-announcement-bar');if(announcement)announcement.style.setProperty('--pg-announcement-color',t.announcement||'#174B36');document.querySelectorAll('.btn-primary,.pg-button,.nav-donate').forEach(x=>{if(t.accent)x.style.setProperty('background-color',t.accent,'important')});document.documentElement.style.setProperty('--pg-background','#FFFFFF')}
function applyNavigation(items){const nav=document.querySelector('.nav-menu');if(!nav||!Array.isArray(items))return;const current=location.pathname.split('/').pop()||'index.html';nav.innerHTML=items.filter(x=>x.visible!==false).sort((a,b)=>(a.order||0)-(b.order||0)).map(x=>{const a=document.createElement('a');a.href=x.href||'#';a.textContent=x.label||'Page';if((x.href||'').split('#')[0]===current)a.classList.add('active');return a.outerHTML}).join('')+'<a href="donate.html" class="nav-donate">Support Us</a>'}
function applyAnnouncementBar(a,t){
  let el=document.querySelector('.pg-announcement-bar');
  const message=typeof a?.message==='string'?a.message.trim():'';
  if(!a||a.enabled===false||!message){if(el)el.remove();return}
  if(!el){
    el=document.createElement('div');
    el.className='pg-announcement-bar';
    const h=document.querySelector('.header');
    if(h)h.insertAdjacentElement('afterend',el);
    else document.body.prepend(el);
  }
  el.replaceChildren();
  el.setAttribute('role','region');
  el.setAttribute('aria-label','Website announcement');
  el.style.setProperty('--pg-announcement-color',t?.announcement||'#174B36');
  const text=document.createElement('span');
  text.className='pg-announcement-text';
  text.textContent=message;
  el.append(text);
}

function applyTicker(a,t){
  let el=document.querySelector('.pg-ticker');
  if(!a||a.enabled===false||!Array.isArray(a.items)||!a.items.length){
    if(el)el.remove();
    return;
  }
  if(!el){
    el=document.createElement('div');
    el.className='pg-ticker';
    const announcement=document.querySelector('.pg-announcement-bar');
    const h=document.querySelector('.header');
    if(announcement)announcement.insertAdjacentElement('afterend',el);
    else if(h)h.insertAdjacentElement('afterend',el);
    else document.body.prepend(el);
  }
  const announcement=document.querySelector('.pg-announcement-bar');
  const header=document.querySelector('.header');
  if(announcement)announcement.insertAdjacentElement('afterend',el);
  else if(header)header.insertAdjacentElement('afterend',el);
  el.replaceChildren();
  el.setAttribute('role','region');
  el.setAttribute('aria-label','News and announcements');
  el.style.setProperty('--pg-ticker-color',t?.ticker||'#B58A43');

  const label=document.createElement('div');
  label.className='pg-ticker-label';
  label.textContent='NEWS';

  const viewport=document.createElement('div');
  viewport.className='pg-ticker-viewport';

  const track=document.createElement('div');
  track.className='pg-ticker-track';

  for(let group=0;group<2;group++){
    const list=document.createElement('div');
    list.className='pg-ticker-group';
    list.setAttribute('aria-hidden',group===1?'true':'false');
    a.items.filter(s=>typeof s==='string'&&s.trim()).forEach(s=>{
      const item=document.createElement('span');
      item.className='pg-ticker-item';
      item.textContent=s;
      list.append(item);
    });
    track.append(list);
  }

  viewport.append(track);
  el.append(label,viewport);
}

function renderVideos(items){const host=document.getElementById('pgVideoGrid');if(!host||!items.length)return;host.innerHTML='';items.forEach(v=>{const id=v.videoId||getVideoId(v.youtubeUrl||'');if(!id)return;const card=document.createElement('article');card.className='pg-video';const img=document.createElement('img');img.src=v.thumbnailUrl||`https://img.youtube.com/vi/${id}/hqdefault.jpg`;img.alt=v.title||'Video thumbnail';const h=document.createElement('h3');h.textContent=v.title||'Watch video';const p=document.createElement('p');p.textContent=v.description||'';const b=document.createElement('button');b.className='pg-button';b.textContent='Watch video';b.onclick=()=>{const modal=document.getElementById('pgPlayer'),frame=document.getElementById('pgPlayerFrame');if(!modal||!frame)return;const iframe=document.createElement('iframe');iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;iframe.title=v.title||'Phinehas Generation video';iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;frame.replaceChildren(iframe);modal.classList.add('open')};card.append(img,h,p,b);host.append(card)})}
function getVideoId(url){try{const u=new URL(url);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1,12);if(u.hostname.includes('youtube.com'))return u.searchParams.get('v')||u.pathname.split('/').pop()}catch(e){}return ''}
function renderPublications(items){const host=document.getElementById('pgPublicationList');if(!host||!items.length)return;host.innerHTML='';items.forEach(x=>{const row=document.createElement('article');row.className='pg-publication';if(x.coverImage||x.thumbnailUrl){const im=document.createElement('img');im.src=x.coverImage||x.thumbnailUrl;im.alt=x.title||'Publication cover';row.append(im)}const d=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('a');h.textContent=x.title||'Publication';p.textContent=x.description||'';a.href=x.fileUrl||x.pdfUrl||'#';a.target='_blank';a.rel='noopener';a.textContent='Read publication ↗';d.append(h,p,a);row.append(d);host.append(row)})}
(async()=>{const slug=location.pathname.split('/').pop()||'index.html';const [pageData,theme,nav,ann,announcementBar]=await Promise.all([readDoc('pages',slug),readDoc('siteSettings','theme'),readDoc('siteSettings','navigation'),readDoc('siteSettings','announcements'),readDoc('siteSettings','announcementBar')]);applyPageOverrides(pageData);applyTheme(theme);applyNavigation(nav?.items);applyAnnouncementBar(announcementBar,theme);applyTicker(ann,theme);const [videos,pubs]=await Promise.all([readPublished('videos'),readPublished('publications')]);renderVideos(videos);renderPublications(pubs);document.dispatchEvent(new CustomEvent('phinehas:cms-ready',{detail:{theme,navigation:nav?.items||[],announcements:ann||{},announcementBar:announcementBar||{}}}))})();
