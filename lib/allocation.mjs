// Measured evidence breadth is not purchase likelihood or preference confidence.
// Each slot is a specific official question + a successful AI model identifier.
const key=(q,m)=>q+'|'+m;
export function evidenceSlots(gift){return [...new Set((gift.models??[]).map(m=>key(gift.question,m)))];}
export function portfolio(gifts,claims,coverage,week){
 const chosen=gifts.filter(g=>claims[g.id]&&(!week||g.week===week));
 const covered=new Set(chosen.flatMap(evidenceSlots)),themes=new Set(chosen.map(g=>g.theme));
 const possible=new Set(coverage.filter(r=>!week||r.week===week).flatMap(r=>r.models.map(m=>key(r.question,m))));
 return {covered:[...covered],themes:[...themes],possible:possible.size,picked:chosen.length};
}
export function allocate(gifts,claims,coverage,week,budget,mode='balance'){
 const port=portfolio(gifts,claims,coverage,week),have=new Set(port.covered),themed=new Set(port.themes);
 const valid=gifts.filter(g=>g.estimate.threshold<=budget&&(!week||g.week===week));
 const rows=valid.map(g=>({...g,additional:evidenceSlots(g).filter(s=>!have.has(s)).length,newTheme:!themed.has(g.theme),agreement:g.modelCount?g.models.length/g.modelCount:0,reserved:claims[g.id]||''}));
 const base=(x,y)=>y.fit-x.fit||y.mentions-x.mentions||x.estimate.threshold-y.estimate.threshold||x.name.localeCompare(y.name);
 let sort;
 if(mode==='discover')sort=(x,y)=>Number(y.newTheme)-Number(x.newTheme)||Number(y.models.length<=2)-Number(x.models.length<=2)||x.agreement-y.agreement||y.additional-x.additional||base(x,y);
 else if(mode==='consensus')sort=(x,y)=>y.agreement-x.agreement||base(x,y);
 else sort=(x,y)=>Number(y.newTheme)-Number(x.newTheme)||y.additional-x.additional||y.agreement-x.agreement||base(x,y);
 const available=rows.filter(g=>!g.reserved).sort(sort);
 return {...port,best:available[0]??null,available,rows:[...available,...rows.filter(g=>g.reserved)]};
}
export const allocationClient='const key=(q,m)=>q+"|"+m;'+evidenceSlots.toString()+portfolio.toString()+allocate.toString()+';';
