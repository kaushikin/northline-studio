if(!local){
const form=document.createElement('form');
form.method='POST';
form.innerHTML=`<hr><h3>Try 3 mornings free</h3><p>Individual job alerts around 8 AM IST on the next three mornings after confirmation. Up to 10 new matches per day. No match, no email. Fresh listings from the last 72 hours come first. Older matches up to 30 days are labelled. No payment or renewal. A future ₹99/month plan is under consideration. Paid signups are closed.</p>
<label>First name (optional)<input name="firstName" maxlength="40" autocomplete="given-name"></label><label>Email address<input type="email" name="email" required maxlength=200 autocomplete="email"></label>
<small>Fill in role, location, years and skills above. Review what will be shared below.</small>
<p id="review"></p>
<label><input type="checkbox" style="width:auto" name="consent" value="yes" required> I agree to receive a confirmation and job emails from Anpavaam. My optional first name, email, preferences, detected skills and sent job IDs are stored privately with Google for this pilot.</label>
<p>Unconfirmed profiles expire in 24 hours. Trial records are removed after the last morning. Use the link in any email to stop and delete sooner. To avoid repeats, a coded email identifier and sent job IDs are kept up to 14 days after delivery. Deleting an active profile clears that history. The original file and résumé text stay on this device.</p>
<p><b>Check Spam or Junk</b> if the confirmation is missing. If you requested it and recognise anpavaam@gmail.com, mark it as “Not spam”.</p><small lang="ta">இமெயில் வரலையா? Spam அல்லது Junk ஃபோல்டரையும் பாருங்க.</small><p><a href="/jobs/confirm/">Confirmation link not opening?</a></p><button>Request confirmation email</button><small>Limited to 20 profiles. No placement guarantee.</small>`;
$('actions').append(form);
function review(){
 const p=prefs();p.skills=extract(p.skills).join(', ');if($('review'))$('review').textContent=[p.role,p.city,p.senior==='yes'?'10+ minimum only':'',p.years?p.years+' yrs':'',p.skills].filter(Boolean).join(' • ');return p
}
f.addEventListener('input',review);new MutationObserver(review).observe($('analysis'),{childList:true});review();
form.onsubmit=async e=>{
 e.preventDefault();
 let p=review();if(!f.reportValidity()||!p.skills||!p.role.trim()||!p.city.trim()||p.years===''||p.role.length>80||p.city.length>60){e.preventDefault();$('status').textContent='Enter a role, city, experience and at least one recognised skill.';return}
 const button=form.querySelector('button'), status=$('status');button.disabled=true;status.textContent='Requesting confirmation…';
 try{
 const res=await fetch('/api/trial',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,...Object.fromEntries(new FormData(form)),action:'join'})});
 const code=(await res.json()).status;
 if(code==='check'){
 form.innerHTML='<hr><h3>Check your inbox and Spam/Junk</h3><p>Look for “Confirm your Anpavaam Jobs trial” from anpavaam@gmail.com. If you requested it and recognise the sender, tap “Not spam”, then confirm within 24 hours.</p><p lang="ta">இமெயில் வரலையா? Spam அல்லது Junk ஃபோல்டரையும் பாருங்க.</p><p>Already requested it? Use your first email. Repeat requests do not send another link.</p><a href="/jobs/confirm/">Fix a Google link error →</a>';status.textContent='';form.scrollIntoView({block:'center'});return
 }
 status.textContent=code==='full'?'Pilot full. Try again tomorrow.':code==='invalid'?'Check your details and consent.':'Unable to check registration. Please try again.';
 }catch{status.textContent='Check your connection and try again.'}finally{button.disabled=false}
}
}
