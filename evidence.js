// Comparisons use exact source sentences. No generated scientific conclusions.
const openCue=/\b(remain(?:s)? (?:largely |poorly |only partially |still )?(?:unclear|unknown|uncertain|unresolved|elusive|poorly understood|incompletely understood|to be (?:determined|established|investigated|explored|elucidated))|open question|not yet (?:clear|known|understood|established)|future (?:work|research|studies|investigations)|further (?:investigation|research|work|studies|experiments) (?:is|are|will be) (?:needed|required|necessary)|has yet to be|cannot rule out|could not determine)\b/i;
const directionCue=/\b(increas(?:e|ed|es)|raises?|raised|enhanc(?:e|ed|es)|promot(?:e|ed|es)|facilitat(?:e|ed|es)|improv(?:e|ed|es)|decreas(?:e|ed|es)|lower(?:s|ed)?|reduc(?:e|ed|es)|suppress(?:ed|es)?|inhibit(?:s|ed)?|prevent(?:s|ed)?|impair(?:s|ed)?)\b/ig;
const contextCue=/\b(low|high|higher|lower|intermediate|early|late|in vitro|in vivo|wild.?type|mutant|adults?|children|male|female|mice|humans?|[0-9]+(?:[.][0-9]+)?(?:\s*[-–]\s*[0-9]+(?:[.][0-9]+)?)?\s*(?:mg|k|mm|m|nm|kg|°c|hours?|days?))\b/ig;
function evidenceLines(r,index,x){
 const out=[],seen=new Set(),q=x.all,abbreviations=[];
 // An acronym can stand for a query phrase only when defined by this paper.
 for(const m of r.abs.matchAll(/\(([A-Z]{2,6})\)/g)){
  const words=r.abs.slice(0,m.index).trim().split(/[^\p{L}\d]+/u).slice(-m[1].length);
  if(words.map(w=>w[0]).join('').toUpperCase()!==m[1])continue;
  const meanings=tokenize(words.join(' '),false).filter(t=>q.includes(t));
  if(meanings.length)abbreviations.push([new RegExp('\\b'+m[1]+'\\b'),meanings])
 }
 function include(s,where,body,section,at,anchor){
  if(s.length<28||s.length>1750||seen.has(s))return;
  const bag=uniq([...tokenize(s,false),...abbreviations.flatMap(([re,terms])=>re.test(s)?terms:[])]),hits=q.filter(t=>bag.includes(t)),gap=openCue.test(s)||/\b(?:additional|further|future) (?:in vitro |in vivo )?(?:studies|work|experiments|research)\b.{0,115}\b(?:needed|required|would help|necessary)\b|\bit would be (?:highly )?instructive to know whether\b/i.test(s);
  if(q.length&&!hits.length&&!gap)return;
  seen.add(s);
  const back=/\b(previous|previously|prior (?:work|studies)|(?:has|have|had) been (?:shown|reported|observed)|known to|et\s+al|reported that|others have|other studies|earlier studies|it is believed|according to (?!our\b))\b|\b(?:19|20)\d{2}[a-z]?\b|\[\d+(?:[,\s–-]+\d+)*\]/i.test(s);
  const useful=/\b(we (?:found|observed|find|show|report|demonstrate)|results? (?:show|suggest|reveal)|our (?:findings|data))\b/i.test(s);
  const rank=4*hits.length+2*Number(useful)+2*Number(body)+Number(cue.test(s))+Number(at>0)-6*Number(back);
  out.push({s,where,body,section,index,anchor,gap,back,hits,rank,bag})
 }
 for(const l of r.lines)if(r.abs.includes(l.text))include(l.text,'Abstract',false,'',l.i);
 const statement=out.slice();
 for(const l of statement){
  const next=r.lines.find(a=>a.i===r.lines.find(b=>b.text===l.s)?.i+1);
  if(next&&r.abs.includes(next.text)&&/^(?:this |however|by contrast|in contrast|whereas|conversely|compared|the control|these results)/i.test(next.text)&&/\b(?:control|compared|significantly|whereas|however|contrary|difference|contrast)\b/i.test(next.text)){
   l.adjacent={...l,s:next.text,where:'Abstract · next sentence',hits:[],bag:[]}
  }
 }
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
 const verbs=[...s.matchAll(directionCue)];if(verbs.length!==1)return;
 const hit=verbs[0],before=s.slice(0,hit.index).trim(),after=s.slice(hit.index+hit[0].length).trim();
 if(!before||!after||/\b(?:compared|suggest\w*|versus|associated|correlat\w*|proposed|can|potential|less|greater|against|between|although|compared|more|little|tended|as observed|no longer|non.?monotonic|re.?entrant)\b/i.test(s)||/\b(?:compared|suggest\w*|versus|associated|correlat\w*|proposed|can|potential|less|greater|against|between|although|compared|more|little|tended|as observed|no longer|non.?monotonic|re.?entrant)\b/i.test(s)||/[;:]/.test(s)||/\b(but|however|depending|rather than|opposite|independent of)\b/i.test(s))return;
 const passive=/^(by|with)\b/i.test(after)&&/\b(was|is|were|are|been|be|being)\s*(?:\w+ly)?$/i.test(before);
 if(!passive&&/^(?:by|with|from|than|in|after|as|of|to|under)\b/i.test(after))return;
 if(!passive&&/ed$/i.test(hit[0])&&/\b(is|are|was|were|be|been)\s*(?:\w+ly)?$/i.test(before))return;
 const left=before.split(/,|\bthat\b/i).at(-1).trim().split(/\s+/).slice(-10).join(' ');
 const right=after.split(/,|\b(?:in|via|through|due to|when|while|because|after|during)\b/i)[0].split(/\s+/).slice(0,9).join(' ');
 if(/\b(reduced|less|fewer|declining|reduction|decreasing|decrease in|loss of|absence of|lack of)\b/i.test(left))return;
 const find=t=>here.filter(w=>tokenize(t,false).includes(w));
 const from=find(passive?right:left),to=find(passive?left:right);
 if(/\b(?:and|or|but|which|whose|that)\b/i.test(left+' '+right))return;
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
   const c=claimFor(line,x.all.length>1?x.all:terms);
   if(!c||studyQual.test(line.s)||evModel.test(line.s)||evTheory.test(line.s)||x.all.length&&![c.a,c.b].some(w=>x.all.includes(w)))continue;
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
   const flags=c=>uniq((c.line.s.match(contextCue)||[]).map(v=>/^\d/.test(v)?v:norm(v))).sort().join(', ');
   const conditions=[flags(a),flags(b)],different=conditions[0]!==conditions[1];
   const same=a.sign===b.sign;
   (same?agreements:conflicts).push({a,b,different,conditions,rank:a.line.rank+b.line.rank})
  }
 }
 const sort=p=>p.sort((a,b)=>b.rank-a.rank);
 return {all,gaps,agreements:sort(agreements),conflicts:sort(conflicts)}
}
// Descriptions are conditional on exact source passages, independent of the subject.
const studyQual=/\b(may|might|could|appear(?:s|ed)? to|seems?|possible|possibly|potentially|suggests?|suggested|likely|hypothesi\w+|putative|predict\w*|propos\w+|consistent with|potential|uncertain|tend(?:s|ed)? to|presumably|can be explained)\b/i;
const studyNegative=/\b(not|no|never|little (?:effect|impact|change)|negligible|neither|lack\w*|insufficient|fail\w*|unaffected|unchanged|without|didn.t|unable|absent|cannot|non.?significant|little evidence|limited evidence|mixed effects|only if|however|whereas|although|despite|but)\b/i;
const isReviewRow=r=>r.kind==='Review'||/\b(?:this|our) (?:systematic |narrative |scoping )?review\b|\bwe (?:have )?review(?:ed)?\b|systematic review and meta.analysis/i.test(r.abs);
const evTheory=/\b(theorem|lemma|conjecture|we (?:dis)?prove|tight bounds?|we derive|upper bound|lower bound|for (?:any|every) graph|any graph of|we (?:also )?show that any|we give an? .*algorithm|polynomial.time|if and only if|for every (?:graph|integer)|we give (?:a|an) (?:new )?(?:bound|proof))\b/i;
const evModel=/\b(simulations?|simulated|numerical model|model(?:s|ling|ing)? (?:indicate|prediction|show|suggest|run)\w*|first.principles calculation|computational model|in silico|simulating|model predictions?)\b/i;
const evFinding=/\b(?:we (?:find|found|observed|show|demonstrate|report|identify|establish|obtain|prove|disprove|derive)|results? (?:show|demonstrate|indicate|reveal)|observed (?!by)|found that|produced|boosted|enhances?|exhibit(?:s|ed)?|had little effect|led to|demonstrated|revealed|increased|improved|decreased|reduced|retained|significantly|associated with|correlated with|outperform\w*|exceeded|was (?:higher|lower|greater|smaller)|is driven by|led to|formed|undergoes|promotes|attenuated|inhibited|had no|no effect|did not)\b/i;
const evIntent=/^(?:in this (?:paper|work|study),? )?(?:to |(?:our |the )?(?:aim|purpose|goal|objective|motivation)|(?:here,? )?we (?:aim|sought|tested whether|examine|investigate|assess|explore|asked whether|evaluate|focus|study|consider)\w*\b)/i;
const evWeak=/\b(?:has been demonstrated|researchers have|has been reported|have been shown|is well known|promising approach|can be further|further work|prior work|recent studies|previous studies|was designed to|is defined|is the process|were investigated|extrapolat\w*|upcoming|we expect|we conduct|we review|we investigate|we describe|we introduce)\b/i;
const evMeasures=/\b\d+(?:\.\d+)?\s*(?:%|°[CK]|hours?|h|days?|weeks?|years?|mM|nm|mg|kg|fold|times)\b|(?:\d+%)|(?:[≤≥<>±=]\s*\d)/i;
function signalRank(z,x){
 const s=z.s,terms=x.ask.length?x.ask:x.topic;
 const measure=evMeasures.test(s),outcome=evFinding.test(s)||evTheory.test(s)||evModel.test(s);
 const ratio=coverage(terms,new Set(z.bag)),joint=x.ask.length&&x.topic.some(t=>z.hits.includes(t))&&ratio;
 return 8*ratio+1.25*z.hits.length+6*Number(outcome)+Number(cue.test(s))+3*Number(measure)
  +1.8*Number(z.body&&/results?|findings|discussion|conclusion/i.test(z.section))+1.6*Number(!!joint)
  -8*Number(evWeak.test(s))-3*Number(/^(?:it |this |these |they |such )/i.test(s)&&!outcome)
  -Math.max(0,s.length-240)/150;
}
function mapStudy(r,i,lines,x){
 const review=isReviewRow(r);
 const clean=lines.filter(z=>!z.back&&!z.gap&&(z.hits.length||!x.all.length)&&!/\?$/.test(z.s)&&!/\b(?:as (?:observed|reported|seen|shown) (?:for|in|by)|other (?:researchers|groups) (?:found|showed))\b/i.test(z.s)&&(!evIntent.test(z.s)||/\b(?:and (?:found|showed|observed)|results? showed)\b/i.test(z.s))).sort((a,b)=>signalRank(b,x)-signalRank(a,x));
 const relevant=z=>!x.all.length||(!x.ask.length?z.hits.length>=Math.ceil(x.all.length*.5):x.ask.some(t=>z.hits.includes(t)));
 const direct=z=>!evWeak.test(z.s)&&relevant(z)&&(evFinding.test(z.s)||evTheory.test(z.s)||evModel.test(z.s)||/\b(?:does not|did not|no significant|little effect|no evidence|negligible|was not|could not|no difference|may have been)\b/i.test(z.s));
 const result=clean.find(direct);
 const lead=review?clean.find(z=>/\b(?:review(?:ed)?|summari[sz]e|provide a detailed summary)\b/i.test(z.s))||clean[0]:result||clean.find(relevant)||clean[0],s=lead?.s||'';
 const qualified=studyQual.test(s)||studyNegative.test(s);
 const missing=x.all.filter(t=>!lead?.hits.includes(t));
 let kind=review?'Review':!lead?'Limited':!result?'Context':evTheory.test(s)?'Theory':evModel.test(s)?'Model':qualified?'Qualified':'Result';
 const refs=lead?[lead]:[];
 const places=/\b(?:in vitro|in vivo|in silico|cell culture|mice|mouse|human participants|patients|seedlings|yeast|field trials?|field experiments?|field studies|randomized (?:controlled )?trial|meta.analysis|confocal microscopy|spectroscopy|observations?|simulations?|molecular dynamics|cohort|numerical analysis|laboratory experiment|longitudinal study|cross.sectional study|survey|experiment [0-9]+|proof|theorem|dataset|benchmark)\b/ig;
 let method=uniq(s.match(places)||[]).slice(0,2).join(' · ');
 if(!method&&!review){
  const setup=clean.find(z=>z.s.match(places)&&/\b(we|using|used|conducted|measured|sampled|performed|our)\b/i.test(z.s));
  if(setup){refs.push(setup);method=setup.s.match(places)[0]+' mentioned'}
 }
 let limit={Review:'Trace the claim to the original studies. Reviews can reuse the same data.',Qualified:'Check the qualifier, comparison group and conditions.',Result:'Check the comparator and conditions before generalizing.',Context:'Topic overlap only. A direct answer was unclear.',Model:'Check assumptions and independent validation.',Theory:'Check the assumptions, definitions and range of the bound.',Limited:'Check the original for a relevant result.'}[kind];
 if(kind==='Result'||kind==='Qualified'){
  const cautions=[
   [/\b(correlat\w+|associat(?:ed|ion)|observational)\b/i,'Check for confounders before inferring a causal effect.'],
   [/\b(non.?significant|no significant|not significant|did not differ)\b/i,'A nonsignificant difference alone cannot establish equivalence.'],
   [/\b(confidence interval|odds ratio|hazard ratio)\b/i,'Compare effect sizes, uncertainty and population definitions.'],
   [/\b(in vitro|cell-free|purified)\b/i,'Check how well the test system represents the setting of interest.'],
   [/\b(benchmark|dataset|test set)\b/i,'Check the baseline and whether the test data were independent.'],
   [/\b(predicted|modelled|modeled|computed)\b/i,'Check assumptions and validation against observations.']
  ];
  limit=cautions.find(([re])=>re.test(s))?.[1]||limit
 }
 if(r.kind==='Preprint')limit='Preprint. '+limit;
 const boundary=clean.find(z=>z!==lead&&relevant(z)&&/\b(?:limitation|limited by|cannot (?:rule out|exclude|infer|determine)|may not|does not establish|uncertain whether|should be interpreted|only under|not observed|little effect|no effect|no significant|was not|did not|in contrast|only when|only if)\b/i.test(z.s));
 if(boundary&&!refs.includes(boundary))refs.push(boundary);
 if(lead?.adjacent&&!refs.some(z=>z.s===lead.adjacent.s))refs.push(lead.adjacent);
 if(!review&&kind!=='Theory'&&lead&&missing.length){
  limit='Missing here · '+missing.slice(0,4).join(', ')+(missing.length>4?'…':'')+'. '+limit
 }
 const summary=lead?'“'+s+'”':'No suitable passage found in the checked text.';
 const system=kind==='Theory'?'Theoretical argument':kind==='Model'?'Model / prediction':review?'Literature review':'';
 return {r,i,kind,missing,system,method,lead,refs,summary,limit,review,boundary,qualified}
}
function studyDigest(studies,report){
 const ids=a=>a.map(v=>'#'+(v.i+1)).join(', ');
 const best=report?.conflicts[0]||report?.agreements[0];
 if(best){
  const {a,b,different}=best;
  const dir=a.sign!==b.sign?'opposite directions':a.sign==='positive'?'an increase or promotion':'a decrease or inhibition';
  return ['Papers #'+(studies[a.line.index].i+1)+' and #'+(studies[b.line.index].i+1)+' describe '+dir+' for '+a.a+' and '+a.b+'.',
   (different?'The passages mention different conditions. ':'')+'Compare the original statements below before inferring agreement or contradiction.']
 }
 const useful=studies.filter(v=>v.lead&&!v.review&&v.kind!=='Context');
 const ranked=useful.filter(v=>v.summary.length<310&&v.missing.length<=1).sort((a,b)=>a.missing.length-b.missing.length||Number(b.kind==='Result')-Number(a.kind==='Result'));
 const first=ranked[0],qualified=useful.filter(v=>v.qualified);
 const title=first?'#'+(first.i+1)+'  '+first.summary:useful.length?'Check the passages in '+ids(useful)+'.':'A direct answer was unclear in the available text.';
 const parts=[first?.missing.length?'The highlighted sentence covers only part of the question.':'',qualified.length?'Qualified or mixed wording in '+ids(qualified)+'.':'',studies.some(v=>v.review)?'Reviews may repeat primary findings.':'',studies.length>1?'No comparable directional pair detected. This cannot establish consensus.':'One paper selected.'];
 return [title,parts.filter(Boolean).join(' ')]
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
 const labels={};
 const label=t=>esc(labels[t]||t);
 const tally=(n,l)=>n+' '+l+(n===1?'':'s');
 const citation=(z,name='')=>{
  const r=papers[z.index],url=z.body&&r.full.url?r.full.url+(z.anchor&&/^[a-z0-9._-]+$/i.test(z.anchor)?'#'+z.anchor:''):'';
  return '<div class="proof"><b>'+esc(name||('#'+(ids[z.index]+1)+' · '+r.author+' ('+r.year+')'))+'</b> · '+link(doiURL(r.doi),'DOI')+'<div class="caption">'+esc(z.where)+' · '+esc(r.kind)+(url?' · '+link(url,'Article'):'')+'</div><p>“'+esc(z.s)+'”</p></div>'
 };
 const describe=c=>c.sign==='positive'?'increase or promotion':'decrease or inhibition';
 function showPairs(items,none){
  if(!items.length)return '<p>'+none+'</p>';
  return items.map(({a,b,different,conditions})=>'<div class="studyPair"><b>'+label(a.a)+' → '+label(a.b)+' · '+describe(a)+(b.sign!==a.sign?' vs. '+describe(b):'')+'</b><p class="caption">'+(different?'Different condition terms · '+esc(conditions.map(t=>t||'unspecified').join(' / '))+'. Compare systems and endpoints.':'Check that the systems, methods and conditions are comparable.')+'</p><div class="proofPair">'+citation(a.line)+citation(b.line)+'</div></div>').join('')
 }
 const count=rows.filter(r=>r.full?.chunks?.length).length;
 const blocks=[['Result','Reported result'],['Qualified','Qualified or mixed'],['Theory','Theoretical'],['Model','Model'],['Review','Review'],['Context','Context'],['Limited','Limited text']];
 const mark=v=>'<span class="evType ev'+v.kind+'">'+esc(blocks.find(b=>b[0]===v.kind)[1])+'</span>';
 const chart=blocks.map(([k,l])=>{
  const group=studies.filter(v=>v.kind===k);
  return group.length?'<div class="evGroup"><span class="evDot ev'+k+'"></span>'+l+' <b>'+group.length+'</b></div>':''
 }).join('');
 const rowsHtml=studies.map(v=>{
  const {r,i,lead}=v,where=!lead?'No passage':v.refs.some(l=>l.body)&&v.refs.some(l=>!l.body)?'Abstract + article':lead.body?'Article passage':'Abstract passage';
  return '<div class="evRow"><div class="evPaper"><button class="link" data-inspect="'+i+'">#'+(i+1)+' · '+esc(r.author)+' '+r.year+' ↗</button><small>'+esc(r.kind)+' · '+(r.full?'Article checked':'Abstract only')+'</small>'+mark(v)+'</div>'+
  '<div class="evSetup"><b>'+esc(v.system||v.method||(v.review?'Literature review':'Setting unclear'))+'</b>'+(v.system&&v.method?'<small>'+esc(v.method)+'</small>':'')+'</div>'+
  '<div class="evFinding">'+esc(v.summary)+(v.lead?.adjacent?'<small>Comparison in the next sentence ↓</small>':'')+'</div><div class="evLimit">'+esc(v.limit)+'</div>'+
  '<details class="evSource"><summary>Evidence #'+(i+1)+' · '+where+(v.boundary?' · caveat available':'')+'</summary>'+
  '<strong>'+esc(r.title)+'</strong> '+accessTag(r)+' '+link(doiURL(r.doi),'Original')+
  (v.refs.length?v.refs.map((l,j)=>citation(l,l===v.boundary?'Caution in the text':j?'Supporting context':'Selected passage')).join(''):'<p>No qualifying source passage found.</p>')+'</details></div>'
 }).join('');
 const toggle=(name,n,content)=>'<details class="evFold"><summary>'+name+' <span>'+n+'</span></summary>'+content+'</details>';
 const buttons=options.map((r,i)=>'<button data-pick="'+i+'" aria-pressed="'+ids.includes(i)+'" title="'+esc(r.title)+'" aria-label="Include paper '+(i+1)+'">#'+(i+1)+'</button>').join('');
 const makeLinks=arr=>arr.map(o=>'#'+(ids[o.index]+1)).join(', ');
 const gapText=gaps.length?'Authors flag questions in '+makeLinks(gaps)+'. Check whether the paper or later studies answered them.':'No explicit, relevant question was identified in the available passages.';
 const pairNote='A shared direction can reflect different systems. Differences in dose, timing or endpoint can produce opposing statements without a contradiction.';
 const how='<p>Each row uses the selected papers’ indexed abstracts and any retrieved article passages or attached PDFs. The source drawer shows the text behind that row. Settings are extracted from wording. A setting can describe only part of a study. Missing terms refer to the selected sentence, after the search glossary groups synonyms. The source article may address those terms elsewhere.</p><p>Search Guru uses sentence matching and conservative rules. One set of rules selects source sentences across subjects. The overview highlights a passage or a possible shared direction. The final column gives reading advice. Categories describe wording, not study quality. Reviews are excluded from direction counts. A pair requires a shared factor and outcome with explicit direction words. The rules can miss negation, citations, and differences between experiments.</p><p>'+pairNote+' The absence of a match cannot establish consensus or a research gap.</p>';
 proofState={rows,version:count};
 pop('<div class="evWrap"><div class="kicker">Paper comparison · '+tally(rows.length,'paper')+'</div><h2>'+esc(shortQuery(x))+'</h2>'+
  '<div class="evPicker"><span>Include</span>'+buttons+'<button class="link" id="allProof">All</button></div>'+
  '<div class="evBrief"><div class="kicker">At a glance · selected evidence</div><h3>'+esc(headline)+'</h3><p>'+esc(deck)+'</p><div class="evLegend">'+chart+'</div></div>'+
  '<div class="evMeta"><span>'+tally(rows.filter(r=>r.abs).length,'abstract')+' · '+tally(count,'article text')+'</span><span id="proofProgress" role="status"></span><button class="link" id="proofRefresh">Refresh evidence ↻</button></div>'+
  '<div class="evFindings">'+toggle('Same direction',tally(agreements.length,'pair'),'<p>'+pairNote+'</p>'+showPairs(agreements,'No clear same-direction pair found.'))+
  toggle('Opposing directions',tally(conflicts.length,'pair'),'<p>'+pairNote+'</p>'+showPairs(conflicts,'No contrasting pair found. This cannot establish consensus.'))+
  toggle('Questions raised',tally(gaps.length,'paper'),'<p>'+gapText+'</p>'+gaps.map(z=>citation(z)).join(''))+'</div>'+
  '<div class="evTable"><div class="evHead"><span>Study & source</span><span>System / method</span><span>Selected passage</span><span>What to check</span></div>'+rowsHtml+'</div>'+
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

