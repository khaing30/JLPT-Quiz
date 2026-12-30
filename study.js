;(()=>{
const root=$('study2'), sets=window.quizSets, dict=window.n2words,dates=Object.keys(sets).sort().reverse()
const titles=['','漢字の読み方','表記','語形成','文脈','言い換え','用法','文法形式','文の組み立て','文章の文法','短文','中文','統合理解','長文','情報検索']
const tasks=['','မျဉ်းသားထားတဲ့ စကားလုံးရဲ့ ဖတ်ပုံကို ရွေးပါ။','ひらがな နဲ့ ကိုက်တဲ့ 漢字 ကို ရွေးပါ။','ရှေ့နောက်စာလုံးနဲ့ တွဲဖက်သုံးရတဲ့ စာလုံးကို ရွေးပါ။','ဝါကျအဓိပ္ပာယ်နဲ့ ကိုက်တဲ့ စကားလုံးကို ရွေးပါ။','အဓိပ္ပာယ်အနီးစပ်ဆုံး စကားလုံးကို ရွေးပါ။','ဒီစကားလုံးကို မှန်ကန်စွာ သုံးထားတဲ့ ဝါကျကို ရွေးပါ။','ကွက်လပ်နဲ့ ကိုက်ညီတဲ့ သဒ္ဒါကို ရွေးပါ။','စကားစု ၄ ခုလုံးကို စီပြီး ★ နေရာအတွက် ဖြေပါ။','စာပိုဒ်ထဲက သက်ဆိုင်ရာ နံပါတ်ကို ဖြည့်ပါ။']
const labels=['文字・語彙','文法','読解','間違い復習','単語クイズ','単語帳','聴解']
const wrong=read('n2.v3.wrong',{}), pref=read('n2.v3.pref',{})
let date=sets[pref.date]?pref.date:'2407',mode=0,part=0,index=0,score=0,group=[],busy=false,words=[]
root.innerHTML=`<div class="intro"><div><p class="eyebrow">日本語能力試験　／　N2</p><h1>日本語の学習室</h1></div><div class="selectors"><label>年度<select id="yr2"></select></label><label>試験月<select id="month2"></select></label></div></div>
<div class="layout"><aside><nav id="menu2"></nav><div class="guide"><b>練習範囲</b><p>問題 1–6　文字・語彙<br>問題 7–9　文法<br>問題 10–14　読解</p></div></aside>
<section><div class="controls" id="bar2"><label id="range2">出題範囲<select id="sec2"></select></label><label>移動<select id="go2"></select></label><label>解答方法<select id="how2"><option>選択式 · ရွေးဖြေ</option><option>入力式 · ရိုက်ဖြေ</option></select></label></div><div class="card" id="quiz2"></div>
<p class="foot" id="info2"></p></section></div>`
const year=$('yr2'),month=$('month2'),sec=$('sec2'),how=$('how2'),go=$('go2'),box=$('quiz2')
const setLevel=(n)=>{
 $('nOne').hidden=n!==1;root.hidden=n!==2;$('nTwo').hidden=n!==3
 $('one').className=n===1?'primary':'';$('two').className=n!==1?'primary':''
 $('player').pause();if(n===3)window.listen2('20'+date)
}
$('one').onclick=()=>setLevel(1);$('two').onclick=()=>setLevel(2)
window.back2=()=>{let d=$('date2').value.slice(2);if(d!==date){date=d;months();start(0)}setLevel(2)}
for(const y of new Set(dates.map(d=>d.slice(0,2))))year.add(new Option('20'+y+'年',y))
function months(){
 year.value=date.slice(0,2);month.replaceChildren()
 for(const d of dates.filter(d=>d.startsWith(year.value)))month.add(new Option(+d.slice(2)+'月',d))
 month.value=date
}
year.onchange=()=>{date=dates.find(d=>d.startsWith(year.value)&&d.slice(2)===date.slice(2))||dates.find(d=>d.startsWith(year.value));months();start(mode)}
month.onchange=()=>{date=month.value;start(mode)}
how.selectedIndex=pref.type?1:0;how.onchange=()=>{pref.type=how.selectedIndex;save('n2.v3.pref',pref);render()}
sec.onchange=()=>start(mode,+sec.value)
go.onchange=()=>{index=+go.value;score=0;render()}
function uid(q){return date+'-'+(q.w?'w'+q.w[0]:q.n)}
function menu(){
 $('menu2').replaceChildren()
 labels.forEach((s,j)=>{let n=j===3?Object.keys(wrong).filter(k=>k.startsWith(date+'-')).length:0
 $('menu2').append(button(s+(n?' ('+n+')':''),()=>j===6?setLevel(3):start(j),j===mode?'active':''))})
}
function start(m,s=0){
 mode=m;index=score=0;part=s;pref.date=date;save('n2.v3.pref',pref)
 const all=sets[date], scope=q=>m===0?q.s<=6:m===1?q.s>=7&&q.s<=9:q.s>=10
 words=[...new Set(all.flatMap(q=>q.words||[]))].map(w=>dict[w]).filter(Boolean)
 const cards=words.map(w=>({w}))
 group=m===3?[...all,...cards].filter(q=>wrong[uid(q)]):m===4?shuffle(cards):all.filter(q=>scope(q)&&(!s||q.s===s))
 sec.replaceChildren(new Option('すべて','0'))
 for(const j of new Set(all.filter(scope).map(q=>q.s)))sec.add(new Option('問題'+j+'　'+titles[j],j))
 sec.value=s;$('range2').hidden=m>=3;$('bar2').hidden=m===5
 go.replaceChildren();group.forEach((q,i)=>go.add(new Option(q.w?'語 '+(i+1):'問 '+q.n,i)))
 $('info2').textContent='20'+date.slice(0,2)+'年 '+Number(date.slice(2))+'月　·　'+all.length+'問　·　'+words.length+'語　／　စာရွက်မှ စာသားပြောင်းထားလို့ ရွေးစရာစာသား ကွာရင် မူရင်းနံပါတ်အတိုင်း ဖြေပါ။'
 render()
}
function scans(parts,wide=false){
 const div=tag('div',undefined,'qscan'+(wide?' wide':''))
 for(const [p,a,b] of parts){
  const frame=tag('div',undefined,'slice'),im=tag('img');im.alt='原文 p.'+p
  const pad=date<'18'&&date!=='1612'?65:date==='1907'?160:date==='2107'?140:45
  frame.style.aspectRatio=(1000-pad*2)+' / '+(b-a)
  im.style.width=100000/(1000-2*pad)+'%';im.style.left=-pad*100/(1000-pad*2)+'%';im.style.top=-100*a/(b-a)+'%'
  im.src='n2media/20'+date+'/q'+p+'.webp';frame.append(im);div.append(frame)
 }
 return div
}
function fold(name,content,open=false){
 const d=tag('details',undefined,'ref2');d.open=open;d.append(tag('summary',name),content);return d
}
function original(q,answer=false){
 const d=tag('details',undefined,'ref2'),summary=tag('summary',answer?'解答資料 · မူရင်းအဖြေလွှာ':'原本 · စာမျက်နှာအပြည့်ကြည့်ရန်')
 d.append(summary);let year='20'+date,info=n2data[year],inQ=answer&&['1912','2012'].includes(date),t=answer&&!inQ?'a':'q',total=info[t]
 let p=inQ?total:answer?(date==='1707'?Math.max(1,Math.floor(q.n*.59)):1):q.crop[0][0]
 d.ontoggle=()=>{if(!d.open||d.children.length>1)return
 const select=tag('select'),image=tag('img'),wrap=tag('div',undefined,'full2'),bar=tag('div',undefined,'nbar')
 for(let i=1;i<=total;i++)select.add(new Option(i+' / '+total,i))
 const load=()=>{select.value=p;image.src='n2media/'+year+'/'+t+p+'.webp';image.alt='p.'+p}
 select.onchange=()=>{p=Number(select.value);load()}
 bar.append(button('‹',()=>{p=Math.max(1,p-1);load()}),select,button('›',()=>{p=Math.min(total,p+1);load()}),button('拡大',()=>wrap.classList.toggle('large')))
 wrap.append(image);d.append(bar,wrap);load()}
 return d
}
function render(){
 busy=false;menu();box.replaceChildren();how.disabled=false;go.value=index
 if(mode===5){
 const input=tag('input',undefined,'search'),res=tag('div');input.placeholder='漢字・かな・မြန်မာလို ရှာရန်';input.oninput=()=>res.replaceChildren(...words.filter(w=>normalize(w.join('')).includes(normalize(input.value))).map(wordRow))
 box.append(tag('h2','単語帳 · '+words.length),input,res);input.oninput();return}
 const q=group[index]
 if(!q){box.append(tag('h2',group.length?'練習完了':'復習する問題はありません'),tag('p',group.length?'今回の正解数　'+score:'မှားခဲ့တဲ့ မေးခွန်းတွေ ဒီမှာ ပြန်ဖြေနိုင်ပါတယ်။'),button('もう一度',()=>start(group.length?mode:0,part),'primary'));return}
 const meter=tag('progress',undefined,'meter'),meta=tag('div',undefined,'meta')
 meta.append(tag('b',q.w?'単語の意味':'問題 '+q.s+' · '+titles[q.s]+'　問'+q.n),tag('span',(index+1)+' / '+group.length))
 meter.value=index;meter.max=group.length;box.append(meta,meter)
 const typing=how.selectedIndex===1
 let opt=q.o,key=q.key
 if(q.w){
 const pool=shuffle([q.w,...shuffle(words.filter(w=>w[2]!==q.w[2])).slice(0,3)])
 key=typing?0:pool.indexOf(q.w);opt=typing?[q.w[0]]:pool.map(w=>w[2])
 box.append(tag('h2',typing?q.w[2]:q.w[0]))
 }else{
 box.append(tag('p',tasks[q.s]||'စာပိုဒ်ကို ဖတ်ပြီး အကိုက်ညီဆုံးအဖြေကို ရွေးပါ။','hint'))
 if(q.pass){let d=fold(q.s===14?'資料 · အချက်အလက်':'本文 · စာပိုဒ်',scans(q.pass,true),true);d.classList.add('reading2');if(q.body){const view=tag('div',q.body,'plain2'),scan=d.lastChild;const toggle=button('文字で読む · OCR',()=>{view.hidden=!view.hidden;scan.hidden=!view.hidden;toggle.textContent=view.hidden?'文字で読む · OCR':'原文に戻る'});view.hidden=true;d.insertBefore(toggle,scan);d.append(view)}box.append(d)}
 if(q.title){let h=tag('h2');marked(h,q.title);box.append(h)}
 else{if(q.s===9)box.append(tag('h2','（ '+q.n+' ）'));box.append(scans(q.stem||q.crop,true))}
 if(!opt.length)opt=['1','2','3','4']
 }
 if(!q.w&&typing&&q.o.length&&q.s>=6)box.append(fold('選択肢を見る',tag('div',q.o.map((s,j)=>(j+1)+'　'+s).join('\n'),'plain2'),true))
 const controls=tag('div'),feedback=tag('div',undefined,'feedback')
 feedback.setAttribute('aria-live','polite');box.append(controls,feedback)
 function finish(v,idx){
 if(busy)return
 busy=true;how.disabled=true;const right=idx===key
 if(right){score++;delete wrong[uid(q)]}else wrong[uid(q)]=true
 save('n2.v3.wrong',wrong);menu()
 controls.querySelectorAll('input,button').forEach(n=>n.disabled=true)
 controls.querySelectorAll('.choices button').forEach((n,j)=>{if(j===key)n.className='yes';else if(j===idx)n.className='no'})
 const line=tag('div',undefined,'answerrow')
 const next=button(index===group.length-1?'結果を見る':'次の問題 →',()=>{index++;render();box.scrollIntoView({block:'start'})},'primary')
 line.append(tag('h3',right?'正解！':'もう一度覚えよう'),next);feedback.append(line)
 if(!right&&typing)feedback.append(tag('p','入力　'+v))
 feedback.append(tag('p','正解　'+(q.w&&typing||opt[key]===String(key+1)?'':key+1+'　')+opt[key]))
 if(q.w){feedback.append(wordRow(q.w));return}
 if(q.note)feedback.append(tag('p',q.note,'meaning2'))
 if(q.read&&!q.note)feedback.append(tag('h3',q.read+'（'+opt[key]+'）'))
 if(q.s===1&&!q.note&&q.o.length){
 const r=tag('section',undefined,'grammar')
 r.append(tag('h3','読み方 · အသံကွာခြားချက်'))
 opt.forEach((v,i)=>{let a=tag('article',undefined,'grammar-option'+(i===key?' correct':'')),k=0
 while(k<v.length&&v[k]===opt[key][k])k++
 a.append(tag('b',i+1+'　'+v),tag('div',i===key?'မှန်တဲ့ဖတ်ပုံ':(v.slice(k)||'∅')+' → '+(opt[key].slice(k)||'∅')));r.append(a)})
 feedback.append(r)}
 if(q.why){
 const r=tag('section',undefined,'grammar');r.append(tag('h3','文法 · အသုံးအနှုန်း'))
 q.why.forEach((s,i)=>{if(!s)return;const row=tag('article',undefined,'grammar-option'+(i===key?' correct':''));row.append(tag('b',(i===key?'○ ':'× ')+(i+1)+'　'+opt[i]),tag('p',s));r.append(row)});feedback.append(r)}
 if(q.r?.some(Boolean)&&q.o.length)feedback.append(tag('p',q.r.map((v,i)=>v&&opt[i]+'（'+v+'）').filter(Boolean).join('　'),'hint'))
 if(q.hint)feedback.append(tag('h3','本文照合 · အဖြေနဲ့ စကားလုံးတူတဲ့နေရာ'),scans([q.hint],true))
 if(q.words?.length)feedback.append(tag('h3','読み方と意味・例文'),...q.words.map(w=>wordRow(dict[w])))
 feedback.append(original(q,true))
 if(q.pass||innerWidth<700)line.scrollIntoView({block:'center'})
 next.focus({preventScroll:true})
 }
 if(typing){
 const f=tag('form',undefined,'typed'),t=tag('input'),b=tag('button','答え合わせ','primary');t.required=true;t.autocomplete='off';t.placeholder=q.w?'日本語で入力':q.o.length?'答えの言葉・番号':'番号 1–4';f.append(t,b)
 f.onsubmit=e=>{e.preventDefault();let v=normalize(t.value);if(!v)return
 const ans=[opt[key]];if(q.w)ans.push(q.w[1]);else ans.push(String(key+1))
 finish(t.value,ans.map(normalize).includes(v)?key:-1)}
 controls.append(f)
 }else{
 const choices=tag('div',undefined,'choices'+(opt.some(v=>v.length>12)?' long':''))
 opt.forEach((v,i)=>{const b=button('',()=>finish(v,i));if(v!==String(i+1))b.append(tag('span',i+1,'idx'));b.append(tag('span',v));choices.append(b)})
 controls.append(choices)
 }
 if(!q.w){if(q.stem||q.title&&q.s!==9&&!(date==='1707'&&q.n>=74))box.append(fold('原文と選択肢 · မူရင်းတိုက်ကြည့်ရန်',scans(q.crop,true)));box.append(original(q))}
}
months();start(0);setLevel(2)
})()
