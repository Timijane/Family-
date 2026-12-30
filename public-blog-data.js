import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {getFirestore,collection,getDocs,query,where} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';

const config={
  apiKey:'AIzaSyCIM65DyrhHLrm8gVZAH2GxOVgdZTN-kh4',
  authDomain:'educator-387b4.firebaseapp.com',
  projectId:'educator-387b4',
  storageBucket:'educator-387b4.firebasestorage.app',
  messagingSenderId:'594353862636',
  appId:'1:594353862636:web:56ee7feb764efc52b432c9'
};

const app=getApps().length?getApps()[0]:initializeApp(config);
const db=getFirestore(app);
const STORAGE_KEY='phinehasBlogPosts';

function dateValue(value){
  if(!value)return '';
  if(typeof value==='string')return value;
  if(value?.toDate)return value.toDate().toISOString();
  return String(value);
}

(async()=>{
  try{
    const previous=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
    const existing=Array.isArray(previous)?previous:[];
    const snap=await getDocs(
      query(collection(db,'blogPosts'),where('status','==','published'))
    );

    const posts=snap.docs.map(d=>{
      const x=d.data();
      const old=existing.find(p=>String(p.id)===String(d.id));

      return {
        id:d.id,
        title:x.title||'Untitled',
        author:x.author||'THE PHINEHAS GENERATION',
        topic:x.category||x.topic||'News',
        category:x.category||x.topic||'News',
        date:dateValue(x.publishedAt||x.createdAt),
        image:x.image||'',
        content:x.content||'',
        excerpt:x.excerpt||'',
        published:true,
        likes:old?.likes??x.likes??0,
        comments:Array.isArray(old?.comments)?old.comments:[]
      };
    });

    localStorage.setItem(STORAGE_KEY,JSON.stringify(posts));

    window.dispatchEvent(new CustomEvent('phinehas:blog-posts-loaded',{
      detail:posts
    }));
  }catch(error){
    console.error('Could not load published CMS blog posts:',error);
  }
})();
