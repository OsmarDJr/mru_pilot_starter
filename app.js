// MRU – Assistente de Estudos Práticos (protótipo)
// Conversa em estados: S0_intro → S1_diag → S2_planejamento → S3_coleta → S4_calculo → S6_grafico → S7_sumario

const cfg = {
  x0: 0.0,
  posicoes_m: [0.15, 0.20, 0.25, 0.30, 0.35, 0.40],
  tolerancia_percent: 5
};

const state = {
  step: "S0_intro",
  answers: {},
  coleta: [],   // {x, t1, t2, t3, tm}
  resultados: {},
};

const chatEl = document.getElementById("chat");
const formEl = document.getElementById("inputForm");
const inputEl = document.getElementById("userInput");

function addMsg(role, text, html=false){
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  const roleEl = document.createElement("div");
  roleEl.className = "role";
  roleEl.textContent = role === "assistant" ? "Assistente" : "Você";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  const content = document.createElement("div");
  content.className = "content";
  if(html){ content.innerHTML = text; } else { content.textContent = text; }
  bubble.appendChild(content);
  wrap.appendChild(roleEl);
  wrap.appendChild(bubble);
  chatEl.appendChild(wrap);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function start(){
  addMsg("assistant", "Bem-vindo(a)! Vamos simular o experimento de MRU e verificar os pré-requisitos. Responda no chat conforme eu pedir.\n\nPronto? (digite: sim)");
}
start();

formEl.addEventListener("submit", (e)=>{
  e.preventDefault();
  const val = inputEl.value.trim();
  if(!val) return;
  addMsg("user", val);
  route(val);
  inputEl.value = "";
});

function route(userText){
  switch(state.step){
    case "S0_intro": return S0_intro(userText);
    case "S1_q1":    return S1_q1(userText);
    case "S1_q2":    return S1_q2(userText);
    case "S1_q3":    return S1_q3(userText);
    case "S2_plan":  return S2_plan(userText);
    case "S3_coleta":return S3_coleta(userText);
    case "S3_t":     return S3_t(userText);
    case "S4_calc":  return S4_calc(userText);
    case "S6_graf":  return S6_graf(userText);
    case "S7_sum":   return S7_sum(userText);
    default:
      addMsg("assistant", "Estado desconhecido. Reiniciando…");
      state.step = "S0_intro"; start();
  }
}

// ===== S0
function S0_intro(txt){
  if(txt.toLowerCase().startsWith("s")){
    addMsg("assistant", "Diagnóstico rápido (marque a alternativa correta com a letra).\n\nQ1) Qual é a expressão da velocidade média?\n a) Δx/Δt\n b) Δt/Δx\n c) x·t\n d) 1/Δt");
    state.step = "S1_q1";
  } else {
    addMsg("assistant", "Sem problemas. Quando quiser começar, digite 'sim'.");
  }
}

// ===== S1 – Trio de questões
function S1_q1(txt){
  const ok = txt.trim().toLowerCase();
  state.answers.q1 = ok;
  const correct = "a";
  addMsg("assistant", ok === correct ? "✔️ Correto!\n\nQ2) No gráfico x vs. t, o coeficiente angular representa:\n a) posição inicial\n b) velocidade\n c) aceleração\n d) tempo inicial" : "❌ Quase! A resposta certa é **a)** (VM = Δx/Δt).\n\nQ2) No gráfico x vs. t, o coeficiente angular representa:\n a) posição inicial\n b) velocidade\n c) aceleração\n d) tempo inicial", true);
  state.step = "S1_q2";
}
function S1_q2(txt){
  const ok = txt.trim().toLowerCase();
  state.answers.q2 = ok;
  const correct = "b";
  addMsg("assistant", ok === correct ? "✔️ Correto!\n\nQ3) A unidade correta de velocidade no SI é:\n a) m\n b) s\n c) m/s\n d) N" : "❌ A resposta certa é **b)** (a inclinação é a velocidade em x vs. t).\n\nQ3) A unidade correta de velocidade no SI é:\n a) m\n b) s\n c) m/s\n d) N", true);
  state.step = "S1_q3";
}
function S1_q3(txt){
  const ok = txt.trim().toLowerCase();
  state.answers.q3 = ok;
  const correct = "c";
  const diagScore = (state.answers.q1==="a") + (state.answers.q2==="b") + (ok==="c");
  let msg = (ok === correct) ? "✔️ Correto!" : "❌ A resposta certa é **c)** (m/s).";
  msg += `\n\nDiagnóstico: ${diagScore}/3. Vamos planejar a coleta.`;
  addMsg("assistant", msg, true);
  addMsg("assistant", "Confirme materiais: rampa principal + rampa auxiliar com leve inclinação, cronômetro, marcações em 0,15–0,40 m. Tudo ok? (sim/não)");
  state.step = "S2_plan";
}

// ===== S2 – Planejamento
function S2_plan(txt){
  if(txt.toLowerCase().startsWith("s")){
    addMsg("assistant", "Ótimo! Vamos coletar dados. Para cada posição final, digite os três tempos (t1 t2 t3) separados por espaço. Ex.: 0.72 0.70 0.71");
    state.coleta = []; // reset
    state.coletaIdx = 0;
    promptProximaPosicao();
    state.step = "S3_t";
  } else {
    addMsg("assistant", "Sem os materiais não conseguimos avançar. Quando estiver pronto, responda 'sim'.");
  }
}

function promptProximaPosicao(){
  const x = cfg.posicoes_m[state.coletaIdx];
  addMsg("assistant", `x = ${x.toFixed(2)} m → informe t1 t2 t3 (s):`);
}

// ===== S3 – Coleta
function S3_t(txt){
  const parts = txt.split(/[,\s]+/).map(Number).filter(v=>!isNaN(v));
  if(parts.length !== 3){
    addMsg("assistant", "Preciso de três tempos (t1 t2 t3). Ex.: 0.72 0.70 0.71");
    return;
  }
  const [t1,t2,t3] = parts;
  const tm = (t1+t2+t3)/3;
  const x = cfg.posicoes_m[state.coletaIdx];
  state.coleta.push({x, t1, t2, t3, tm});
  state.coletaIdx++;
  if(state.coletaIdx < cfg.posicoes_m.length){
    promptProximaPosicao();
  } else {
    // Mostrar tabela resumida
    const table = renderTabela(state.coleta);
    addMsg("assistant", `<div>Coleta concluída. Média por linha (t̄) calculada:</div>${table}<div class="badge">Próximo: cálculos de v=Δx/t̄</div>`, true);
    addMsg("assistant", "Digite 'ok' para calcular v.");
    state.step = "S4_calc";
  }
}

function renderTabela(rows){
  const headers = ["x (m)","t1 (s)","t2 (s)","t3 (s)","t̄ (s)"];
  let html = `<table class="table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>`;
  for(const r of rows){
    html += `<tr><td>${r.x.toFixed(2)}</td><td>${r.t1.toFixed(3)}</td><td>${r.t2.toFixed(3)}</td><td>${r.t3.toFixed(3)}</td><td>${r.tm.toFixed(3)}</td></tr>`;
  }
  html += `</tbody></table>`;
  return html;
}

// ===== S4 – Cálculo v
function S4_calc(txt){
  if(!/^ok$/i.test(txt)){ addMsg("assistant","Digite 'ok' para prosseguir."); return; }
  const calc = state.coleta.map(r=>{
    const dx = r.x - cfg.x0;
    const v = dx / r.tm;
    return {...r, dx, v};
  });
  state.resultados.vs = calc;
  // Tolerância (desvio relativo máximo vs média)
  const vlist = calc.map(r=>r.v);
  const vmean = vlist.reduce((a,b)=>a+b,0) / vlist.length;
  const maxDesvio = Math.max(...vlist.map(v=>Math.abs(v - vmean)/vmean));
  const okTol = (maxDesvio*100) <= cfg.tolerancia_percent;

  let html = `<div><span class="badge">v por linha</span></div>`;
  html += `<table class="table"><thead><tr><th>x (m)</th><th>t̄ (s)</th><th>Δx (m)</th><th>v=Δx/t̄ (m/s)</th></tr></thead><tbody>`;
  for(const r of calc){
    html += `<tr><td>${r.x.toFixed(2)}</td><td>${r.tm.toFixed(3)}</td><td>${r.dx.toFixed(3)}</td><td>${r.v.toFixed(3)}</td></tr>`;
  }
  html += `</tbody></table>`;
  html += `<div>v̄ = ${vmean.toFixed(3)} m/s • desvio máx = ${(maxDesvio*100).toFixed(1)}% → ${okTol? "✅ dentro da tolerância":"⚠️ acima da tolerância"}</div>`;

  addMsg("assistant", html, true);
  addMsg("assistant", "Agora vamos ajustar a reta x = a·t + b (MQO). Digite 'ajustar' para continuar.");
  state.step = "S6_graf";
}

// ===== S6 – Regressão
function S6_graf(txt){
  if(!/^ajustar$/i.test(txt)){ addMsg("assistant","Digite 'ajustar' para prosseguir."); return; }
  // Dados: pares (t, x) usando tm e x
  const xs = state.coleta.map(r=>r.tm); // t
  const ys = state.coleta.map(r=>r.x);  // x
  const n = xs.length;
  const mean = arr => arr.reduce((a,b)=>a+b,0)/arr.length;
  const mx = mean(xs), my = mean(ys);
  let num=0, den=0;
  for(let i=0;i<n;i++){ num += (xs[i]-mx)*(ys[i]-my); den += (xs[i]-mx)**2; }
  const a = num/den;           // slope
  const b = my - a*mx;         // intercept
  // R2
  let ssTot=0, ssRes=0;
  for(let i=0;i<n;i++){
    const yi = ys[i];
    const yhat = a*xs[i]+b;
    ssTot += (yi-my)**2;
    ssRes += (yi-yhat)**2;
  }
  const R2 = 1 - (ssRes/ssTot);

  state.resultados.reg = {a,b,R2};

  const vmean = state.resultados.vs.reduce((s,r)=>s+r.v,0)/state.resultados.vs.length;
  const diff = Math.abs(a - vmean)/vmean*100;

  const html = `
  <div class="badge">Ajuste linear</div>
  <div>Equação horária estimada: <strong>x(t) = ${a.toFixed(3)}·t ${b>=0?"+":"-"} ${Math.abs(b).toFixed(3)}</strong> (m)</div>
  <div>R² = ${R2.toFixed(4)}</div>
  <div>Comparação: a ≈ v̄ → diferença ${(diff).toFixed(1)}%</div>
  <hr/>
  <button id="btnExport">Exportar JSON</button>
  `;
  addMsg("assistant", html, true);
  setTimeout(()=>{
    const btn = document.getElementById("btnExport");
    if(btn){
      btn.addEventListener("click", ()=>{
        const payload = {
          config: cfg,
          coleta: state.coleta,
          resultados: state.resultados,
          diag: state.answers
        };
        const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "mru_resultados.json";
        a.click();
        URL.revokeObjectURL(url);
      });
    }
  }, 0);
  addMsg("assistant", "Se quiser, digite 'sumario' para ver um resumo e orientações de redação.", false);
  state.step = "S7_sum";
}

// ===== S7 – Sumário e orientações
function S7_sum(txt){
  if(!/^sumario$/i.test(txt)){
    addMsg("assistant","Encerramos o piloto. Você pode recarregar a página para recomeçar.");
    return;
  }
  const {a,b,R2} = state.resultados.reg;
  const vmean = state.resultados.vs.reduce((s,r)=>s+r.v,0)/state.resultados.vs.length;
  const resumo = `Resumo e próximos passos:
• Velocidade média (v̄): ${vmean.toFixed(3)} m/s
• Ajuste: x(t) = ${a.toFixed(3)}·t ${b>=0?"+":"-"} ${Math.abs(b).toFixed(3)} (R²=${R2.toFixed(3)})
• Interpretação: a≈v (inclinação ~ velocidade), b≈x₀ (posição inicial).
• Redação: descreva materiais e método, apresente a tabela (t1,t2,t3,t̄,Δx,v), insira o gráfico x vs t com equação e R², discuta tolerância (±${cfg.tolerancia_percent}%), principais fontes de erro e conclua com a equação horária final.`;
  addMsg("assistant", resumo);
}
