const $ = id => document.getElementById(id);
const modules = [
 ['Module 1 – Linear Programming','materials/module-1-linear-programming.pdf'],
 ['Module 2 – Simplex Method','materials/module-2-simplex-method.pdf'],
 ['Module 3 – Two-Phase Method and Big M','materials/module-3-two-phase-and-big-m.pdf'],
 ['Module 4 – Duality','materials/module-4-duality.pdf'],
 ['Module 5 – LP Formulation and Review','materials/module-5-lp-formulation-and-review.pptx']
];
$('moduleList').innerHTML = modules.map(([name,file])=>`<div class="module-card"><strong>${name}</strong><a href="${file}" download>Download</a></div>`).join('');

function showPage(id){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===id));
 document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
 $('mainNav').classList.remove('open'); window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
$('menuBtn').addEventListener('click',()=>$('mainNav').classList.toggle('open'));


const zero=()=>[0n,1n], one=()=>[1n,1n];
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){const t=a%b;a=b;b=t;}return a||1n;}
function Q(n,d=1n){n=BigInt(n);d=BigInt(d);if(d===0n)throw Error('A fraction cannot have a zero denominator.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];}
function qadd(a,b){return Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);}
function qneg(a){return Q(-a[0],a[1]);}
function qsub(a,b){return qadd(a,qneg(b));}
function qmul(a,b){return Q(a[0]*b[0],a[1]*b[1]);}
function qdiv(a,b){if(b[0]===0n)throw Error('Division by zero.');return Q(a[0]*b[1],a[1]*b[0]);}
function qcmp(a,b){const v=a[0]*b[1]-b[0]*a[1];return v<0n?-1:v>0n?1:0;}
function qs(a){return a[1]===1n?String(a[0]):`${a[0]}/${a[1]}`;}
function qnum(a){return Number(a[0])/Number(a[1]);}
function parseQ(s){
 const t=String(s).trim().replace(/\s/g,'');
 let m=t.match(/^([+-]?\d+)\/([+-]?\d+)$/); if(m)return Q(m[1],m[2]);
 m=t.match(/^([+-]?)(\d*)(?:\.(\d+))?$/);
 if(!m || (!m[2]&&!m[3])) throw Error(`Invalid number "${s}". Use an integer, decimal, or fraction such as 3/4.`);
 const sign=m[1]==='-'?-1n:1n, whole=m[2]||'0', dec=m[3]||'', den=10n**BigInt(dec.length);
 return Q(sign*(BigInt(whole)*den+BigInt(dec||'0')),den);
}
function parseVector(s){const parts=s.split(',').map(x=>x.trim());if(!parts.length||parts.some(x=>!x))throw Error('Enter comma-separated coefficients, such as 3, 4.');return parts.map(parseQ);}
function parseProblem(objectiveId, constraintsId){
 const c=parseVector($(objectiveId).value);
 const lines=$(constraintsId).value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!lines.length)throw Error('Enter at least one constraint.');
 const rows=lines.map((line,i)=>{
  const m=line.match(/^(.+?)\s*(<=|≤)\s*(.+)$/);
  if(!m)throw Error(`Constraint ${i+1}: use coefficients <= RHS, for example 2, -3 <= 5.`);
  const a=parseVector(m[1]); if(a.length!==c.length)throw Error(`Constraint ${i+1} must have ${c.length} coefficients.`);
  const b=parseQ(m[3]); if(qcmp(b,zero())<0)throw Error(`Constraint ${i+1} has a negative RHS. This version requires non-negative RHS values.`);
  return {a,b};
 });
 return {c,rows,n:c.length,m:rows.length};
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function sumTerms(a,vars){return a.map((v,i)=>`${qs(v)}${vars[i]}`).join(' + ').replace(/\+ -/g,'− ');}
function buildModel(p){
 const vars=Array.from({length:p.n},(_,i)=>`X${i+1}`);
 const objective=`Max Z = ${sumTerms(p.c,vars)}`;
 const constraints=p.rows.map((r,i)=>`${sumTerms(r.a,vars)} ≤ ${qs(r.b)}`);
 return `<div class="result-section"><h3>Part 1 – LP Model</h3>
 <div class="step"><b>Step 1: Identify the decision variables</b><p>${vars.map(v=>`${v} = decision variable`).join('<br>')}</p></div>
 <div class="step"><b>Step 2: Write the objective function</b><div class="formula">${esc(objective)}</div><p>The objective is to maximize Z.</p></div>
 <div class="step"><b>Step 3: Write the constraints</b><div class="formula">${constraints.map(esc).join('\n')}</div></div>
 <div class="step"><b>Step 4: Non-negativity restrictions</b><div class="formula">${vars.join(' ≥ 0, ')} ≥ 0</div></div>
 <p class="good"><b>Mathematical model completed.</b> The model uses the coefficients entered above.</p></div>`;
}
function solve2(A,B,C,D,E,Fv){
 const det=qsub(qmul(A,D),qmul(B,C)); if(det[0]===0n)return null;
 return [qdiv(qsub(qmul(E,D),qmul(B,Fv)),det),qdiv(qsub(qmul(A,Fv),qmul(E,C)),det)];
}
function feasible(pt,rows){
 if(qcmp(pt[0],zero())<0||qcmp(pt[1],zero())<0)return false;
 return rows.every(r=>qcmp(qadd(qmul(r.a[0],pt[0]),qmul(r.a[1],pt[1])),r.b)<=0);
}
function cornerPoints(rows){
 const boundaries=[...rows,{a:[one(),zero()],b:zero()},{a:[zero(),one()],b:zero()}],pts=[];
 for(let i=0;i<boundaries.length;i++)for(let j=i+1;j<boundaries.length;j++){
  const a=boundaries[i],b=boundaries[j],pt=solve2(a.a[0],a.a[1],b.a[0],b.a[1],a.b,b.b);
  if(pt&&feasible(pt,rows)&&!pts.some(p=>qcmp(p[0],pt[0])===0&&qcmp(p[1],pt[1])===0))pts.push(pt);
 }
 return pts;
}
function objectiveAt(c,p){return qadd(qmul(c[0],p[0]),qmul(c[1],p[1]));}
function renderCorner(p,pts){
 const scored=pts.map(pt=>({pt,z:objectiveAt(p.c,pt)})).sort((a,b)=>-qcmp(a.z,b.z));
 if(!scored.length)return `<div class="result-section"><h3>Part 3 – Corner Principle</h3><p>No feasible corner points were found. Check the constraints and feasible region.</p></div>`;
 const rows=scored.map((v,i)=>`<tr><td>${i+1}</td><td>(${qs(v.pt[0])}, ${qs(v.pt[1])})</td><td>${qs(p.c[0])}(${qs(v.pt[0])}) + ${qs(p.c[1])}(${qs(v.pt[1])})</td><td>${qs(v.z)}</td></tr>`).join('');
 return `<div class="result-section"><h3>Part 3 – Corner Principle</h3>
 <div class="step"><b>Step 1: Identify the boundary lines</b><p>Set each constraint to equality and include the coordinate axes X1 = 0 and X2 = 0.</p></div>
 <div class="step"><b>Step 2: Find and check intersections</b><p>Each pair of boundary lines is solved simultaneously. Points that do not satisfy every constraint are excluded.</p></div>
 <div class="step"><b>Step 3: Evaluate the objective function at each feasible vertex</b>
 <table class="result-table"><tr><th>No.</th><th>Vertex (X1, X2)</th><th>Substitution</th><th>Z</th></tr>${rows}</table></div>
 <p class="good"><b>Conclusion:</b> The largest objective value is ${qs(scored[0].z)} at (${qs(scored[0].pt[0])}, ${qs(scored[0].pt[1])}).</p></div>`;
}
function renderGraph(p,pts){
 const W=760,H=440,pad=48,vals=pts.map(pt=>[qnum(pt[0]),qnum(pt[1])]);
 const maxX=Math.max(10,...vals.map(v=>v[0]+2)),maxY=Math.max(10,...vals.map(v=>v[1]+2));
 let lines='';
 for(let x=0;x<=maxX;x++){const px=pad+x*(W-2*pad)/maxX;lines+=`<line x1="${px}" y1="${pad}" x2="${px}" y2="${H-pad}" stroke="#e6ebf3"/>`;}
 for(let y=0;y<=maxY;y++){const py=H-pad-y*(H-2*pad)/maxY;lines+=`<line x1="${pad}" y1="${py}" x2="${W-pad}" y2="${py}" stroke="#e6ebf3"/>`;}
 const sx=x=>pad+x*(W-2*pad)/maxX, sy=y=>H-pad-y*(H-2*pad)/maxY;
 let boundary='';
 p.rows.forEach(r=>{
  const a=qnum(r.a[0]),b=qnum(r.a[1]),c=qnum(r.b);
  let x1=0,y1=0,x2=maxX,y2=0;
  if(Math.abs(b)>1e-10){y1=c/b;y2=(c-a*maxX)/b;}
  else{x1=c/a;x2=x1;y1=0;y2=maxY;}
  boundary+=`<line x1="${sx(x1)}" y1="${sy(y1)}" x2="${sx(x2)}" y2="${sy(y2)}" stroke="#315fb3" stroke-width="3"/>`;
 });
 let polygon='';
 if(vals.length>=3){
  const cx=vals.reduce((s,v)=>s+v[0],0)/vals.length,cy=vals.reduce((s,v)=>s+v[1],0)/vals.length;
  vals.sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));
  polygon=`<polygon points="${vals.map(v=>`${sx(v[0])},${sy(v[1])}`).join(' ')}" fill="#f3c735" fill-opacity=".32" stroke="#c69a00" stroke-width="2"/>`;
 }
 const dots=vals.map(v=>`<circle cx="${sx(v[0])}" cy="${sy(v[1])}" r="5" fill="#152b5a"/>`).join('');
 return `<div class="result-section"><h3>Part 2 – Graphical Method</h3>
 <div class="step"><b>Step 1: Write each inequality as a boundary equation.</b><p>Replace ≤ with = to draw each boundary line.</p></div>
 <div class="step"><b>Step 2: Find the intercepts.</b><p>For each line, set X1 = 0 to find the vertical intercept and X2 = 0 to find the horizontal intercept.</p></div>
 <div class="step"><b>Step 3: Test the inequality.</b><p>The origin (0, 0) is tested when it is not on the boundary. A true result means the feasible side includes the origin; otherwise, it is on the opposite side.</p></div>
 <div class="step"><b>Step 4: Graph the boundary lines and feasible region.</b><svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Constraint graph">${lines}<line x1="${pad}" y1="${H-pad}" x2="${W-pad}" y2="${H-pad}" stroke="#17213c" stroke-width="2"/><line x1="${pad}" y1="${H-pad}" x2="${pad}" y2="${pad}" stroke="#17213c" stroke-width="2"/>${polygon}${boundary}${dots}<text x="${W-24}" y="${H-pad+22}" font-size="15">X1</text><text x="${pad-24}" y="${pad-12}" font-size="15">X2</text></svg><p class="hint">The shaded polygon represents the feasible region based on the detected feasible vertices.</p></div>
 <div class="step"><b>Step 5: State the best vertex.</b><p>The objective function is evaluated at the feasible vertices in Part 3.</p></div></div>`;
}
function renderTableau(T,basis,pivotCol=-1,pivotRow=-1,decisionCount=0){
 const n=T[0].length-1;
 const names=Array.from({length:n},(_,j)=>j<decisionCount?`X${j+1}`:`S${j-decisionCount+1}`);
 let html='<div style="overflow-x:auto"><table class="result-table"><tr><th>BV</th>'+names.map((name,j)=>`<th class="${j===pivotCol?'pivot-col':''}">${name}</th>`).join('')+'<th>RHS</th></tr>';
 T.forEach((row,i)=>{const bv=i===T.length-1?'Z':basis[i];html+=`<tr class="${i===pivotRow?'pivot-row':''}"><th>${i===T.length-1?'Z':`X${bv+1}`}</th>`+row.map((v,j)=>`<td class="${j===pivotCol&&i===pivotRow?'pivot-cell':j===pivotCol?'pivot-col':i===pivotRow?'pivot-row':''}">${qs(v)}</td>`).join('')+'</tr>';});
 return html+'</table></div>';
}
function simplex(p){
 if(p.rows.some(r=>r.a.length!==p.n))throw Error('Coefficient count mismatch.');
 const n=p.n,m=p.m,total=n+m+1;
 let T=p.rows.map((r,i)=>[...r.a,...Array.from({length:m},(_,j)=>i===j?one():zero()),r.b]);
 T.push([...p.c.map(qneg),...Array.from({length:m+1},zero)]);
 let basis=p.rows.map((_,i)=>n+i),history=[];
 for(let iteration=0;iteration<100;iteration++){
  const z=T[m];let pc=-1;
  for(let j=0;j<total-1;j++)if(qcmp(z[j],zero())<0&&(pc<0||qcmp(z[j],z[pc])<0))pc=j;
  if(pc<0)return {T,basis,history,n,m};
  let pr=-1,best=null;
  for(let i=0;i<m;i++)if(qcmp(T[i][pc],zero())>0){
   const ratio=qdiv(T[i][total-1],T[i][pc]);
   if(best===null||qcmp(ratio,best)<0){best=ratio;pr=i;}
  }
  if(pr<0)throw Error('The objective is unbounded: no positive entry exists in the selected pivot column.');
  const old=T.map(row=>row.slice()),pivot=T[pr][pc],pivotRow=old[pr].map(v=>qdiv(v,pivot));
  const details=[];
  const next=old.map((row,i)=>{
   if(i===pr)return pivotRow;
   const factor=row[pc],newRow=row.map((v,j)=>qsub(v,qmul(factor,pivotRow[j])));
   details.push({i,factor,old:row,newRow});return newRow;
  });
  history.push({tableau:old,basis:basis.slice(),pc,pr,pivot,pivotRow,details,enter:pc<n?`X${pc+1}`:`S${pc-n+1}`,leave:basis[pr]<n?`X${basis[pr]+1}`:`S${basis[pr]-n+1}`});
  T=next;basis[pr]=pc;
 }
 throw Error('The simplex iteration limit was reached. Check for degeneracy or a cycling problem.');
}
function renderSimplex(p,res){
 const total=p.n+p.m+1;
 const vars=[...Array.from({length:p.n},(_,i)=>`X${i+1}`),...Array.from({length:p.m},(_,i)=>`S${i+1}`)];
 let html=`<div class="result-section"><h3>Part 4 – Simplex Method</h3>
 <div class="step"><b>Step 1: Convert the LP model into standard form.</b><p>For each ≤ constraint, add a slack variable. Move the objective terms to the left side.</p><div class="formula">Z ${p.c.map((v,i)=>`− (${qs(v)})X${i+1}`).join(' ')} = 0<br>${p.rows.map((r,i)=>r.a.map((v,j)=>`${qs(v)}X${j+1}`).join(' + ')+` + S${i+1} = ${qs(r.b)}`).join('\n')}<br>${vars.join(' ≥ 0, ')} ≥ 0</div></div>
 <div class="step"><b>Step 2: Understand the tableau columns.</b><p>BV = Basic Variable; X = decision variable; S = slack variable; Z = objective row; RHS = right-hand side.</p></div>`;
 html+=`<div class="step"><b>Initial Tableau</b>${renderTableau(res.history.length?res.history[0].tableau:res.T,p.rows.map((_,i)=>p.n+i),-1,-1,p.n)}</div>`;
 res.history.forEach((s,i)=>{
  html+=`<div class="step"><b>Iteration ${i+1}: Select the pivot.</b>
  <p><b>Pivot column:</b> ${s.enter}, selected from the leftmost negative entry in the Z-row. <b>Pivot row:</b> ${s.leave}, selected by the smallest non-negative ratio using positive pivot-column entries. <b>Pivot element:</b> ${qs(s.pivot)}.</p>
  <p><b>Replacement ratios:</b></p><ul>${s.tableau.slice(0,p.m).map((r,k)=>qcmp(r[s.pc],zero())>0?`<li>Row ${k+1}: ${qs(r[p.n+p.m])} ÷ ${qs(r[s.pc])} = ${qs(qdiv(r[p.n+p.m],r[s.pc]))}</li>`:`<li>Row ${k+1}: skipped because pivot-column entry ${qs(r[s.pc])} is not positive.</li>`).join('')}</ul>
  <p><b>Highlighted tableau before pivotal elimination:</b> blue = pivot column, green = pivot row, yellow = pivot element.</p>
  ${renderTableau(s.tableau,s.basis,s.pc,s.pr,p.n)}
  <p><b>Pivotal elimination:</b> First divide every entry in the pivot row by k = ${qs(s.pivot)}.</p>
  <div class="formula">New pivot row = Old pivot row ÷ ${qs(s.pivot)}<br>${s.pivotRow.map((v,j)=>`${vars[j]||'RHS'}: ${qs(s.tableau[s.pr][j])} ÷ ${qs(s.pivot)} = ${qs(v)}`).join('\n')}</div>`;
  s.details.forEach(d=>{
   html+=`<p><b>Row ${d.i+1}:</b> New row = Old row − (P × New pivot row), where P = ${qs(d.factor)}.</p><div class="formula">${d.newRow.map((v,j)=>`${vars[j]||'RHS'}: ${qs(d.old[j])} − (${qs(d.factor)} × ${qs(s.pivotRow[j])}) = ${qs(v)}`).join('\n')}</div>`;
  });
  html+=`<p><b>New tableau after iteration ${i+1}:</b></p>${renderTableau(i+1<res.history.length?res.history[i+1].tableau:res.T,i+1<res.history.length?res.history[i+1].basis:res.basis,-1,-1,p.n)}</div>`;
 });
 const rhs=res.T[p.m][total-1];
 const vals=Array.from({length:p.n},(_,j)=>{const row=res.basis.indexOf(j);return row<0?zero():res.T[row][total-1];});
 html+=`<div class="step"><b>Optimality test</b><p>There are no negative entries remaining in the Z-row, so the current basic feasible solution is optimal.</p></div>
 <div class="good"><b>Final answer:</b><br>${vals.map((v,i)=>`X${i+1} = ${qs(v)}`).join('<br>')}<br>Maximum Z = ${qs(rhs)}</div></div>`;
 return html;
}
function runIndependent(config, renderer, needsTwo=false){
 $(config.error).textContent='';$(config.result).innerHTML='';
 try{
  const p=parseProblem(config.objective,config.constraints);
  if(needsTwo && p.n!==2)throw Error('This method requires exactly two decision variables. Enter two coefficients in the objective function.');
  const html=renderer(p);
  $(config.result).innerHTML=html;
 }catch(e){$(config.error).textContent=e.message;}
}
const examples={
 model:['3, 4','2, 1 <= 8\n1, 0 <= 5\n0, 1 <= 6'],
 graph:['3, 2','1, 1 <= 8\n1, 0 <= 5\n0, 1 <= 6'],
 corner:['3, 2','1, 1 <= 8\n1, 0 <= 5\n0, 1 <= 6'],
 simplex:['8, 10','2, 1 <= 50\n1, 2 <= 70']
};
function resetSolver(key, prefix){
 $(prefix+'Objective').value=examples[key][0];$(prefix+'Constraints').value=examples[key][1];
 $(prefix+'Result').innerHTML='';$(prefix+'Error').textContent='';
}
$('modelBtn').addEventListener('click',()=>runIndependent({objective:'modelObjective',constraints:'modelConstraints',error:'modelError',result:'modelResult'},buildModel));
$('graphBtn').addEventListener('click',()=>runIndependent({objective:'graphObjective',constraints:'graphConstraints',error:'graphError',result:'graphResult'},p=>{const pts=cornerPoints(p.rows);return renderGraph(p,pts);},true));
$('cornerBtn').addEventListener('click',()=>runIndependent({objective:'cornerObjective',constraints:'cornerConstraints',error:'cornerError',result:'cornerResult'},p=>renderCorner(p,cornerPoints(p.rows)),true));
$('simplexBtn').addEventListener('click',()=>runIndependent({objective:'simplexObjective',constraints:'simplexConstraints',error:'simplexError',result:'simplexResult'},p=>renderSimplex(p,simplex(p))));
$('modelReset').addEventListener('click',()=>resetSolver('model','model'));
$('graphReset').addEventListener('click',()=>resetSolver('graph','graph'));
$('cornerReset').addEventListener('click',()=>resetSolver('corner','corner'));
$('simplexReset').addEventListener('click',()=>resetSolver('simplex','simplex'));
