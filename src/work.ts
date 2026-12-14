import type {Store,Ride,Entry} from './model'
import {profiles} from './organization'
export type Work={db:Store;e:Ride;save:(msg?:string)=>void;go:(page:string,r?:Ride)=>void;open:(name:string)=>void}
export function carName(db:Store,a:Entry){return db.cars.find(c=>c.id===a.car)?.name||a.car}
export function shortDate(e:Ride){return new Date(e.date+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'})}
export function mail(w:Work,body:string,to:string,urgent=false){
const {db,e,save}=w
const m={body:body.trim(),to,urgent,read:false,time:new Date().toLocaleTimeString('de-DE'),author:db.person,seen:[db.person],at:Date.now()}
if(!m.body)return
if(to==='Organisation')db.orgMail.unshift({...m,org:e.org})
else e.messages.unshift(m)
save('Lokal gesendet · '+profiles[db.person])
}
export const opts=(a:string[])=>a
export function data(f:HTMLFormElement){return Object.fromEntries(new FormData(f)) as Record<string,string>}
export function csv(rows:string[][]){
const text=rows.map(row=>row.map(cell=>'"'+(/^[\s]*[=@+\-]/.test(cell)?"'":'')+cell.replaceAll('"','""')+'"').join(';')).join('\r\n')
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}))
a.download='Teilnehmer-Demo.csv'
a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
