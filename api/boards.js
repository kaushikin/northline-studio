module.exports=async(req,res)=>{
 const c=req.query.company;
 const lever=['Meesho','Zeta'].includes(c);
 if(req.method!=='GET'||(!lever&&!['Atlan','Zapier','ElevenLabs','Sarvam','Notion','OpenAI'].includes(c)))return res.status(404).end();
 try{
 const r=await fetch(lever?'https://api.lever.co/v0/postings/'+c.toLowerCase()+'?mode=json':'https://api.ashbyhq.com/posting-api/job-board/'+c.toLowerCase(),{signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error();
 const data=await r.json();
 const jobs=(lever?data:data.jobs).filter(j=>/india|bengaluru|bangalore|pune|mumbai|chennai|hyderabad|gurugram|noida|delhi|kolkata|gurgaon|kochi|ahmedabad|coimbatore/i.test(j.location||j.categories?.location)||j.country==='IN').map(({descriptionHtml,description,additional,opening,descriptionBody,...j})=>j);
 res.setHeader('Cache-Control','public,s-maxage=900');return res.json(lever?jobs:{jobs})
 }catch{return res.status(503).json({error:'Unavailable'})}
}
