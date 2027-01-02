const target='https://script.google.com/macros/s/AKfycbxbzMos8jmj34OQcYbp4a4bF35WJTZE8NsR_siR7b-1lifEiLqxsxsyQy3H7pp8qVw8/exec';
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST'||req.headers.origin!=='https://www.gonorthline.uk'||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).end();
 try{
 const src=req.body||{}, a=src.action, b=new URLSearchParams();
 if(a==='join'||a==='update'){
 if(a==='update'){if(!/^[a-f0-9]{64}$/.test(src.token||''))return res.status(400).json({status:'invalid'});b.set('token',src.token)}
 b.set('senior',src.senior==='yes'?'yes':'no');
 b.set('firstName',typeof src.firstName==='string'?src.firstName.slice(0,40):'');
 for(const k of ['city','years','role','skills',...(a==='join'?['email','consent']:[])]){
 if(typeof src[k]!=='string'||src[k].length>1200)return res.status(400).json({status:'invalid'});
 b.set(k,src[k])
 }
 }else if(['verify','remove'].includes(a)&&typeof src.token==='string'&&/^[a-f0-9]{64}$/.test(src.token))b.set('token',src.token);
 else return res.status(400).json({status:'invalid'});
 b.set('action',a);
 const r=await fetch(target,{method:'POST',body:b,signal:AbortSignal.timeout(20000)});
 const s=await r.text();
 const codes={'Preferences updated':'updated','If eligible':'check','Check your preferences':'invalid','Link expired':'expired','Your three-day trial is active':'active','Profile deleted':'deleted','Free pilot at capacity':'full'};
 const code=Object.keys(codes).find(k=>s.includes(k));
 if(r.ok&&code)return res.json({status:codes[code]})
 }catch{}
 res.status(503).json({status:'retry'})
}
