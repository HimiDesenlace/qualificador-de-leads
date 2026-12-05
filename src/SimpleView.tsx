import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  EXPERIENCE_OPTIONS,
  HOT_THRESHOLD,
  INTEREST_OPTIONS,
  START_OPTIONS,
  CNPJ_POINTS,
  SUPPLIER_POINTS,
  WARM_THRESHOLD,
  qualify,
  type QualificationInput,
  type Temperature,
} from "./lib/qualify.ts";
import {
  STORAGE_KEY,
  addQualification,
  countByTemperature,
  filterByTemperature,
  parseSaved,
  removeQualification,
  serializeSaved,
  sortForReview,
  type SavedQualification,
} from "./lib/savedList.ts";
import { DEMO_FORM, DEMO_LIST } from "./demo.ts";
import { ChoiceGroup } from "./components/ChoiceGroup.tsx";
import { useToast, useShortcuts } from "kit-ui-portfolio";
import { SendToCadence } from "./components/SendToCadence.tsx";

function loadList(): SavedQualification[] {
  return parseSaved(localStorage.getItem(STORAGE_KEY)) ?? DEMO_LIST;
}

const BLANK_INPUT: QualificationInput = {
  importExperience: "nunca_importou",
  hasCnpj: false,
  interest: "pesquisando",
  startWindow: "sem_prazo",
  talkedToSupplier: false,
};

const yesNo = (points: number) => ({ sim: { label: "Sim", points }, nao: { label: "Não", points: 0 } });

export function SimpleView({ toggle }: { toggle: ReactNode }) {
  const [leadName, setLeadName] = useState(DEMO_FORM.leadName);
  const [company, setCompany] = useState(DEMO_FORM.company);
  const [email, setEmail] = useState(DEMO_FORM.email);
  const [notes, setNotes] = useState(DEMO_FORM.notes);
  const [input, setInput] = useState<QualificationInput>(DEMO_FORM.input);
  const [list, setList] = useState<SavedQualification[]>(loadList);
  const [filter, setFilter] = useState<Temperature | "todos">("todos");

  useEffect(() => localStorage.setItem(STORAGE_KEY, serializeSaved(list)), [list]);

  const result = useMemo(() => qualify(input), [input]);
  const counts = countByTemperature(list);
  const visible = sortForReview(filterByTemperature(list, filter));

  const set = <K extends keyof QualificationInput>(key: K, value: QualificationInput[K]) => setInput((i) => ({ ...i, [key]: value }));

  const notify = useToast();
  useShortcuts([{ key: "s", label: "Salvar", run: () => save() }]);

  function save() {
    if (!leadName.trim()) {
      notify("Informe o nome do lead para salvar.", "erro");
      return;
    }
    const item: SavedQualification = {
      id: crypto.randomUUID(),
      leadName: leadName.trim(),
      company: company.trim(),
      email: email.trim(),
      notes: notes.trim(),
      input,
      score: result.score,
      temperature: result.temperature,
      savedAt: new Date().toISOString(),
    };
    setList((l) => addQualification(l, item));
    notify(`${item.leadName} salvo como ${item.temperature}.`);
    clearForm();
  }

  function clearForm() {
    setLeadName("");
    setCompany("");
    setEmail("");
    setNotes("");
    setInput(BLANK_INPUT);
  }

  function review(q: SavedQualification) {
    setLeadName(q.leadName);
    setCompany(q.company);
    setEmail(q.email);
    setNotes(q.notes);
    setInput(q.input);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="page" id="conteudo" tabIndex={-1}>
      <header className="hero topline">
        <div>
          <p className="eyebrow">Rotina de SDR · consultoria de importação · modo simplificado</p>
          <h1>Esse lead está quente, morno ou frio?</h1>
          <p className="lead">
            Responda cinco perguntas da primeira conversa. O qualificador soma os pontos, explica o motivo e sugere o
            próximo passo: agendar reunião, nutrir ou não priorizar agora.
          </p>
        </div>
        {toggle}
      </header>

      <div className="disclaimer" role="note">
        <strong>Critério didático:</strong> os pesos e as faixas foram definidos por mim, como exercício de estudo a
        partir da rotina de SDR. <b>Não é um método oficial</b> de qualificação nem o processo de nenhuma empresa.
      </div>

      <main className="grid">
        <section className="card">
          <div className="card-head">
            <h2>Qualificação</h2>
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setLeadName(DEMO_FORM.leadName); setCompany(DEMO_FORM.company); setEmail(DEMO_FORM.email); setNotes(DEMO_FORM.notes); setInput(DEMO_FORM.input); }}>Exemplo</button>
              <button type="button" className="btn" onClick={clearForm}>Limpar</button>
            </div>
          </div>

          <div className="fields" style={{ marginTop: 14 }}>
            <div className="field">
              <label htmlFor="leadName">Lead</label>
              <input id="leadName" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="Nome do contato" />
            </div>
            <div className="field">
              <label htmlFor="company">Empresa (opcional)</label>
              <input id="company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
          </div>

          <ChoiceGroup label="Experiência com importação" options={EXPERIENCE_OPTIONS} value={input.importExperience} onChange={(v) => set("importExperience", v)} />
          <ChoiceGroup label="Tem empresa com CNPJ para importar?" options={yesNo(CNPJ_POINTS)} value={input.hasCnpj ? "sim" : "nao"} onChange={(v) => set("hasCnpj", v === "sim")} />
          <ChoiceGroup label="Interesse principal" options={INTEREST_OPTIONS} value={input.interest} onChange={(v) => set("interest", v)} />
          <ChoiceGroup label="Prazo para começar" options={START_OPTIONS} value={input.startWindow} onChange={(v) => set("startWindow", v)} />
          <ChoiceGroup label="Já falou com algum fornecedor?" options={yesNo(SUPPLIER_POINTS)} value={input.talkedToSupplier ? "sim" : "nao"} onChange={(v) => set("talkedToSupplier", v === "sim")} />

          <div className="fields" style={{ marginTop: 14 }}>
            <div className="field">
              <label htmlFor="email">E-mail (opcional)</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="notes">Observação</label>
              <input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>

          <div className="form-foot">
            <span className="hint">As qualificações ficam salvas só neste navegador (localStorage).</span>
            <button type="button" className="btn btn-primary" onClick={save} disabled={!leadName.trim()}>Salvar na lista</button>
          </div>
        </section>

        <section className="card result" aria-live="polite">
          <h2>Resultado</h2>
          <div className={`temp temp-${result.temperature}`}>
            <div>
              <strong>{result.temperature}</strong>
              <p>{result.reason}</p>
            </div>
            <div className="score"><b>{result.score}</b><span className="small"> / 100</span></div>
          </div>
          <div className="meter" aria-hidden="true"><span style={{ left: `${result.score}%` }} /></div>
          <div className="meter-legend"><span>frio &lt; {WARM_THRESHOLD}</span><span>morno {WARM_THRESHOLD}–{HOT_THRESHOLD - 1}</span><span>quente ≥ {HOT_THRESHOLD}</span></div>

          <table className="table crit">
            <thead><tr><th>Critério</th><th>Resposta</th><th>Pontos</th></tr></thead>
            <tbody>
              {result.criteria.map((c) => (
                <tr key={c.criterion}>
                  <td>{c.criterion}</td>
                  <td className="muted">{c.answer}</td>
                  <td>{c.points}/{c.max}<span className="pts-bar"><i style={{ width: `${(c.points / c.max) * 100}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="next">
            <span>Próximo passo sugerido</span>
            <h3>{result.nextStep.title}</h3>
            <p>{result.nextStep.description}</p>
            <SendToCadence nome={leadName} empresa={company} interesse={INTEREST_OPTIONS[input.interest].label} temperatura={result.temperature} pontuacao={result.score} />
          </div>
        </section>
      </main>

      <section className="card saved">
        <div className="card-head">
          <h2>Qualificações salvas</h2>
          <div className="tabs" role="tablist">
            {(["todos", "quente", "morno", "frio"] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={filter === t} className={`tab ${filter === t ? "is-active" : ""}`} onClick={() => setFilter(t)}>
                {t === "todos" ? "Todos" : t.charAt(0).toUpperCase() + t.slice(1)}
                <span className="count">{t === "todos" ? counts.total : counts[t]}</span>
              </button>
            ))}
          </div>
        </div>
        {visible.length === 0 ? (
          <div className="ui-empty"><span className="ui-empty-icon" aria-hidden="true">＋</span><b>Nenhuma qualificação aqui ainda.</b><span>Responda as perguntas acima e clique em “Salvar na lista”.</span></div>
        ) : (
          <table className="table" style={{ marginTop: 10 }}>
            <thead><tr><th>Lead</th><th>Interesse</th><th>Pontos</th><th>Temperatura</th><th>Salvo em</th><th></th></tr></thead>
            <tbody>
              {visible.map((q) => (
                <tr key={q.id}>
                  <td><b>{q.leadName}</b>{q.company && <div className="small muted">{q.company}</div>}</td>
                  <td>{INTEREST_OPTIONS[q.input.interest].label}{q.notes && <div className="small muted">{q.notes}</div>}</td>
                  <td>{q.score}</td>
                  <td><span className={`badge badge-${q.temperature}`}>{q.temperature}</span></td>
                  <td className="muted">{new Date(q.savedAt).toLocaleDateString("pt-BR")}</td>
                  <td>
                    <div className="actions" style={{ justifyContent: "flex-end" }}>
                      <button type="button" className="btn btn-small" onClick={() => review(q)}>Revisar</button>
                      <button type="button" className="btn btn-small" onClick={() => setList((l) => removeQualification(l, q.id))} aria-label={`Remover ${q.leadName}`}>Remover</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="note">Na primeira visita a lista vem com leads fictícios (Lead Exemplo A, B…) para demonstrar. Dá para remover um por um.</p>
      </section>

      <footer className="foot">
        Pesos: experiência até 25 · CNPJ 20 · interesse até 25 · prazo até 20 · fornecedor 10. Faixas: quente ≥ {HOT_THRESHOLD}, morno ≥ {WARM_THRESHOLD}, frio abaixo
        disso. Lead sem prazo definido fica no máximo morno.
      </footer>
    </div>
  );
}
