const groups=['1','3','4','6','7','8','9','10'],types={E:'Exercise',P:'Problem',C:'Case'},labels={E:'Thực hành',P:'Nâng cao',C:'Tình huống'}
const order=Object.keys(problems),unit=id=>id.startsWith('P5-')?'4':id.slice(1).split('-')[0],chapterIds=c=>order.filter(id=>unit(id)===c)
const code=id=>types[id[0]]+' '+id.slice(1)+(['P6-8','P6-9','E6-18'].includes(id)?'A':'')
let finished={},kind='',term=''
try{finished=JSON.parse(localStorage.finExercises)||{}}catch{}
const linkTo=(id,name,style='soft')=>`<button class="${style}" onclick="go('practice','${id}')">${name}</button>`
function practice(key){
 if(problems[key])return lesson(key)
 kind='';term=''
 const list=key?chapterIds(key):order,total=list.filter(k=>finished[k]).length
 main.innerHTML=`<div class="lessonList">${key?linkTo('','Tất cả chương'):''}
 <div class="hero"><span class="cap">${key?'Chương '+num(key):'Phân tích tài chính · UEH'}</span><h1>${key?title[key]:'Bài tập khuyến nghị'}</h1><div class="meta"><span>${icon('book')}Subramanyam · 11e</span><span>${icon('quiz')}${total} / ${list.length} bài đã học</span></div></div>
 <div class="bar row"><h2>${key?'Chọn bài':'Chọn chương'}</h2><div class="tools"><input type="search" aria-label="Tìm bài tập" placeholder="Mã bài, tên công ty…" oninput="term=this.value;updateList()"><select aria-label="Loại bài tập" onchange="kind=this.value;updateList()"><option value="">Tất cả dạng bài</option>${Object.keys(types).map(k=>`<option value="${k}">${types[k]} · ${labels[k]}</option>`).join('')}<option value="todo">Chưa học</option><option value="done">Đã học</option></select></div></div>
 <div id="exerciseList"></div>
 <p class="foot">Theo mục Recommendation Problems trong đề cương và Financial Statement Analysis, ấn bản 11, K. R. Subramanyam. Bản dịch và lời giải do FinNote biên soạn. ${!key||key==='4'?'Problem 5-4 và 5-5 nằm trong nhóm Chương 4 theo đề cương. ':''}${!key||key==='1'?'Ký hiệu “1,5” được đọc là Exercise 1-5.':''}</p></div>`
 updateList()
}
function updateList(){
 const el=document.querySelector('#exerciseList')
 if(!chapter&&!kind&&!term.trim()){
 el.innerHTML='<div class="grid">'+groups.map((c,i)=>{
 const ids=chapterIds(c),d=ids.filter(k=>finished[k]).length,[bg,fg]=colors[keys.indexOf(c)].split(' ')
 return linkTo(c,`<span class="line"><span class="tile" style="--bg:#${bg};--fg:#${fg}">${icon(c,26)}</span><span class="tag">Chương ${num(c)}</span></span><strong>${title[c]}</strong><span class="row small"><span>${ids.length} bài</span><span>${d} đã học</span></span>${track(100*d/ids.length)}`,'card')
 }).join('')+'</div>';return}
 const clean=t=>norm(t).replace(/[–—]/g,'-').trim()
 let ids=(chapter?chapterIds(chapter):order).filter(k=>(!kind||k[0]===kind||kind==='done'&&finished[k]||kind==='todo'&&!finished[k])&&clean(code(k)+' '+k+' '+problems[k].t+' '+problems[k].v).includes(clean(term)))
 el.innerHTML=Object.keys(types).map(g=>{
 let match=ids.filter(k=>k[0]===g)
 if(!match.length)return ''
 return `<h3>${labels[g]} · ${match.length} bài</h3><div class="exerciseGroup">${match.map(k=>linkTo(k,`<span class="problemCode">${code(k)}</span><span>${esc(problems[k].t)}</span><small>${finished[k]?'✓ Đã học':'Tr. '+problems[k].pages}</small>`,'exerciseLink')).join('')}</div>`
 }).join('')||'<p class="box">Không có bài phù hợp. Thử đổi từ khóa hoặc loại bài.</p>'
}
function formatText(text){
 let rows=[],html=''
 function table(){
  if(!rows.length)return
  html+='<div class="scrollTbl" tabindex="0"><table>'+rows.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table></div>';rows=[]
 }
 for(let l of text.split('\n')){
 l=l.trim()
 if(l.includes('|')){rows.push(l.replace(/^\||\|$/g,'').split('|').map(v=>v.trim()));continue}
 table()
 if(l)html+=`<p class="${/^(Bước \d|[a-z][.)] |\d+[.)] |Yêu cầu|Kết luận|Kiểm tra|Đáp số)/.test(l)?'step':''}">${esc(l)}</p>`
 }
 table();return html
}
function lesson(id){
 const item=problems[id],c=unit(id),ids=chapterIds(c),i=ids.indexOf(id)
 const pic=(f,caption)=>`<a class="scan" href="${f}" target="_blank" rel="noopener"><img loading="lazy" alt="${caption}" src="${f}"><span>${caption} · Mở ảnh lớn</span></a>`
 const sources=item.p.map((f,j)=>pic(f,'Trang '+(parseInt(item.pages)+j))).join('')
 const extra=item.ref.map(j=>pic('problems/ref-'+j+'.webp','Trang '+(j>721?'A'+(j-721):j-19))).join('')
 let related=id==='E1-5'?['E1-3']:['E1-6','E1-7','E1-8'].includes(id)?['E1-3','E1-5']:[]
 main.innerHTML=`<div class="work"><div class="row actions">${linkTo(c,'Danh sách chương '+c)}<button class="soft" onclick="markLesson()" id="mark"></button></div>
 <div class="box"><div class="cap">${code(id)} · Trang ${item.pages}</div><h2>${esc(item.t)}</h2>
 <div class="readSwitch"><button data-id="vi" onclick="panel('vi')">Đề tiếng Việt</button><button data-id="en" onclick="panel('en')">Đề gốc tiếng Anh</button><button data-id="sol" onclick="panel('sol')">Lời giải chi tiết</button></div>
 <section id="vi" class="studyText">${formatText(item.v)}</section>
 <section id="en" hidden>${sources}${related.map(k=>`<h3>Dữ liệu từ ${code(k)}</h3>`+problems[k].p.map(f=>pic(f,code(k))).join('')).join('')}</section>
 <section id="sol" class="studyText" hidden><details><summary>Xem lại đề tiếng Việt</summary>${formatText(item.v)}</details>${formatText(item.s)}</section>
 ${extra?`<details class="refs"><summary>Bảng số liệu tham chiếu trong sách</summary>${extra}</details>`:''}
 <div class="row tail">${i?linkTo(ids[i-1],'Bài trước'):linkTo('','Tất cả chương')}${i+1<ids.length?linkTo(ids[i+1],'Bài tiếp theo','primary'):linkTo(c,'Về danh sách bài','primary')}</div></div><p class="foot">K. R. Subramanyam · Financial Statement Analysis, 11e. Số trang theo bản in. Bản dịch và lời giải tham khảo do FinNote soạn.</p></div>`
 panel('vi');markText()
}
function panel(v){
 document.querySelectorAll('.readSwitch button').forEach(b=>{let on=b.dataset.id===v;b.setAttribute('aria-pressed',on);document.getElementById(b.dataset.id).hidden=!on})
}
function markText(){document.getElementById('mark').textContent=finished[chapter]?'✓ Đã học':'Đánh dấu đã học'}
function markLesson(){
 finished[chapter]=!finished[chapter];markText()
 try{localStorage.finExercises=JSON.stringify(finished)}catch{document.getElementById('mark').textContent+=' (chỉ phiên này)'}
}
