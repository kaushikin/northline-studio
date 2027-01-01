if(!local){
const form=document.createElement('form');
form.action='https://script.google.com/macros/s/AKfycbxbzMos8jmj34OQcYbp4a4bF35WJTZE8NsR_siR7b-1lifEiLqxsxsyQy3H7pp8qVw8/exec';form.method='POST';form.target='_blank';form.rel='noopener noreferrer';
form.innerHTML=`<hr><h3>Try 3 mornings free</h3><p>Individual job alerts around 8 AM IST on the next three mornings after confirmation. Up to 10 new matches per day. No match, no email. No payment or renewal.</p>
<label>Email address<input type="email" name="email" required maxlength=200 autocomplete="email"></label>
<small>Fill in role, location, years and skills above. Review what will be shared below.</small>
<p id="review"></p>
<label><input type="checkbox" style="width:auto" name="consent" value="yes" required> I agree to receive a confirmation and job emails from Anpavaam. My email, preferences, detected skills and sent job IDs are stored privately with Google for this pilot.</label>
<p>Unconfirmed profiles expire in 24 hours. Trial records are removed after the last morning. Use the link in any email to stop and delete sooner. Only your email, preferences and recognised skills are submitted. The original file and résumé text stay on this device.</p>
<button>Request confirmation email ↗</button><small>Limited to 20 profiles. No placement guarantee.</small>`;
$('actions').append(form);
function review(){
 const p=prefs();p.skills=extract(p.skills).join(', ');$('review').textContent=[p.role,p.city,p.years?p.years+' yrs':'',p.skills].filter(Boolean).join(' • ');return p
}
f.addEventListener('input',review);new MutationObserver(review).observe($('analysis'),{childList:true});review();
form.onsubmit=e=>{
 let p=review();if(!f.reportValidity()||!p.skills||!p.role.trim()||!p.city.trim()||p.years===''||p.role.length>80||p.city.length>60){e.preventDefault();$('status').textContent='Enter a role, city, experience and at least one recognised skill.';return}
 form.querySelectorAll('input[type=hidden]').forEach(x=>x.remove());
 for(const [name,value] of Object.entries({...p,action:'join'})){const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input)}
}
}
