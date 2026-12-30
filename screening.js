// Search limits, bibliographic filters and provenance.
const scopeKeys=['piName','position','firstYear','lastYear','imprint','journalName','accessChoice'];
const families={
 'Nature Portfolio':['10.1038'],'ACS':['10.1021'],'Wiley':['10.1002','10.1111'],
 'Elsevier':['10.1016'],'Springer Nature':['10.1007','10.1038','10.1186'],'Oxford University Press':['10.1093'],'PLOS':['10.1371'],'Royal Society of Chemistry':['10.1039']
};
function scopeText(f={}){
 return [f.piName&&('Author · '+f.piName+(f.position?' ('+f.position+')':'')), f.firstYear||f.lastYear?(f.firstYear||'Any year')+'–'+(f.lastYear||'present and later'):'',f.imprint,f.journalName,f.accessChoice?(f.accessChoice==='open'?'Open access':'Free or open'):''].filter(Boolean).join('  /  ')
}
function activeScope(){return Object.fromEntries(scopeKeys.map(id=>[id,$(id).value.trim()]).filter(p=>p[1]))}
function setScope(f={}){
 for(const k of scopeKeys)$(k).value=f[k]||'';
 $('refine').open=!!scopeText(f);scopeNote()
}
function scopeNote(){
 const f=activeScope();$('filterCount').textContent=scopeText(f)?' · '+scopeText(f):'';
 $('lastYear').setCustomValidity(f.firstYear&&f.lastYear&&+f.firstYear>+f.lastYear?'The end year must be the same as or later than the start year.':'');
 $('piName').setCustomValidity(f.position&&!f.piName?'Enter a name for the selected author position.':'')
}
$('scopeFields').addEventListener('input',scopeNote);
$('scopeFields').addEventListener('change',scopeNote);
$('clearScope').onclick=()=>{setScope();$('status').textContent='Filters cleared. Run Search & verify to update the results.'};
function collectQuery(){
 const f=activeScope(),k=$('keyword').value.trim(),q=$('question').value.trim();
 const x=queryOf(k,q); x.f=f;
 if(!k&&q){x.topic=tokenize(q);x.ask=[];x.all=x.topic}
 x.browse=!x.all.length&&!!f.piName;return x
}
function shortQuery(x){return x.q||x.k||x.f?.piName||'Author search'}
function nameParts(a){
 if(typeof a==='string')return {name:a};
 const family=a.family||a.lastName||'',given=a.given||a.firstName||a.initials||'';
 return {family,given,name:[given,family].filter(Boolean).join(' ')||a.name||a.fullName||a.author?.display_name||''}
}
function bibData(o,engine){
 let people=[],publisher='',journal='',oa=false,free='',accessSource='',paid=false;
 if(engine==='Europe PMC'){
  people=o.authorList?.author||[];journal=o.journalInfo?.journal?.title||'';
  const urls=o.fullTextUrlList?.fullTextUrl||[];
  oa=o.isOpenAccess==='Y';
  const good=urls.find(u=>u.availabilityCode==='F'&&['pdf','html','doi'].includes(u.documentStyle)&&secureCopy(u.url));
  free=good?.url||''; paid=urls.some(u=>u.availabilityCode==='S'&&u.documentStyle!=='abs');
  accessSource='Europe PMC'
 }else if(engine==='OpenAlex'){
  people=o.authorships||[];publisher=o.primary_location?.source?.host_organization_name||'';journal=o.primary_location?.source?.display_name||'';
  oa=o.open_access?.is_oa===true&&!['bronze','closed'].includes(o.open_access?.oa_status);
  if(o.open_access?.is_oa)free=secureCopy(o.open_access.oa_url)||secureCopy(o.best_oa_location?.landing_page_url);
  paid=o.open_access?.oa_status==='closed';accessSource='OpenAlex'
 }else{
  people=o.author||[];publisher=o.publisher||'';journal=o['container-title']?.[0]||''
 }
 return {people:people.map(nameParts).filter(a=>a.name),publisher,journal,oa,free,paid,accessSource}
}
function secureCopy(v){
 if(!v||!/^https:\/\/[a-z0-9.-]+\//i.test(v))return '';
 try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function addBib(h,b){
 const a=h.bib;if(!a){h.bib=b;return}
 if(!b)return;
 if(b.people.length){
  const weight=people=>people.reduce((v,p)=>v+(p.family?4:0)+(p.given?.length>1?2:0)+1,0);
  if(weight(b.people)>weight(a.people))a.people=b.people
 }
 if(b.publisher)a.publisher=b.publisher;
 if(b.journal)a.journal=b.journal;
 if((b.oa&&!a.oa)||(!a.oa&&b.free&&!a.free)||(!a.oa&&!a.free&&b.paid))a.accessSource=b.accessSource;
 a.oa||=b.oa;a.paid||=b.paid;a.free||=b.free
}
function matchedPerson(r,f){
 if(!f.piName)return '';
 const names=r.bib?.people||[],parts=norm(f.piName.replace(/^\s*(dr|prof|professor)\.?\s+/i,'')).split(' ').filter(Boolean);
 if(!parts.length)return '';
 const allowed=f.position==='last'?names.slice(-1):f.position==='first'?names.slice(0,1):names;
 for(const a of allowed){
  const full=norm(a.name),family=norm(a.family),given=norm(a.given);
  if(!family){
   if(full===parts.join(' ')||parts.length===1&&full.split(' ').at(-1)===parts[0])return a.name;
   continue
  }
  const surname=family.split(' '),n=surname.length;
  let g;
  if(parts.slice(-n).join(' ')===family)g=parts.slice(0,-n);
  else if(parts.slice(0,n).join(' ')===family)g=parts.slice(n);
  else continue;
  const original=given.split(' ');
  if(g.every((w,j)=>original[j]&&(original[j]===w||w.length===1&&original[j].startsWith(w))))return a.name
 }
 return ''
}
function familyOf(r){
 const p=norm(r.bib?.publisher),j=norm(r.bib?.journal||r.venue),d=r.doi.split('/')[0];
 if(/\bamerican chemical society\b/.test(p)||d==='10.1021')return 'ACS';
 if(/\bwiley\b/.test(p)||['10.1002','10.1111'].includes(d))return 'Wiley';
 if((d==='10.1038'||/springer|nature/.test(p))&&/^(nature\b|nat |npj |communications |scientific reports$|scientific data$|npg )/.test(j))return 'Nature Portfolio';
 if(/\belsevier\b/.test(p)||d==='10.1016')return 'Elsevier';
 if(/springer|biomed central/.test(p)||['10.1007','10.1186'].includes(d))return 'Springer Nature';
 if(d==='10.1093'||p.includes('oxford university press'))return 'Oxford University Press';
 if(d==='10.1371'||p.includes('public library of science'))return 'PLOS';
 if(d==='10.1039'||p.includes('royal society of chemistry'))return 'Royal Society of Chemistry';
 return ''
}
function accessInfo(r){
 const b=r.bib||{},external=r.full?.url,open=b.oa||!!r.posted||r.registry==='DataCite'&&r.regType==='arXiv deposit';
 const free=secureCopy(external)||secureCopy(b.free)||(r.posted||r.regType==='arXiv deposit'?doiURL(r.doi):'');
 const label=open?'Open access listed':free?'Free copy listed':b.paid?'Subscription possible':'Access unknown';
 return {label,open,free,source:external?'Article retrieved':b.accessSource||r.registry||'Index'}
}
function accessTag(r){const a=accessInfo(r);return '<span class="readAccess '+(a.open||a.free?'free':'')+'">'+a.label+'</span>'}
function accessDetail(r){
 const a=accessInfo(r),read=r.full?.chunks?.length,person=r.person?' · Matched author '+esc(r.person):'';
 return '<div class="accessLine">'+accessTag(r)+' '+(a.free?link(a.free,'Open copy'):link(doiURL(r.doi),'Check publisher'))+'<div class="caption">'+esc(a.source)+person+(r.family?' · '+esc(r.family):'')+'</div><p>'+(read?'Text supplied by '+esc(r.full.source)+'. Check the version and source passage.':r.reading?'Reading available text. The abstract is used until a passage is verified.':'Only the indexed abstract is used. '+(a.open||a.free?'A free copy may still block automatic reading.':'Try your library or institution. A missing free link does not prove a paywall.')+' You can attach a PDF you may lawfully read.')+'</p></div>'
}
function outsideScope(r,f){
 const a=accessInfo(r);r.family=familyOf(r);r.person=matchedPerson(r,f);
 if(+f.firstYear>r.year||+f.lastYear<r.year)return 'Outside publication years';
 if(f.piName&&!r.person)return 'No matching author in the selected position';
 if(f.imprint&&r.family!==f.imprint&&!(f.imprint==='Springer Nature'&&r.family==='Nature Portfolio'))return 'Publisher differs or could not be established';
 if(f.journalName&&![r.venue,r.bib?.journal].some(j=>(' '+norm(j)+' ').includes(' '+norm(f.journalName)+' ')))return 'Journal differs or could not be established';
 if(f.accessChoice==='free'&&!a.open&&!a.free||f.accessChoice==='open'&&!a.open)return 'Requested access could not be established';
 return ''
}
function scopedJobs(x,jobs,ep,base){
 const f=x.f||{};if(!scopeText(f))return jobs;
 const parts=norm(f.piName?.replace(/^\s*(professor|dr|prof)\.?\s+/i,'')).split(' ').filter(Boolean);
 const names=uniq([parts.at(-1),parts[0]]).filter(s=>s.length>1);
 const authors=names.length?'('+names.map(s=>'AUTH:"'+s+'"').join(' OR ')+')':'';
 const years=f.firstYear||f.lastYear?'PUB_YEAR:['+(f.firstYear||1500)+' TO '+(f.lastYear||2100)+']':'';
 const journal=f.journalName?'JOURNAL:"'+norm(f.journalName)+'"':'';
 const prefixes=families[f.imprint]||[],pub=prefixes.length?'('+prefixes.map(p=>'DOI:'+p+'/*').join(' OR ')+')':'';
 const filters=[authors,years,journal,pub].filter(Boolean);
 const scoped=[];
 const focus=[base,...filters].filter(Boolean).join(' AND ');
 if(focus)scoped.push(ep('Targeted records',focus,'',100),ep('Targeted · latest',focus,'FIRST_PDATE_D desc',75),ep('Targeted · cited',focus,'CITED desc',60));
 if(f.accessChoice&&focus)scoped.push(ep('Targeted · open',focus+' AND OPEN_ACCESS:Y','',55));
 if((pub||journal)&&base)scoped.push(ep('Wider topic · check publisher after lookup',[base,authors,years].filter(Boolean).join(' AND '),'',55));
 if(!x.browse){
  for(const job of jobs){
   const u=new URL(job.url);
   if(u.hostname==='api.openalex.org'){
    if(!x.k||job.name.includes('NeurIPS')||job.name.includes('newest'))continue;
    const vals=[u.searchParams.get('filter'),f.firstYear?'from_publication_date:'+f.firstYear+'-01-01':'',f.lastYear?'to_publication_date:'+f.lastYear+'-12-31':''].filter(Boolean);
    if(vals.length)u.searchParams.set('filter',vals.join(','));
    if(f.piName)u.searchParams.set('search',u.searchParams.get('search')+' '+f.piName);
    scoped.push({...job,url:u.href})
   }else if(job.name.includes('all concepts')&&x.ask.length){
    scoped.push(ep('Question & filters',[u.searchParams.get('query'),...filters].filter(Boolean).join(' AND '),'',65))
   }
  }
 }
 return scoped
}
function scopeStatus(x,rows){
 const text=scopeText(x.f),box=$('matchState'),n=rows.filter(r=>r.focus).length;
 $('fresh').hidden=$('autoRow').hidden=!!text;
 $('compareProof').hidden=!list.length;
 if(text){
  const banner=document.createElement('div');banner.className='scopeLine';
  banner.textContent='Applied filters · '+text;
  if(!n){
   const reason=box.querySelector('strong');
   if(reason)reason.textContent='No close match found with these filters in the records checked.';
   banner.textContent+=' · Try widening the years or checking name variants. Coverage is incomplete.'
  }
  box.prepend(banner)
 }
 if(x.browse){
  const info=box.querySelector('details');if(info)info.innerHTML='<summary>What was checked?</summary>Recent, frequently cited and other indexed records are sampled by author. A listed name may refer to a different researcher. Papers without suitable abstracts or independent metadata checks may be absent.';
  for(const div of box.children)if(div.textContent.startsWith('Topic search ·'))div.textContent='Author search · Newest first by default. Check names and affiliations before attributing work to a lab.'
 }
}

