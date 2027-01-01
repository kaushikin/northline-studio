import {unzipSync} from './lib/zip.mjs';
export async function read(file){
 if(!file || file.size>5242880)throw Error('Choose a PDF or DOCX up to 5 MB.');
 const b=new Uint8Array(await file.arrayBuffer());
 if(/\.docx$/i.test(file.name)){
  const xml=unzipSync(b,{filter:e=>e.name==='word/document.xml'&&e.originalSize<3000000})['word/document.xml'];
  if(!xml)throw Error('Try a smaller DOCX.');
  const raw=new TextDecoder().decode(xml);
  if(/<!DOCTYPE/i.test(raw))throw Error();
  const doc=new DOMParser().parseFromString(raw,'application/xml');
  return Array.from(doc.getElementsByTagNameNS('*','p'),p=>p.textContent).join(' ');
 }
 if(!/\.pdf$/i.test(file.name))throw Error();
 const pdf=await import('./lib/pdf.min.mjs');
 pdf.GlobalWorkerOptions.workerSrc=new URL('./lib/pdf.worker.min.mjs',import.meta.url).href;
 const load=pdf.getDocument({data:b,isEvalSupported:false,disableFontFace:true,stopAtErrors:true});
 try{
  const doc=await load.promise;
  if(doc.numPages>20)throw Error('Use a PDF of 20 pages or fewer.');
  let text='';
  for(let i=1;i<=doc.numPages;i++){
   const page=await doc.getPage(i);
   text+=' '+(await page.getTextContent()).items.map(x=>x.str).join(' ');
   page.cleanup();
  }
  return text;
 }finally{await load.destroy()}
}
