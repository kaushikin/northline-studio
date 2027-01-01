const $=id=>document.getElementById(id), f=$('filters'),local=location.hostname==='127.0.0.1',boards=['Groww','InMobi','Stripe','GitLab','Twilio','Porter','Glance','Slice','HackerRank','Coinbase','Rubrik'];
const keywords='HR|Workday|HRIS|operations|recruitment|SQL|Excel|Power BI|Salesforce|Python|Java|JavaScript|React|AWS|Linux|support|customer service|quality assurance|audit|CRM|KYC|AML|risk|fraud|finance|accounting|communication|onboarding|project management|data analysis|Tableau|API|Git|Kubernetes|Docker|networking|troubleshooting|payroll|banking|marketing|sales|compliance|Zendesk|SAP|testing|automation|analytics|reporting|incident management|SaaS|customer success|security|engineering|machine learning|content|underwriting|design|product management|leadership|C#|C++|Figma|DevOps|TypeScript|Google Cloud|Azure|HTML|CSS|BPO|telesales'.split('|');
const norm=t=>t.toLowerCase().replace(/bangalore/g,'bengaluru').replace(/human resources/g,'hr').replace(/powerbi/g,'power bi').replace(/\bqa\b/g,'quality assurance').replace(/recruit(er|ing)\b/g,'recruitment').replace(/\bms excel\b/g,'excel').replace(/\bgcp\b/g,'google cloud').replace(/\bjs\b/g,'javascript').replace(/\bapis\b/g,'api').replace(/[^a-z0-9+#]+/g,' ').trim();
function extract(t){let s=' '+norm(t)+' ';return keywords.filter(k=>s.includes(' '+k.toLowerCase()+' '))}
function loadJob(c,j){
 let city=j.location.name.trim().replace(/Bangalore/i,'Bengaluru');
 if(!/\b(India|Bengaluru|Mumbai|Chennai|Pune|Lucknow|Delhi|Gurgaon|Ahmedabad|Kochi|Coimbatore|Gurugram|Noida|Kolkata|Hyderabad)\b/i.test(city))return;
 let text=(j.content||'').replace(/&lt;.*?&gt;|<[^>]*>|&[a-z]+;/gi,' ').replace(/\s+/g,' ');
 let m=text.match(/\b(\d{1,2})\s*(?:[-–] *(\d{1,2}))?\+? years? (?:of |in |experience)/i);
 let u=new URL(j.absolute_url);if(u.protocol!=='https:'||!['stripe.com','www.rubrik.com','www.coinbase.com','slice.careers','porter.works','job-boards.eu.greenhouse.io','job-boards.greenhouse.io','boards.greenhouse.io'].includes(u.hostname))return;
 return {company:c,id:String(j.id),title:j.title.trim(),city,link:u.href,published:Date.parse(j.first_published),posted:(j.first_published||'').slice(0,10),skills:extract(j.title+' '+text),low:m?+m[1]:null,high:m?.[2]?+m[2]:null}
}
let jobs=[],page=10,summary=[],failed=[];
function rank(rows,p){
 let found=extract(p.skills),q=norm(p.role).split(' ').filter(Boolean),city=norm(p.city),seen=new Set(),out=[];
 for(let j of rows){
 let title=norm(j.title),key=j.company+title+j.city;
 if(seen.has(key)||!q.every(w=>title.split(' ').includes(w))||(city&&city!=='all india'&&!norm(j.city).includes(city)))continue;
 if(p.years!==''&&((j.low??0)>+p.years||(j.high!=null&&j.high<+p.years)||(+p.years<3&&/\b(manager|lead|senior|director|principal|staff)\b/.test(title))))continue;
 let hit=j.skills.filter(x=>found.includes(x)),gap=j.skills.filter(x=>!found.includes(x));
 if(found.length&&!hit.length)continue;
 seen.add(key);out.push({...j,hit,gap,score:hit.reduce((a,x)=>a+(title.includes(norm(x))?4:1),0)+hit.length/(j.skills.length+1)})
 }return out.sort((a,b)=>Number(b.published>=Date.now()-259200000)-Number(a.published>=Date.now()-259200000)||b.score-a.score||b.posted.localeCompare(a.posted))}
function prefs(){return {...Object.fromEntries(new FormData(f)),skills:$('skills').value}}
function show(){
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
f.onsubmit=e=>{e.preventDefault();page=10;show()};$('more').onclick=()=>{page+=10;show()};
async function init(){
 if(local){let s=document.createElement('script');s.src='/accounts.js';document.body.append(s);return}
 await Promise.all(boards.map(async c=>{try{
 let r=await fetch('https://boards-api.greenhouse.io/v1/boards/'+c.toLowerCase()+'/jobs?content=true',{credentials:'omit',signal:AbortSignal.timeout(45000)});
 let a=(await r.json()).jobs.map(j=>loadJob(c,j)).filter(Boolean);jobs.push(...a);summary.push(c+' '+a.length)
 }catch{failed.push(c)}show()}))}
init()
