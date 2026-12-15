import {NextResponse} from "next/server";
export const dynamic="force-dynamic";
export const revalidate=0;
const SOURCE="https://narrative-detective-mm83cbhp5-zaksayman-lgtm.vercel.app/api/scan";
export async function GET(){
 try{
  const response=await fetch(SOURCE,{cache:"no-store",headers:{"Accept":"application/json"}});
  const data=await response.json();
  if(!response.ok)return NextResponse.json({status:"error",message:data?.message||"Live scan source is temporarily unavailable."},{status:response.status});
  return NextResponse.json(data,{headers:{"Cache-Control":"no-store, max-age=0"}});
 }catch{
  return NextResponse.json({status:"error",message:"Live scan source could not be reached. Please retry."},{status:503});
 }
}