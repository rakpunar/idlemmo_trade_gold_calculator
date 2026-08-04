const BASE=10;
let mode='spend';
const $=id=>document.getElementById(id);
function fmt(n){return Number(n).toLocaleString("en-US");}
function spent(send,r){return send+Math.ceil(send*r)+BASE;}
function receiveMode(target,r){
 const fee=Math.ceil(target*r);
 return {trade:target,fee,spent:target+fee+BASE,exact:true};
}
function spendMode(total,r){
 let est=Math.floor((total-BASE)/(1+r));
 let best={trade:est,spent:spent(est,r)};
 let diff=Math.abs(best.spent-total);
 for(let i=-1000;i<=1000;i++){
  let s=est+i;if(s<0)continue;
  let t=spent(s,r),d=Math.abs(t-total);
  if(d<diff){diff=d;best={trade:s,spent:t};}
  if(d===0)break;
 }
 best.fee=Math.ceil(best.trade*r);
 best.exact=best.spent===total;
 return best;
}
function calc(){
 const val=parseInt($("amount").value);
 localStorage.mode=mode;
 localStorage.member=$("member").checked;
 localStorage.amount=$("amount").value;
 if(!val)return;
 const r=$("member").checked?0.10:0.13;
 const res=mode==="spend"?spendMode(val,r):receiveMode(val,r);
 $("trade").textContent=fmt(res.trade);
 $("fee").textContent=fmt(res.fee);
 $("spent").textContent=fmt(res.spent);
 if(mode==="spend"){
   $("headline").textContent="Add "+fmt(res.trade)+" Gold";
   $("note").innerHTML=res.exact?"<span style='color:#22c55e'>✓ Exact amount is possible.</span>":"<span style='color:#fbbf24'>Closest possible total spent: <b>"+fmt(res.spent)+"</b></span>";
 }else{
   $("headline").textContent="Recipient receives "+fmt(val)+" Gold";
   $("note").innerHTML="<span style='color:#22c55e'>Recipient gets exactly the requested amount.</span>";
 }
}
function setMode(m){
 mode=m;
 $("mSpend").classList.toggle("active",m==="spend");
 $("mReceive").classList.toggle("active",m==="receive");
 $("inputLabel").textContent=m==="spend"?"Total Gold You Want To Spend":"Gold Recipient Should Receive";
 calc();
}
$("mSpend").onclick=()=>setMode("spend");
$("mReceive").onclick=()=>setMode("receive");
$("amount").oninput=calc;
$("member").onchange=calc;
$("copy").onclick=()=>{
 navigator.clipboard.writeText(`${$("trade").textContent.replaceAll(",", "")}`);
 $("copy").textContent="Copied!";
 setTimeout(()=>$("copy").textContent="Copy Result",1200);
};
if(localStorage.amount)$("amount").value=localStorage.amount;
$("member").checked=localStorage.member==="true";
setMode(localStorage.mode||"spend");