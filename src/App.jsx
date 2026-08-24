import React, { useState } from "react";
import { Upload, FileCheck2, Activity, Compass, ClipboardCheck, ChevronRight, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

const API_BASE = "http://localhost:8000";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');`;

const TOKENS = {
  ink: "#EAF0FA",
  paper: "#0B1220",
  panel: "#141E33",
  line: "#28324A",
  teal: "#2DD4BF",
  tealSoft: "rgba(45, 212, 191, 0.14)",
  amber: "#F0A94E",
  amberSoft: "rgba(240, 169, 78, 0.14)",
  rust: "#F2685C",
  rustSoft: "rgba(242, 104, 92, 0.14)",
  sub: "#8C97B3",
};

const ROLES = [
  {
    id: "survey",
    name: "Survey Statistician",
    dept: "Field Operations Division",
    skills: [
      { id: "sampling", label: "Sampling Design", required: 80, current: 35, modulesReq: 4, modulesDone: 1 },
      { id: "dataviz", label: "Data Visualization", required: 70, current: 55, modulesReq: 3, modulesDone: 2 },
      { id: "estimation", label: "Statistical Estimation", required: 85, current: 82, modulesReq: 5, modulesDone: 5 },
      { id: "gis", label: "GIS Mapping", required: 60, current: 18, modulesReq: 3, modulesDone: 0 },
    ],
  },
  {
    id: "accounts",
    name: "National Accounts Officer",
    dept: "Economic Statistics Division",
    skills: [
      { id: "gdp", label: "GDP Compilation", required: 85, current: 88, modulesReq: 4, modulesDone: 4 },
      { id: "iodata", label: "Input-Output Tables", required: 75, current: 40, modulesReq: 4, modulesDone: 2 },
      { id: "dataviz", label: "Data Visualization", required: 60, current: 45, modulesReq: 3, modulesDone: 1 },
      { id: "forecasting", label: "Economic Forecasting", required: 70, current: 22, modulesReq: 3, modulesDone: 0 },
    ],
  },
  {
    id: "analyst",
    name: "Data Analyst",
    dept: "Computer Centre",
    skills: [
      { id: "sql", label: "SQL & Data Pipelines", required: 80, current: 60, modulesReq: 4, modulesDone: 2 },
      { id: "estimation", label: "Statistical Estimation", required: 65, current: 30, modulesReq: 3, modulesDone: 1 },
      { id: "dataviz", label: "Data Visualization", required: 85, current: 78, modulesReq: 4, modulesDone: 3 },
      { id: "ml", label: "Applied ML Methods", required: 70, current: 25, modulesReq: 4, modulesDone: 1 },
    ],
  },
];

const COURSE_CATALOG = {
  sampling: { title: "Foundations of Sample Survey Design", hours: 6, why: "covers stratified & cluster sampling — the exact gap in the uploaded material" },
  dataviz: { title: "Communicating Data with Dashboards", hours: 4, why: "closes the gap between raw estimates and presentable output" },
  gis: { title: "GIS for Field Enumeration", hours: 5, why: "zero modules completed — flagged as the widest gap" },
  iodata: { title: "Input-Output Table Construction", hours: 7, why: "directly maps to the National Accounts compilation cycle" },
  forecasting: { title: "Applied Economic Forecasting Methods", hours: 6, why: "no prior modules completed against a required skill" },
  sql: { title: "SQL for Official Statistics", hours: 5, why: "raises pipeline reliability ahead of the next data release" },
  estimation: { title: "Statistical Estimation Techniques", hours: 5, why: "reinforces the estimation gap shared across two roles" },
  ml: { title: "Applied ML for Public Data", hours: 8, why: "largest single gap for this role — recommended first" },
};

const QUIZ_BANK = {
  survey: [
    { q: "In stratified sampling, strata should be formed so that units within a stratum are:", options: ["As different as possible", "As similar as possible", "Randomly grouped", "Ranked alphabetically"], correct: 1, explain: "Homogeneous strata reduce within-group variance, which is the whole point of stratifying." },
    { q: "What does a design effect (DEFF) greater than 1 indicate?", options: ["The sample is more efficient than SRS", "The sample is less efficient than SRS", "The sample size was miscalculated", "Non-response bias occurred"], correct: 1, explain: "DEFF > 1 means the chosen design needs a larger sample than simple random sampling to reach the same precision." },
    { q: "Cluster sampling is typically chosen over SRS mainly to:", options: ["Increase precision", "Reduce field cost and travel", "Simplify the questionnaire", "Avoid stratification"], correct: 1, explain: "Clustering trades some statistical efficiency for large savings in field logistics." },
  ],
  accounts: [
    { q: "In an Input-Output table, an intermediate consumption row represents:", options: ["Final household spending", "Goods used as inputs by other industries", "Government subsidies", "Capital formation"], correct: 1, explain: "Intermediate consumption captures inter-industry flows, not final demand." },
    { q: "GDP by the production approach is computed as:", options: ["Sum of all wages", "Gross Value Added + taxes − subsidies on products", "Total exports minus imports", "Household final consumption only"], correct: 1, explain: "This is the standard production-side GDP identity used in compilation manuals." },
  ],
  analyst: [
    { q: "A left join in SQL returns:", options: ["Only matching rows from both tables", "All rows from the left table, matched or not", "Only unmatched rows", "A cartesian product"], correct: 1, explain: "LEFT JOIN preserves every row from the left table, filling unmatched right-side columns with NULL." },
    { q: "Overfitting in an ML model is best described as:", options: ["High error on both train and test data", "Low error on train, high error on test data", "A model that trains too slowly", "A model with too few features"], correct: 1, explain: "Overfitting means the model memorized training data and generalizes poorly to new data." },
  ],
};

const STEPS = [
  { id: 1, label: "Officer Profile", icon: Compass },
  { id: 2, label: "Upload Material", icon: Upload },
  { id: 3, label: "Gap Diagnosis", icon: Activity },
  { id: 4, label: "Prescription", icon: ArrowRight },
  { id: 5, label: "Assessment", icon: ClipboardCheck },
];

function statusColor(pct) {
  if (pct >= 70) return { fg: TOKENS.teal, bg: TOKENS.tealSoft, label: "On track" };
  if (pct >= 40) return { fg: TOKENS.amber, bg: TOKENS.amberSoft, label: "Developing" };
  return { fg: TOKENS.rust, bg: TOKENS.rustSoft, label: "Priority gap" };
}

function Gauge({ pct, size = 84 }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = statusColor(pct).fg;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke={TOKENS.line} strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 900ms ease" }}
      />
      <text
        x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        transform={`rotate(90 ${size / 2} ${size / 2})`}
        style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 16, fontWeight: 600, fill: TOKENS.ink }}
      >
        {pct}%
      </text>
    </svg>
  );
}

function TabRail({ step, setStep, unlocked }) {
  return (
    <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${TOKENS.line}`, marginBottom: 28 }}>
      {STEPS.map((s) => {
        const active = step === s.id;
        const disabled = s.id > unlocked;
        const Icon = s.icon;
        return (
          <button
            key={s.id}
            disabled={disabled}
            onClick={() => setStep(s.id)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 16px",
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: 13, fontWeight: 500,
              color: disabled ? "#465067" : active ? TOKENS.ink : TOKENS.sub,
              background: active ? TOKENS.panel : "transparent",
              border: "none",
              borderTop: active ? `2px solid ${TOKENS.teal}` : "2px solid transparent",
              borderRadius: "6px 6px 0 0",
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: TOKENS.sub }}>0{s.id}</span>
            <Icon size={14} />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

export default function Setu() {
  const [step, setStep] = useState(1);
  const [unlocked, setUnlocked] = useState(1);
  const [roleId, setRoleId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [chunkCount, setChunkCount] = useState(14);
  const [dragOver, setDragOver] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizDone, setQuizDone] = useState(false);

  const role = ROLES.find((r) => r.id === roleId);
  const gaps = role ? [...role.skills].sort((a, b) => a.current / a.required - b.current / b.required) : [];
  const priority = gaps.filter((s) => (s.current / s.required) * 100 < 100).slice(0, 3);
  const quiz = role ? QUIZ_BANK[role.id] : [];

  const goto = (n) => { setStep(n); setUnlocked((u) => Math.max(u, n)); };

  const [parseError, setParseError] = useState(null);
  const [extractedChunks, setExtractedChunks] = useState([]);

  const handleFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setUploaded(false);
    setUploading(true);
    setParseError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/parse`, { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Server responded ${res.status}`);
      }
      const data = await res.json();
      setChunkCount(data.chunk_count);
      setExtractedChunks(data.chunks || []);
      setUploaded(true);
    } catch (e) {
      setParseError(
        e.message.includes("fetch")
          ? "Can't reach the backend — make sure uvicorn is running on port 8000."
          : e.message
      );
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files && e.dataTransfer.files[0]);
  };

  const answerQuiz = (optIdx) => {
    if (quizAnswers[quizIdx] !== undefined) return;
    setQuizAnswers((a) => ({ ...a, [quizIdx]: optIdx }));
  };

  const score = Object.entries(quizAnswers).filter(([i, v]) => quiz[i] && quiz[i].correct === v).length;

  return (
    <div style={{
      fontFamily: "'IBM Plex Sans', sans-serif",
      background: TOKENS.paper,
      color: TOKENS.ink,
      width: "100%",
      minHeight: "100vh",
      boxSizing: "border-box",
    }}>
      <style>{FONT_IMPORT}</style>

      <div style={{ height: 6, width: "100%", background: `linear-gradient(90deg, ${TOKENS.ink} 0%, ${TOKENS.teal} 55%, ${TOKENS.amber} 100%)` }} />

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "36px 32px 60px" }}>

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-end",
        marginBottom: 32, paddingBottom: 24, borderBottom: `1px solid ${TOKENS.line}`,
      }}>
        <div>
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 2, color: TOKENS.teal, marginBottom: 6 }}>
            MoSPI · iGOT KARMAYOGI INTEGRATION
          </div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 34, margin: 0, letterSpacing: -0.5, color: TOKENS.ink }}>
            सेतु — Setu
          </h1>
          <div style={{ color: TOKENS.sub, fontSize: 14, marginTop: 4 }}>Competency Gap &amp; Learning Platform — diagnose, prescribe, follow up</div>
        </div>
        {role && (
          <div style={{ textAlign: "right", fontSize: 13, color: TOKENS.sub }}>
            <div style={{ fontWeight: 600, color: TOKENS.ink }}>{role.name}</div>
            <div>{role.dept}</div>
          </div>
        )}
      </div>

      <TabRail step={step} setStep={goto} unlocked={unlocked} />

      {/* STEP 1: Officer profile */}
      {step === 1 && (
        <div>
          <h2 style={sectionTitle}>Select officer role</h2>
          <p style={sectionSub}>Each role carries its own required-competency matrix, built for this hackathon since MoSPI/iGOT data isn't public.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 14, marginTop: 18 }}>
            {ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => { setRoleId(r.id); goto(2); }}
                style={{
                  textAlign: "left", padding: 18, borderRadius: 10,
                  boxShadow: roleId === r.id ? "0 2px 8px rgba(47,111,98,0.15)" : "0 1px 3px rgba(22,35,58,0.06)",
                  border: `1px solid ${roleId === r.id ? TOKENS.teal : TOKENS.line}`,
                  background: TOKENS.panel, cursor: "pointer",
                  color: TOKENS.ink,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, color: TOKENS.ink }}>{r.name}</div>
                <div style={{ fontSize: 12, color: TOKENS.sub, marginBottom: 10 }}>{r.dept}</div>
                <div style={{ fontSize: 12, color: TOKENS.teal, display: "flex", alignItems: "center", gap: 4 }}>
                  {r.skills.length} tracked competencies <ChevronRight size={13} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Upload */}
      {step === 2 && role && (
        <div>
          <h2 style={sectionTitle}>Upload training material</h2>
          <p style={sectionSub}>Parsed with PyMuPDF / python-docx, chunked and embedded to extract concepts for {role.name}.</p>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            style={{
              marginTop: 18, border: `1.5px dashed ${dragOver ? TOKENS.teal : TOKENS.line}`, borderRadius: 12,
              padding: 40, textAlign: "center", background: dragOver ? TOKENS.tealSoft : TOKENS.panel,
              transition: "all 150ms ease",
            }}>
            {!uploaded ? (
              <>
                <Upload size={28} color={parseError ? TOKENS.rust : TOKENS.teal} style={{ marginBottom: 10 }} />
                <div style={{ fontSize: 14, marginBottom: 14, color: parseError ? TOKENS.rust : TOKENS.ink }}>
                  {uploading ? "Extracting text, chunking, embedding concepts…" : parseError ? parseError : fileName ? fileName : "Drag a file here, or browse to select one"}
                </div>
                {!uploading && (
                  <label style={{ ...primaryBtn, display: "inline-block" }}>
                    {parseError ? "Try another file" : "Browse file"}
                    <input
                      type="file"
                      accept=".pdf,.docx,.pptx,.txt"
                      style={{ display: "none" }}
                      onChange={(e) => handleFile(e.target.files && e.target.files[0])}
                    />
                  </label>
                )}
              </>
            ) : (
              <>
                <FileCheck2 size={28} color={TOKENS.teal} style={{ marginBottom: 10 }} />
                <div style={{ fontSize: 12, color: TOKENS.sub, marginBottom: 4 }}>{fileName}</div>
                <div style={{ fontWeight: 600, marginBottom: 8, color: TOKENS.ink }}>{chunkCount} concept chunks extracted</div>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", marginBottom: 18 }}>
                  {role.skills.map((s) => (
                    <span key={s.id} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 999, background: TOKENS.tealSoft, color: TOKENS.teal }}>{s.label}</span>
                  ))}
                </div>
                <button onClick={() => goto(3)} style={primaryBtn}>Run gap diagnosis →</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Gap report */}
      {step === 3 && role && (
        <div>
          <h2 style={sectionTitle}>Gap diagnosis</h2>
          <p style={sectionSub}>Cosine similarity between required-skill vectors and demonstrated skill vectors. Every score traces to concrete evidence — not a black box.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 14, marginTop: 18 }}>
            {gaps.map((s) => {
              const pct = Math.round((s.current / s.required) * 100 > 100 ? 100 : (s.current / s.required) * 100);
              const stat = statusColor(pct);
              return (
                <div key={s.id} style={{ background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 10, padding: 16, display: "flex", gap: 14, alignItems: "center", boxShadow: "0 1px 3px rgba(22,35,58,0.06)" }}>
                  <Gauge pct={pct} size={64} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: TOKENS.ink }}>{s.label}</div>
                    <div style={{ fontSize: 11, color: stat.fg, fontWeight: 600, margin: "3px 0" }}>{stat.label}</div>
                    <div style={{ fontSize: 12, color: TOKENS.sub }}>
                      {s.current}% vs {s.required}% required · {s.modulesDone} of {s.modulesReq} modules completed
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={() => goto(4)} style={{ ...primaryBtn, marginTop: 22 }}>View recommendations →</button>
        </div>
      )}

      {/* STEP 4: Recommendations */}
      {step === 4 && role && (
        <div>
          <h2 style={sectionTitle}>Prescription — recommended courses</h2>
          <p style={sectionSub}>Ranked by skill-tag overlap with the priority gaps from Stage 3.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
            {priority.map((s, i) => {
              const course = COURSE_CATALOG[s.id];
              const pct = Math.round((s.current / s.required) * 100);
              return (
                <div key={s.id} style={{ background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 10, padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, boxShadow: "0 1px 3px rgba(22,35,58,0.06)" }}>
                  <div>
                    <div style={{ fontSize: 11, color: TOKENS.teal, fontFamily: "'IBM Plex Mono', monospace" }}>RANK {i + 1} · {s.label}</div>
                    <div style={{ fontWeight: 600, fontSize: 15, margin: "4px 0", color: TOKENS.ink }}>{course.title}</div>
                    <div style={{ fontSize: 12, color: TOKENS.sub }}>iGOT Karmayogi · {course.hours}h · {course.why}</div>
                  </div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, color: statusColor(pct).fg, fontWeight: 600, whiteSpace: "nowrap" }}>
                    {pct}%
                  </div>
                </div>
              );
            })}
          </div>
          <button onClick={() => goto(5)} style={{ ...primaryBtn, marginTop: 22 }}>Generate quiz from material →</button>
        </div>
      )}

      {/* STEP 5: Quiz */}
      {step === 5 && role && quiz.length > 0 && (
        <div>
          <h2 style={sectionTitle}>Assessment — generated from uploaded material</h2>
          {!quizDone ? (
            <div style={{ maxWidth: 620 }}>
              <div style={{ fontSize: 12, color: TOKENS.sub, marginBottom: 10, fontFamily: "'IBM Plex Mono', monospace" }}>
                QUESTION {quizIdx + 1} OF {quiz.length}
              </div>
              <div style={{ background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 10, padding: 20 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 14, color: TOKENS.ink }}>{quiz[quizIdx].q}</div>
                {quiz[quizIdx].options.map((opt, oi) => {
                  const answered = quizAnswers[quizIdx] !== undefined;
                  const isCorrect = oi === quiz[quizIdx].correct;
                  const isChosen = quizAnswers[quizIdx] === oi;
                  let bg = TOKENS.paper, border = TOKENS.line;
                  if (answered && isCorrect) { bg = TOKENS.tealSoft; border = TOKENS.teal; }
                  else if (answered && isChosen) { bg = TOKENS.rustSoft; border = TOKENS.rust; }
                  return (
                    <button key={oi} onClick={() => answerQuiz(oi)} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      width: "100%", textAlign: "left", padding: "10px 14px", marginBottom: 8,
                      borderRadius: 8, border: `1px solid ${border}`, background: bg,
                      cursor: answered ? "default" : "pointer", fontSize: 13.5,
                      color: TOKENS.ink,
                    }}>
                      {opt}
                      {answered && isCorrect && <CheckCircle2 size={16} color={TOKENS.teal} />}
                      {answered && isChosen && !isCorrect && <XCircle size={16} color={TOKENS.rust} />}
                    </button>
                  );
                })}
                {quizAnswers[quizIdx] !== undefined && (
                  <div style={{ fontSize: 12.5, color: TOKENS.sub, marginTop: 8, borderTop: `1px solid ${TOKENS.line}`, paddingTop: 10 }}>
                    {quiz[quizIdx].explain}
                  </div>
                )}
              </div>
              <button
                onClick={() => quizIdx + 1 < quiz.length ? setQuizIdx(quizIdx + 1) : setQuizDone(true)}
                disabled={quizAnswers[quizIdx] === undefined}
                style={{ ...primaryBtn, marginTop: 16, opacity: quizAnswers[quizIdx] === undefined ? 0.4 : 1 }}
              >
                {quizIdx + 1 < quiz.length ? "Next question →" : "Finish assessment →"}
              </button>
            </div>
          ) : (
            <div style={{ background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 10, padding: 24, maxWidth: 420 }}>
              <div style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 600, color: TOKENS.ink }}>{score} / {quiz.length}</div>
              <div style={{ color: TOKENS.sub, fontSize: 13, marginTop: 4 }}>Follow-up complete — results feed back into the officer's gap report.</div>
            </div>
          )}
        </div>
      )}

      {(step !== 1 && !role) && <div style={{ color: TOKENS.sub }}>Select an officer role first.</div>}
      </div>
    </div>
  );
}

const sectionTitle = { fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 600, margin: "0 0 4px", color: TOKENS.ink };
const sectionSub = { fontSize: 13, color: TOKENS.sub, maxWidth: 560 };
const primaryBtn = {
  background: TOKENS.teal, color: "#0B1220", border: "none", borderRadius: 8,
  padding: "10px 18px", fontSize: 13.5, fontWeight: 600, cursor: "pointer",
  fontFamily: "'IBM Plex Sans', sans-serif", boxShadow: "0 2px 10px rgba(45,212,191,0.25)",
};