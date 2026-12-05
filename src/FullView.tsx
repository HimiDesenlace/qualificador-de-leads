import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  CHANNEL_LABEL, EXPERIENCE_READY, INTEREST_FULL, OBJECTIONS, OTHER_DECIDERS, PILLAR_LABEL, PILLAR_MAX, PRODUCT, RADAR,
  RESERVED, ROLE, START_FULL, TICKET, VOLUME, KNOWS_COST_POINTS, TRIGGER_POINTS, CNPJ_READY_POINTS, SUPPLIER_READY_POINTS,
  HOT, WARM, qualifyFull, type Channel, type FullInput, type Objection, type Pillar,
} from "./lib/bant.ts";
import { EMPTY_FILTER, HISTORY_KEY, byChannel, filterHistory, historyToCsv, parseHistory, type FullRecord, type HistoryFilter } from "./lib/history.ts";
import { INTEREST_OPTIONS, type Interest, type Temperature } from "./lib/qualify.ts";
import { downloadText } from "./lib/download.ts";
import { ChoiceGroup } from "./components/ChoiceGroup.tsx";
import { Radar } from "./components/Radar.tsx";
import { DEMO_FULL_FORM, DEMO_HISTORY } from "./demoFull.ts";
import { BackupButtons, useToast, useShortcuts } from "kit-ui-portfolio";
import { SendToCadence } from "./components/SendToCadence.tsx";

const PILLARS: Pillar[] = ["budget", "authority", "need", "timeline"];
const yesNo = (points: number) => ({ sim: { label: "Sim", points }, nao: { label: "Não", points: 0 } });

const BLANK: FullInput = {
  ticket: "nao_sabe", reserved: "nao", knowsTotalCost: false, role: "pesquisador", otherDeciders: "precisa_convencer",
  interest: "pesquisando", product: "escolhendo", volume: "amostras", startWindow: "sem_prazo", hasTrigger: false,
  importExperience: "nunca_importou", hasCnpj: false, radar: "nao_tem", talkedToSupplier: false, channel: "anuncio", objections: [],
};

/** Por que cada critério pesa o que pesa (aparece em "Como os pesos funcionam"). */
const WHY: Record<Pillar, string[]> = {
  budget: [
    "Ticket do 1º lote (até 14): mostra se a operação comporta consultoria; acima de US$ 150 mil o ganho é pequeno porque o lead já está no topo.",
    "Verba separada (até 8): dinheiro reservado encurta o ciclo; 'em parte' vale metade.",
    "Já estimou o custo total (3): quem já viu frete e tributos tem expectativa mais realista.",
  ],
  authority: [
    "Papel na decisão (até 15): é o critério mais pesado do pilar, porque falar com quem decide muda tudo.",
    "Outros decisores (até 10): decisor que precisa convencer alguém ausente atrasa a reunião.",
    "Trava: Authority abaixo de 8 segura o lead em morno, mesmo com pontuação alta.",
  ],
  need: [
    "Interesse (até 10): consultoria é o serviço principal; Canton Fair vem logo atrás.",
    "Produto/NCM (até 8): com produto definido dá para estimar custo e tratamento administrativo.",
    "Volume (até 7): contêiner cheio pede mais apoio do que amostras.",
  ],
  timeline: [
    "Prazo (até 15): quanto mais perto, mais urgente a reunião.",
    "Gatilho com data (10): feira, estação ou fim de estoque transformam interesse em prazo.",
    "Trava: 'sem prazo' segura o lead em morno.",
  ],
};

function loadHistory(): FullRecord[] {
  return parseHistory(localStorage.getItem(HISTORY_KEY)) ?? DEMO_HISTORY;
}

export function FullView({ toggle }: { toggle: ReactNode }) {
  const [leadName, setLeadName] = useState(DEMO_FULL_FORM.leadName);
  const [company, setCompany] = useState(DEMO_FULL_FORM.company);
  const [email, setEmail] = useState(DEMO_FULL_FORM.email);
  const [notes, setNotes] = useState(DEMO_FULL_FORM.notes);
  const [input, setInput] = useState<FullInput>(DEMO_FULL_FORM.input);
  const [history, setHistory] = useState<FullRecord[]>(loadHistory);
  const [filter, setFilter] = useState<HistoryFilter>(EMPTY_FILTER);

  useEffect(() => localStorage.setItem(HISTORY_KEY, JSON.stringify(history)), [history]);
  const notify = useToast();
  const searchRef = useRef<HTMLInputElement>(null);
  useShortcuts([
    { key: "s", label: "Salvar", run: () => save() },
    { key: "/", label: "Buscar", run: () => searchRef.current?.focus() },
  ]);

  const r = useMemo(() => qualifyFull(input), [input]);
  const visible = filterHistory(history, filter);
  const channels = byChannel(history);
  const set = <K extends keyof FullInput>(k: K, v: FullInput[K]) => setInput((i) => ({ ...i, [k]: v }));
  const toggleObjection = (o: Objection) => set("objections", input.objections.includes(o) ? input.objections.filter((x) => x !== o) : [...input.objections, o]);

  function fill(f: typeof DEMO_FULL_FORM) {
    setLeadName(f.leadName); setCompany(f.company); setEmail(f.email); setNotes(f.notes); setInput(f.input);
  }

  function save() {
    if (!leadName.trim()) {
      notify("Informe o nome do lead para salvar.", "erro");
      return;
    }
    const rec: FullRecord = {
      id: crypto.randomUUID(), leadName: leadName.trim(), company: company.trim(), email: email.trim(), notes: notes.trim(), input,
      total: r.total, temperature: r.temperature, readiness: r.readiness, savedAt: new Date().toISOString(),
      pillars: { budget: r.pillars.budget.points, authority: r.pillars.authority.points, need: r.pillars.need.points, timeline: r.pillars.timeline.points },
    };
    setHistory((h) => [rec, ...h]);
    notify(`${rec.leadName} salvo no histórico como ${rec.temperature}.`);
    fill({ leadName: "", company: "", email: "", notes: "", input: BLANK });
  }

  return (
    <div className="page" id="conteudo" tabIndex={-1}>
      <header className="hero topline">
        <div>
          <p className="eyebrow">Rotina de SDR · consultoria de importação · modo completo</p>
          <h1>Qualificação BANT do lead de importação</h1>
          <p className="lead">
            Budget, Authority, Need e Timeline, mais a prontidão operacional (CNPJ, Radar, fornecedor). Cada pilar vale
            25 pontos; o app mostra o radar, o que ainda falta e o roteiro de perguntas para a próxima conversa.
          </p>
        </div>
        {toggle}
      </header>

      <div className="disclaimer" role="note">
        <strong>Critério didático:</strong> o BANT é um modelo conhecido de vendas, mas os pesos e as travas daqui foram
        definidos por mim, como exercício de estudo. <b>Não é um método oficial</b> nem o processo de nenhuma empresa.
      </div>

      <main className="grid">
        <section className="card">
          <div className="card-head">
            <h2>Conversa de qualificação</h2>
            <div className="actions">
              <button type="button" className="btn" onClick={() => fill(DEMO_FULL_FORM)}>Exemplo</button>
              <button type="button" className="btn" onClick={() => fill({ leadName: "", company: "", email: "", notes: "", input: BLANK })}>Limpar</button>
            </div>
          </div>
          <div className="fields" style={{ marginTop: 14 }}>
            <div className="field"><label htmlFor="f-lead">Lead</label><input id="f-lead" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Nome do contato" /></div>
            <div className="field"><label htmlFor="f-company">Empresa</label><input id="f-company" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          </div>

          <fieldset className="pillar-set"><legend><b>B</b> Budget · orçamento</legend>
            <ChoiceGroup label="Ticket estimado do primeiro lote" options={TICKET} value={input.ticket} onChange={(v) => set("ticket", v)} />
            <ChoiceGroup label="Tem verba separada?" options={RESERVED} value={input.reserved} onChange={(v) => set("reserved", v)} />
            <ChoiceGroup label="Já estimou o custo total (frete + tributos)?" options={yesNo(KNOWS_COST_POINTS)} value={input.knowsTotalCost ? "sim" : "nao"} onChange={(v) => set("knowsTotalCost", v === "sim")} />
          </fieldset>
          <fieldset className="pillar-set"><legend><b>A</b> Authority · decisão</legend>
            <ChoiceGroup label="Papel de quem está falando" options={ROLE} value={input.role} onChange={(v) => set("role", v)} />
            <ChoiceGroup label="Outros decisores" options={OTHER_DECIDERS} value={input.otherDeciders} onChange={(v) => set("otherDeciders", v)} />
          </fieldset>
          <fieldset className="pillar-set"><legend><b>N</b> Need · necessidade</legend>
            <ChoiceGroup label="Interesse principal" options={INTEREST_FULL} value={input.interest} onChange={(v) => set("interest", v)} />
            <ChoiceGroup label="Produto e NCM" options={PRODUCT} value={input.product} onChange={(v) => set("product", v)} />
            <ChoiceGroup label="Volume esperado" options={VOLUME} value={input.volume} onChange={(v) => set("volume", v)} />
          </fieldset>
          <fieldset className="pillar-set"><legend><b>T</b> Timeline · prazo</legend>
            <ChoiceGroup label="Prazo para começar" options={START_FULL} value={input.startWindow} onChange={(v) => set("startWindow", v)} />
            <ChoiceGroup label="Tem um gatilho com data (feira, estação, fim de estoque)?" options={yesNo(TRIGGER_POINTS)} value={input.hasTrigger ? "sim" : "nao"} onChange={(v) => set("hasTrigger", v === "sim")} />
          </fieldset>
          <fieldset className="pillar-set ops"><legend>Prontidão operacional <span className="muted small">(não entra no BANT)</span></legend>
            <ChoiceGroup label="Experiência com importação" options={EXPERIENCE_READY} value={input.importExperience} onChange={(v) => set("importExperience", v)} />
            <ChoiceGroup label="Habilitação no Siscomex (Radar)" options={RADAR} value={input.radar} onChange={(v) => set("radar", v)} />
            <ChoiceGroup label="Empresa com CNPJ?" options={yesNo(CNPJ_READY_POINTS)} value={input.hasCnpj ? "sim" : "nao"} onChange={(v) => set("hasCnpj", v === "sim")} />
            <ChoiceGroup label="Já falou com fornecedor?" options={yesNo(SUPPLIER_READY_POINTS)} value={input.talkedToSupplier ? "sim" : "nao"} onChange={(v) => set("talkedToSupplier", v === "sim")} />
          </fieldset>
          <fieldset className="pillar-set ops"><legend>Contexto <span className="muted small">(não pontua)</span></legend>
            <div className="fields">
              <div className="field">
                <label htmlFor="f-channel">Canal de origem</label>
                <select id="f-channel" value={input.channel} onChange={(e) => set("channel", e.target.value as Channel)}>
                  {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor="f-email">E-mail</label><input id="f-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            </div>
            <div className="question">
              <span className="label">Objeções que apareceram</span>
              <div className="choices">
                {(Object.keys(OBJECTIONS) as Objection[]).map((o) => (
                  <button key={o} type="button" aria-pressed={input.objections.includes(o)} className={`choice ${input.objections.includes(o) ? "is-active" : ""}`} onClick={() => toggleObjection(o)}>
                    {OBJECTIONS[o].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="field" style={{ marginTop: 12 }}><label htmlFor="f-notes">Observação</label><input id="f-notes" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </fieldset>
          <div className="form-foot">
            <span className="hint">O histórico fica salvo só neste navegador.</span>
            <button type="button" className="btn btn-primary" onClick={save} disabled={!leadName.trim()}>Salvar no histórico</button>
          </div>
        </section>

        <section className="card result" aria-live="polite">
          <h2>Resultado BANT</h2>
          <div className={`temp temp-${r.temperature}`}>
            <div><strong>{r.temperature}</strong><p>{r.reason}</p></div>
            <div className="score"><b>{r.total}</b><span className="small"> / 100</span></div>
          </div>
          <div className="bant">
            <Radar values={PILLARS.map((p) => r.pillars[p].points)} max={PILLAR_MAX} />
            <div className="bars">
              {PILLARS.map((p) => (
                <div key={p} className={`pbar ${r.pillars[p].hit ? "is-hit" : ""}`}>
                  <div className="pbar-head"><span>{PILLAR_LABEL[p]}</span><b>{r.pillars[p].points}/25</b></div>
                  <div className="pbar-track"><i style={{ width: `${(r.pillars[p].points / 25) * 100}%` }} /><em style={{ left: "60%" }} /></div>
                  <small>{r.pillars[p].items.map((it) => `${it.label}: ${it.points}/${it.max}`).join(" · ")}</small>
                </div>
              ))}
              <p className="small muted">{r.pillarsHit} de 4 pilares batidos (linha = 60%, 15 pontos)</p>
            </div>
          </div>
          {r.locks.length > 0 && <div className="locks">{r.locks.map((l) => <p key={l}>🔒 {l}</p>)}</div>}
          <div className="ready">
            <div className="pbar-head"><span>Prontidão operacional</span><b>{r.readiness}/100</b></div>
            <div className="pbar-track ready-track"><i style={{ width: `${r.readiness}%` }} /></div>
            <small className="muted">{r.readinessGaps.length ? `Falta: ${r.readinessGaps.join(" · ")}` : "Pronto para operar: experiência, CNPJ, Radar e fornecedor."}</small>
          </div>
          <div className="next">
            <span>Próximo passo sugerido</span>
            <h3>{r.nextStep.title}</h3>
            <p>{r.nextStep.description}</p>
            <SendToCadence nome={leadName} empresa={company} interesse={INTEREST_FULL[input.interest].label} temperatura={r.temperature} pontuacao={r.total} />
          </div>
          <div className="script">
            <h3>Roteiro para a próxima conversa</h3>
            {r.script.length === 0 ? <p className="small muted">Nada pendente: todos os pilares batidos e operação pronta.</p> : r.script.map((s) => (
              <div key={s.topic}><b>{s.topic}</b><ul>{s.questions.map((q) => <li key={q}>{q}</li>)}</ul></div>
            ))}
          </div>
        </section>
      </main>

      <details className="card weights" open>
        <summary><h2>Como os pesos funcionam</h2><span className="hint">Faixas: quente ≥ {HOT} · morno ≥ {WARM} · frio abaixo disso</span></summary>
        <div className="weights-grid">
          {PILLARS.map((p) => (
            <div key={p}><h3>{PILLAR_LABEL[p]}</h3><ul>{WHY[p].map((w) => <li key={w}>{w}</li>)}</ul></div>
          ))}
        </div>
        <p className="note">Prontidão operacional (0–100): experiência até 30 · Radar até 30 · CNPJ 20 · fornecedor 20. Ela não muda a temperatura, mas entra no próximo passo e no roteiro.</p>
      </details>

      <section className="card saved">
        <div className="card-head">
          <h2>Histórico de qualificações</h2>
          <div className="actions">
            <button type="button" className="btn btn-small" onClick={() => { downloadText("qualificacoes-bant.csv", historyToCsv(visible)); notify(`CSV com ${visible.length} qualificação(ões) baixado.`); }} disabled={visible.length === 0}>Exportar CSV ({visible.length})</button>
            <BackupButtons app="qualificador-de-leads" what="histórico de qualificações" data={history} validate={(d) => (Array.isArray(d) ? parseHistory(JSON.stringify(d)) : null)} onRestore={setHistory} />
            <button type="button" className="btn btn-small" onClick={() => { setHistory(DEMO_HISTORY); notify("Exemplo recarregado.", "info"); }}>Recarregar exemplo</button>
          </div>
        </div>
        <div className="filters">
          <select aria-label="Temperatura" value={filter.temperature} onChange={(e) => setFilter({ ...filter, temperature: e.target.value as Temperature | "todos" })}>
            <option value="todos">Todas as temperaturas</option><option value="quente">Quente</option><option value="morno">Morno</option><option value="frio">Frio</option>
          </select>
          <select aria-label="Canal" value={filter.channel} onChange={(e) => setFilter({ ...filter, channel: e.target.value as Channel | "todos" })}>
            <option value="todos">Todos os canais</option>
            {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}
          </select>
          <select aria-label="Interesse" value={filter.interest} onChange={(e) => setFilter({ ...filter, interest: e.target.value as Interest | "todos" })}>
            <option value="todos">Todos os interesses</option>
            {(Object.keys(INTEREST_OPTIONS) as Interest[]).map((i) => <option key={i} value={i}>{INTEREST_OPTIONS[i].label}</option>)}
          </select>
          <select aria-label="Pilar não batido" value={filter.missingPillar} onChange={(e) => setFilter({ ...filter, missingPillar: e.target.value as Pillar | "nenhum" })}>
            <option value="nenhum">Qualquer pilar</option>
            {PILLARS.map((p) => <option key={p} value={p}>Falta {PILLAR_LABEL[p].split(" · ")[0]}</option>)}
          </select>
          <input ref={searchRef} className="search" aria-label="Buscar no histórico" placeholder="Buscar lead, empresa, nota… (atalho /)" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        </div>
        {visible.length === 0 ? <div className="ui-empty"><span className="ui-empty-icon" aria-hidden="true">⌕</span><b>Nenhuma qualificação com esses filtros.</b><span>Limpe os filtros ou salve uma qualificação nova.</span>{history.length > 0 && <button type="button" className="btn btn-small" onClick={() => setFilter(EMPTY_FILTER)}>Limpar filtros</button>}</div> : (
          <table className="table" style={{ marginTop: 8 }}>
            <thead><tr><th>Lead</th><th>Canal</th><th>B · A · N · T</th><th>Total</th><th>Prontidão</th><th>Temperatura</th><th>Salvo em</th><th></th></tr></thead>
            <tbody>
              {visible.map((h) => (
                <tr key={h.id}>
                  <td><b>{h.leadName}</b><div className="small muted">{h.company || INTEREST_OPTIONS[h.input.interest].label}</div></td>
                  <td className="muted">{CHANNEL_LABEL[h.input.channel]}</td>
                  <td className="mini-bars">{PILLARS.map((p) => <i key={p} title={`${PILLAR_LABEL[p]}: ${h.pillars[p]}`} className={h.pillars[p] >= 15 ? "hit" : ""} style={{ height: `${4 + (h.pillars[p] / 25) * 18}px` }} />)}</td>
                  <td><b>{h.total}</b></td>
                  <td className="muted">{h.readiness}</td>
                  <td><span className={`badge badge-${h.temperature}`}>{h.temperature}</span></td>
                  <td className="muted">{new Date(h.savedAt).toLocaleDateString("pt-BR")}</td>
                  <td><div className="actions" style={{ justifyContent: "flex-end" }}>
                    <button type="button" className="btn btn-small" onClick={() => { fill({ leadName: h.leadName, company: h.company, email: h.email, notes: h.notes, input: h.input }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Revisar</button>
                    <button type="button" className="btn btn-small" onClick={() => setHistory((l) => l.filter((x) => x.id !== h.id))}>Remover</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {channels.length > 0 && (
          <p className="note">Por canal: {channels.map((c) => `${CHANNEL_LABEL[c.channel]} ${c.total} (${c.quentes} quente${c.quentes === 1 ? "" : "s"})`).join(" · ")}. Leads “Lead Exemplo…” são fictícios.</p>
        )}
      </section>
    </div>
  );
}
