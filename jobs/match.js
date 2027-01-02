const $=id=>document.getElementById(id), f=$('filters'),local=location.hostname==='127.0.0.1',boards=['Groww','InMobi','Stripe','GitLab','Twilio','Porter','Glance','Slice','HackerRank','Coinbase','Rubrik'];
const lever6=['Meesho','Zeta'],ash6=['Atlan','Zapier','ElevenLabs','Sarvam','Notion','OpenAI'];
boards.push(...lever6,...ash6);
function source6(c){
 const x=c.toLowerCase();
 return lever6.includes(c)?'https://api.lever.co/v0/postings/'+x+'?mode=json':ash6.includes(c)?'https://api.ashbyhq.com/posting-api/job-board/'+x:'https://boards-api.greenhouse.io/v1/boards/'+x+'/jobs?content=true'
}
function parse6(c,data){
 const l=lever6.includes(c),a=ash6.includes(c);
 return (l?data:data.jobs).map(x=>{
 try{
 if(!a&&!l)return loadJob(c,x);
 if(x.isListed===false)return;
 let link=l?x.hostedUrl:x.jobUrl;
 if(!link.toLowerCase().startsWith('https://jobs.'+(l?'lever.co/':'ashbyhq.com/')+c.toLowerCase()+'/'))return;
 let city=l?x.categories.location:x.location;
 if(l&&x.country==='IN')city+=' India';
 return loadJob(c,{id:x.id,title:l?x.text:x.title,location:{name:city},content:l?[x.descriptionPlain,...x.lists.map(y=>y.content)].join(' '):x.descriptionPlain,absolute_url:link,first_published:l?new Date(x.createdAt).toISOString():x.publishedAt})
 }catch{return}
 }).filter(Boolean)
}
function experience6(text){
 let found=[...text.replace(/&(?:ndash|mdash|#8211|#8212);/gi,'-').matchAll(/\b([1-9]?\d)\s*\+?\s*(?:(?:[-–—]|to)\s*(\d{1,2}))?\s*\+?\s*(?:years?|yrs?)\b(?=.{0,45}\b(?:experience|exp|working|leading|managing|building|developing|in|as)\b)/gi)];
 return found.find(m=>+m[1]<=45&&(!m[2]||+m[2]>=+m[1]))
}
const keywords='HR|Workday|HRIS|operations|recruitment|SQL|Excel|Power BI|Salesforce|Python|Java|JavaScript|React|AWS|Linux|support|customer service|quality assurance|audit|CRM|KYC|AML|risk|fraud|finance|accounting|communication|onboarding|project management|data analysis|Tableau|API|Git|Kubernetes|Docker|networking|troubleshooting|payroll|banking|marketing|sales|compliance|Zendesk|SAP|testing|automation|analytics|reporting|incident management|SaaS|customer success|security|engineering|machine learning|content|underwriting|design|product management|leadership|C#|C++|Figma|DevOps|TypeScript|Google Cloud|Azure|HTML|CSS|BPO|telesales'.split('|');
const norm=t=>t.toLowerCase().replace(/bangalore/g,'bengaluru').replace(/human resources/g,'hr').replace(/powerbi/g,'power bi').replace(/\bqa\b/g,'quality assurance').replace(/recruit(er|ing)\b/g,'recruitment').replace(/\bms excel\b/g,'excel').replace(/\bgcp\b/g,'google cloud').replace(/\bjs\b/g,'javascript').replace(/\bapis\b/g,'api').replace(/[^a-z0-9+#]+/g,' ').trim();
function extract(t){let s=' '+norm(t)+' ';return keywords.filter(k=>s.includes(' '+k.toLowerCase()+' '))}
function loadJob(c,j){
 let city=j.location.name.trim().replace(/Bangalore/i,'Bengaluru');
 if(!/\b(India|Bengaluru|Mumbai|Chennai|Pune|Lucknow|Delhi|Gurgaon|Ahmedabad|Kochi|Coimbatore|Gurugram|Noida|Kolkata|Hyderabad)\b/i.test(city))return;
 let text=(j.content||'').replace(/&(?:ndash|mdash|#8211|#8212);/gi,'-').replace(/&lt;.*?&gt;|<[^>]*>|&[a-z]+;/gi,' ').replace(/\s+/g,' ');
 let m=experience6(j.title+' '+text);
 let u=new URL(j.absolute_url);if(u.protocol!=='https:'||!['jobs.lever.co','jobs.ashbyhq.com','stripe.com','www.rubrik.com','www.coinbase.com','slice.careers','porter.works','job-boards.eu.greenhouse.io','job-boards.greenhouse.io','boards.greenhouse.io'].includes(u.hostname))return;
 return {company:c,id:String(j.id),title:j.title.trim(),city,link:u.href,published:Date.parse(j.first_published),posted:(j.first_published||'').slice(0,10),skills:extract(j.title+' '+text),low:m?+m[1]:null,high:m?.[2]?+m[2]:null}
}
let jobs=[],page=10,summary=[],failed=[];
function rank(rows,p){
 let found=extract(p.skills),q=norm(p.role).split(' ').filter(Boolean),city=norm(p.city),seen=new Set(),out=[];
 for(let j of rows){
 let title=norm(j.title),key=j.company+title+j.city;
 if(seen.has(key)||!q.every(w=>title.split(' ').includes(w))||(city&&city!=='all india'&&!norm(j.city).includes(city)))continue;
 if(p.senior==='yes'&&(!(j.low>=10)||/\b(intern|internship|junior|trainee|fresher)\b/.test(title)))continue;
 if(p.years!==''&&((j.low??0)>+p.years||(j.high!=null&&j.high<+p.years)||(+p.years<3&&/\b(manager|lead|senior|director|principal|staff)\b/.test(title))))continue;
 let hit=j.skills.filter(x=>found.includes(x)),gap=j.skills.filter(x=>!found.includes(x));
 if(found.length&&!hit.length)continue;
 seen.add(key);out.push({...j,hit,gap,score:hit.reduce((a,x)=>a+(title.includes(norm(x))?4:1),0)+hit.length/(j.skills.length+1)})
 }return out.sort((a,b)=>Number(b.published>=Date.now()-259200000)-Number(a.published>=Date.now()-259200000)||b.score-a.score||b.posted.localeCompare(a.posted))}
function prefs(){return {...Object.fromEntries(new FormData(f)),skills:$('skills').value}}
function show(){
 const yr=f.elements.years;yr.min=f.elements.senior.checked?'10':'0';
 
 let p=prefs(),a=extract(p.skills),rows=rank(jobs,p);
 $('analysis').textContent=a.length?'Detected • '+a.join(', '):p.skills.trim()?'No known keywords found. Showing role and location results only.':'';
 $('feeds').textContent=summary.join('  ·  ')+(failed.length?'  |  Unavailable '+failed.join(', '):'');
 $('count').textContent=jobs.length?rows.length+' potential matches':'No feeds loaded. Please retry later.';
 $('list').replaceChildren();$('more').hidden=rows.length<=page;
 if(!rows.length&&jobs.length)$('list').textContent='Try a broader role or remove the location filter.';
 for(let j of rows.slice(0,page)){
 let el=document.createElement('article');
 let exp=j.low==null?'Experience not extracted':j.low+(j.high!=null?'–'+j.high:'+')+' years';
 for(let [tag,t] of [['small',j.company+' • '+j.city],['h3',j.title],['small',exp+(j.posted?' · Posted '+j.posted:'')],['p',j.hit.length?'Shared • '+j.hit.join(', '):''],['p',a.length&&j.gap.length?'Also mentioned • '+j.gap.slice(0,4).join(', '):''],['a','View at '+j.company+' ↗']]){
 if(!t)continue;let x=document.createElement(tag);x.textContent=t;if(tag==='a'){x.href=j.link;x.target='_blank';x.rel='noopener noreferrer'}el.append(x)}
 $('list').append(el)}}
f.elements.senior.onchange=()=>{page=10;show()};
f.onsubmit=e=>{e.preventDefault();page=10;show()};$('more').onclick=()=>{page+=10;show()};
async function init(){
 if(local){let s=document.createElement('script');s.src='/accounts.js';document.body.append(s);return}
 await Promise.all(boards.map(async c=>{try{
 let r=await fetch(lever6.includes(c)||ash6.includes(c)?'/api/boards?company='+c:source6(c),{credentials:'omit',signal:AbortSignal.timeout(45000)});
 let a=parse6(c,await r.json());jobs.push(...a);summary.push(c+' '+a.length)
 }catch{failed.push(c)}show()}))}
init()
