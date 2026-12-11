const STORAGE_KEY = "finwise_transactions_v1";
const palette = ["#3476e4", "#8b70df", "#f39a42", "#16a879", "#e4779b", "#54aeb4", "#8797ad", "#d1a64d"];
const categoryIcons = {Food:"◒",Shopping:"◇",Transport:"↗",Bills:"▤",Health:"＋",Education:"▣",Entertainment:"♫",Salary:"↙",Freelance:"✦",Other:"•"};
const $ = (id) => document.getElementById(id);
let transactions = loadTransactions();
let showAll = false;

function loadTransactions(){
  try { const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(raw) ? raw : seedData(); }
  catch { return seedData(); }
}
function seedData(){
  const now = new Date();
  const d = (dayOffset) => { const d = new Date(now); d.setDate(d.getDate()-dayOffset); return d.toISOString().slice(0,10); };
  return [
    {id:1,name:"Monthly salary",category:"Salary",type:"income",amount:32000,date:d(2),note:""},
    {id:2,name:"Grocery store",category:"Food",type:"expense",amount:1850,date:d(1),note:""},
    {id:3,name:"Internet bill",category:"Bills",type:"expense",amount:799,date:d(3),note:""},
    {id:4,name:"Freelance project",category:"Freelance",type:"income",amount:4500,date:d(5),note:""},
    {id:5,name:"Metro & cab",category:"Transport",type:"expense",amount:620,date:d(6),note:""},
    {id:6,name:"New headphones",category:"Shopping",type:"expense",amount:2199,date:d(8),note:""},
    {id:7,name:"Lunch with friends",category:"Food",type:"expense",amount:540,date:d(10),note:""}
  ];
}
function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }
function money(value){ return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value); }
function currentMonth(tx){ const now=new Date(); const d=new Date(tx.date+"T00:00:00"); return d.getMonth()===now.getMonth() && d.getFullYear()===now.getFullYear(); }
function totals(list){ return list.reduce((a,t)=>{a[t.type]+=Number(t.amount);return a;},{income:0,expense:0}); }
function render(){
  const monthTx=transactions.filter(currentMonth), sums=totals(monthTx);
  const balance=transactions.reduce((n,t)=>n+(t.type==="income"?Number(t.amount):-Number(t.amount)),0);
  $("totalBalance").textContent=money(balance);
  $("totalIncome").textContent=money(sums.income);
  $("totalExpense").textContent=money(sums.expense);
  const rate=sums.income ? Math.round(((sums.income-sums.expense)/sums.income)*100) : 0;
  $("savingsRate").textContent=rate+"%";
  $("savingsStatus").textContent=rate>=20?"Great saving habit":rate>=0?"Room to improve":"Spending exceeds income";
  $("balanceTrend").textContent=balance>=0?"Positive balance":"Review your spending";
  renderTransactions(); renderBreakdown(monthTx); renderChart(); renderInsight(monthTx);
}
function renderTransactions(){
  const sorted=[...transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  const rows=showAll?sorted:sorted.slice(0,5);
  $("transactionRows").innerHTML=rows.map(t=>`<tr><td><div class="tx-name"><span class="tx-icon">${categoryIcons[t.category]||"•"}</span>${escapeHTML(t.name)}</div></td><td>${escapeHTML(t.category)}</td><td>${formatDate(t.date)}</td><td class="${t.type==="income"?"amount-income":"amount-expense"}">${t.type==="income"?"+":"−"}${money(t.amount)}</td></tr>`).join("");
  $("emptyTransactions").classList.toggle("hidden",transactions.length>0);
}
function renderBreakdown(list){
  const expenses=list.filter(t=>t.type==="expense");
  const total=expenses.reduce((s,t)=>s+Number(t.amount),0);
  $("donutTotal").textContent=money(total);
  const grouped={}; expenses.forEach(t=>grouped[t.category]=(grouped[t.category]||0)+Number(t.amount));
  const entries=Object.entries(grouped).sort((a,b)=>b[1]-a[1]).slice(0,6);
  let cursor=0; const segments=entries.map(([cat,val],i)=>{const start=cursor;cursor+=total?val/total*100:0;return `${palette[i]} ${start}% ${cursor}%`;});
  $("donutChart").style.background=segments.length?`conic-gradient(${segments.join(",")})`:"conic-gradient(#dce6f8 0 100%)";
  $("categoryLegend").innerHTML=entries.length?entries.map(([cat,val],i)=>`<div class="category-item"><i style="background:${palette[i]}"></i><span>${escapeHTML(cat)}</span><strong>${Math.round(val/total*100)}%</strong></div>`).join(""):`<div class="empty-state">No expenses recorded this month.</div>`;
}
function renderChart(){
  const count=Number($("chartPeriod").value), now=new Date(), months=[];
  for(let i=count-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({year:d.getFullYear(),month:d.getMonth(),label:d.toLocaleString("en-IN",{month:"short"})});}
  const monthData=months.map(m=>{const list=transactions.filter(t=>{const d=new Date(t.date+"T00:00:00");return d.getFullYear()===m.year&&d.getMonth()===m.month;});return {...totals(list),label:m.label};});
  const max=Math.max(10000,...monthData.flatMap(m=>[m.income,m.expense]))*1.12;
  $("chartBars").innerHTML=monthData.map(m=>`<div class="month-group"><div class="bar income" title="Income: ${money(m.income)}" style="height:${m.income/max*100}%"></div><div class="bar expense" title="Expenses: ${money(m.expense)}" style="height:${m.expense/max*100}%"></div><span class="month-label">${m.label}</span></div>`).join("");
}
function renderInsight(list){
  const sums=totals(list), expenses=list.filter(t=>t.type==="expense"), total=sums.expense;
  if(!transactions.length){$("insightTitle").textContent="Your money story starts here";$("insightText").textContent="Add a few transactions and FinWise will highlight useful patterns in your spending.";return;}
  if(!list.length){$("insightTitle").textContent="A fresh month, a fresh start";$("insightText").textContent="No transactions recorded this month yet. Add income and expenses to unlock your monthly insights.";$("tipText").textContent="Tip: Set a realistic monthly spending limit before the month gets busy.";return;}
  const byCat={};expenses.forEach(t=>byCat[t.category]=(byCat[t.category]||0)+Number(t.amount));
  const top=Object.entries(byCat).sort((a,b)=>b[1]-a[1])[0];
  if(sums.income>0 && sums.expense>sums.income){$("insightTitle").textContent="Your spending is above your income";$("insightText").textContent=`You have spent ${money(sums.expense-sums.income)} more than you earned this month. Review non-essential purchases.`;$("tipText").textContent="Try a 24-hour pause before making non-essential purchases.";}
  else if(top){$("insightTitle").textContent=`${top[0]} is your top expense category`;$("insightText").textContent=`You spent ${money(top[1])} on ${top[0].toLowerCase()} this month (${Math.round(top[1]/total*100)}% of your expenses). Keep an eye on this category.`;$("tipText").textContent=sums.income?`Your current savings are ${money(sums.income-sums.expense)}. Consider moving a fixed amount into savings after payday.`:"Tip: Record your income too, so FinWise can estimate your savings rate.";}
  else{$("insightTitle").textContent="You're building a useful money habit";$("insightText").textContent="Keep recording transactions to reveal your spending patterns.";$("tipText").textContent="Consistency matters more than perfection. Log expenses as they happen.";}
}
function formatDate(date){return new Date(date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function openModal(){ $("transactionModal").classList.remove("hidden"); $("txDate").value=new Date().toISOString().slice(0,10); $("txName").focus(); }
function closeModal(){ $("transactionModal").classList.add("hidden"); $("transactionForm").reset(); $("formError").textContent=""; }
$("openModal").addEventListener("click",openModal);
$("closeModal").addEventListener("click",closeModal);
$("cancelModal").addEventListener("click",closeModal);
$("transactionModal").addEventListener("click",e=>{if(e.target===$("transactionModal"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("transactionForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("txName").value.trim(),amount=Number($("txAmount").value),date=$("txDate").value;
  if(!name||!Number.isFinite(amount)||amount<=0||!date){$("formError").textContent="Please enter a valid name, amount and date.";return;}
  transactions.push({id:Date.now(),name,amount,type:$("txType").value,category:$("txCategory").value,date,note:$("txNote").value.trim()});
  persist();render();closeModal();
});
$("chartPeriod").addEventListener("change",renderChart);
$("refreshInsights").addEventListener("click",()=>{renderInsight(transactions.filter(currentMonth));$("refreshInsights").innerHTML='Insights refreshed <span>✓</span>';setTimeout(()=>{$("refreshInsights").innerHTML='Refresh insights <span>↻</span>';},1400);});
$("viewAll").addEventListener("click",e=>{e.preventDefault();showAll=!showAll;$("viewAll").textContent=showAll?"Show less ↑":"View all →";renderTransactions();});
$("exportBtn").addEventListener("click",()=>{
  const header=["Name","Type","Category","Amount","Date","Note"];
  const rows=transactions.map(t=>[t.name,t.type,t.category,t.amount,t.date,t.note||""]);
  const csv=[header,...rows].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="finwise-transactions.csv";a.click();URL.revokeObjectURL(url);
});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>$("sidebar").classList.remove("open")));
$("todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
render();
