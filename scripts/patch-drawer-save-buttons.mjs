import { readFileSync, writeFileSync } from "node:fs";

const FILE="public/index.html";
let html=readFileSync(FILE,"utf8");
const ids=["saveDetails","saveCalendarEntry","saveLine"];
let changed=0;

for(const id of ids){
  const tagRe=new RegExp(`<button([^>]*\\bid=["']${id}["'][^>]*)>`,"g");
  html=html.replace(tagRe,(full,attrs)=>{
    const cleaned=attrs
      .replace(/\sdata-close(?:=["'][^"']*["'])?/g,"")
      .replace(/\sdata-close\b/g,"");
    if(cleaned!==attrs) changed++;
    return `<button${cleaned}>`;
  });
}

if(!changed) throw new Error("Nenhum botão de salvar com data-close encontrado.");
writeFileSync(FILE,html,"utf8");
console.log(`Central Adapta: removido data-close prematuro de ${changed} botão(ões) de salvar.`);
