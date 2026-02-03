"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type Sender = "you" | "her" | "system";

type ChatMsg = {
  id: string;
  sender: Sender;
  text: string;
  images?: string[];
};

type Step =
  | "intro"
  | "victim_rules"
  | "suspect_clara"
  | "suspect_elias"
  | "suspect_rowan"
  | "suspect_mira"
  | "turning"
  | "conclusion"
  | "valentine"
  | "done";

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

// Simple lightweight confetti
function launchConfetti(canvas: HTMLCanvasElement, durationMs = 2800) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = (canvas.width = canvas.clientWidth * devicePixelRatio);
  const H = (canvas.height = canvas.clientHeight * devicePixelRatio);

  const count = 160;
  const start = performance.now();

  const colors = [
    "#ff6b6b",
    "#ffd93d",
    "#6bcB77",
    "#4d96ff",
    "#b983ff",
    "#ff8fab",
  ];

  const pieces = Array.from({ length: count }).map(() => {
    const x = Math.random() * W;
    const y = -Math.random() * H * 0.2;
    const r = (6 + Math.random() * 10) * devicePixelRatio;
    const vx = (-2 + Math.random() * 4) * devicePixelRatio;
    const vy = (2 + Math.random() * 6) * devicePixelRatio;
    const rot = Math.random() * Math.PI;
    const vr = -0.2 + Math.random() * 0.4;
    const c = colors[Math.floor(Math.random() * colors.length)];
    return { x, y, r, vx, vy, rot, vr, c };
  });

  function frame(now: number) {
    if (!ctx) return;
    const t = now - start;
    ctx.clearRect(0, 0, W, H);

    // A little gravity + drag
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy + 0.04 * t * devicePixelRatio * 0.001;
      p.rot += p.vr;

      // wrap sides
      if (p.x < -50) p.x = W + 50;
      if (p.x > W + 50) p.x = -50;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r * 0.6, -p.r * 0.25, p.r * 1.2, p.r * 0.5);
      ctx.restore();
    }

    if (t < durationMs) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, W, H);
  }

  requestAnimationFrame(frame);
}

export default function Page() {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [step, setStep] = useState<Step>("intro");
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const conclusionWrongCountRef = useRef(0);

  function scrollToBottom() {
    requestAnimationFrame(() => {
      const el = listRef.current;
      if (!el) return;
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });
  }

  function addMsg(sender: Sender, text: string, images?: string[]) {
    setMsgs((prev) => [...prev, { id: uid(), sender, text, images }]);
  }

  function addPhotoDump(sender: Sender, urls: string[]) {
    setMsgs((prev) => [...prev, { id: uid(), sender, text: "", images: urls }]);
  }

  async function botSay(text: string, delay = 650) {
    setTyping(true);
    scrollToBottom();
    await new Promise((r) => setTimeout(r, delay));
    setTyping(false);
    addMsg("you", text);
    scrollToBottom();
  }

  useEffect(() => {
    // initial conversation
    (async () => {
      await botSay("8:32 PM. Snowfall outside the Ashwood Estate.");
      await botSay("The power flickers. A scream cuts through the music.", 700);
      await botSay("Professor Julian Ashwood — celebrated thinker, feared mentor — is found dead in his study.", 800);
      await botSay("The door is locked from the inside. The window is open. And one letter is missing.", 700);
      await botSay("Miss Shah… you're the only one here who can read between the lines.", 800);
      await botSay("Type let’s get this bastard when you’re ready to start.", 600);
      setStep("intro");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function advanceFrom(s: Step) {
    if (s === "intro") {
      setStep("victim_rules");
      await botSay("The victim: Professor Julian Ashwood. Known for mind games disguised as mentorship.");
      await botSay("He recently summoned four former protégés. He intended to publish a memoir naming failures.");
      await botSay("He believed truth hurts — and pain makes people honest.", 700);
      await botSay("The rules: No forced entry. No visible wounds. Time of death: 8:18–8:25 PM.");
      await botSay("Everyone has a reason to lie — but only one person altered the truth.");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "victim_rules") {
      setStep("suspect_clara");
      await botSay("Suspect 1 — The Archivist: Clara Wynn. Keeper of records. Obsessed with precision.");
      await botSay("She claims she left at 8:15. She produces a stamped departure log.");
      await botSay("Clue: The Ink. Her timestamp ink is still wet. Same brand pen found on Ashwood's desk.");
      await botSay("She signed the log after the death. She lied about when she left. But why?");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "suspect_clara") {
      setStep("suspect_elias");
      await botSay("Suspect 2 — The Patron: Elias Moore. Financier. Controlled. Quietly furious.");
      await botSay("Ashwood planned to expose a secret donation scandal. Elias insists he never entered the study.");
      await botSay("Clue: The Fireplace. Ashwood's notes partially burned — but the fire was lit after the papers were placed.");
      await botSay("Someone tried to destroy information. Elias had motive — but no soot on his hands. Someone framed his intent.");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "suspect_elias") {
      setStep("suspect_rowan");
      await botSay("Suspect 3 — The Student: Rowan Hale. Former favorite. Recently discarded.");
      await botSay("Rowan received a handwritten note earlier: \"You were never exceptional.\"");
      await botSay("Clue: The Letter. A torn envelope found in Rowan's coat. The missing letter? Written in Ashwood's style — but not his phrasing.");
      await botSay("The letter was forged. Designed to emotionally destabilize Rowan. Someone weaponized words.");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "suspect_rowan") {
      setStep("suspect_mira");
      await botSay("Suspect 4 — The Assistant: Mira Vale. Soft-spoken. Always present. Almost invisible.");
      await botSay("She claims she was preparing tea. She brings a tray into the study afterward.");
      await botSay("Clue: The Tea Cups. Two cups poured. Only one touched.");
      await botSay("Someone expected a conversation — not a confrontation. Death occurred mid-exchange.");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "suspect_mira") {
      setStep("turning");
      await botSay("Ashwood's journal reveals: \"Truth is not discovered. It is provoked.\"");
      await botSay("And one chilling line: \"Tonight, they will reveal themselves.\"", 800);
      await botSay("He orchestrated emotional confrontations. He pushed people deliberately. The killer didn't strike physically — they triggered something.");
      await botSay("Medical finding: Cause of death — acute cardiac failure. Triggered by extreme psychological stress. No toxins. No injuries.");
      await botSay("Type next when you're ready.", 500);
      return;
    }
    if (s === "turning") {
      setStep("conclusion");
      await botSay("The missing letter is found inside Ashwood's desk drawer. Written in Mira's handwriting.");
      await botSay("Contents: \"You have ruined enough lives.\"");
      await botSay("But it was never meant for Ashwood. It was meant to be found.");
      await botSay("Mira planted the letter. She confronted Ashwood calmly. She revealed she had documented everything. He realized his legacy would collapse. The stress killed him.");
      await botSay("Who caused the final emotional blow? Pick one below.", 600);
      return;
    }
    if (s === "conclusion") {
      setStep("valentine");
      await botSay("Cause of death: Psychological shock induced by the exposure of his manipulations.");
      await botSay("Responsible: Professor Ashwood himself — undone by truth. Mira's role: catalyst, not murderer.", 800);
      const canvas = confettiRef.current;
      if (canvas) launchConfetti(canvas);
      await botSay("Case Closed. Investigator: Miss Shah. Evaluation: Smartest Girlfriend Ever.");
      await botSay("Admission Granted: PRINCESSTON UNIVERSITY.", 850);
      addPhotoDump("you", ["/princeton1.png", "/princeton2.png"]);
      scrollToBottom();
      await new Promise((r) => setTimeout(r, 600));
      await botSay("There's just one mystery left…", 700);
      await botSay("Miss Shah… will you be my Valentine?");
      return;
    }
  }

  async function onSend() {
    setError(null);
    const text = input.trim();
    if (!text) return;

    addMsg("her", text);
    setInput("");
    scrollToBottom();

    // flow
    if (step === "intro") {
      if (
        normalize(text) === "let's get this bastard"
      ) {
        await advanceFrom("intro");
        return;
      }
      await botSay("Wrong phrase. Type: let's get this bastard.");
      return;
    }

    const narrativeSteps: Step[] = ["victim_rules", "suspect_clara", "suspect_elias", "suspect_rowan", "suspect_mira", "turning"];
    if (narrativeSteps.includes(step)) {
      const t = normalize(text);
      if (t === "next" || t === "continue" || t === "go" || t === "ready") {
        await advanceFrom(step);
        return;
      }
      await botSay("Type next when you're ready to continue.");
      return;
    }

    if (step === "conclusion") {
      await botSay("Use the picker below to choose who caused the final emotional blow.");
      return;
    }

    if (step === "valentine") {
      // If she replies in chat instead of buttons, accept “yes”
      const t = normalize(text);
      if (
        t.includes("yes") ||
        t.includes("yeah") ||
        t.includes("yup") ||
        t.includes("ok")
      ) {
        setStep("done");
        const canvas = confettiRef.current;
        if (canvas) launchConfetti(canvas);
        await botSay("YESSSSS.");
        await botSay("ok it’s official. you’re my valentine.");
        await botSay("now go check your messages… i have the plan.");
      } else {
        await botSay("no pressure, but i’m hoping it’s a yes.");
      }
      return;
    }
  }

  function Bubble({ m }: { m: ChatMsg }) {
    const isHer = m.sender === "her";
    const isYou = m.sender === "you";
    const align = isHer ? "justify-end" : "justify-start";
    const bubble = isHer
      ? "bg-pink-300 text-white"
      : isYou
      ? "bg-white text-gray-900 border border-gray-200"
      : "bg-gray-100 text-gray-900";

    if (m.images?.length) {
      return (
        <div className={`w-full flex ${align}`}>
          <div
            className={`max-w-[85%] rounded-2xl overflow-hidden shadow-sm ${bubble} p-1`}
          >
            <div className="flex gap-1 overflow-x-auto snap-x snap-mandatory">
              {m.images.map((src, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 w-[180px] h-[200px] snap-center overflow-hidden rounded-lg bg-gray-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Princesston ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`w-full flex ${align}`}>
        <div
          className={`max-w-[78%] rounded-2xl px-4 py-2 shadow-sm ${bubble}`}
        >
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
            {m.text}
          </p>
        </div>
      </div>
    );
  }

  // Conclusion picker: who caused the final emotional blow?
  const CONCLUSION_OPTIONS = [
    "Clara Wynn",
    "Elias Moore",
    "Rowan Hale",
    "Mira Vale",
    "Professor Ashwood himself",
  ] as const;
  const CONCLUSION_CORRECT = "Professor Ashwood himself";
  const CONCLUSION_HINTS = [
    "Think about who was ultimately undone by the truth.",
    "Who died from psychological shock — and whose actions triggered it?",
    "The responsible party is the one who suffered the final blow.",
    "Mira was the catalyst. Who was actually responsible for the death?",
  ];

  const showConclusionPicker = step === "conclusion";
  const showValentineButtons = step === "valentine";

  async function handleConclusionPick(option: string) {
    if (option !== CONCLUSION_CORRECT) {
      const idx = conclusionWrongCountRef.current % CONCLUSION_HINTS.length;
      conclusionWrongCountRef.current += 1;
      await botSay(CONCLUSION_HINTS[idx]);
      return;
    }
    await advanceFrom("conclusion");
  }

  async function handleValentineAnswer(ans: "yes" | "ofc") {
    setStep("done");
    const canvas = confettiRef.current;
    if (canvas) launchConfetti(canvas);
    addMsg("her", ans === "yes" ? "Yes" : "Obviously");
    await botSay("ok valentines is locked in.");
    await botSay("my place @6pm and dress cute.");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f7f7fb] to-[#eef2ff] flex items-center justify-center p-4">
      <div className="w-full max-w-xl relative">
        {/* confetti overlay */}
        <canvas
          ref={confettiRef}
          className="pointer-events-none absolute inset-0 w-full h-full rounded-3xl"
        />

        <div className="rounded-3xl bg-white/70 backdrop-blur border border-white shadow-xl overflow-hidden">
          {/* Top bar */}
          <div className="px-5 py-4 border-b border-gray-200 bg-white/60">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/0166b863-bd0b-415d-87d9-70fa0f4968bf.JPG"
                  alt="Miss Shah"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="font-semibold text-gray-900">Miss Shah</div>
                <div className="text-xs text-gray-500">
                  iMessage • murder mystery
                </div>
              </div>
            </div>
          </div>

          {/* Chat */}
          <div
            ref={listRef}
            className="h-[62vh] overflow-y-auto px-4 py-4 space-y-3 bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(255,255,255,0.65))]"
          >
            {/* subtle time stamp */}
            <div className="text-center text-xs text-gray-400">Today</div>

            {msgs.map((m) => (
              <Bubble key={m.id} m={m} />
            ))}

            {typing && (
              <div className="w-full flex justify-start">
                <div className="max-w-[70%] rounded-2xl px-4 py-2 bg-white border border-gray-200 text-gray-900 shadow-sm">
                  <span className="inline-flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" />
                  </span>
                </div>
              </div>
            )}

            {false && (
              <div className="w-full flex justify-center py-2">
                <div className="w-full rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                  <div className="p-4">
                    <div className="text-sm text-gray-500">Official Notice</div>
                    <div className="text-xl font-bold text-gray-900">
                      Princesston Admission
                    </div>
                    <div className="mt-2 text-gray-700">
                      Congratulations, Miss Shah — you’ve been admitted ✨
                    </div>
                  </div>
                  <div className="border-t border-gray-200 bg-gray-50 p-4 flex items-center gap-4">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-gray-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoUrl!}
                        alt="Her photo"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="text-sm text-gray-700">
                      Student ID:{" "}
                      <span className="font-semibold">
                        MS{String(Date.now()).slice(-5)}
                      </span>
                      <br />
                      Program:{" "}
                      <span className="font-semibold">Cutie Sciences</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 border-t border-gray-200 bg-white/70">
            {error && <div className="mb-2 text-sm text-red-600">{error}</div>}
            {/* Conclusion picker: who caused the final emotional blow? */}
            {showConclusionPicker && (
              <div className="mb-3 space-y-2">
                <div className="text-sm font-medium text-gray-700">Who caused the final emotional blow?</div>
                <div className="grid grid-cols-1 gap-2">
                  {CONCLUSION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleConclusionPick(opt)}
                      className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-left font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Valentine buttons */}
            {showValentineButtons && (
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => handleValentineAnswer("yes")}
                  className="flex-1 px-4 py-3 rounded-2xl bg-pink-300 text-white font-semibold hover:opacity-95"
                >
                  Yes
                </button>
                <button
                  onClick={() => handleValentineAnswer("ofc")}
                  className="flex-1 px-4 py-3 rounded-2xl bg-gray-900 text-white font-semibold hover:opacity-95"
                >
                  Obviously
                </button>
              </div>
            )}
            {!showConclusionPicker && (
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onSend();
                  }}
                  placeholder="iMessage…"
                  className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200"
                />
                <button
                  onClick={onSend}
                  className="px-5 py-3 rounded-2xl bg-pink-300 text-white font-semibold hover:opacity-95"
                >
                  Send
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}
