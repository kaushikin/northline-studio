if(!local){
 $('upload').hidden=false;
 $('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 $('status').textContent='Reading on your device…';$('skills').value='';$('file').disabled=true;
 try{
  const text=await (await import('./reader.mjs')).read(file);
  const tags=extract(text);
  if(!tags.length)throw Error();
  $('skills').value=tags.join(', ');
  $('status').textContent='Review the skills we found and enter your target role, city and experience. Your file stays on this device.';
  page=10;show();
 }catch{$('status').textContent='Unable to detect skills. Use a text PDF (up to 20 pages) or DOCX under 5 MB, or type skills below.'}
 finally{$('file').disabled=false;$('file').value=''}
 };
}
