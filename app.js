const paths={
book:'M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21',
fx:'M19 5C18 2 13 2 12 6L8 18Q7 23 3 20M6 10H16M15 15L21 21M21 15L15 21',
quiz:'M9 4H6Q4 4 4 6V20Q4 22 6 22H18Q20 22 20 20V6Q20 4 18 4H15M9 2H15V6H9ZM8 14L11 17L16 11',
save:'M6 3H18Q19 3 19 5V22L12 17L5 22V5Q5 3 6 3Z',
layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
1:'M3 3V21H22M8 16V12M13 16V7M18 16V4',
2:'M5 2H15L20 7V22H5ZM14 2V8H20M9 12H16M9 16H16',
3:'M2 9L12 3L22 9ZM5 12V18M10 12V18M14 12V18M19 12V18M3 21H21',
4:'M3 18L10 11L14 15L22 5M15 5H22V12',
6:'M3 7H21V21H3ZM8 7V4Q8 3 10 3H14Q16 3 16 4V7M3 12Q12 16 21 12M12 13V16',
7:'M3 11A9 9 0 0 1 19 6L21 9M21 4V9H16M21 13A9 9 0 0 1 5 18L3 15M3 20V15H8M14 9H11A1.5 1.5 0 0 0 11 12H13A1.5 1.5 0 0 1 13 15H10M12 8V9M12 15V16',
8:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22A9 9 0 0 0 14 2Z',
9:'M2 4H22V18H2ZM6 14L10 10L13 13L18 8M12 18V22',
10:'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 12L11 15L16 9'}
const icon=(key,w=20)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
const main=document.querySelector('main'),savedBtn=document.querySelector('#saved'),keys=Object.keys(N),tabs={practice:'Bài tập khuyến nghị',book:'Cheat sheet',fx:'Công thức',quiz:'Luyện quiz'}
const title={1:'Tổng quan về phân tích tài chính',2:'Lập và phân tích báo cáo tài chính',3:'Phân tích hoạt động tài trợ',4:'Phân tích hoạt động đầu tư',6:'Phân tích hoạt động kinh doanh',7:'Phân tích dòng tiền',8:'Phân tích khả năng sinh lợi',9:'Phân tích triển vọng',10:'Phân tích tín dụng'}
const colors=['d9f4ec 087662','e5edff 426cd0','f0e8ff 8554c4','ffeed9 c66a17','ffe6e9 c94862','d9f3f8 068297','fff3c8 a47009','e8ecff 505ac1','def4e3 268550']
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),num=c=>String(c).padStart(2,'0'),sum=f=>keys.reduce((s,c)=>s+f(c),0)
let db={a:{},b:{},pos:{}},filter='all',mode,seq=[],index=0,chapter,review=false,attempt={}
try{db=JSON.parse(localStorage.finnote3)||db}catch{}
function persist(){try{localStorage.finnote3=JSON.stringify(db)}catch{document.querySelector('#warning')?.remove();document.body.insertAdjacentHTML('afterbegin','<div id="warning">Trình duyệt đang chặn lưu tiến độ.</div>')}}
const ids=c=>(Q[c]||[]).map((_,i)=>c+'-'+i),get=id=>{let [c,i]=id.split('-');return Q[c][i]},done=id=>id in db.a,wrong=id=>done(id)&&db.a[id]!==get(id)[2],count=c=>ids(c).filter(done).length,track=p=>`<div class="track"><div style="width:${p}%"></div></div>`
function go(m,c='',push=true){
 mode=m;chapter=c;filter='all'
 if(push&&location.hash!=='#'+m+c)history.pushState({},'','#'+m+c)
 document.querySelector('nav').innerHTML=Object.entries(tabs).map(([k,t])=>`<button class="${k===m?'on':''}" onclick="go('${k}')">${icon(k==='practice'?'layers':k)}<span>${t}</span></button>`).join('')
 savedBtn.innerHTML=icon('save',22);savedBtn.className=m==='saved'?'on star':''
 scrollTo(0,0)
 if(m==='practice')return practice(c)
 if((m==='book'||m==='fx')&&c)return read(c)
 if(m==='quiz'&&c&&Q[c])return start(c)
 main.innerHTML=`<div class="hero"><div class="cap">Học phần · UEH</div><h1>Phân tích tài chính</h1><div class="meta"><span>${icon('layers')}${keys.length} chương</span><span>${icon('fx')}${sum(c=>c==='2'?0:N[c].formulas.length)} mục công thức</span><span>${icon('quiz')}${sum(c=>ids(c).length)} câu hỏi</span></div></div>
 <div class="row bar"><h2>${{quiz:'Luyện quiz theo chương',book:'Cheat sheet theo chương',fx:'Công thức theo bài tập',saved:'Câu hỏi đã lưu'}[m]}</h2>
 ${m==='quiz'?`<select aria-label="Lọc chương" onchange="filter=this.value;cards()"><option value="all">Tất cả chương</option><option value="new">Chưa làm</option><option value="doing">Đang làm</option><option value="wrong">Có câu sai</option><option value="end">Đã hoàn thành</option></select>`:m==='fx'?downloadLink('fx','all','Tải công thức 8 chương · PDF'):m==='book'?`<div class="tools"><button class="soft" onclick="go('book','all')">Xem tất cả</button>${downloadLink('book','all','Tải 9 trang A4')}</div>`:''}</div>
 ${m==='fx'?'<p class="small guide">57 bài khuyến nghị · E = Exercise, P = Problem, C = Case. Bấm mã bài để mở đề và lời giải.</p><input class="find" type="search" aria-label="Tìm công thức" placeholder="Tìm theo tên, ký hiệu hoặc mã bài, ví dụ P1-7…" oninput="search(this.value)">':''}<div id="body"></div>
 <p class="foot">Theo slide Phân tích tài chính UEH và TEST BANK FULL.pdf. Bộ slide hiện có không gồm chương 5. Quiz được biên tập từ đề gốc, lời giải do FinNote soạn. Tiến độ lưu trên trình duyệt này.</p>`
 cards()
}
function cards(){
 let out=''
 keys.forEach((c,i)=>{
 if(mode==='fx'&&c==='2')return
 let list=ids(c),n=list.length,d=count(c),p=n?Math.round(d*100/n):0,b=list.filter(id=>db.b[id]).length,w=list.filter(wrong).length
 if(mode==='saved'&&!b||!({all:true,new:n&&!d,doing:d&&d<n,wrong:w,end:n&&d===n})[filter])return
 let [bg,fg]=colors[i].split(' ')
 out+=`<button class="card" style="--bg:#${bg};--fg:#${fg}" ${mode==='quiz'&&!n?'disabled':`onclick="${mode==='saved'?`start('${c}','saved')`:filter==='wrong'?`start('${c}','wrong')`:`go('${mode}','${c}')`}"`}><span class="line"><span class="tile">${icon(c,26)}</span><span class="tag">Chương ${num(c)}</span></span><strong>${title[c]}</strong>
 ${mode==='quiz'?`<span class="row small"><span>${n?filter==='wrong'?w+' câu sai':d+' / '+n+' câu':'Chưa có đề'}</span><span>${n?p+'%':''}</span></span>${track(p)}`:`<span class="small">${mode==='book'?N[c].outline.filter(g=>g[0]).length+' mục chính · 1 trang A4':mode==='fx'?N[c].formulas.length+' mục · '+chapterIds(c).length+' bài':b+' câu đã lưu'}</span>`}</button>`
 })
 document.querySelector('#body').innerHTML=out?'<div class="grid">'+out+'</div>'+(mode==='fx'?`<div class="box row"><div><b>Tham khảo · Chương 2</b><p class="small">Chương này không có bài khuyến nghị. Công thức từ slide được lưu riêng.</p></div>${linkToFx('2')}</div>`:''):`<p class="box">${mode==='saved'?'Bấm biểu tượng đánh dấu trong quiz để lưu câu hỏi tại đây.':'Chưa có chương phù hợp.'}</p>`
}
function downloadLink(m,c,label){
 const name=m==='fx'?'Cong-thuc':'Cheat-sheet'
 return `<a class="primary" download="FinNote-${name}-${c==='all'?(m==='fx'?'8-chuong':'9-chuong'):'Chuong-'+num(c)}.pdf" href="./${name}-${c}.pdf">${label}</a>`
}
function read(c){
 let book=mode==='book',all=c==='all',group=all?(book?keys:groups):[c]
 main.innerHTML=`<div class="reader"><div class="row actions"><button class="soft" onclick="go(mode)">Danh sách chương</button><div class="tools"><button class="soft" onclick="window.open('./${book?'Cheat-sheet':'Cong-thuc'}-${c}.pdf','_blank','noopener')">Mở bản in</button>${downloadLink(mode,c,all?(book?'Tải PDF 9 chương':'Tải PDF 8 chương'):'Tải PDF chương '+c)}</div></div>
 <div class="paper">${group.map(k=>`<article><div class="cap">Chương ${num(k)} · ${book?'Cheat sheet A4':k==='2'?'Tham khảo từ slide':N[k].formulas.length+' mục công thức'}</div><h2>${esc(N[k].title)}</h2>
 ${book?N[k].outline.map(([id,h,pages,items])=>`<section class="outline"><h3><span>${esc(id)} ${esc(h)}</span><small>Slide ${esc(pages)}</small></h3><ul>${items.map(([label,body])=>`<li>${label?`<strong>${esc(label)}.</strong> `:''}${esc(body)}</li>`).join('')}</ul></section>`).join(''):
 formulaPage(k)}
 ${book?`<details class="recall"><summary>Tự kiểm tra · ${esc(N[k].recall[0])}</summary><p>${esc(N[k].recall[1])}</p></details>`:''}<div class="tools tail"><button class="soft" onclick="go('${book?'fx':'book'}','${k}')">${book?'Công thức':'Cheat sheet'} chương ${k}</button>${Q[k]?`<button class="soft" onclick="go('quiz','${k}')">Luyện quiz chương ${k}</button>`:''}</div></article>`).join('')}</div></div>`
}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[–—]/g,'-')
const linkToFx=k=>`<button class="soft" onclick="go('fx','${k}')">Xem công thức chương ${k}</button>`
function matches(row,v){
 const refs=row[3]||[],q=norm(v.trim())
 const id=q.match(/^(exercise|problem|case|e|p|c)?\s*(\d+-\d+)a?$/)
 if(id)return refs.some(k=>k.slice(1)===id[2]&&(!id[1]||k[0]===id[1][0].toUpperCase()))
 return norm([...row,...refs.map(code),...refs.map(k=>problems[k].t)].join(' ')).includes(q)
}
function showFormula(row,i){
 const [h,f,e,refs=[]]=row
 return `<section class="formula"><b>${num(i+1)} · ${esc(h)}</b><div class="math">${esc(f)}</div><p>${esc(e)}</p><div class="tools exrefs">${refs.map(id=>`<a href="#practice${id}" title="${esc(problems[id].t)}">${id}</a>`).join('')}</div></section>`
}
function formulaPage(k){
 let block='',last=''
 N[k].formulas.forEach((r,i)=>{
  const group=r[4]||'Công thức từ slide'
  if(group!==last){block+=(last?'</div>':'')+`<div class="fgroup"><h3>${esc(group)}</h3>`;last=group}
  block+=showFormula(r,i)
 })
 return `<p class="foot">${k==='2'?'Tài liệu tham khảo riêng. Chương này không có bài khuyến nghị.':'Bấm mã bài để xem đề và lời giải. BQ là bình quân, Δ là cuối kỳ trừ đầu kỳ, t là thuế suất.'}</p>
 ${k==='4'?'<p class="small"><a href="#practiceE4-11">E4-11</a> là bài nhận diện tài sản, không có phép tính. P5-4 và P5-5 được xếp ở đây theo đề cương.</p>':''}
 <input class="find" type="search" aria-label="Lọc công thức trong chương" placeholder="Tên công thức, tên công ty hoặc mã bài…" oninput="localSearch(this,'${k}')"><p class="missing" hidden>Không tìm thấy công thức.</p>${block}</div>`
}
function localSearch(el,k){
 const items=[...el.parentElement.querySelectorAll('.formula')]
 items.forEach((t,i)=>t.hidden=!matches(N[k].formulas[i],el.value))
 el.parentElement.querySelectorAll('.fgroup').forEach(g=>g.hidden=!g.querySelector('.formula:not([hidden])'))
 el.nextElementSibling.hidden=items.some(t=>!t.hidden)
}
function search(v){
 if(!v.trim())return cards()
 document.querySelector('#body').innerHTML=groups.map(c=>{
 let fs=N[c].formulas.map((r,i)=>matches(r,v)||norm(title[c]).includes(norm(v.trim()))?showFormula(r,i):'').filter(Boolean)
 if(c==='4'&&/^(e|exercise *)?4[-–]11$/i.test(v.trim()))fs.push('<p class="foot"><a href="#practiceE4-11">E4-11 · Nhận diện tài sản</a> không có phép tính.</p>')
 return !fs.length?'':`<details open><summary>Chương ${c} · ${title[c]} (${fs.length})</summary>${linkToFx(c)}${fs.join('')}</details>`
 }).join('')||'Không tìm thấy công thức trong các bài khuyến nghị.'
}
function start(c,kind=''){
 chapter=c;review=kind;attempt={}
 seq=ids(c).filter(id=>kind==='wrong'?wrong(id):kind==='saved'?db.b[id]:true)
 index=kind?0:db.pos[c]??Math.max(0,seq.findIndex(id=>!done(id)))
 if(!seq[index])index=0
 if(seq.length)show();else go(mode)
}
function jump(i){index=i;if(!review){db.pos[chapter]=i;persist()}show()}
function choose(i){
 const id=seq[index];if(id in (review?attempt:db.a))return
 attempt[id]=db.a[id]=i;persist();show(false)
}
function bookmark(){
 const id=seq[index];db.b[id]=!db.b[id];persist();show(false)
}
function resetQuiz(){
 if(!confirm('Xóa kết quả chương này và làm lại từ đầu? Các câu đã lưu vẫn được giữ.'))return
 ids(chapter).forEach(id=>delete db.a[id]);delete db.pos[chapter];persist();go('quiz',chapter)
}
function show(top=true){
 let c=chapter,id=seq[index],answers=review?attempt:db.a,a=answers[id],answered=a!==undefined,[q,opts,k,why,no]=get(id),n=seq.length,d=seq.filter(t=>t in answers).length,right=seq.filter(t=>answers[t]===get(t)[2]).length,first=seq.findIndex(t=>!(t in answers)),w=ids(c).filter(wrong).length
 main.innerHTML=`<div class="narrow"><div class="row"><button class="soft" onclick="go(mode)">Danh sách chương</button><span class="small">${right} đúng · ${d-right} sai · ${n-d} chưa làm</span></div>
 <div class="box"><div class="row"><span class="cap">Chương ${num(c)} · ${review==='wrong'?'Làm lại câu sai':review==='saved'?'Câu đã lưu':title[c]}</span><button class="${db.b[id]?'star':''}" aria-label="${db.b[id]?'Bỏ lưu':'Lưu câu'}" onclick="bookmark()">${icon('save')}</button></div>
 ${track(100*d/n)}<p class="foot">Câu ${index+1} / ${n} · Test bank câu ${esc(no)}</p>
 <h2 class="question">${esc(q)}</h2>
 <div aria-live="polite">${answered?`<div class="feedback ${a===k?'good':'bad'}">${a===k?'Chính xác!':'Chưa đúng.'} Đáp án đúng là ${'ABCDE'[k]}.</div>`:''}</div>
 ${opts.map((o,i)=>`<button class="answer ${answered?i===k?'good':i===a?'bad':'':''}" onclick="choose(${i})" ${answered?'disabled':''}><span class="letter">${'ABCDE'[i]}</span><span>${esc(o)}${answered?`<small><b>${i===k?'Đúng':'Sai'}${a===i?' · Bạn chọn':''}.</b> ${esc(why[i])}</small>`:''}</span></button>`).join('')}
 <div class="row" style="margin-top:16px"><button class="soft" onclick="jump(${index-1})" ${index?'':'disabled'}>Câu trước</button>${index<n-1?`<button class="primary" onclick="jump(${index+1})">Câu tiếp theo</button>`:first>=0?`<button class="primary" onclick="jump(${first})">Câu chưa làm</button>`:'<button class="primary" onclick="go(mode)">Chọn chương khác</button>'}</div></div>
 <div class="box"><div class="row"><b>${d===n?'Hoàn thành · '+Math.round(right*100/n)+'% đúng':'Danh sách câu hỏi'}</b><div class="tools">${w?`<button class="soft" onclick="start(chapter,'wrong')">Luyện ${w} câu sai</button>`:''}<button class="soft" onclick="resetQuiz()">Làm lại chương</button></div></div><div class="numbers">${seq.map((t,i)=>`<button class="${i===index?'current ':''}${t in answers?answers[t]===get(t)[2]?'good':'bad':''}" onclick="jump(${i})">${i+1}</button>`).join('')}</div><small>Câu hỏi được biên tập từ TEST BANK FULL.pdf. Số thứ tự khi luyện có thể khác đề gốc. Một số câu thiếu dữ kiện đã được lược bỏ.</small></div></div>`
 if(top)scrollTo(0,0)
}
function route(){
 let path=location.hash.slice(9);if(location.hash.startsWith('#practice'))return go('practice',Object.hasOwn(problems,path)||groups.includes(path)?path:'',false)
 let [,m,c]=location.hash.match(/^#(quiz|fx|book|saved)(all|\d+)?$/)||[]
 go(m||'quiz',keys.includes(c)||c==='all'?c:'',false)
}
onpopstate=route;route()
