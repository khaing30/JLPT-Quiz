'use strict';
const $ = id => document.getElementById(id);
const year = $('year'), session = $('session'), section = $('section'), method = $('method');
const panel = $('panel'), nav = $('tabs');
const names = ['問題練習','単語クイズ','間違い復習','単語帳'];
const sections = ['すべて','漢字の読み方','文脈','言い換え','用法','文法','文の組み立て','文章の文法'];
function read(k, fallback) {
  try {return JSON.parse(localStorage.getItem(k)) ?? fallback;} catch {return fallback;}
}
function save(k,v) {try {localStorage.setItem(k,JSON.stringify(v));} catch {}}
const mistakes=read('kotobacho.v1',{}), preferences=read('kotoba.prefs',{});
let questions, cards, words, mode=0, queue=[], pos=0, score=0;
function tag(type,text,cls){
  const n=document.createElement(type);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(text,fn,cls){
  const n=tag('button',text,cls);n.type='button';n.onclick=fn;return n;
}
function shuffle(list){
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function normalize(value){
  return String(value).normalize('NFKC').trim().replace(/[\s。、．，.!！?？「」]/gu,'').replace(/[ァ-ヶ]/gu,ch=>String.fromCharCode(ch.charCodeAt(0)-96));
}
function marked(box,text){
  for(const t of text.split(/(【[^】]+】)/u))box.append(t.startsWith('【')&&t.endsWith('】')?tag('mark',t.slice(1,-1)):document.createTextNode(t));
}
function wordRow(w){
  const n=tag('article',undefined,'word');n.append(tag('b',w[0]),tag('small',w[1]),tag('div',w[2]));
  if(w[3])n.append(tag('p',w[3],'example'));
  return n;
}
function grammarFeedback(q) {
  const box = tag('section', undefined, 'grammar');
  box.append(tag('h3', q.section === 6 ? '文の組み立て · စကားစုအစီအစဉ်' : '文法解説 · သဒ္ဒါရှင်းချက်'));
  for (const i of [q.key, ...q.options.map((_, index) => index).filter(index => index !== q.key)]) {
    const correct = i === q.key;
    const row = tag('article', undefined, 'grammar-option' + (correct ? ' correct' : ''));
    const label = correct ? (q.section === 6 ? '★' : '正解') : (q.section === 6 ? '他の位置' : '他の選択肢');
    row.append(tag('small', label), tag('b', (i + 1) + '　' + q.options[i]));
    const reason = tag('p', q.grammar[i]);
    reason.lang = 'my';
    row.append(reason);
    box.append(row);
  }
  return box;
}
function markedWrong(){return [...questions,...cards].filter(x=>mistakes[x.id]);}
function chooseMonths(preferred){
  session.replaceChildren();
  const ids=Object.keys(packs).filter(s=>s.startsWith(year.value)).sort();
  for(const id of ids)session.add(new Option(Number(id.slice(4))+'月',id));
  session.value=ids.includes(preferred)?preferred:ids[0];loadExam();
}
function loadExam(){
  const s=session.value,p=packs[s];
  questions=p.questions.map((q,i)=>({...q,id:s+'-q'+i,num:i+1}));
  const all=[...p.words,...questions.flatMap(q=>q.context||[])];
  words=[...new Map(all.map(w=>[w[0]+'|'+w[1],w])).values()];
  cards=words.map(w=>{
    const old=s==='202407'?originalWords.indexOf(w[0]):-1;
    return {id:old<0?s+'-w:'+w[0]+'|'+w[1]:s+'-v'+old,w};
  });
  $('notice').textContent=year.value+'年'+Number(s.slice(4))+'月　·　'+questions.length+'問　·　'+words.length+'語';
  preferences.session=s;save('kotoba.prefs',preferences);start(mode);
}
function start(m){
  mode=m;pos=score=0;
  queue=m===0?questions.filter(q=>!Number(section.value)||q.section===Number(section.value)):m===1?shuffle(cards):m===2?shuffle(markedWrong()):[];
  draw();
}
function tabs(){
  nav.replaceChildren();
  names.forEach((name,i)=>{const b=button(name+(i===2?' ('+markedWrong().length+')':''),()=>start(i),mode===i?'active':'');b.setAttribute('aria-pressed',String(mode===i));nav.append(b);});
  $('section-label').hidden=mode!==0;$('method-label').hidden=mode===3;
}
function draw(){
  method.disabled=false;tabs();panel.replaceChildren();
  if(mode===3){
    panel.append(tag('h2','単語帳'));const input=tag('input',undefined,'search');input.type='search';input.placeholder='日本語・かな・မြန်မာလို ရှာရန်';input.setAttribute('aria-label','単語を検索');const list=tag('div');panel.append(input,list);
    input.oninput=()=>{const term=normalize(input.value);const found=words.filter(w=>w.slice(0,3).some(t=>normalize(t).includes(term)));list.replaceChildren(...found.map(wordRow));if(!found.length)list.textContent='該当する単語はありません。';};input.oninput();return;
  }
  if(pos===queue.length){
    panel.append(tag('h2',queue.length?'練習完了':'復習する問題はありません'),tag('p',queue.length?score+' / '+queue.length+' 正解':'ဒီလမှာ မှားဖြေထားတဲ့ ပုဒ်တွေ ဒီမှာ ပေါ်လာမယ်။'),button(queue.length?'もう一度':'問題練習へ',()=>start(queue.length?mode:0),'primary'));return;
  }
  const q=queue[pos],typing=method.value==='type';
  let opts=q.options||[],key=q.key,related=q.related||[],title=q.title,also=[];
  if(q.w){
    related=[q.w];
    if(typing){title=q.w[2];opts=[q.w[0]];key=0;also=[q.w[1]];}
    else{
      const seen=new Set([q.w[2]]);
      const other=shuffle(words).filter(w=>{if(w[0]===q.w[0]||seen.has(w[2])||questions.some(x=>x.section===3&&x.related?.some(t=>t[0]===w[0])&&x.related?.some(t=>t[0]===q.w[0])))return false;seen.add(w[2]);return true;});
      const pool=shuffle([q.w,...other.slice(0,3)]);opts=pool.map(w=>w[2]);key=pool.indexOf(q.w);title=q.w[0];
    }
  }else if(q.section!==1){
    also=related.filter(w=>w[0]===opts[key]).map(w=>w[1]);
  }
  const meta=tag('div',undefined,'meta');meta.append(tag('b',q.w?'単語の意味':'問題 '+q.section+' · '+sections[q.section]),tag('span',(pos+1)+' / '+queue.length));panel.append(meta);
  const meter=tag('progress',undefined,'meter');meter.value=pos;meter.max=queue.length;panel.append(meter);
  if(q.passage){
    const details=tag('details',undefined,'passage');details.open=true;details.append(tag('summary','本文を読む'),tag('div',q.passage));panel.append(details);
  }
  const h=tag('h2');marked(h,title);panel.append(h);
  if(q.image){const img=tag('img');img.src=q.image;img.alt='問題文と選択肢';img.style.width='100%';panel.append(img);}
  const hint=q.w?(typing?'မြန်မာလို အဓိပ္ပာယ်ကို ကြည့်ပြီး ဂျပန်စကားလုံး ဒါမှမဟုတ် ဖတ်ပုံကို ရိုက်ပါ။':'မြန်မာလို အဓိပ္ပာယ်ကို ရွေးပါ။'):q.section===6?'အစီအစဉ်ပြန်စီပြီး ★ နေရာမှာ ဝင်မယ့် အပိုင်းကို ဖြေပါ။':q.section===4?'ဒီစကားလုံးကို မှန်မှန်သုံးထားတဲ့ ဝါကျကို ရွေးပါ။':q.section===1?'အမှတ်ပြထားတဲ့ စကားလုံးရဲ့ ဖတ်ပုံကို ဖြေပါ။':'';
  if(hint)panel.append(tag('p',hint,'hint'));
  const controls=tag('div'),feedback=tag('div',undefined,'feedback');feedback.setAttribute('aria-live','polite');panel.append(controls,feedback);
  let answered=false;
  function finish(ok,index,entered){
    if(answered)return;answered=true;method.disabled=true;
    if(ok){score++;delete mistakes[q.id];}else mistakes[q.id]=true;
    save('kotobacho.v1',mistakes);tabs();
    const buttons=controls.querySelectorAll('.choices button');buttons.forEach((b,j)=>{b.disabled=true;if(j===key)b.className='yes';else if(j===index)b.className='no';});
    controls.querySelectorAll('input,button').forEach(n=>n.disabled=true);
    const row=tag('div',undefined,'answerrow');const next=button(pos+1===queue.length?'結果を見る':'次の問題',()=>{pos++;draw();panel.scrollIntoView({block:'start'});},'primary');
    row.append(tag('h3',ok?'正解！':'もう一度覚えよう'),next);feedback.append(row);
    if(!ok&&entered)feedback.append(tag('p','入力した答え　'+entered));
    feedback.append(tag('p','正解　'+(q.w&&typing?'':(key+1)+'　')+opts[key]));
    if(q.grammar)feedback.append(grammarFeedback(q));
    if(q.note)feedback.append(tag('p',q.note,'hint'));
    if(q.translation)feedback.append(tag('h3','文の意味'),tag('p',q.translation));
    if(related.length)feedback.append(tag('h3','読み方と意味・例文'),...related.map(wordRow));
    if(q.context?.length)feedback.append(tag('h3','文の中の言葉'),...q.context.map(wordRow));
    next.focus({preventScroll:true});
  }
  function optionLine(opt,i,click){
    const n=click?button('',()=>finish(i===key,i)):tag('div',undefined,'choice-line');
    n.append(tag('span',String(i+1),'idx'),document.createTextNode(opt));return n;
  }
  if(!typing){const box=tag('div',undefined,opts.some(o=>o.length>18)?'choices long':'choices');opts.forEach((opt,i)=>box.append(optionLine(opt,i,true)));controls.append(box);return;}
  if(!q.w){
    const ref=tag('details');ref.open=q.section===6||q.section===4;ref.append(tag('summary','選択肢を見る'));opts.forEach((o,i)=>ref.append(optionLine(o,i,false)));controls.append(ref);
  }
  const form=tag('form',undefined,'typed');form.style.marginTop='12px';
  const input=tag('input');input.placeholder=q.w?'日本語で入力':q.section===1?'ひらがなで入力':'答えの言葉 または 選択肢の番号';input.setAttribute('aria-label','答えを入力');input.required=true;input.autocomplete='off';
  const submit=tag('button','答え合わせ','primary');submit.type='submit';form.append(input,submit);controls.append(form);
  form.onsubmit=e=>{e.preventDefault();const value=normalize(input.value);if(!value)return;const answers=[opts[key],...also];if(!q.w)answers.push(String(key+1));finish(answers.some(a=>normalize(a)===value),-1,input.value.trim());};
}
const years=[...new Set(Object.keys(packs).map(x=>x.slice(0,4)))].sort().reverse();
for(const y of years)year.add(new Option(y+'年',y));
sections.forEach((n,i)=>section.add(new Option(i?'問題'+i+'　'+n:n,String(i))));
section.value='0';method.value=preferences.method==='type'?'type':'choice';
year.onchange=()=>chooseMonths();session.onchange=loadExam;section.onchange=()=>start(0);
method.onchange=()=>{preferences.method=method.value;save('kotoba.prefs',preferences);draw();};
const initial=packs[preferences.session]?preferences.session:'202407';
year.value=initial.slice(0,4);chooseMonths(initial);
