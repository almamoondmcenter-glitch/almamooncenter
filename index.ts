import { Buffer } from "node:buffer";
import jpeg from "npm:jpeg-js@0.4.4";
const env=(name:string)=>Deno.env.get(name)!;
const url=env("SUPABASE_URL"),bucket="am-site-media",limit=3145728;
const headers={"Access-Control-Allow-Origin":env("SITE_ORIGIN")||"https://almamoondmcenter-glitch.github.io",
 "Access-Control-Allow-Headers":"authorization,apikey,content-type","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Cache-Control":"no-store"};
const reply=(data:unknown,status=200)=>Response.json(data,{headers,status});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers});
 if(!["GET","POST"].includes(req.method))return reply({},405);
 try{
  const authorization=req.headers.get("authorization")||"";
  if(!/^Bearer \S+$/.test(authorization))return reply({},401);
  const session=await fetch(url+"/rest/v1/rpc/am_web_admin_session",{method:"POST",headers:{authorization,apikey:env("SUPABASE_ANON_KEY"),"Content-Type":"application/json"},body:"{}"});
  if(!session.ok||!["content","manager"].includes((await session.json()).role))return reply({},403);
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const storage=(path:string,body:BodyInit,mime:string)=>fetch(url+"/storage/v1/object/"+path,{method:"POST",headers:{apikey:key,authorization:"Bearer "+key,"Content-Type":mime,"x-upsert":"false"},body});
  if(req.method==="GET"){
   const offset=Number(new URL(req.url).searchParams.get("offset")||0);
   if(!Number.isSafeInteger(offset)||offset<0)return reply({},400);
   const r=await storage("list/"+bucket,JSON.stringify({prefix:"",limit:24,offset,sortBy:{column:"created_at",order:"desc"}}),"application/json");
   if(!r.ok)return reply({},502);
   return reply((await r.json()).map((x:{name:string})=>x.name).filter((n:string)=>/^[a-f0-9]{64}\.jpg$/.test(n)));
  }
  if(req.headers.get("content-type")!=="image/jpeg"||!req.body)return reply({},415);
  const buf=new Uint8Array(limit);let size=0;
  for await(const chunk of req.body){if(size+chunk.length>limit)return reply({},413);buf.set(chunk,size);size+=chunk.length}
  let bytes:Uint8Array<ArrayBuffer>;
  try{
   const pic=jpeg.decode(buf.subarray(0,size),{useTArray:true,maxResolutionInMP:3,maxMemoryUsageInMB:80,tolerantDecoding:false});
   if(Math.max(pic.width,pic.height)>1600)return reply({},413);
   bytes=new Uint8Array(jpeg.encode({width:pic.width,height:pic.height,data:Buffer.from(pic.data)},88).data);
  }catch{return reply({},422)}
  if(bytes.length>limit)return reply({},413);
  const name=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("")+".jpg";
  const saved=await storage(bucket+"/"+name,bytes,"image/jpeg");
  if(saved.ok)return reply({name});
  const check=await fetch(url+"/storage/v1/object/public/"+bucket+"/"+name,{method:"HEAD"});
  return check.ok?reply({name,existing:true}):reply({},502);
 }catch{return reply({},500)}
});
