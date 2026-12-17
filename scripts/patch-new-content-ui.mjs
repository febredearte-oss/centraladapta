import { readFileSync, writeFileSync } from "node:fs";

const FILE="public/index.html";
let html=readFileSync(FILE,"utf8");
const marker="adapta-new-content-v1";
if(html.includes(marker)) process.exit(0);

const css=`<style id="${marker}-style">
#newContentButton{margin-left:auto;display:inline-flex;align-items:center;gap:7px;padding:9px 13px;border:0;border-radius:9px;background:#0A3426;color:#fff;font:800 11px/1 "Montserrat",Arial,sans-serif;letter-spacing:.02em;cursor:pointer}
#newContentButton:hover{background:#07271D}
#newContentDrawer .new-content-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#newContentDrawer .new-content-grid .full{grid-column:1/-1}
#newContentDrawer label{display:grid;gap:6px;font:800 10px/1.2 "Montserrat",Arial,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#36594d}
#newContentDrawer input,#newContentDrawer select,#newContentDrawer textarea{width:100%;box-sizing:border-box;padding:10px 11px;border:1px solid rgba(10,52,38,.18);border-radius:8px;background:#fff;color:#17382e;font:500 13px/1.35 "Montserrat",Arial,sans-serif}
#newContentDrawer textarea{min-height:110px;resize:vertical}
#newContentDrawer .new-content-help{margin:0 0 16px;color:#65776f;font:500 12px/1.5 "Montserrat",Arial,sans-serif}
#newContentDrawer .new-content-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
#newContentDrawer .new-content-cancel{padding:9px 12px;border:1px solid rgba(10,52,38,.18);border-radius:8px;background:#fff;color:#0A3426;font:700 11px "Montserrat",Arial,sans-serif;cursor:pointer}
#newContentDrawer .new-content-save{padding:9px 13px;border:0;border-radius:8px;background:#0A3426;color:#fff;font:800 11px "Montserrat",Arial,sans-serif;cursor:pointer}
@media(max-width:760px){#newContentDrawer .new-content-grid{grid-template-columns:1fr}#newContentDrawer .new-content-grid .full{grid-column:auto}}
</style>`;

const drawer=`<aside class="drawer" id="newContentDrawer" aria-label="Novo conteúdo">
  <div class="drawer-head">
    <div><small>NOVO CONTEÚDO</small><h2>Adicionar ao Banco de ideias</h2></div>
    <button type="button" class="drawer-close" id="newContentClose" aria-label="Fechar">×</button>
  </div>
  <p class="new-content-help">Cadastre aqui conteúdos que ainda não existem na Central. Depois de salvar, ele entra no Banco de ideias e pode receber linha editorial, data e demais detalhes.</p>
  <div class="new-content-grid">
    <label class="full">Título
      <input id="newContentTitle" type="text" placeholder="Ex.: Como funciona a titulação?" autocomplete="off">
    </label>
    <label>Base
      <select id="newContentBase">
        <option value="Base Neutra">Base Neutra</option>
        <option value="Institucional">Institucional</option>
        <option value="Educativo">Educativo</option>
        <option value="Cultura e comunidade">Cultura e comunidade</option>
      </select>
    </label>
    <label>Formato
      <input id="newContentFormat" type="text" placeholder="Ex.: Carrossel · 5 cards">
    </label>
    <label class="full">Tema / bloco
      <input id="newContentTheme" type="text" placeholder="Ex.: Acesso ao tratamento">
    </label>
    <label class="full">Briefing / conteúdo recebido
      <textarea id="newContentBriefing" placeholder="Cole aqui o briefing, roteiro, orientação ou conteúdo interno que você recebeu."></textarea>
    </label>
    <label class="full">Observações
      <textarea id="newContentNotes" placeholder="Pendências, referências, cuidados de revisão, links ou contexto."></textarea>
    </label>
  </div>
  <div class="new-content-actions">
    <button type="button" class="new-content-cancel" id="newContentCancel">Cancelar</button>
    <button type="button" class="new-content-save" id="newContentSave">Adicionar conteúdo</button>
  </div>
</aside>`;

const runtime=`<script id="${marker}-runtime">
(function(){
  function esc(value){
    return String(value||"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }
  function paragraphs(value){
    return String(value||"").trim().split(/\\n{2,}/).map(p=>'<p>'+esc(p).replace(/\\n/g,'<br>')+'</p>').join('');
  }
  function makeBody({base,format,theme,briefing}){
    const tags=[base,format,theme].filter(Boolean).map((tag,i)=>'<span class="tag'+(i===0?' batch-tag':'')+'">'+esc(tag)+'</span>').join('');
    const content=paragraphs(briefing)||'<p>Conteúdo cadastrado internamente. Briefing a complementar.</p>';
    return '<div class="post-body"><div class="meta">'+tags+'</div><div class="block"><h3>Briefing interno</h3>'+content+'</div></div>';
  }
  function drawer(){return document.getElementById("newContentDrawer")}
  function openNew(){
    ["newContentTitle","newContentFormat","newContentTheme","newContentBriefing","newContentNotes"].forEach(id=>{const el=document.getElementById(id);if(el)el.value=""});
    document.getElementById("newContentBase").value="Base Neutra";
    if(typeof openDrawer==="function")openDrawer("newContentDrawer");
    else drawer()?.classList.add("active");
    setTimeout(()=>document.getElementById("newContentTitle")?.focus(),50);
  }
  function closeNew(){
    if(typeof closeDrawer==="function"&&drawer()?.classList.contains("active"))closeDrawer();
    else drawer()?.classList.remove("active");
  }
  async function saveNew(){
    const title=document.getElementById("newContentTitle").value.trim();
    const base=document.getElementById("newContentBase").value.trim()||"Base Neutra";
    const format=document.getElementById("newContentFormat").value.trim();
    const theme=document.getElementById("newContentTheme").value.trim();
    const briefing=document.getElementById("newContentBriefing").value.trim();
    const notes=document.getElementById("newContentNotes").value.trim();
    if(!title){showToast?.("Informe o título do conteúdo.");document.getElementById("newContentTitle").focus();return}

    const actor=String(document.getElementById("currentUser")?.value||"").trim();
    if(!actor){showToast?.("Selecione quem está registrando o conteúdo.");return}
    const central=window.__adaptaCentralState;
    if(!central?.ready?.()){showToast?.("O banco central ainda não está pronto. Tente novamente.");return}

    const remote=await central.read();
    const catalog=Array.isArray(remote?.state?.contentCatalog)?remote.state.contentCatalog:[];
    const items=remote?.state?.items||{};
    const numbers=catalog.map(p=>Number(p.number||0)).filter(Number.isFinite);
    const number=(numbers.length?Math.max(...numbers):0)+1;
    const id="content-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
    const now=new Date().toISOString();
    const post={
      id,number,title,base,
      tags:[base,format,theme].filter(Boolean),
      bodyHtml:makeBody({base,format,theme,briefing})
    };
    const item={
      stage:"ideas",assignedTo:"",date:"",formats:format,finalUrl:"",
      notes,lineId:"",behavior:"main",natures:[],priority:"normal",
      stageChangedAt:now,updatedAt:now
    };

    const button=document.getElementById("newContentSave");
    button.disabled=true;button.textContent="Salvando…";
    try{
      await central.write([
        {path:["contentCatalog"],value:[...catalog,post],remove:false},
        {path:["items",id],value:item,remove:false}
      ],"Conteúdos · novo conteúdo",actor);
      closeNew();
      try{if(typeof switchView==="function")switchView("ideas");if(typeof refresh==="function")refresh()}catch{}
      showToast?.("Novo conteúdo adicionado ao Banco de ideias.");
    }catch(error){
      console.error("Falha ao adicionar novo conteúdo",error);
      showToast?.("Não foi possível adicionar o conteúdo ao banco central.");
    }finally{
      button.disabled=false;button.textContent="Adicionar conteúdo";
    }
  }
  function mountButton(){
    if(document.getElementById("newContentButton"))return;
    const page=document.getElementById("page-contents")||document.querySelector('[data-page-root="contents"]');
    if(!page)return;
    const heading=page.querySelector(".page-header,.page-title-row,header,h1")?.parentElement||page;
    const btn=document.createElement("button");
    btn.id="newContentButton";btn.type="button";btn.textContent="+ Novo conteúdo";
    btn.addEventListener("click",openNew);
    heading.appendChild(btn);
  }
  document.addEventListener("DOMContentLoaded",mountButton,{once:true});
  document.addEventListener("adapta:central-ready",mountButton);
  document.getElementById("newContentClose")?.addEventListener("click",closeNew);
  document.getElementById("newContentCancel")?.addEventListener("click",closeNew);
  document.getElementById("newContentSave")?.addEventListener("click",saveNew);
  setTimeout(mountButton,800);
})();
</script>`;

html=html.replace("</head>",css+"</head>");
html=html.replace("</body>",drawer+"\n"+runtime+"\n</body>");
writeFileSync(FILE,html,"utf8");
console.log("Central Adapta: cadastro de novos conteúdos habilitado na interface.");
