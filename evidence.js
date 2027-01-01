// Comparisons use exact source sentences. No generated scientific conclusions.
const openCue=/\b(remain(?:s)? (?:largely |poorly |only partially |still )?(?:unclear|unknown|uncertain|unresolved|elusive|poorly understood|incompletely understood|to be (?:determined|established|investigated|explored|elucidated))|open question|not yet (?:clear|known|understood|established)|future (?:work|research|studies|investigations)|further (?:investigation|research|work|studies|experiments) (?:is|are|will be) (?:needed|required|necessary)|has yet to be|cannot rule out|could not determine)\b/i;
const directionCue=/\b(increas(?:e|ed|es)|raises?|raised|enhanc(?:e|ed|es)|promot(?:e|ed|es)|facilitat(?:e|ed|es)|improv(?:e|ed|es)|decreas(?:e|ed|es)|lower(?:s|ed)?|reduc(?:e|ed|es)|suppress(?:ed|es)?|inhibit(?:s|ed)?|prevent(?:s|ed)?|impair(?:s|ed)?)\b/ig;
const contextCue=/\b(low|high|higher|lower|intermediate|early|late|in vitro|in vivo|wild.?type|mutant|adults?|children|male|female|mice|humans?|[0-9]+(?:[.][0-9]+)?(?:\s*[-–]\s*[0-9]+(?:[.][0-9]+)?)?\s*(?:mg|k|mm|m|nm|kg|°c|hours?|days?))\b/ig;
function evidenceLines(r,index,x){
 const out=[],seen=new Set(),q=x.all;
 function include(s,where,body,section,at,anchor){
  if(s.length<28||s.length>690||seen.has(s))return;
  const bag=tokenize(s,false),hits=q.filter(t=>bag.includes(t)),gap=openCue.test(s)||/\b(?:additional|further|future) (?:in vitro |in vivo )?(?:studies|work|experiments|research)\b.{0,115}\b(?:needed|required|would help|necessary)\b|\bit would be (?:highly )?instructive to know whether\b/i.test(s);
  if(q.length&&!hits.length&&!gap)return;
  seen.add(s);
  const back=/\b(previous|previously|prior (?:work|studies)|(?:has|have|had) been (?:shown|reported|observed)|known to|et\s+al|reported that|others have|other studies|earlier studies|it is believed|according to (?!our\b))\b|\b(?:19|20)\d{2}[a-z]?\b|\[\d+(?:[,\s–-]+\d+)*\]/i.test(s);
  const useful=/\b(we (?:found|observed|find|show|report|demonstrate)|results? (?:show|suggest|reveal)|our (?:findings|data)|reentrant|re-entrant|nonmonotonic)\b/i.test(s);
  const rank=4*hits.length+2*Number(useful)+2*Number(body)+Number(cue.test(s))+Number(at>0)-6*Number(back);
  out.push({s,where,body,section,index,anchor,gap,back,hits,rank,bag})
 }
 for(const l of r.lines)if(r.abs.includes(l.text))include(l.text,'Abstract',false,'',l.i);
 for(const [i,c] of (r.full?.chunks||[]).entries()){
  if(/introduction|background|methods|related work|acknowledg|references|literature review/i.test(c.h))continue;
  for(const s of sentences(c.text))if(c.text.includes(s))include(s,r.full.source+' · '+c.h,true,c.h,i,c.anchor)
 }
 return out.sort((a,b)=>b.rank-a.rank)
}
function claimFor(line,keys){
 const s=line.s;
 // Do not treat loss of an effect or a change of regime as the same observation.
 if(/\b(disappear\w*|vanish\w*|abolish\w*|absen\w*|unaffected|unchanged|lost|loss|except|revers\w*|opposing|no longer|fails?|only when|while|did not|ruled out)\b/i.test(s))return;
 if(line.body&&!/\b(we|our|here|this study|these results|these data|this work)\b/i.test(s)&&!/^results?\b/i.test(line.section))return;
 if(line.back||line.gap||/[?]/.test(s)||/\b(not|never|no|lack(?:ed|s)?|non.?significant|failed to|without|neither|didn.t|may|might|could|would|hypothesi[sz]\w*|possibly|potentially|expected|whether|unlike|versus|whereas|although|despite|instead|contrary|few studies|it is proposed)\b/i.test(s))return;
 const here=keys.filter(t=>line.bag.includes(t));
 if(here.length<2)return;
 if(here.includes('llps')&&here.includes('salt')&&/\b(re-?entrant|re-?entrance|non-?monotonic)\b/i.test(s)&&!/^(?:to |the (?:origin|mechanism)|how |understanding|investigating|elucidating)/i.test(s)&&/\b(show|observe|undergo|reveal|report|exhibit|uncover|display|find|identify|demonstrate|noticed|chanced upon|observed|showed|undergoes)\b/i.test(s)){
  return {pair:'salt|llps|pattern',a:'salt',b:'llps',sign:'reentrant',line}
 }
 const verbs=[...s.matchAll(directionCue)];if(verbs.length!==1)return;
 const hit=verbs[0],before=s.slice(0,hit.index).trim(),after=s.slice(hit.index+hit[0].length).trim();
 if(!before||!after||/[;:]/.test(s)||/\b(but|however|depending|rather than|opposite|independent of)\b/i.test(s))return;
 const passive=/^(by|with)\b/i.test(after)&&/\b(was|is|were|are|been|be|being)\s*(?:\w+ly)?$/i.test(before);
 if(!passive&&/^(?:by|with|from|than|in|after|as|of|to|under)\b/i.test(after))return;
 if(!passive&&/ed$/i.test(hit[0])&&/\b(is|are|was|were|be|been)\s*(?:\w+ly)?$/i.test(before))return;
 const left=before.split(/,|\bthat\b/i).at(-1).trim().split(/\s+/).slice(-10).join(' ');
 const right=after.split(/,|\b(?:in|via|through|due to|when|while|because|after|during)\b/i)[0].split(/\s+/).slice(0,9).join(' ');
 if(/\b(reduced|less|fewer|declining|reduction|decreasing|decrease in|loss of|absence of|lack of)\b/i.test(left))return;
 const find=t=>here.filter(w=>tokenize(t,false).includes(w));
 const from=find(passive?right:left),to=find(passive?left:right);
 if(from.length!==1||to.length!==1||from[0]===to[0])return;
 const sign=/^(increas|rais|enhanc|promot|facilitat|improv)/i.test(hit[0])?'positive':'negative';
 return {pair:from[0]+'|'+to[0],a:from[0],b:to[0],sign,line}
}
function compareEvidence(rows,x){
 const concepts=commonConcepts(rows,x);
 const terms=uniq([...x.all,...concepts.filter(g=>!g.isQuery).flatMap(g=>tokenize(g.label))]).filter(t=>t.length>1);
 const all=rows.map((r,i)=>evidenceLines(r,i,x)),pairs=new Map(),gaps=[];
 for(const [index,lines] of all.entries()){
  const gap=lines.filter(z=>z.gap&&!z.back&&(z.hits.length||!x.all.length)&&!/\b(?:resolved|we address|we answer|we therefore|to address this)\b/i.test(z.s)).sort((a,b)=>Number(/further|future|additional|still unclear/i.test(b.s))-Number(/further|future|additional|still unclear/i.test(a.s))||b.rank-a.rank)[0];if(gap)gaps.push(gap);
  if(isReviewRow(rows[index]))continue;
  for(const line of lines){
   const c=claimFor(line,x.all)||claimFor(line,terms);
   if(!c||studyQual.test(line.s)||x.all.length&&![c.a,c.b].some(w=>x.all.includes(w)))continue;
   if(!pairs.has(c.pair))pairs.set(c.pair,[]);
   const group=pairs.get(c.pair);
   if(!group.some(z=>z.line.index===line.index&&z.sign===c.sign))group.push(c)
  }
 }
 const agreements=[],conflicts=[];
 for(const group of pairs.values()){
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
   const a=group[i],b=group[j];if(a.line.index===b.line.index)continue;
   const r=rows[a.line.index],t=rows[b.line.index];
   if((r.doi&&r.doi===t.doi)||packed(r.title)===packed(t.title)||packed(a.line.s)===packed(b.line.s))continue;
   const aNames=a.line.s.match(leaName)||[],bNames=b.line.s.match(leaName)||[];
   if(x.all.includes('lea')&&(!aNames.length||!aNames.some(n=>bNames.includes(n))))continue;
   const flags=c=>uniq((c.line.s.match(contextCue)||[]).map(v=>/^\d/.test(v)?v:norm(v))).sort().join(', ');
   const conditions=[flags(a),flags(b)],different=conditions[0]!==conditions[1];
   const same=a.sign===b.sign;
   (same?agreements:conflicts).push({a,b,different,conditions,rank:a.line.rank+b.line.rank})
  }
 }
 const sort=p=>p.sort((a,b)=>b.rank-a.rank);
 return {all,gaps,agreements:sort(agreements),conflicts:sort(conflicts)}
}
// Descriptions are conditional on the current passages. No DOI or rank overrides.
const studyQual=/\b(may|might|could|appears?|seems?|possible|potentially|suggests?|suggested|likely|hypothesi\w+|putative|predict\w*|propos\w+|consistent with|potential)\b/i;
const studyNegative=/\b(not|no|never|neither|lack\w*|insufficient|fail\w*|unaffected|unchanged|without|didn.t|unable|absent|cannot)\b/i;
const isReviewRow=r=>r.kind==='Review'||/\b(?:this|our) (?:systematic |narrative )?review\b|\bwe review\b/i.test(r.abs);
const phaseText=/\b(?:llps|liquid[\s–-]liquid phase separat\w*|phase separat\w*)\b/i;
const leaName=/\b(?:[A-Za-z]{0,4}LEA\d+[a-z]?|LEA-[A-Z]+)\b/g;
function signalRank(z,x){
 const s=z.s;
 return 5*z.hits.length+3*Number(cue.test(s)||/\b(?:we |found|observed|revealed|formed|undergoes|is driven by|attenuated|promotes|reduced|increased|demonstrated|associated)\b/i.test(s))
  +Number(z.body)+Number(/result/i.test(z.section))+2*Number(x.ask.some(t=>z.hits.includes(t)))
  -2*Number(/^((?:a|the) (?:goal|aim|objective)|to |we (?:aim|test|assess|investigate)|it |this |these )/i.test(s))
  -2*Number(z.gap||studyQual.test(s))-Math.max(0,s.length-180)/105;
}
function mapStudy(r,i,lines,x){
 const clean=lines.filter(z=>!z.back&&!z.gap&&(z.hits.length||!x.all.length)&&!/\?$/.test(z.s)&&!/\b(?:as (?:observed|reported|seen|shown) (?:for|in|by)|other (?:researchers|groups) (?:found|showed))\b/i.test(z.s)).sort((a,b)=>signalRank(b,x)-signalRank(a,x));
 const from=re=>clean.find(z=>re.test(z.s)),where=(...tests)=>clean.find(z=>tests.every(test=>test.test(z.s)));
 const review=isReviewRow(r),phase=x.all.includes('llps'),lea=phase&&x.all.includes('lea')&&x.all.length===2;
 const raw=clean[0]||(!x.all.length?lines.find(z=>!z.back&&!z.gap):null);
 const result=clean.find(z=>(!x.ask.length||x.ask.some(t=>z.hits.includes(t)))&&(!x.topic.length||x.topic.some(t=>z.hits.includes(t)))&&
  (cue.test(z.s)||/\b(observed|found|formed|undergoes|exhibited|demonstrated|reported|reduced|increased|attenuated|was higher|was lower)\b/i.test(z.s))&&!/^(we (?:aim|investigate|tested whether)|to )/i.test(z.s));
 let lead=result||raw,kind=review?'Review':!lead?'Limited':studyQual.test(lead.s)?'Qualified':result?'Result':'Context';
 let system='',method='',summary='',limit='',role='',refs=[],focus='';
 function cite(z){if(z&&!refs.includes(z))refs.push(z);return z}
 function use(z,type,what,take,why){lead=z;kind=type;system=what;summary=take;limit=why;cite(z)}
 if(lea&&review&&from(/LEA proteins.*undergo liquid[– -]liquid phase separation/i)){
  use(from(/LEA proteins.*undergo liquid[– -]liquid phase separation/i),'Review','LEA family','The review connects phase separation to LEA protein structure and function.','Trace any individual protein claim to the original experiment.')
 }
 if(lea&&!review){
  const prediction=where(/LEAPs might participate/i,/forming intracellular proteinaceous condensates/i);
  if(prediction&&/in silico/i.test(r.title))use(prediction,'Model','In silico analysis','The authors propose that some LEA proteins may form intracellular condensates.','This prediction needs direct testing for the individual proteins.');
  const peptide=where(/\bpeptides?\b/i,/\battenuated segregative LLPS\b/i,/\benhancing solution stability in the associative LLPS/i,/\bin vitro\b/i);
  const domain=where(/\bLLPS of \w*LEA\d+\w* is driven by the [\w-]+ domain/i);
  const rna=where(/\bRNA promotes liquid[\s–-]liquid phase separation/i,/\bdehydration in vitro/i,/\b\w*LEA\d+\w*/i);
  const droplets=where(/\bLEA\d+/i,/may have been formed through liquid[\s–-]liquid phase separation/i);
  if(peptide&&!studyNegative.test(peptide.s)&&!studyQual.test(peptide.s)){
   use(peptide,'Modulation','LEA peptides','Peptides attenuated segregative LLPS and improved solution stability in the associative system.','Peptide effects on a mixture cannot establish self-separation of an intact protein.');
   method='In vitro assays';role='peptide'
  }else if(domain&&!studyNegative.test(domain.s)&&!studyQual.test(domain.s.split(/,\s+while\b/i)[0])){
   const [,protein,region]=domain.s.match(/\bLLPS of (\w*LEA\d+\w*) is driven by the ([\w-]+) domain/i);
   use(domain,'Result',protein,'The authors attribute '+protein+' phase separation to the '+region+' domain.','This finding concerns a specific protein and domain. Check the construct controls.');
   const loss=where(/both \w+ domains/i,/did not undergo LLPS|LLPS .*was absent/i);
   const keep=where(/remov\w+ (?:of )?(?:only )?one (?:of two )?\w+ (?:domain|repeat)/i,/still capable of forming condensates|no apparent effect/i);
   if(loss&&keep&&[loss,keep].every(z=>z.s.includes(region))){
    cite(loss);cite(keep);limit='Removing both '+region+' repeats abolished observed LLPS. Removing one retained condensates.'
   }
   const at=where(new RegExp(protein,'i'),/insect cells/i);
   if(at){cite(at);method='Insect cells'}
   role='protein'
  }else if(rna&&!studyNegative.test(rna.s)&&!studyQual.test(rna.s)){
   const protein=rna.s.match(leaName)?.[0];if(protein){
    use(rna,'Result',protein,'RNA promoted '+protein+' phase separation during dehydration in vitro.','Promotion alone cannot establish that RNA is required.');
    method='In vitro · drying';role='protein';
    const minus=where(/absence of RNA/i,/undergoes LLPS/i,/severe dehydration/i,new RegExp(protein,'i'));
    const plus=where(/higher water contents/i,/RNA-free/i,new RegExp(protein,'i'));
    if(minus&&plus){cite(minus);cite(plus);limit='LLPS also occurred without RNA at severe dehydration. RNA shifted onset to higher water content.'}
   }
  }else if(droplets){
   const obs=where(/LEA\d+/,/condensates in dry seeds/i,/hydration/i);
   const dim=where(/homodimers/i,/heterodimers/i,/liquid-like behavior/i,/droplet/i);
   if(obs){
    const protein=obs.s.match(leaName)?.[0]||'LEA';
    use(obs,'Qualified',protein,protein+' condensates in dry seeds varied with hydration.','The authors qualify LLPS as a possible explanation for the observed structures.');
    cite(droplets);method='Dry seeds';role='structures';
    const leaves=where(/tobacco leaves/i,/complementation/i);
    if(dim){cite(dim);system=uniq([protein,...(dim.s.match(leaName)||[])]).join(' · ');summary+=' Selected dimers showed liquid-like droplets.';if(leaves){cite(leaves);method='Seeds · tobacco leaf assay'}}
    const water=where(/water and glycerol/i,/24 h/i,/disappeared in water treated but not glycerol/i);
    if(water&&water.section.includes(protein)){cite(water);summary=protein+' condensates disappeared after 24 h in water and persisted in glycerol.'+(dim?' Selected dimers showed liquid-like droplets.':'')}
   }
  }
 }
 if(!lead){kind=review?'Review':'Limited';summary='No suitable passage found in the text checked.'}
 if(lead&&!summary){
  cite(lead);
  if(!review&&studyNegative.test(lead.s))kind='Qualified';
  if(!review&&/\b(?:simulations?|simulated|predicted|computational|in silico)\b/i.test(lead.s))kind='Model';
  if(!review&&phase&&!phaseText.test(lead.s)&&/condensate|droplet/i.test(lead.s)){
   limit='Droplets or condensates alone cannot establish LLPS.';if(kind==='Result')kind='Qualified'
  }
  if(!review&&lea&&/peptides?/i.test(lead.s)){kind='Modulation';limit='Check whether the authors tested a peptide or an intact protein.'}
  const names=lea?(lead.s.match(leaName)||[]):[];
  if(names.length)system=uniq(names).slice(0,3).join(' · ');
  const context=lead.s.match(/\b(?:in vitro|in vivo|in silico|cell culture|mice|mouse|human participants|patients|seedlings|dry seeds|insect cells|tobacco leaves|yeast|Arabidopsis|Drosophila|E\. coli|simulation[s]?|molecular dynamics|cohort|field trials?|randomized trial|meta-analysis|confocal microscopy|spectroscopy)\b/ig);
  method=context?uniq(context).slice(0,2).join(' · '):'';
  if(!method&&!review){
   const setup=clean.find(z=>/\b(?:we (?:used|performed|conducted|measured)|assay|using|we studied)\b/i.test(z.s)&&/\b(in vitro|in vivo|microscopy|sequencing|simulation[s]?|spectroscopy|cohort|mouse|mice)\b/i.test(z.s));
   if(setup){cite(setup);method=setup.s.match(/\b(in vitro|in vivo|microscopy|sequencing|simulation[s]?|spectroscopy|cohort|mouse|mice)\b/i)[0]+' mentioned'}
  }
 }
 const cautions={Review:'Check the cited primary studies. Reviews may cover the same data.',Qualified:'Read the exact qualifier and examine the controls.',Result:'Check the conditions and comparator before generalizing.',Context:'A direct result addressing the question was unclear.',Model:'Check whether the authors independently tested the prediction.',Limited:'Open the original paper to verify the outcome.'};
 if(lead&&!review&&!limit&&kind!=='Model'){
  const cues=[
   [/\b(theorem|lemma|conjecture|we prove|we disprove|upper bound|lower bound)\b/i,'Theory','Check assumptions, parameter ranges and the proof.'],
   [/\b(in vitro|cell-free|purified)\b/i,'In vitro','Check whether the same relationship holds in cells.'],
   [/\b(correlat\w+|associat(?:ed|ion)|observational)\b/i,'Association','Check for confounders before inferring a causal effect.'],
   [/\b(benchmark|dataset|test set)\b/i,'Benchmark','Check the baseline and whether the test data were independent.'],
   [/\b(confidence interval|odds ratio|hazard ratio)\b/i,'Estimate','Compare effect sizes, uncertainty and population definitions.']
  ];
  const evidence=cues.find(([re])=>re.test(lead.s));
  if(evidence){method=method||evidence[1];limit=evidence[2]}
 }
 limit=limit||cautions[kind]||'Check the experimental system.';
 if(lead&&!summary)summary='“'+lead.s+'”';
 const boundary=lines.find(z=>z!==lead&&!z.back&&z.hits.length&&/\b(?:limitation|limited by|cannot (?:rule out|exclude|infer|determine)|may not|does not establish|uncertain whether|should be interpreted)\b/i.test(z.s));
 if(boundary)cite(boundary);
 return {r,i,kind,system,method,lead,refs,summary,limit,role,review,boundary}
}
function studyDigest(studies,report){
 const named=studies.filter(v=>v.role==='protein'),maybe=studies.filter(v=>v.role==='structures'),fragments=studies.filter(v=>v.role==='peptide');
 const refs=a=>a.map(v=>'#'+(v.i+1)).join(', ');
 if(named.length){
  const items=named.map(v=>v.system+' (#'+(v.i+1)+')');
  return ['LLPS was reported for '+items.join(' and ')+'.',
   [maybe.length?'The plant study ('+refs(maybe)+') presents LLPS as a possible explanation for the observed structures.':'',fragments.length?'The peptide study ('+refs(fragments)+') addresses how LLPS changes in mixtures.':'','These findings cannot be extended to all LEA proteins.'].filter(Boolean).join(' ')]
 }
 const direct=studies.filter(v=>v.kind==='Result'),qualified=studies.filter(v=>v.kind==='Qualified');
 const best=report?.conflicts[0]||report?.agreements[0];
 if(best){
  const {a,b,different}=best;
  const label=t=>({salt:'salt',llps:'phase separation',rna:'RNA',idp:'disordered proteins',dna:'DNA'}[t]||t);
  const dir=a.sign!==b.sign?'opposite directions':a.sign==='reentrant'?'a reentrant pattern':a.sign==='positive'?'an increase or promotion':'a decrease or inhibition';
  return ['Papers #'+(studies[a.line.index].i+1)+' and #'+(studies[b.line.index].i+1)+' describe '+dir+' for '+label(a.a)+' and '+label(a.b)+'.',
   (different?'The passages mention different conditions. ':'')+'Check the paired passages below for differences in systems, methods and endpoints. A wording match alone cannot establish agreement or contradiction.']
 }
 const first=direct[0]||qualified[0]||studies.find(v=>v.lead&&!v.review);
 const top=first&&first.summary.length<285?first.summary+' #'+(first.i+1):direct.length?'Start with the reported results in '+refs(direct)+'.':'Direct evidence is difficult to establish from these passages.';
 return [top, [qualified.length?'Read the qualifiers in '+refs(qualified)+'.':'',studies.some(v=>v.review)?'Reviews provide context and may repeat primary findings.':'','Compare methods and conditions before combining results.'].filter(Boolean).join(' ')]
}


let proofState=null;
function updateProofStatus(){
 if(!proofState||!$('proofRefresh'))return;
 const {rows,version}=proofState,n=rows.filter(r=>r.full).length;
 $('proofRefresh').textContent=version!==n?'Update with new text ↻':'Refresh evidence ↻';
 $('proofProgress').textContent=rows.some(r=>r.reading)?'Checking articles…':version!==n?'More text is ready.':'';
}
function comparisonView(max=10,chosen){
 if(!db||!list.length)return;
 const options=list.slice(0,10),rows=chosen||options.slice(0,max),x=db.x;
 if(!rows.length)return;
 const ids=rows.map(r=>options.indexOf(r)),papers=rows.map(r=>r.full?.chunks?.length?{...r,full:{...r.full,chunks:[...r.full.chunks,...(r.full.chunks.figures||[])]}}:r);
 const {all,gaps,agreements,conflicts}=compareEvidence(papers,x);
 const studies=papers.map((r,i)=>mapStudy(r,ids[i],all[i],x)),[headline,deck]=studyDigest(studies,{agreements,conflicts});
 const labels={salt:'Salt / ionic strength',llps:'phase separation',lea:'LEA proteins',idp:'disordered proteins / regions'};
 const label=t=>esc(labels[t]||t);
 const tally=(n,l)=>n+' '+l+(n===1?'':'s');
 const citation=(z,name='')=>{
  const r=papers[z.index],url=z.body&&r.full.url?r.full.url+(z.anchor&&/^[a-z0-9._-]+$/i.test(z.anchor)?'#'+z.anchor:''):'';
  return '<div class="proof"><b>'+esc(name||('#'+(ids[z.index]+1)+' · '+r.author+' ('+r.year+')'))+'</b> · '+link(doiURL(r.doi),'DOI')+'<div class="caption">'+esc(z.where)+' · '+esc(r.kind)+(url?' · '+link(url,'Article'):'')+'</div><p>“'+esc(z.s)+'”</p></div>'
 };
 const describe=c=>c.sign==='reentrant'?'reentrant pattern':c.sign==='positive'?'increase or promotion':'decrease or inhibition';
 function showPairs(items,none){
  if(!items.length)return '<p>'+none+'</p>';
  return items.map(({a,b,different,conditions})=>'<div class="studyPair"><b>'+label(a.a)+' → '+label(a.b)+' · '+describe(a)+(b.sign!==a.sign?' vs. '+describe(b):'')+'</b><p class="caption">'+(different?'Different condition terms · '+esc(conditions.map(t=>t||'unspecified').join(' / '))+'. Compare systems and endpoints.':'Check that the systems, methods and conditions are comparable.')+'</p><div class="proofPair">'+citation(a.line)+citation(b.line)+'</div></div>').join('')
 }
 const count=rows.filter(r=>r.full?.chunks?.length).length;
 const blocks=[['Result','Reported result'],['Qualified','Qualified or mixed'],['Modulation','Modulation'],['Model','Model'],['Review','Review'],['Context','Context'],['Limited','Limited text']];
 const mark=v=>'<span class="evType ev'+v.kind+'">'+esc(blocks.find(b=>b[0]===v.kind)[1])+'</span>';
 const chart=blocks.map(([k,l])=>{
  const group=studies.filter(v=>v.kind===k);
  return group.length?'<div class="evGroup"><span class="evDot ev'+k+'"></span>'+l+' <b>'+group.length+'</b></div>':''
 }).join('');
 const rowsHtml=studies.map(v=>{
  const {r,i,lead}=v,where=!lead?'No passage':v.refs.some(l=>l.body)&&v.refs.some(l=>!l.body)?'Abstract + article':lead.body?'Article passage':'Abstract passage';
  return '<div class="evRow"><div class="evPaper"><button class="link" data-inspect="'+i+'">#'+(i+1)+' · '+esc(r.author)+' '+r.year+' ↗</button><small>'+esc(r.kind)+' · '+(r.full?'Article checked':'Abstract only')+'</small>'+mark(v)+'</div>'+
  '<div class="evSetup"><b>'+esc(v.system||v.method||(v.review?'Literature review':'Setting unclear'))+'</b>'+(v.system&&v.method?'<small>'+esc(v.method)+'</small>':'')+'</div>'+
  '<div class="evFinding">'+esc(v.summary)+'</div><div class="evLimit">'+esc(v.limit)+'</div>'+
  '<details class="evSource"><summary>Evidence #'+(i+1)+' · '+where+(v.boundary?' · caveat available':'')+'</summary>'+
  '<strong>'+esc(r.title)+'</strong> '+accessTag(r)+' '+link(doiURL(r.doi),'Original')+
  (v.refs.length?v.refs.map((l,j)=>citation(l,l===v.boundary?'Caution in the text':j?'Supporting context':'Selected passage')).join(''):'<p>No qualifying source passage found.</p>')+'</details></div>'
 }).join('');
 const toggle=(name,n,content)=>'<details class="evFold"><summary>'+name+' <span>'+n+'</span></summary>'+content+'</details>';
 const buttons=options.map((r,i)=>'<button data-pick="'+i+'" aria-pressed="'+ids.includes(i)+'" title="'+esc(r.title)+'" aria-label="Include paper '+(i+1)+'">#'+(i+1)+'</button>').join('');
 const makeLinks=arr=>arr.map(o=>'#'+(ids[o.index]+1)).join(', ');
 const gapText=gaps.length?'Authors flag questions in '+makeLinks(gaps)+'. Check whether the paper or later studies answered them.':'No explicit, relevant question was identified in the available passages.';
 const pairNote='A shared direction can reflect different systems. Differences in dose, timing or endpoint can produce opposing statements without a contradiction.';
 const how='<p>Each row uses the selected papers’ indexed abstracts and any retrieved article passages or attached PDFs. The source drawer shows the text behind that row. Settings are extracted from wording. A setting can describe only part of a study.</p><p>Search Guru uses sentence matching and conservative rules. It quotes a passage or provides a short paraphrase for recognized LEA findings. Categories describe wording, not study quality. Reviews are excluded from direction counts. A pair requires a shared factor and outcome with explicit direction words or a shared reentrant pattern. The rules can miss negation, citations, and differences between experiments.</p><p>'+pairNote+' The absence of a match cannot establish consensus or a research gap.</p>';
 proofState={rows,version:count};
 pop('<div class="evWrap"><div class="kicker">Paper comparison · '+tally(rows.length,'paper')+'</div><h2>'+esc(shortQuery(x))+'</h2>'+
  '<div class="evPicker"><span>Include</span>'+buttons+'<button class="link" id="allProof">All</button></div>'+
  '<div class="evBrief"><div class="kicker">At a glance</div><h3>'+esc(headline)+'</h3><p>'+esc(deck)+'</p><div class="evLegend">'+chart+'</div></div>'+
  '<div class="evMeta"><span>'+tally(rows.filter(r=>r.abs).length,'abstract')+' · '+tally(count,'article text')+'</span><span id="proofProgress" role="status"></span><button class="link" id="proofRefresh">Refresh evidence ↻</button></div>'+
  '<div class="evFindings">'+toggle('Same direction',tally(agreements.length,'pair'),'<p>'+pairNote+'</p>'+showPairs(agreements,'No clear same-direction pair found.'))+
  toggle('Opposing directions',tally(conflicts.length,'pair'),'<p>'+pairNote+'</p>'+showPairs(conflicts,'No contrasting pair found. This cannot establish consensus.'))+
  toggle('Questions raised',tally(gaps.length,'paper'),'<p>'+gapText+'</p>'+gaps.map(z=>citation(z)).join(''))+'</div>'+
  '<div class="evTable"><div class="evHead"><span>Study & source</span><span>System / method</span><span>Key observation</span><span>What to check</span></div>'+rowsHtml+'</div>'+
  '<details class="evHelp"><summary>How to interpret this comparison</summary>'+how+'</details></div>');
 const modal=$('modal');
 if(!modal.classList.contains('compareMode'))modal.addEventListener('close',()=>{modal.classList.remove('compareMode');proofState=null},{once:true});
 modal.classList.add('compareMode');updateProofStatus();
 $('allProof').onclick=()=>comparisonView();
 $('proofRefresh').onclick=()=>comparisonView(10,rows);
 $('body').querySelectorAll('[data-pick]').forEach(b=>{
  const i=Number(b.dataset.pick);
  b.disabled=rows.length===1&&ids.includes(i);
  b.onclick=()=>{comparisonView(10,options.filter((r,j)=>ids.includes(j)!==(i===j)));$('body').querySelector('[data-pick="'+i+'"]')?.focus()}
 });
 $('body').querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>{close();const r=options[+b.dataset.inspect];section='Read';detail(r,true)})
}
$('compareProof').onclick=()=>comparisonView();

