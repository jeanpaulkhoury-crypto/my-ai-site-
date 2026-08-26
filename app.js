const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
let mode="text";
$$("nav button").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;$$("nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#modeTitle").textContent=b.textContent.trim();$("#prompt").placeholder={text:"Ask anything...",image:"Describe the image...",video:"Describe the video...",code:"Describe the application...",dialogue:"Ask two AI models..."}[mode];});
$("#file").onchange=e=>$("#fileName").textContent=e.target.files[0]?.name||"";
async function loadHistory(){const r=await fetch("/api/history");const h=await r.json();$("#history").innerHTML=h.map(x=>`<div class="hist" title="${esc(x.prompt)}">${x.mode}: ${esc(x.prompt)}</div>`).join("")}
function esc(s){return String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function show(html){$("#welcome").style.display="none";$("#result").innerHTML=html}
$("#composer").onsubmit=async e=>{e.preventDefault();const prompt=$("#prompt").value.trim();if(!prompt)return;$("#send").disabled=true;show(`<div class="result card loading">Working with the real ${mode} API…</div>`);try{
let r,data;
if(mode==="text")r=await fetch("/api/text",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
if(mode==="dialogue")r=await fetch("/api/dialogue",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
if(mode==="image")r=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
if(mode==="code")r=await fetch("/api/code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
if(mode==="video")r=await fetch("/api/video",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
data=await r.json();if(!r.ok)throw Error(data.error||"Request failed");
if(mode==="text")show(`<div class="result card">${esc(data.result)}</div>`);
if(mode==="dialogue")show(`<div class="result"><div class="card"><h3>Model A — GPT-5.6 Luna</h3>${esc(data.modelA)}</div><div class="card"><h3>Model B — GPT-5.6 Terra</h3>${esc(data.modelB)}</div></div>`);
if(mode==="image")show(`<div class="result card"><img class="output-img" src="${data.image}"></div>`);
if(mode==="code")show(`<div class="result card"><h3>Generated project</h3>${data.files.map(f=>`<div class="file-card"><div class="file-head">${esc(f.path)}</div><pre class="file-code">${esc(f.content)}</pre></div>`).join("")}</div>`);
if(mode==="video"){show(`<div class="result card"><div class="loading">Video job ${esc(data.status)} — 0%…</div><div id="videoBox"></div></div>`);pollVideo(data.id)}
$("#prompt").value="";loadHistory();
}catch(e){show(`<div class="result card error">${esc(e.message)}</div>`)}finally{$("#send").disabled=false}};
async function pollVideo(id){for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,3000));const r=await fetch("/api/video/"+id);const v=await r.json();const box=$("#videoBox");if(!box)return;if(v.status==="completed"){box.innerHTML=`<video class="output-video" controls autoplay src="/api/video/${id}/content"></video>`;loadHistory();return}box.previousElementSibling.textContent=`Video job ${v.status} — ${v.progress||0}%…`;if(v.status==="failed")return}}
loadHistory();
