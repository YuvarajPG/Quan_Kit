import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
export function localDb(){
 const sqlite=new DatabaseSync(":memory:");
 for(const sql of readdirSync("drizzle").filter(x=>x.endsWith(".sql")).sort())sqlite.exec(readFileSync("drizzle/"+sql,"utf8"));
 return {prepare:sql=>({bind:(...args)=>({
   first:async()=>sqlite.prepare(sql).get(...args),
   run:async()=>({meta:sqlite.prepare(sql).run(...args)})
 })})};
}
