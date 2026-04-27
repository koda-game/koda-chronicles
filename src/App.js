
import { useState, useEffect, useRef } from "react";

const INITIAL_STATS = {
  clarity: 5,
  systems: 9,
  revenue: 2,
  focus: 4,
  resilience: 6,
  energy: 3,
  momentum: 2,
};

const STAT_MAX = 10;

const STAT_META = {
  clarity: { label: "🧠 Clarity", color: "#00e5ff" },
  systems: { label: "⚙️ Systems", color: "#ffd700" },
  revenue: { label: "💸 Revenue", color: "#00ff88" },
  focus: { label: "🎯 Focus", color: "#ff6b6b" },
  resilience: { label: "🛡️ Resilience", color: "#c084fc" },
  energy: { label: "🔋 Energy", color: "#fb923c" },
  momentum: { label: "🔥 Momentum", color: "#f472b6" },
};

const LEVEL_XP = [100, 30, 50, 70, 100, 130, 160, 200, 230, 260, 300];

const QUEST_KEYWORDS = [
  { keywords: ["offer", "f1", "concierge", "price"], xp: 25, stat: "revenue", label: "Quest 0.4 — The Offer Is Born" },
  { keywords: ["conversation", "feedback", "talked", "fan"], xp: 15, stat: "clarity", label: "Quest 0.5 — First Real Conversations" },
  { keywords: ["sale", "client", "sold", "paid", "payment", "money", "first sale"], xp: 40, stat: "revenue", label: "Quest 4.1 — FIRST SALE" },
  { keywords: ["system", "tracking", "pipeline", "intake", "crm"], xp: 15, stat: "systems", label: "Quest 3.3 — The System" },
  { keywords: ["workout", "exercise", "gym", "run"], xp: 10, stat: "energy", label: "Health Quest" },
  { keywords: ["read", "book", "chapter", "principle"], xp: 10, stat: "clarity", label: "Learning Quest" },
  { keywords: ["routine", "morning", "coffee", "porch"], xp: 10, stat: "energy", label: "Morning Ritual" },
  { keywords: ["doubt", "fear", "villain", "pushed through", "overcame"], xp: 40, stat: "resilience", label: "Villain Defeated" },
  { keywords: ["landed", "bulgaria", "arrived", "moved"], xp: 10, stat: "momentum", label: "Quest 1.1 — Land & Breathe" },
  { keywords: ["home", "house", "lease", "apartment", "rented"], xp: 15, stat: "momentum", label: "Quest 1.2 — Find Home Base" },
];

const KODA_RESPONSES = [
  "Quest logged. XP earned. Keep moving.",
  "That's a real milestone. Don't skip the celebration — then get back to work.",
  "Evidence beats doubt every time. You just created evidence.",
  "The Architect builds. The Architect moves. Good.",
  "One more brick in the foundation. Stack them.",
  "This is how it's done. Small wins compound.",
  "The Doubter just got quieter. Good.",
  "Logged. Filed. Counted. You're ahead of yesterday.",
];

function getKodaResponse() {
  return KODA_RESPONSES[Math.floor(Math.random() * KODA_RESPONSES.length)];
}

function detectQuest(text) {
  const lower = text.toLowerCase();
  for (const q of QUEST_KEYWORDS) {
    if (q.keywords.some((k) => lower.includes(k))) return q;
  }
  return null;
}

function PixelBar({ value, max, color, width = 120 }) {
  const pct = Math.min(value / max, 1);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <div
        style={{
          width,
          height: 10,
          background: "#1a1a2e",
          border: "2px solid #444",
          imageRendering: "pixelated",
          position: "relative",
          boxShadow: "inset 0 0 0 1px #000",
        }}
      >
        <div
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            background: color,
            transition: "width 0.6s steps(10)",
            boxShadow: `0 0 6px ${color}`,
          }}
        />
      </div>
      <span style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#aaa" }}>
        {value}/{max}
      </span>
    </div>
  );
}

function PixelCharacter({ level }) {
  // Simple CSS pixel art character
  const colors = level < 5 ? "#ffd700" : level < 15 ? "#00e5ff" : "#ff6b6b";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      {/* Head */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8,8px)", gap: 0 }}>
        {[0,0,1,1,1,1,0,0,
          0,1,1,1,1,1,1,0,
          0,1,0,1,1,0,1,0,
          0,1,1,1,1,1,1,0,
          0,1,0,0,0,0,1,0,
          0,0,1,1,1,1,0,0].map((v, i) => (
          <div key={i} style={{ width: 8, height: 8, background: v ? colors : "transparent" }} />
        ))}
      </div>
      {/* Body */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8,8px)", gap: 0 }}>
        {[0,0,1,1,1,1,0,0,
          0,1,1,1,1,1,1,0,
          1,1,1,1,1,1,1,1,
          0,0,1,1,1,1,0,0,
          0,0,1,0,0,1,0,0,
          0,0,1,0,0,1,0,0].map((v, i) => (
          <div key={i} style={{ width: 8, height: 8, background: v ? colors : "transparent" }} />
        ))}
      </div>
      <div style={{
        fontFamily: "'Press Start 2P'",
        fontSize: 7,
        color: colors,
        marginTop: 4,
        textShadow: `0 0 8px ${colors}`,
        letterSpacing: 1,
      }}>
        THE ARCHITECT
      </div>
      <div style={{ fontFamily: "'Press Start 2P'", fontSize: 6, color: "#666" }}>
        LVL {level}
      </div>
    </div>
  );
}

function FloatingXP({ xp, onDone }) {
  const [opacity, setOpacity] = useState(1);
  const [y, setY] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setY(-40), 50);
    const t2 = setTimeout(() => setOpacity(0), 800);
    const t3 = setTimeout(onDone, 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);
  return (
    <div style={{
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: `translate(-50%, calc(-50% + ${y}px))`,
      opacity,
      transition: "transform 0.8s ease-out, opacity 0.4s ease-in 0.8s",
      fontFamily: "'Press Start 2P'",
      fontSize: 22,
      color: "#ffd700",
      textShadow: "0 0 20px #ffd700, 2px 2px 0 #000",
      pointerEvents: "none",
      zIndex: 9999,
      whiteSpace: "nowrap",
    }}>
      +{xp} XP
    </div>
  );
}

export default function KodaChronicles() {
  const [xp, setXp] = useState(85);
  const [level, setLevel] = useState(0);
  const [stats, setStats] = useState({ ...INITIAL_STATS, revenue: 3, momentum: 3 });
  const [messages, setMessages] = useState([
    {
      role: "koda",
      text: "KODA ONLINE. Quest 0.4 COMPLETE — The F1 Offer Is Born. +25 XP. Revenue stat increased. You're at 85/100 XP. One quest stands between you and Level 1.",
    },
    {
      role: "system",
      text: "✅ QUEST 0.4 COMPLETE — THE OFFER IS BORN +25 XP",
    },
    {
      role: "koda",
      text: "Quest 0.5 is live: Find 5 real F1 fans with disposable income. Start 3 genuine conversations. Collect feedback. Reddit r/formula1 and r/f1travel are your first hunting grounds. Lead with genuine help — not a pitch. Where are you going first?",
    },
  ]);
  const [input, setInput] = useState("");
  const [floatingXP, setFloatingXP] = useState(null);
  const [xpAnim, setXpAnim] = useState(false);
  const chatRef = useRef(null);

  const currentLevelXP = LEVEL_XP[level] || 100;

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  function handleSend() {
    if (!input.trim()) return;
    const userMsg = { role: "user", text: input };
    const detected = detectQuest(input);
    let newMessages = [...messages, userMsg];

    if (detected) {
      const newXp = xp + detected.xp;
      const newStats = { ...stats };
      if (newStats[detected.stat] < STAT_MAX) {
        newStats[detected.stat] = Math.min(newStats[detected.stat] + 1, STAT_MAX);
      }

      let newLevel = level;
      let levelUpMsg = null;
      if (newXp >= currentLevelXP) {
        newLevel = level + 1;
        levelUpMsg = {
          role: "system",
          text: `⚔️ LEVEL UP! You are now Level ${newLevel}. New quests unlocked. Keep building.`,
        };
      }

      setXp(newXp);
      setStats(newStats);
      setLevel(newLevel);
      setFloatingXP(detected.xp);
      setXpAnim(true);
      setTimeout(() => setXpAnim(false), 600);

      const kodaReply = {
        role: "koda",
        text: `[${detected.label}] — +${detected.xp} XP added. ${STAT_META[detected.stat].label} increased. ${getKodaResponse()}`,
      };

      newMessages = levelUpMsg
        ? [...newMessages, kodaReply, levelUpMsg]
        : [...newMessages, kodaReply];
    } else {
      // General Koda response via the API
      setMessages([...newMessages, { role: "koda", text: "..." }]);
      setInput("");
      callKoda(input, newMessages);
      return;
    }

    setMessages(newMessages);
    setInput("");
  }

  async function callKoda(userInput, currentMessages) {
    try {
      const history = currentMessages
        .filter((m) => m.role !== "system")
        .map((m) => ({
          role: m.role === "koda" ? "assistant" : "user",
          content: m.text,
        }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are Koda — a no-nonsense, direct, analytical AI co-pilot for Melany, an entrepreneur building an F1 Dream Trip Concierge business. She has a full-time job, a toddler, and limited time. Current game state: Level ${level}, ${xp}/${currentLevelXP} XP. Be brief, direct, and always push toward the next action. Use "tough love" — no fluff. Never suggest content creation. Keep responses under 3 sentences unless giving strategy. You're a game co-pilot who also gives real business advice.`,
          messages: [...history, { role: "user", content: userInput }],
        }),
      });
      const data = await response.json();
      const text = data.content?.map((c) => c.text || "").join("") || "No response.";
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "koda", text };
        return updated;
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "koda", text: "Connection issue. Keep working anyway." };
        return updated;
      });
    }
  }

  const xpPct = Math.min((xp / currentLevelXP) * 100, 100);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a14; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1a1a2e; }
        ::-webkit-scrollbar-thumb { background: #444; }

        .pixel-btn {
          font-family: 'Press Start 2P', monospace;
          font-size: 9px;
          background: #ffd700;
          color: #000;
          border: none;
          padding: 8px 16px;
          cursor: pointer;
          image-rendering: pixelated;
          box-shadow: 3px 3px 0 #a0880a;
          transition: transform 0.05s, box-shadow 0.05s;
        }
        .pixel-btn:hover { transform: translate(1px,1px); box-shadow: 2px 2px 0 #a0880a; }
        .pixel-btn:active { transform: translate(3px,3px); box-shadow: 0 0 0 #a0880a; }

        .pixel-input {
          font-family: 'Press Start 2P', monospace;
          font-size: 8px;
          background: #0a0a1e;
          color: #00e5ff;
          border: 2px solid #333;
          padding: 10px 12px;
          outline: none;
          flex: 1;
          caret-color: #ffd700;
        }
        .pixel-input:focus { border-color: #ffd700; }
        .pixel-input::placeholder { color: #333; }

        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          92% { opacity: 1; }
          93% { opacity: 0.8; }
          94% { opacity: 1; }
        }
        @keyframes xpGlow {
          0%, 100% { box-shadow: 0 0 6px #ffd700; }
          50% { box-shadow: 0 0 20px #ffd700, 0 0 40px #ffd700; }
        }
        .xp-glow { animation: xpGlow 0.5s ease-in-out; }

        .chat-msg-koda {
          color: #00e5ff;
          font-family: 'Press Start 2P', monospace;
          font-size: 7.5px;
          line-height: 1.8;
          padding: 8px 10px;
          border-left: 2px solid #00e5ff;
          background: rgba(0,229,255,0.04);
          margin-bottom: 8px;
        }
        .chat-msg-user {
          color: #ffd700;
          font-family: 'Press Start 2P', monospace;
          font-size: 7.5px;
          line-height: 1.8;
          padding: 8px 10px;
          border-left: 2px solid #ffd700;
          background: rgba(255,215,0,0.04);
          margin-bottom: 8px;
          text-align: right;
          border-left: none;
          border-right: 2px solid #ffd700;
        }
        .chat-msg-system {
          color: #00ff88;
          font-family: 'Press Start 2P', monospace;
          font-size: 8px;
          line-height: 1.8;
          padding: 10px;
          border: 1px solid #00ff88;
          background: rgba(0,255,136,0.06);
          margin-bottom: 8px;
          text-align: center;
          text-shadow: 0 0 10px #00ff88;
        }
      `}</style>

      {floatingXP && <FloatingXP xp={floatingXP} onDone={() => setFloatingXP(null)} />}

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #0a0a14 0%, #0d0d1f 50%, #0a0a14 100%)",
        display: "flex",
        flexDirection: "column",
        animation: "flicker 8s infinite",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Pixel grid background */}
        <div style={{
          position: "fixed", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          zIndex: 0,
        }} />
        {/* Scanline */}
        <div style={{
          position: "fixed", left: 0, right: 0, height: "2px",
          background: "rgba(255,255,255,0.03)",
          animation: "scanline 4s linear infinite",
          pointerEvents: "none", zIndex: 1,
        }} />

        {/* HEADER */}
        <div style={{
          position: "relative", zIndex: 2,
          borderBottom: "2px solid #222",
          padding: "10px 20px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(0,0,0,0.6)",
        }}>
          <div style={{ fontFamily: "'Press Start 2P'", fontSize: 11, color: "#ffd700", textShadow: "0 0 10px #ffd700, 2px 2px 0 #000" }}>
            ⚔ KODA CHRONICLES
          </div>
          <div style={{ fontFamily: "'Press Start 2P'", fontSize: 8, color: "#555" }}>
            MELANY v1.0
          </div>
        </div>

        {/* MAIN LAYOUT */}
        <div style={{
          flex: 1, display: "flex", gap: 0,
          position: "relative", zIndex: 2,
          maxHeight: "calc(100vh - 50px)",
        }}>
          {/* LEFT PANEL — Stats */}
          <div style={{
            width: 220, flexShrink: 0,
            borderRight: "2px solid #1e1e3a",
            padding: "16px 14px",
            display: "flex", flexDirection: "column", gap: 14,
            background: "rgba(0,0,0,0.4)",
            overflowY: "auto",
          }}>
            {/* Character */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid #1e1e3a" }}>
              <PixelCharacter level={level} />
            </div>

            {/* XP Bar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#ffd700" }}>XP</span>
                <span style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#ffd700" }}>{xp}/{currentLevelXP}</span>
              </div>
              <div style={{
                height: 14, background: "#0a0a1e",
                border: "2px solid #333",
                position: "relative",
                className: xpAnim ? "xp-glow" : "",
              }}>
                <div style={{
                  width: `${xpPct}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #b8860b, #ffd700)",
                  transition: "width 0.8s steps(20)",
                  boxShadow: xpAnim ? "0 0 20px #ffd700" : "0 0 6px #ffd700",
                }} />
              </div>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 6, color: "#555", textAlign: "center" }}>
                {currentLevelXP - xp} XP TO LEVEL {level + 1}
              </div>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#444", marginBottom: 2 }}>— STATS —</div>
              {Object.entries(stats).map(([key, val]) => (
                <div key={key} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontFamily: "'Press Start 2P'", fontSize: 6, color: STAT_META[key].color }}>
                    {STAT_META[key].label}
                  </span>
                  <PixelBar value={val} max={STAT_MAX} color={STAT_META[key].color} width={160} />
                </div>
              ))}
            </div>

            {/* Active Quests */}
            <div style={{ borderTop: "1px solid #1e1e3a", paddingTop: 10 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#444", marginBottom: 8 }}>— ACTIVE QUESTS —</div>
              {[
                { id: "0.4", label: "Build The F1 Offer", xp: 25, done: true },
                { id: "0.5", label: "First Conversations", xp: 15, done: false },
              ].map(q => (
                <div key={q.id} style={{
                  fontFamily: "'Press Start 2P'", fontSize: 6,
                  color: q.done ? "#555" : "#aaa",
                  padding: "5px 0", borderBottom: "1px solid #111",
                  lineHeight: 1.7,
                  textDecoration: q.done ? "line-through" : "none",
                }}>
                  <span style={{ color: q.done ? "#00ff88" : "#ffd700" }}>{q.done ? "✅" : "▸"} Quest {q.id}</span><br />
                  {q.label}<br />
                  <span style={{ color: "#00ff88" }}>{q.done ? "COMPLETE" : `+${q.xp} XP`}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CENTER — Landscape + Chat */}
          <div style={{
            flex: 1, display: "flex", flexDirection: "column",
            overflow: "hidden",
          }}>
            {/* Pixel landscape */}
            <div style={{
              height: 130, flexShrink: 0,
              background: "linear-gradient(180deg, #0a0a1e 0%, #0d1035 40%, #1a0a2e 100%)",
              position: "relative", overflow: "hidden",
              borderBottom: "2px solid #1e1e3a",
            }}>
              {/* Stars */}
              {Array.from({ length: 40 }).map((_, i) => (
                <div key={i} style={{
                  position: "absolute",
                  width: i % 5 === 0 ? 3 : 2,
                  height: i % 5 === 0 ? 3 : 2,
                  background: "#fff",
                  opacity: 0.3 + (i % 7) * 0.1,
                  left: `${(i * 23 + 7) % 100}%`,
                  top: `${(i * 17 + 3) % 55}%`,
                }} />
              ))}
              {/* Mountains */}
              <svg style={{ position: "absolute", bottom: 30, left: 0, width: "100%", height: 80 }} viewBox="0 0 800 80" preserveAspectRatio="none">
                <polygon points="0,80 80,20 160,80" fill="#1a1040" />
                <polygon points="60,80 180,5 300,80" fill="#0f0a28" />
                <polygon points="200,80 340,15 480,80" fill="#1a1040" />
                <polygon points="350,80 500,8 650,80" fill="#0f0a28" />
                <polygon points="520,80 680,20 800,80" fill="#1a1040" />
                <polygon points="650,80 780,12 900,80" fill="#0f0a28" />
              </svg>
              {/* Ground */}
              <div style={{
                position: "absolute", bottom: 0, left: 0, right: 0, height: 32,
                background: "#0a0a14",
                borderTop: "2px solid #1e1e3a",
              }}>
                {/* Pixel grass */}
                {Array.from({ length: 50 }).map((_, i) => (
                  <div key={i} style={{
                    position: "absolute", bottom: 30, left: `${i * 2}%`,
                    width: 4, height: i % 3 === 0 ? 8 : 5,
                    background: i % 2 === 0 ? "#1a4a1a" : "#123912",
                  }} />
                ))}
              </div>
              {/* Moon */}
              <div style={{
                position: "absolute", top: 12, right: 60,
                width: 24, height: 24,
                background: "#fffacd",
                borderRadius: 0,
                boxShadow: "0 0 20px #fffacd, 0 0 40px rgba(255,250,205,0.3)",
              }} />
              {/* Title overlay */}
              <div style={{
                position: "absolute", top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                fontFamily: "'Press Start 2P'", fontSize: 14,
                color: "#fff",
                textShadow: "0 0 20px #fff, 3px 3px 0 #000",
                letterSpacing: 2,
                textAlign: "center",
              }}>
                THE KODA CHRONICLES
                <div style={{ fontSize: 7, color: "#aaa", marginTop: 8, textShadow: "none", letterSpacing: 1 }}>
                  MELANY — THE ARCHITECT — LEVEL {level}
                </div>
              </div>
            </div>

            {/* Chat area */}
            <div ref={chatRef} style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}>
              {messages.map((msg, i) => (
                <div key={i} className={`chat-msg-${msg.role}`}>
                  {msg.role === "koda" && <span style={{ color: "#555", fontSize: 6 }}>KODA ▸ </span>}
                  {msg.role === "user" && <span style={{ color: "#554400", fontSize: 6 }}>MELANY ▸ </span>}
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Input */}
            <div style={{
              borderTop: "2px solid #1e1e3a",
              padding: "12px 16px",
              display: "flex",
              gap: 8,
              background: "rgba(0,0,0,0.5)",
            }}>
              <input
                className="pixel-input"
                placeholder="Report quest progress or ask Koda..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
              />
              <button className="pixel-btn" onClick={handleSend}>SEND ▸</button>
            </div>
          </div>

          {/* RIGHT PANEL — Game Info */}
          <div style={{
            width: 180, flexShrink: 0,
            borderLeft: "2px solid #1e1e3a",
            padding: "16px 12px",
            display: "flex", flexDirection: "column", gap: 12,
            background: "rgba(0,0,0,0.4)",
            overflowY: "auto",
          }}>
            <div style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#444" }}>— GAME INFO —</div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 6, color: "#555" }}>CURRENT LEVEL</div>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 20, color: "#ffd700", textShadow: "0 0 10px #ffd700" }}>{level}</div>
            </div>

            <div style={{ borderTop: "1px solid #1e1e3a", paddingTop: 10 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#444", marginBottom: 8 }}>— LEVEL MAP —</div>
              {[
                { n: 0, label: "THE AWAKENING", status: level > 0 ? "✅" : "▶" },
                { n: 1, label: "THE ARRIVAL", status: level > 1 ? "✅" : level === 1 ? "▶" : "🔒" },
                { n: 2, label: "THE NESTER", status: level > 2 ? "✅" : level === 2 ? "▶" : "🔒" },
                { n: 3, label: "THE VALIDATOR", status: level > 3 ? "✅" : level === 3 ? "▶" : "🔒" },
                { n: 4, label: "THE EARNER", status: level > 4 ? "✅" : level === 4 ? "▶" : "🔒" },
                { n: 5, label: "THE REPEATER", status: level > 5 ? "✅" : level === 5 ? "▶" : "🔒" },
              ].map(l => (
                <div key={l.n} style={{
                  fontFamily: "'Press Start 2P'",
                  fontSize: 6,
                  color: level === l.n ? "#ffd700" : level > l.n ? "#00ff88" : "#333",
                  padding: "4px 0",
                  borderBottom: "1px solid #111",
                  lineHeight: 1.7,
                }}>
                  {l.status} LVL {l.n}<br />
                  <span style={{ fontSize: 5 }}>{l.label}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid #1e1e3a", paddingTop: 10 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 7, color: "#444", marginBottom: 8 }}>— VILLAINS —</div>
              {[
                { name: "THE FOG", weakness: "One next step" },
                { name: "THE DOUBTER", weakness: "Evidence" },
                { name: "THE DRIFTER", weakness: "The map" },
              ].map(v => (
                <div key={v.name} style={{
                  fontFamily: "'Press Start 2P'", fontSize: 5.5, color: "#ff6b6b",
                  padding: "5px 0", borderBottom: "1px solid #111", lineHeight: 1.8,
                }}>
                  ☠ {v.name}<br />
                  <span style={{ color: "#444" }}>Weakness: {v.weakness}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid #1e1e3a", paddingTop: 10 }}>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 6, color: "#444", marginBottom: 6 }}>— HOW TO PLAY —</div>
              <div style={{ fontFamily: "'Press Start 2P'", fontSize: 5.5, color: "#333", lineHeight: 1.9 }}>
                Type what you completed to earn XP.<br /><br />
                Say "offer built" → +25 XP<br />
                Say "talked to fan" → +15 XP<br />
                Say "first sale" → +40 XP<br /><br />
                Or just talk to Koda.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
