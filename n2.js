;(()=>{
const root=$('nTwo'), data=window.n2data, ids=Object.keys(data).reverse()
root.innerHTML=`
<div class="intro"><div><p class="eyebrow">JLPT N2　／　24 回分</p><h1>聴解 · 通し音声</h1></div>
<div class="selectors"><label>試験日<select id="date2"></select></label><label>モード<select id="mode2"><option>練習 · လေ့ကျင့်</option><option>テスト · စမ်းဖြေ</option><option>復習 · မှားခဲ့တာ</option></select></label></div></div>
<div id="skills" class="nbar"></div>
<div id="sound" hidden><audio id="player" controls preload="none"></audio><div class="nbar"><button id="back10">−10 秒</button><button id="plus10">+10 秒</button><select aria-label="再生速度" id="rate"><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option></select> 倍速 <span id="available"></span></div></div>
<div class="desk"><div class="sheet"><div class="nbar"><select id="doc" aria-label="資料"></select><button id="pgprev">‹</button><select id="pg" aria-label="ページ"></select><button id="pgnext">›</button><button id="minus">−</button><button id="zoom">＋</button><button id="fit">100%</button></div><div class="paper" id="paper"><img id="scan" alt="問題用紙"></div></div>
<div class="box"><div class="nbar"><select id="block" aria-label="問題番号"></select><span id="stats"></span></div><div id="nums" class="nums"></div>
<div class="nbar"><b id="current"></b><button id="prev2">←</button><button id="next2">次へ →</button></div>
<div id="choices" class="nbar"></div><form class="nbar" id="typed"><input id="number2" aria-label="答えの番号" placeholder="1–4" inputmode="numeric" maxlength="1" required><button>入力で解答</button></form>
<div aria-live="polite" id="response"></div><div class="nbar"><button id="source">解答資料</button><button id="submit2" class="primary">採点</button><button id="reset2">やり直す</button></div>
<div id="score2" class="foot"></div><details open><summary>ဖြေနည်း · ヒント</summary><div id="guide2"></div></details>
<details><summary>使い方 · အသုံးပြုနည်း</summary>စာရွက်ကို ‹ › နဲ့ လှန်ပါ။ စာမျက်နှာနဲ့ အဖြေလွှာကို သီးခြားရွှေ့နိုင်ပါတယ်။ 問題 နဲ့ မေးခွန်းနံပါတ်ကို ရွေးပြီး အဖြေနံပါတ် နှိပ်ပါ သို့မဟုတ် ရိုက်ထည့်ပါ။ テスト မှာ လက်ရှိအပိုင်းကို 採点 နှိပ်ပြီးမှ အဖြေမြင်ရမယ်။ 復習 မှာ မှားထားတာတွေ ပြန်ဖြေနိုင်ပါတယ်။ အမှတ်က အဖြေမှန်အရေအတွက်ပါ။ JLPT အမှတ်စနစ်နဲ့ ကွာပါတယ်။</details></div></div>
<p class="foot">資料は提供された原本です。解説の言語・内容は回によって異なります。解答・復習記録はこのブラウザに保存されます。</p>`
const skill=['文字・語彙','文法','読解','聴解'], starts=[0,6,9,14,19], titles='読み方 表記 語形成 文脈 言い換え 用法 文法形式 並べ替え 文章の文法 短文 中文 統合理解 長文 情報検索 課題理解 ポイント 概要理解 即時応答 統合理解'.split(' ')
const tips=[
'မျဉ်းသားထားတဲ့ 漢字 ကို စကားလုံးတစ်လုံးလုံးအနေနဲ့ ဖတ်ပါ။ ဥပမာ 幼い（おさない）ငယ်ရွယ်သော။ 弟はまだ幼い。',
'ひらがな အသံတူရင် ဝါကျအဓိပ္ပာယ်နဲ့ စစ်ပါ။ 池が凍る（こおる）ရေကန်ခဲတယ်။',
'ရှေ့ဆက်၊ နောက်ဆက် စကားလုံးကို တွဲမှတ်ပါ။ 会員制（かいいんせい）အသင်းဝင်စနစ်။',
'ကွက်လပ်ရဲ့ ဘေးက ကြိယာနဲ့ တွဲသုံးလေ့ရှိတာကို ရှာပါ။ 時間を確保する အချိန်ဖယ်ထားတယ်။',
'မူရင်းစကားလုံးနေရာမှာ အစားထိုးကြည့်ပါ။ とっくに ≈ ずっと前に ဟိုးအရင်ကတည်းက။',
'ဘယ်အရာကို ဘာလုပ်တာလဲ စစ်ပါ။ 機械を分解する စက်ကို အစိတ်အပိုင်းတွေ ဖြုတ်တယ်။',
'ကွက်လပ်ရှေ့က ပုဒ်နဲ့ နောက်ဝါကျက အကြောင်းရင်းလား၊ ဆန့်ကျင်ဘက်လား စစ်ပါ။ 例・無料とあって、人が集まった。 အခမဲ့ဖြစ်လို့ လူတွေစုလာတယ်။ とあって က ထူးခြားတဲ့အခြေအနေကြောင့် ဖြစ်လာတဲ့ရလဒ်ကို ပြတယ်။',
'လေးခုလုံး စီပြီးမှ ★ နေရာမှာရှိတဲ့ နံပါတ်ကို ဖြေပါ။ နာမ်ကို အထူးပြုတဲ့ အပိုင်းကို အရင်တွဲပါ။',
'ရှေ့နောက်စာပိုဒ်ကိုပါ ဖတ်ပါ။ つまり က အနှစ်ချုပ်ပြီး さらに က အချက်ထပ်ဖြည့်တယ်။',
'မေးခွန်းကို အရင်ဖတ်ပြီး စာရေးသူက ဘယ်သူ့ကို ဘာလုပ်စေချင်လဲ ရှာပါ။',
'なぜ ဆိုရင် အကြောင်းရင်းကို ရှာပါ။ しかし နောက်က စာရေးသူရဲ့ သဘောထားကို စစ်ပါ။',
'A နဲ့ B တစ်ခုစီရဲ့ အမြင်ကို ခွဲမှတ်ပါ။ 共通 ဆိုရင် နှစ်ယောက်လုံး ပြောထားမှ မှန်ပါတယ်။',
'ဥပမာနဲ့ စာရေးသူရဲ့ အဓိကဆိုလိုချက်ကို ခွဲပါ။ နောက်ဆုံးစာပိုဒ်နဲ့ ပြန်တိုက်ပါ။',
'ရက်စွဲ၊ စျေးနှုန်း၊ အရည်အချင်းနဲ့ ခြွင်းချက်အားလုံး ကိုက်ညီမှ ရွေးပါ။',
'まず ဆိုရင် အရင်ဆုံး လုပ်ရမယ့်အရာကို မှတ်ပါ။ ပြီးပြီးသားအလုပ်တွေ ဖယ်ပါ။',
'မေးထားတာ 男の人 လား 女の人 လား အရင်မှတ်ပါ။ နောက်ဆုံးဆုံးဖြတ်ချက်ကို နားထောင်ပါ။',
'အသေးစိတ် ဥပမာတစ်ခုထက် တစ်ပုဒ်လုံးရဲ့ ဆိုလိုရင်းကို ရှာပါ။',
'ဖိတ်တာ၊ တောင်းဆိုတာ၊ ငြင်းတာကို ခွဲပြီး သဘာဝကျတဲ့ တုံ့ပြန်မှု ရွေးပါ။',
'လူတစ်ဦးချင်းရဲ့ လိုအပ်ချက်နဲ့ နောက်ဆုံး ရွေးချယ်တာကို ခွဲရေးပါ။']
let id,d,g=3,b=0,i=0,m=0,st,doc=0,z=100,pages=[],review=[],graded=false
const audio=$('player'),sel=$('date2'),bs=$('block'),ds=$('doc'),pg=$('pg')
const key=()=>b+'-'+i,saveAll=()=>save('n2.'+id,st), keys=()=>d.keys[b], all=()=>d.keys.flatMap((a,j)=>j>=starts[g]&&j<starts[g+1]?[...a].map((v,t)=>j+'-'+t):[]), correct=k=>{let [j,t]=k.split('-');return d.keys[j][t]}, bank=()=>m===1?st.test:st.ans
function button(el,label,fn,cls=''){let n=tag('button',label,cls);n.onclick=fn;$(el).append(n);return n}
function level(two){
 $('nOne').hidden=two;root.hidden=!two;$('one').className=two?'':'primary';$('two').className=two?'primary':''
 if(!two)audio.pause();save('currentLevel',two)
}
$('one').onclick=()=>level(false);$('two').onclick=()=>level(true)
ids.forEach(v=>sel.add(new Option(v.slice(0,4)+'年 '+Number(v.slice(4))+'月',v)))
function load(){
 id=sel.value;d=data[id];st=read('n2.'+id,{ans:{},test:{},wrong:{},time:0});save('n2.date',id)
 audio.pause();audio.removeAttribute('src');if(d.audio)audio.src='n2media/'+id+'/cd.m4a';audio.load()
 audio.onloadedmetadata=()=>{if(st.time<audio.duration-2)audio.currentTime=st.time;audio.playbackRate=Number($('rate').value)}
 $('available').textContent=d.audio?'':'အသံမပါပါ။ စာသားဖတ်ရန် 台本 ကို ရွေးပါ။'
 audio.hidden=!d.audio;for(let x of ['back10','plus10','rate'])$(x).disabled=!d.audio
 group(g)
}
audio.ontimeupdate=()=>{if(audio.currentTime>0&&Math.abs(audio.currentTime-st.time)>1){st.time=audio.currentTime;saveAll()}}
$('back10').onclick=()=>audio.currentTime=Math.max(0,audio.currentTime-10)
$('plus10').onclick=()=>audio.currentTime+=10
$('rate').onchange=e=>audio.playbackRate=+e.target.value
function group(n){
 g=n;graded=false;m=$('mode2').selectedIndex;review=all().filter(k=>st.wrong[k])
 $('sound').hidden=g!==3;if(g!==3)audio.pause()
 $('skills').replaceChildren()
 button('skills','← クイズに戻る',()=>window.back2());
 bs.replaceChildren()
 for(let j=starts[g];j<starts[g+1];j++)bs.add(new Option('問題 '+(j<14?j+1:j-13)+'　'+titles[j],j))
 b=starts[g];i=0;if(m===2&&review.length)[b,i]=review[0].split('-').map(Number)
 const end=['201912','202012'].includes(id)
 pages=[['q',({201207:12,201312:12,201607:12,202107:19,202312:40}[id]||d.jump[g]),d.q-(end?1:0)],end?['q',d.q,d.q]:['a',g===3&&id<'201300'?d.a:1,d.a],[d.s?'s':'a',d.script,d.s||d.a]]
 ds.replaceChildren();['問題用紙','解答資料','台本'].forEach((v,j)=>{if(!j||m!==1)ds.add(new Option(v,j))})
 show(0);draw()
}
function show(j){
 doc=j;ds.value=j;pg.replaceChildren()
 for(let n=1;n<=pages[j][2];n++)pg.add(new Option(n+' / '+pages[j][2],n))
 page(pages[j][1])
}
function page(p){
 let a=pages[doc];p=Math.min(a[2],Math.max(1,p));a[1]=p;pg.value=p
 $('scan').src='n2media/'+id+'/'+a[0]+p+'.webp';$('scan').alt=ds.selectedOptions[0].text+' '+p
 $('paper').scrollTo(0,0);$('pgprev').disabled=p===1;$('pgnext').disabled=p===a[2]
}
function zoom(v){z=Math.min(350,Math.max(100,v));$('scan').style.width=z+'%';$('fit').textContent=z+'%'}
$('zoom').onclick=()=>zoom(z+50);$('minus').onclick=()=>zoom(z-50);$('fit').onclick=()=>zoom(100)
ds.onchange=()=>show(+ds.value);pg.onchange=()=>page(+pg.value)
$('pgprev').onclick=()=>page(+pg.value-1);$('pgnext').onclick=()=>page(+pg.value+1)
function mark(k,v){if(v===correct(k))delete st.wrong[k];else st.wrong[k]=true}
function answer(v){
 if(!/^[1-4]$/.test(v)||graded||b===17&&v==='4')return
 bank()[key()]=v;if(m!==1)mark(key(),v);saveAll();draw()
}
function move(step){
 let list=m===2?review:all(),p=list.indexOf(key())+step
 if(list[p]){[b,i]=list[p].split('-').map(Number);draw()}
}
function draw(){
 const list=m===2?review:all(),k=key(),ans=bank(),locked=m===1&&!graded,empty=!list.length
 bs.value=b;bs.disabled=m===2
 $('nums').replaceChildren();$('choices').replaceChildren();$('number2').value=''
 const number=(j,t)=>j<14?d.keys.slice(0,j).join('').length+t+1:t+1
 list.forEach(x=>{
 let [j,t]=x.split('-').map(Number);if(j!==b&&m!==2)return
 button('nums',(m===2&&g===3?(j-13)+'·':'')+number(j,t),()=>{b=j;i=t;draw()},(x===k?'picked ':'')+(ans[x]?locked?'done':ans[x]===correct(x)?'yes':'no':''))
 })
 $('stats').textContent=list.filter(x=>ans[x]).length+' / '+list.length
 $('current').textContent=empty?'復習なし':'問 '+number(b,i)
 $('prev2').disabled=list.indexOf(k)<=0;$('next2').disabled=list.indexOf(k)>=list.length-1
 $('typed').hidden=empty||graded;$('submit2').hidden=!locked;$('source').hidden=locked;$('reset2').hidden=m===2
 if(!empty)for(let t=1;t<=(b===17?3:4);t++)button('choices',t,()=>answer(String(t)),'ans '+(ans[k]==t?'primary':'')).disabled=graded
 $('response').textContent=empty?'ဒီအပိုင်းမှာ ပြန်ဖြေစရာ မရှိသေးပါ။':locked?(ans[k]?'選択済み '+ans[k]:'未回答'):ans[k]?(ans[k]===correct(k)?'○ 正解！':'× 正解は '+correct(k)):(graded?'未回答 · 正解 '+correct(k):'')
 $('score2').textContent=locked?'採点 မနှိပ်ခင် အဖြေပြင်နိုင်ပါတယ်။':'正解 '+list.filter(x=>ans[x]===correct(x)).length+' / '+list.length+'　・　要復習 '+all().filter(x=>st.wrong[x]).length
 $('guide2').textContent=(id==='201707'?'နံပါတ်ထပ်ပါက စာရွက်ပေါ်က အစဉ်အတိုင်း ၁–၄ ရေတွက်ပါ။ ':'')+tips[b]
}
$('source').onclick=()=>show(doc?0:1)
$('submit2').onclick=()=>{graded=true;all().forEach(k=>{if(st.test[k])mark(k,st.test[k])});saveAll();ds.add(new Option('解答資料',1));ds.add(new Option('台本',2));draw()}
$('reset2').onclick=()=>{if(confirm('この分野の解答を消しますか？ 復習記録は残ります。')){all().forEach(k=>delete bank()[k]);saveAll();group(g)}}
$('typed').onsubmit=e=>{e.preventDefault();answer($('number2').value.normalize('NFKC'))}
$('prev2').onclick=()=>move(-1);$('next2').onclick=()=>move(1)
bs.onchange=()=>{b=+bs.value;i=0;draw()}
$('mode2').onchange=()=>group(g);sel.onchange=load
sel.value=read('n2.date','202407');window.listen2=v=>{sel.value=v;g=3;load()}
})()
