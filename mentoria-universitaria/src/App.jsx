import React, { createContext, useContext, useMemo, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { initialMonitors, initialSessions } from "./data/mockData";

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);
const statusLabel = { pendente: "Pendente", confirmada: "Confirmada", cancelada: "Cancelada" };
const formatDate = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR") : "—";

function App() {
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mentoria_sessions")) || initialSessions; }
    catch { return initialSessions; }
  });
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mentoria_user")); } catch { return null; }
  });
  const [toast, setToast] = useState("");
  const value = useMemo(() => ({
    sessions, user,
    addSession: (session) => setSessions(old => { const next = [session, ...old]; localStorage.setItem("mentoria_sessions", JSON.stringify(next)); return next; }),
    updateSession: (id, patch) => setSessions(old => { const next = old.map(s => s.id === id ? { ...s, ...patch } : s); localStorage.setItem("mentoria_sessions", JSON.stringify(next)); return next; }),
    login: (email, role) => { const next = { name: "Kauê Lucas dos Santos Ferreira", email, role }; setUser(next); localStorage.setItem("mentoria_user", JSON.stringify(next)); },
    logout: () => { setUser(null); localStorage.removeItem("mentoria_user"); },
    notify: (message) => { setToast(message); window.setTimeout(() => setToast(""), 3000); }
  }), [sessions, user]);

  return <AppContext.Provider value={value}>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={user ? <Shell /> : <Navigate to="/login" replace />} />
    </Routes>
    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </AppContext.Provider>;
}

function Login() {
  const { login, notify } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("kaue.ferreira@maisunifacisa.com.br");
  const [password, setPassword] = useState("123456");
  const [role, setRole] = useState("aluno");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function submit(e) {
    e.preventDefault(); setError("");
    if (!email.trim() || !password.trim()) return setError("Preencha todos os campos obrigatórios.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Informe um endereço de e-mail válido.");
    if (password.length < 6) return setError("A senha deve ter pelo menos 6 caracteres.");
    setLoading(true);
    window.setTimeout(() => { login(email, role); setLoading(false); navigate("/dashboard"); notify("Acesso realizado com sucesso!"); }, 650);
  }
  return <main className="login-page">
    <section className="login-art">
      <div className="brand brand-light"><span className="brand-mark">m.</span><span>mentoria<span className="brand-dot">.</span></span></div>
      <div className="art-copy"><span className="eyebrow">APRENDA JUNTO</span><h1>Seu próximo passo começa com uma boa conversa.</h1><p>Encontre apoio, compartilhe conhecimento e avance nos seus estudos com quem entende do assunto.</p></div>
      <div className="art-bottom"><span>✦</span> Conhecimento que conecta pessoas.</div>
      <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
    </section>
    <section className="login-panel">
      <div className="login-box">
        <div className="mobile-brand brand"><span className="brand-mark">m.</span><span>mentoria<span className="brand-dot">.</span></span></div>
        <span className="eyebrow">BEM-VINDO DE VOLTA</span>
        <h2>Acesse sua conta</h2><p className="muted">Entre para continuar sua jornada de aprendizado.</p>
        <form onSubmit={submit} className="form-stack">
          <label>E-mail institucional<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seuemail@instituicao.edu.br" /></label>
          <label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Digite sua senha" /></label>
          <label>Entrar como<select value={role} onChange={e=>setRole(e.target.value)}><option value="aluno">Aluno</option><option value="monitor">Monitor</option></select></label>
          {error && <div className="alert error">{error}</div>}
          <button className="btn btn-primary btn-full" disabled={loading}>{loading ? <><span className="spinner"></span> Entrando...</> : "Entrar na plataforma"} <span>→</span></button>
        </form>
        <p className="login-note">Ambiente demonstrativo • Os dados são simulados localmente.</p>
      </div>
    </section>
  </main>;
}

function Shell() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = ({ "/dashboard":"Visão geral", "/monitores":"Encontrar monitores", "/agendamentos":"Meus agendamentos", "/agendamentos/novo":"Novo agendamento", "/perfil":"Meu perfil" })[location.pathname] || "Detalhes da sessão";
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">m.</span><span>mentoria<span className="brand-dot">.</span></span></div>
      <div className="workspace-label">ESPAÇO ACADÊMICO</div>
      <nav className="nav-list">
        <NavLink to="/dashboard"><span className="nav-icon">▦</span> Visão geral</NavLink>
        <NavLink to="/monitores"><span className="nav-icon">◎</span> Encontrar monitores</NavLink>
        <NavLink to="/agendamentos"><span className="nav-icon">▤</span> Meus agendamentos</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">✦</div><strong>Precisa de ajuda?</strong><p>Encontre o apoio certo para sua jornada.</p><button onClick={()=>navigate("/monitores")}>Explorar monitores →</button></div>
        <NavLink className="profile-link" to="/perfil"><span className="avatar avatar-small">KS</span><span className="profile-meta"><strong>{user?.name?.split(" ")[0]} {user?.name?.split(" ").slice(-1)[0]}</strong><small>{user?.role === "monitor" ? "Monitor" : "Aluno"}</small></span><span className="more">···</span></NavLink>
        <button className="logout" onClick={()=>{logout();navigate("/login");}}>↪ Sair da conta</button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Mentoria <span>/</span> <strong>{pageTitle}</strong></div><div className="top-actions"><span className="date-chip">◷ &nbsp; {new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"})}</span><button className="icon-button" aria-label="Notificações">♧<i></i></button><div className="avatar">KS</div></div></header>
      <div className="page-content"><Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/monitores" element={<Monitors />} />
        <Route path="/agendamentos" element={<Sessions />} />
        <Route path="/agendamentos/novo" element={<NewSession />} />
        <Route path="/agendamentos/:id" element={<SessionDetails />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes></div>
    </main>
  </div>;
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Dashboard() {
  const { sessions, user } = useApp();
  const navigate = useNavigate();
  const upcoming = sessions.filter(s=>s.status!=="cancelada" && s.date >= "2026-11-25").sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  const confirmed = sessions.filter(s=>s.status==="confirmada").length;
  const pending = sessions.filter(s=>s.status==="pendente").length;
  return <>
    <PageHeading eyebrow="QUARTA-FEIRA, 25 DE NOVEMBRO" title={`Olá, ${user?.name?.split(" ")[0] || "estudante"}! 👋`} description="Aqui está um resumo da sua jornada de aprendizado." action={<button className="btn btn-primary" onClick={()=>navigate("/agendamentos/novo")}>＋ Novo agendamento</button>} />
    <section className="welcome-banner"><div><span className="banner-tag">SUA JORNADA, SEU RITMO</span><h2>Aprender fica mais fácil<br/>quando é compartilhado.</h2><p>Que tal dar o próximo passo hoje?</p><button className="btn btn-white" onClick={()=>navigate("/monitores")}>Encontrar um monitor <span>→</span></button></div><div className="banner-graphic"><div className="graphic-circle">✦</div><div className="graphic-card card-a">📚 <span>Conhecimento</span></div><div className="graphic-card card-b">✧ <span>Conexões</span></div><div className="graphic-card card-c">↗ <span>Evolução</span></div></div></section>
    <div className="section-title"><div><h2>Seu progresso</h2><p>Acompanhe suas atividades na plataforma.</p></div><span className="subtle-label">VISÃO GERAL</span></div>
    <div className="stats-grid">
      <StatCard icon="▤" label="Total de sessões" value={sessions.length} note="Em sua conta" tone="lavender"/>
      <StatCard icon="✓" label="Confirmadas" value={confirmed} note="Sessões confirmadas" tone="mint"/>
      <StatCard icon="◷" label="Aguardando" value={pending} note="Solicitações pendentes" tone="peach"/>
    </div>
    <section className="content-card upcoming-card"><div className="card-heading"><div><h2>Próximas sessões</h2><p>Seus encontros mais próximos.</p></div><button className="text-button" onClick={()=>navigate("/agendamentos")}>Ver todos →</button></div>
      {upcoming.length ? <div className="session-list">{upcoming.map(s=><div className="session-row" key={s.id}><div className="calendar-tile"><strong>{new Date(`${s.date}T12:00:00`).getDate()}</strong><small>{new Date(`${s.date}T12:00:00`).toLocaleDateString("pt-BR",{month:"short"}).replace(".","")}</small></div><div className="session-info"><strong>{s.title}</strong><span>{s.subject} · {s.monitorName}</span></div><span className={`status status-${s.status}`}>{statusLabel[s.status]}</span><span className="session-time">◷ {s.time}</span><button className="row-arrow" onClick={()=>navigate(`/agendamentos/${s.id}`)}>→</button></div>)}</div> : <EmptyState title="Nenhuma sessão próxima" text="Encontre um monitor e agende seu primeiro encontro." />}
    </section>
    <footer className="footer">Mentoria Universitária <span>Feito para aprender em conjunto. ✦</span></footer>
  </>;
}
function StatCard({icon,label,value,note,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>; }
function Monitors() {
  const navigate=useNavigate();
  const [query,setQuery]=useState(""); const [subject,setSubject]=useState("Todas as disciplinas");
  const monitors = initialMonitors.filter(m=>(subject==="Todas as disciplinas"||m.subject===subject) && `${m.name} ${m.subject}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeading eyebrow="APOIO ACADÊMICO" title="Encontre seu monitor" description="Conecte-se com estudantes que podem ajudar você a avançar." />
    <div className="filter-bar"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por nome ou disciplina..." /></div><select value={subject} onChange={e=>setSubject(e.target.value)}><option>Todas as disciplinas</option>{initialMonitors.map(m=><option key={m.id}>{m.subject}</option>)}</select><span className="results-count">{monitors.length} monitores</span></div>
    <div className="monitor-grid">{monitors.map(m=><article className="monitor-card" key={m.id}><div className="monitor-top"><div className={`avatar avatar-large ${m.color}`}>{m.initials}</div><span className="rating">★ {m.rating}</span></div><h3>{m.name}</h3><span className="subject-pill">{m.subject}</span><p>{m.course}</p><div className="availability">◷ &nbsp;{m.availability}</div><button className="btn btn-outline btn-full" onClick={()=>navigate(`/agendamentos/novo?monitor=${m.id}`)}>Solicitar mentoria <span>→</span></button></article>)}</div>
    {monitors.length===0 && <EmptyState title="Nenhum monitor encontrado" text="Tente ajustar sua busca ou selecionar outra disciplina." />}
  </>;
}
function Sessions() {
  const {sessions}=useApp(); const navigate=useNavigate();
  const [status,setStatus]=useState("todos"); const [query,setQuery]=useState("");
  const filtered=sessions.filter(s=>(status==="todos"||s.status===status)&&`${s.title} ${s.monitorName} ${s.subject}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeading eyebrow="ORGANIZAÇÃO" title="Meus agendamentos" description="Gerencie suas sessões e acompanhe o status de cada solicitação." action={<button className="btn btn-primary" onClick={()=>navigate("/agendamentos/novo")}>＋ Novo agendamento</button>} />
    <div className="filter-bar"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar sessão ou monitor..." /></div><select value={status} onChange={e=>setStatus(e.target.value)}><option value="todos">Todos os status</option><option value="pendente">Pendente</option><option value="confirmada">Confirmada</option><option value="cancelada">Cancelada</option></select><span className="results-count">{filtered.length} resultados</span></div>
    <div className="content-card table-card"><div className="table-wrap"><table><thead><tr><th>SESSÃO</th><th>MONITOR</th><th>DATA E HORÁRIO</th><th>STATUS</th><th></th></tr></thead><tbody>{filtered.map(s=><tr key={s.id}><td><strong>{s.title}</strong><small>{s.subject}</small></td><td>{s.monitorName}</td><td>{formatDate(s.date)} <small>{s.time}</small></td><td><span className={`status status-${s.status}`}>{statusLabel[s.status]}</span></td><td><button className="row-arrow" onClick={()=>navigate(`/agendamentos/${s.id}`)}>→</button></td></tr>)}</tbody></table></div>{filtered.length===0&&<EmptyState title="Nenhum agendamento encontrado" text="Seus agendamentos aparecerão aqui."/>}</div>
  </>;
}
function NewSession() {
  const {addSession,notify}=useApp(); const navigate=useNavigate(); const params=new URLSearchParams(window.location.search);
  const [monitorId,setMonitorId]=useState(params.get("monitor")||""); const [title,setTitle]=useState(""); const [subject,setSubject]=useState(""); const [date,setDate]=useState(""); const [time,setTime]=useState(""); const [description,setDescription]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  function submit(e){e.preventDefault();setError("");if(!monitorId||!title.trim()||!subject||!date||!time||!description.trim())return setError("Preencha todos os campos obrigatórios.");if(date<new Date().toISOString().slice(0,10))return setError("Escolha uma data a partir de hoje.");const monitor=initialMonitors.find(m=>m.id===monitorId);setLoading(true);window.setTimeout(()=>{addSession({id:`s${Date.now()}`,title,subject,monitorId,monitorName:monitor.name,studentName:"Kauê Lucas dos Santos Ferreira",date,time,status:"pendente",description,link:""});setLoading(false);notify("Solicitação enviada! Aguarde a confirmação do monitor.");navigate("/agendamentos");},500);}
  return <>
    <PageHeading eyebrow="NOVA SOLICITAÇÃO" title="Agende sua mentoria" description="Conte o que você precisa estudar e escolha quem pode ajudar." />
    <div className="form-layout"><form className="content-card app-form" onSubmit={submit}><div className="form-section-title"><span>01</span><div><h3>Informações da sessão</h3><p>Descreva o encontro que deseja realizar.</p></div></div>
      <label>Monitor <select value={monitorId} onChange={e=>setMonitorId(e.target.value)}><option value="">Selecione um monitor</option>{initialMonitors.map(m=><option value={m.id} key={m.id}>{m.name} — {m.subject}</option>)}</select></label>
      <label>Título da sessão <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: Revisão para avaliação" maxLength={80}/></label>
      <label>Disciplina <select value={subject} onChange={e=>setSubject(e.target.value)}><option value="">Selecione a disciplina</option>{initialMonitors.map(m=><option key={m.id}>{m.subject}</option>)}</select></label>
      <div className="two-fields"><label>Data <input type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>setDate(e.target.value)}/></label><label>Horário <input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label></div>
      <label>O que você gostaria de estudar? <textarea rows="4" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descreva suas dúvidas ou os assuntos que deseja revisar..."/></label>
      {error&&<div className="alert error">{error}</div>}
      <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={()=>navigate("/agendamentos")}>Cancelar</button><button className="btn btn-primary" disabled={loading}>{loading?<><span className="spinner"></span> Enviando...</>:"Enviar solicitação →"}</button></div>
    </form><aside className="side-note"><div className="note-icon">✦</div><h3>Como funciona?</h3><p>Após enviar sua solicitação, o monitor receberá o pedido e poderá confirmar o encontro.</p><ul><li>Escolha a disciplina e o monitor.</li><li>Informe uma data e horário desejados.</li><li>Acompanhe o status em “Meus agendamentos”.</li></ul><div className="note-foot">Sua solicitação começa com uma conversa.</div></aside></div>
  </>;
}
function SessionDetails(){const {id}=useParams();const {sessions,updateSession,notify}=useApp();const navigate=useNavigate();const s=sessions.find(x=>x.id===id);if(!s)return <EmptyState title="Sessão não encontrada" text="Este agendamento não existe ou foi removido."/>;return <><PageHeading eyebrow="DETALHES DO AGENDAMENTO" title={s.title} description={`${s.subject} · ${s.monitorName}`} action={<span className={`status status-${s.status}`}>{statusLabel[s.status]}</span>}/><div className="content-card detail-card"><div className="detail-grid"><div><small>DATA</small><strong>{formatDate(s.date)}</strong></div><div><small>HORÁRIO</small><strong>{s.time}</strong></div><div><small>MONITOR</small><strong>{s.monitorName}</strong></div><div><small>STATUS</small><strong>{statusLabel[s.status]}</strong></div></div><div className="detail-description"><h3>Objetivo da sessão</h3><p>{s.description}</p></div>{s.link&&<p>Link da sessão: <a href={s.link} target="_blank" rel="noreferrer">{s.link}</a></p>}<div className="form-actions"><button className="btn btn-ghost" onClick={()=>navigate("/agendamentos")}>Voltar</button>{s.status!=="cancelada"&&<button className="btn btn-danger" onClick={()=>{updateSession(s.id,{status:"cancelada"});notify("Agendamento cancelado.");}}>Cancelar sessão</button>}</div></div></>}
function Profile(){const {user}=useApp();return <><PageHeading eyebrow="SUA CONTA" title="Meu perfil" description="Confira as informações cadastradas na plataforma."/><div className="content-card profile-card"><div className="profile-hero"><div className="avatar avatar-profile">KS</div><div><h2>{user?.name}</h2><p>{user?.role==="monitor"?"Monitor":"Aluno"} · Comunidade acadêmica</p></div></div><div className="detail-grid"><div><small>NOME COMPLETO</small><strong>{user?.name}</strong></div><div><small>E-MAIL</small><strong>{user?.email}</strong></div><div><small>PERFIL DE ACESSO</small><strong>{user?.role==="monitor"?"Monitor":"Aluno"}</strong></div></div><div className="demo-info">Os dados desta versão são demonstrativos e ficam armazenados apenas neste navegador.</div></div></>}
function EmptyState({title,text}){return <div className="empty-state"><div>⌕</div><h3>{title}</h3><p>{text}</p></div>}

export default App;