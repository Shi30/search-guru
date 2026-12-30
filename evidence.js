// Comparisons use exact source sentences. No generated scientific conclusions.
const openCue=/\b(remain(?:s)? (?:largely |poorly |only partially |still )?(?:unclear|unknown|uncertain|unresolved|elusive|poorly understood|incompletely understood|to be (?:determined|established|investigated|explored|elucidated))|open question|not yet (?:clear|known|understood|established)|future (?:work|research|studies|investigations)|further (?:investigation|research|work|studies|experiments) (?:is|are|will be) (?:needed|required|necessary)|has yet to be|cannot rule out|could not determine)\b/i;
const directionCue=/\b(increas(?:e|ed|es)|raises?|raised|enhanc(?:e|ed|es)|promot(?:e|ed|es)|facilitat(?:e|ed|es)|improv(?:e|ed|es)|decreas(?:e|ed|es)|lower(?:s|ed)?|reduc(?:e|ed|es)|suppress(?:ed|es)?|inhibit(?:s|ed)?|prevent(?:s|ed)?|impair(?:s|ed)?)\b/ig;
const contextCue=/\b(low|high|higher|lower|intermediate|early|late|in vitro|in vivo|wild.?type|mutant|adults?|children|male|female|mice|humans?|[0-9]+(?:[.][0-9]+)?(?:\s*[-–]\s*[0-9]+(?:[.][0-9]+)?)?\s*(?:mg|k|mm|m|nm|kg|°c|hours?|days?))\b/ig;
function evidenceLines(r,index,x){
 const out=[],seen=new Set(),q=x.all;
 function include(s,where,body,section,at){
  if(s.length<28||s.length>690||seen.has(s))return;
  const bag=tokenize(s,false),hits=q.filter(t=>bag.includes(t)),gap=openCue.test(s);
  if(q.length&&!hits.length&&!gap)return;
  seen.add(s);
  const back=/\b(previous|previously|prior (?:work|studies)|(?:has|have|had) been (?:shown|reported|observed)|known to|et\s+al|reported that|others have|other studies|earlier studies|it is believed|according to (?!our\b))\b|\b(?:19|20)\d{2}[a-z]?\b|\[\d+(?:[,\s–-]+\d+)*\]/i.test(s);
  const useful=/\b(we (?:found|observed|find|show|report|demonstrate)|results? (?:show|suggest|reveal)|our (?:findings|data)|reentrant|re-entrant|nonmonotonic)\b/i.test(s);
  const rank=4*hits.length+2*Number(useful)+2*Number(body)+Number(cue.test(s))+Number(at>0)-6*Number(back);
  out.push({s,where,body,section,index,gap,back,hits,rank,bag})
 }
 for(const l of r.lines)if(r.abs.includes(l.text))include(l.text,'Abstract',false,'',l.i);
 for(const [i,c] of (r.full?.chunks||[]).entries()){
  if(/introduction|background|methods|related work|acknowledg|references|literature review/i.test(c.h))continue;
  for(const s of sentences(c.text))if(c.text.includes(s))include(s,r.full.source+' · '+c.h,true,c.h,i)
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
 for(const lines of all){
  const gap=lines.find(z=>z.gap&&!z.back&&(z.hits.length||!x.all.length));if(gap)gaps.push(gap);
  for(const line of lines){
   const c=claimFor(line,x.all)||claimFor(line,terms);
   if(!c||x.all.length&&![c.a,c.b].some(w=>x.all.includes(w)))continue;
   if(!pairs.has(c.pair))pairs.set(c.pair,[]);
   const group=pairs.get(c.pair);
   if(!group.some(z=>z.line.index===line.index&&z.sign===c.sign))group.push(c)
  }
 }
 const agreements=[],conflicts=[];
 for(const group of pairs.values()){
  for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
   const a=group[i],b=group[j];if(a.line.index===b.line.index)continue;
   const flags=c=>uniq((c.line.s.match(contextCue)||[]).map(v=>/^\d/.test(v)?v:norm(v))).sort().join(', ');
   const conditions=[flags(a),flags(b)],different=conditions[0]!==conditions[1];
   const same=a.sign===b.sign;
   (same?agreements:conflicts).push({a,b,different,conditions,rank:a.line.rank+b.line.rank})
  }
 }
 const sort=p=>p.sort((a,b)=>b.rank-a.rank);
 return {all,gaps,agreements:sort(agreements),conflicts:sort(conflicts)}
}
function comparisonView(){
 if(!db||!list.length)return;
 const rows=list.slice(0,10),x=db.x,{all,gaps,agreements,conflicts}=compareEvidence(rows,x);
 const labels={salt:'salt / ionic strength',llps:'phase separation',idp:'disordered proteins / regions'};
 const label=t=>esc(labels[t]||t);
 const citation=z=>{
  const r=rows[z.index];
  return '<div class="proof"><button class="link" data-inspect="'+z.index+'">#'+(z.index+1)+' · '+esc(r.author)+' ('+r.year+') ↗</button> · '+link(doiURL(r.doi),'DOI')+'<div class="caption">'+esc(z.where)+' · '+esc(r.kind)+(z.body&&r.full.url?' · '+link(r.full.url,'Article'):'')+'</div><p>“'+esc(z.s)+'”</p></div>'
 };
 const relation=c=>label(c.a)+' → '+label(c.b);
 const describe=c=>c.sign==='reentrant'?'reentrant pattern':c.sign==='positive'?'increase or promotion':'decrease or inhibition';
 function showPairs(items,none){
  if(!items.length)return '<p>'+none+'</p>';
  return items.map(({a,b,different,conditions})=>'<div class="studyPair"><b>'+relation(a)+' · '+describe(a)+(b.sign!==a.sign?' vs. '+describe(b):'')+'</b><p class="caption">'+(different?'Different condition terms · '+esc(conditions.map(t=>t||'unspecified').join(' / '))+'. Compare the systems before interpreting this pair.':'Check that the systems, methods and conditions are comparable.')+'</p><div class="proofPair">'+citation(a.line)+citation(b.line)+'</div></div>').join('')
 }
 const count=rows.filter(r=>r.full?.chunks?.length).length,busy=rows.some(r=>r.reading);
 const title=shortQuery(x),tally=(n,label)=>n+' '+label+(n===1?'':'s');
 pop('<div class="kicker">Evidence comparison · '+tally(rows.length,'paper')+'</div><h2>'+esc(title)+'</h2><p>Checked '+tally(rows.length,'abstract')+' and '+tally(count,'accessible article text')+'. '+(busy?'More articles are loading. ':'')+'<button class="link" id="refreshProof">Refresh evidence ↻</button></p><p>These are leads for reading. A rule checks shared terms and explicit direction words in a sentence. It can misread context, miss negation or confuse a cited result with a new finding. Shared terms alone do not count as agreement.</p>'+
 '<div class="proofBlocks"><details open><summary>Possible agreement · '+tally(agreements.length,'pair')+'</summary>'+showPairs(agreements,'No comparable same-direction claims were detected. The papers may still agree.')+'</details><details open><summary>Possible contradictions · '+tally(conflicts.length,'pair')+'</summary><p>Opposing directions can result from different samples, doses or endpoints. These pairs need human review.</p>'+showPairs(conflicts,'No opposing directions detected in comparable wording. This cannot establish consensus.')+'</details><details open><summary>Open questions authors mention · '+tally(gaps.length,'paper')+'</summary><p>A gap named by an author may motivate the study, be resolved later in that paper, or be answered elsewhere.</p>'+(gaps.length?gaps.map(citation).join(''):'<p>No explicit open-question wording found for this search in the text checked.</p>')+'</details><details><summary>Evidence by paper · '+rows.length+'</summary>'+rows.map((r,i)=>{
  const lines=all[i],z=lines.find(l=>l.body&&!l.back&&!l.gap)||lines.find(l=>!l.back&&!l.gap)||lines[0];
  return '<div class="byPaper"><strong>#'+(i+1)+' '+esc(r.title)+'</strong> '+accessTag(r)+(z?citation(z):'<p>No matching passage. '+link(doiURL(r.doi),'Check original')+'</p>')+'</div>'
 }).join('')+'</details></div>');
 $('modal').classList.add('compareMode');
 $('modal').addEventListener('close',()=>$('modal').classList.remove('compareMode'),{once:true});
 $('refreshProof').onclick=comparisonView;
 $('body').querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>{close();const r=rows[+b.dataset.inspect];section='Read';detail(r,true)})
}
$('compareProof').onclick=comparisonView;

