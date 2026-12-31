import { useCallback, useEffect, useRef, useState } from "react";
import {
  seed,
  type Board,
  at,
  addPlayer,
  removePlayer,
  addStep,
  deleteStep,
} from "@/lib/board/model";
import { loadBoard, saveBoard } from "@/lib/board/storage";
import { PX, PY, PW, PH, MAX, VIEWBOX } from "@/lib/board/constants";

const COLOUR_A = "#E5432D";
const COLOUR_B = "#4DA3FF";
const BG = "#0A0B0C";
const CR = "#F2EFE8";
const SF = "#121415";

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}
function X(v: number): number {
  return PX + v * PW;
}
function Y(v: number): number {
  return PY + v * PH;
}
function teamName(t: 0 | 1): string {
  return t ? "Team B" : "Team A";
}

export function BoardStage({ readOnly = false }: { readOnly?: boolean }) {
  const [board, setBoard] = useState<Board>(() => {
    const loaded = loadBoard();
    return loaded ?? seed();
  });

  const boardRef = useRef(board);
  const tRef = useRef(0);
  const playRef = useRef(false);
  const editRef = useRef(false);
  const sizeRef = useRef(1);
  const speedRef = useRef(1);
  const shownRef = useRef(-1);
  const dirtyRef = useRef(true);
  const dragRef = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const focusIdRef = useRef<string | null>(null);
  const lastRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const sfxTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dynRef = useRef<SVGGElement | null>(null);
  const baseRef = useRef<SVGGElement | null>(null);

  const playBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrubRef = useRef<HTMLInputElement | null>(null);
  const stepsRef = useRef<HTMLSpanElement | null>(null);
  const editBtnRef = useRef<HTMLButtonElement | null>(null);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);
  const tagRef = useRef<HTMLInputElement | null>(null);
  const capRef = useRef<HTMLInputElement | null>(null);
  const sfxRef = useRef<HTMLInputElement | null>(null);
  const msgRef = useRef<HTMLParagraphElement | null>(null);
  const n0Ref = useRef<HTMLBRElement | null>(null);
  const n1Ref = useRef<HTMLBRElement | null>(null);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    if (!baseRef.current) return;
    baseRef.current.innerHTML = [
      `<defs>`,
      `<pattern id="ht" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.5" fill="${CR}" opacity=".4"/></pattern>`,
      `<pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="${CR}" stroke-width="1" opacity=".5"/></pattern>`,
      `<path id="sh" d="M-9,-10L-4,-13Q0,-9 4,-13L9,-10L14,-4L9,0L7,-3L7,12L-7,12L-7,-3L-9,0L-14,-4Z"/>`,
      `</defs>`,
      `<rect width="1000" height="660" fill="${BG}"/>`,
      `<rect width="1000" height="128" fill="${SF}"/>`,
      `<circle cx="860" cy="64" r="34" fill="${COLOUR_A}" stroke="#000" stroke-width="3"/><circle cx="876" cy="56" r="30" fill="${SF}" stroke="none"/>`,
      `<polygon points="430,40 470,32 500,40 520,48 420,52" fill="${SF}" stroke="#000" stroke-width="2"/>`,
      `<rect x="300" y="58" width="5" height="70" fill="#000" stroke="${CR}"/><rect x="288" y="48" width="29" height="11" fill="${CR}" stroke="#000" stroke-width="2"/>`,
      `<rect x="700" y="58" width="5" height="70" fill="#000" stroke="${CR}"/><rect x="688" y="48" width="29" height="11" fill="${CR}" stroke="#000" stroke-width="2"/>`,
      `<path d="M0 128V92l90 8 100-14 120 10 130-14 140 12 150-8 100 10 170-6V128z" fill="#101216" stroke="#000" stroke-width="3"/><path d="M0 128V92l90 8 100-14 120 10 130-14 140 12 150-8 100 10 170-6V128z" fill="url(#ht)" stroke="none"/>`,
      `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" fill="#1E252B" stroke="none"/>`,
      [1, 3, 5]
        .map(
          (i) =>
            `<rect x="${PX + (PW / 6) * i}" y="${PY}" width="${PW / 6}" height="${PH}" fill="#232B31" stroke="none"/>`,
        )
        .join(""),
      `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" fill="none" stroke="${CR}" stroke-width="2"/>`,
      `<line x1="${PX + PW / 2}" y1="${PY}" x2="${PX + PW / 2}" y2="${PY + PH}" stroke="${CR}" stroke-width="2"/>`,
      `<circle cx="${PX + PW / 2}" cy="${PY + PH / 2}" r="110" fill="none" stroke="${CR}" stroke-width="2"/><circle cx="${PX + PW / 2}" cy="${PY + PH / 2}" r="3" fill="${CR}" stroke="none"/>`,
      `<rect x="${PX - 26}" y="${PY + PH / 2 - 51}" width="26" height="102" fill="url(#net)" stroke="${CR}" stroke-width="3"/><rect x="${PX + PW}" y="${PY + PH / 2 - 51}" width="26" height="102" fill="url(#net)" stroke="${CR}" stroke-width="3"/>`,
      `<polygon points="288,59 317,59 380,430 220,430" fill="${CR}" opacity=".06" stroke="none"/><polygon points="688,59 717,59 780,430 620,430" fill="${CR}" opacity=".06" stroke="none"/>`,
    ].join("");
  }, []);

  const cur = useCallback((): number => {
    const N = boardRef.current.steps.length;
    if (editRef.current) return Math.round(tRef.current);
    return Math.min(Math.floor(tRef.current + 1e-6), N - 1);
  }, []);

  const setP = useCallback(
    (id: string, x: number, y: number): void => {
      const s = boardRef.current.steps[cur()];
      const v = [clamp(x, 0, 1), clamp(y, 0, 1)] as [number, number];
      if (id === "ball") s.ball = v;
      else s.pos[id] = v;
      dirtyRef.current = true;
    },
    [cur],
  );

  const getP = useCallback(
    (id: string): [number, number] => {
      const s = boardRef.current.steps[cur()];
      return id === "ball" ? s.ball : s.pos[id];
    },
    [cur],
  );

  const draw = useCallback(() => {
    const { i, pos, ball, s } = at(boardRef.current, tRef.current);
    const W = svgRef.current?.getBoundingClientRect().width || 1000;
    const r = W / 1000;
    const D = clamp(0.045 * W, 26, 46) * sizeRef.current;
    const k = D / 28 / r;
    const hit = Math.max(D, 44) / 2 / r;

    let o = "";
    if (s.zone) {
      const z = s.zone;
      o += `<rect x="${X(z[0])}" y="${Y(z[1])}" width="${z[2] * PW}" height="${z[3] * PH}" fill="${COLOUR_A}" fill-opacity=".12" stroke="${COLOUR_A}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${X(z[0]) + 8}" y="${Y(z[1]) + 20 / r}" font-size="${13 / r}" fill="${COLOUR_A}" font-family="system-ui,sans-serif" stroke="none">${z[4]}</text>`;
    }
    if (s.link && pos[s.link[0]] && pos[s.link[1]]) {
      const a = pos[s.link[0]];
      const b = pos[s.link[1]];
      o += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${COLOUR_A}" stroke-width="2" stroke-dasharray="6 4"/>`;
    }
    if (s.ring && pos[s.ring]) {
      const a = pos[s.ring];
      o += `<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="${(D * 0.78) / r}" fill="none" stroke="${COLOUR_A}" stroke-width="2"/>`;
    }
    boardRef.current.pl.forEach((p) => {
      const a = pos[p.id];
      const col = p.t ? COLOUR_B : COLOUR_A;
      o += `<g data-id="${p.id}" transform="translate(${X(a[0])} ${Y(a[1])})" tabindex="${editRef.current ? 0 : -1}" role="button" aria-label="${teamName(p.t)} player ${p.n}" style="cursor:${editRef.current ? "grab" : "default"}"><circle r="${hit}" fill="transparent" stroke="none"/><g transform="scale(${k})"><use href="#sh" fill="${col}" stroke="#000" stroke-width="2.5"/>${p.t ? `<path d="M-4,-13Q0,-9 4,-13" stroke="${CR}" stroke-width="2" fill="none"/>` : ""}<text y="8" text-anchor="middle" font-size="12" font-weight="800" fill="${BG}" font-family="Impact,Arial Narrow,sans-serif" stroke="none">${p.n}</text></g></g>`;
    });
    o += `<g data-id="ball" transform="translate(${X(ball[0])} ${Y(ball[1])})"><circle r="${hit * 0.6}" fill="transparent" stroke="none"/><circle r="${5.5 / r}" fill="${CR}" stroke="#000" stroke-width="2"/></g>`;

    dynRef.current!.innerHTML = o;

    if (focusIdRef.current) {
      const f = svgRef.current!.querySelector(`[data-id="${focusIdRef.current}"]`);
      if (f) (f as HTMLElement).focus();
    }

    if (i !== shownRef.current) {
      const tagEl = document.getElementById("tag");
      const hdEl = document.getElementById("hd");
      if (tagEl) tagEl.textContent = s.tag || "";
      if (hdEl) hdEl.textContent = s.cap || "";

      if (playRef.current && shownRef.current >= 0 && s.sfx) {
        const sfxEl = document.getElementById("sfx");
        if (sfxEl) {
          sfxEl.textContent = s.sfx;
          sfxEl.classList.remove("on");
          void sfxEl.offsetWidth;
          const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (!rm) sfxEl.classList.add("on");
          if (sfxTimeoutRef.current) clearTimeout(sfxTimeoutRef.current);
          sfxTimeoutRef.current = setTimeout(() => {
            sfxEl.classList.remove("on");
          }, 900);
        }
      }
      shownRef.current = i;
    }

    if (scrubRef.current) scrubRef.current.value = Math.round(tRef.current * 100).toString();
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  const ui = useCallback(() => {
    if (playBtnRef.current) {
      playBtnRef.current.textContent = playRef.current ? "Pause" : "Play";
      playBtnRef.current.disabled = editRef.current;
    }
    if (editBtnRef.current)
      editBtnRef.current.setAttribute("aria-pressed", String(editRef.current));
    if (toolsRef.current) toolsRef.current.hidden = !editRef.current;

    if (hintRef.current) {
      hintRef.current.textContent = editRef.current
        ? "Edit mode: drag players or the ball on the selected step. Playback blends between steps."
        : "Illustrative example. Press Play, or switch to Edit to drag players on the selected step.";
    }

    const c = cur();
    if (stepsRef.current) {
      stepsRef.current.innerHTML = boardRef.current.steps
        .map(
          (_, i) =>
            `<button data-step="${i}" aria-pressed="${i === c}" aria-label="Step ${i + 1}">${i + 1}</button>`,
        )
        .join("");
    }
    if (scrubRef.current) scrubRef.current.max = (boardRef.current.steps.length - 1) * 100 + "";

    if (n0Ref.current)
      n0Ref.current.textContent = boardRef.current.pl.filter((p) => !p.t).length + "";
    if (n1Ref.current)
      n1Ref.current.textContent = boardRef.current.pl.filter((p) => p.t).length + "";

    const s = boardRef.current.steps[Math.min(c, boardRef.current.steps.length - 1)];
    if (tagRef.current) tagRef.current.value = s.tag || "";
    if (capRef.current) capRef.current.value = s.cap || "";
    if (sfxRef.current) sfxRef.current.value = s.sfx || "";

    dirtyRef.current = true;
  }, [cur]);

  useEffect(() => {
    let active = true;
    const loop = (ts: number) => {
      if (!active) return;
      if (playRef.current) {
        const dt = ((ts - (lastRef.current ?? ts)) / 1600) * speedRef.current;
        tRef.current += dt;
        if (tRef.current >= boardRef.current.steps.length - 1) {
          if (readOnly) {
            tRef.current = 0;
            shownRef.current = -1;
          } else {
            tRef.current = boardRef.current.steps.length - 1;
            playRef.current = false;
            ui();
          }
        }
      }
      lastRef.current = ts;
      if (playRef.current || dirtyRef.current) {
        dirtyRef.current = false;
        draw();
      }
      if (active) rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      active = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [draw, ui, readOnly]);

  useEffect(() => {
    if (!readOnly) return;
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!rm) {
      playRef.current = true;
      lastRef.current = null;
    }
  }, [readOnly]);

  useEffect(() => {
    if (!readOnly) return;
    const node = svgRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) {
            playRef.current = false;
          }
        }
      },
      { threshold: 0 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [readOnly]);

  useEffect(() => {
    if (!readOnly) return;
    const handler = () => {
      if (document.hidden) playRef.current = false;
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [readOnly]);

  const handlePlay = () => {
    if (editRef.current) return;
    if (tRef.current >= boardRef.current.steps.length - 1) tRef.current = 0;
    playRef.current = !playRef.current;
    lastRef.current = null;
    ui();
  };

  const handleRestart = () => {
    tRef.current = 0;
    shownRef.current = -1;
    ui();
  };

  const handleSpeed = (e: React.ChangeEvent<HTMLSelectElement>) => {
    speedRef.current = +e.target.value;
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    playRef.current = false;
    tRef.current = +e.target.value / 100;
    if (editRef.current) tRef.current = Math.round(tRef.current);
    ui();
  };

  const handleEdit = () => {
    editRef.current = !editRef.current;
    playRef.current = false;
    if (editRef.current) tRef.current = Math.round(tRef.current);
    focusIdRef.current = null;
    ui();
  };

  const handleSize = (e: React.ChangeEvent<HTMLSelectElement>) => {
    sizeRef.current = +e.target.value;
    dirtyRef.current = true;
  };

  const handleStepClick = (e: React.MouseEvent) => {
    const b = (e.target as Element | null)?.closest("[data-step]");
    if (!b) return;
    playRef.current = false;
    tRef.current = +(b as HTMLElement).dataset.step!;
    shownRef.current = -1;
    ui();
  };

  const handleAddPlayer = (team: 0 | 1) => {
    const c = boardRef.current.pl.filter((p) => p.t === team);
    if (c.length >= MAX) {
      const m = msgRef.current;
      if (m) m.textContent = `${teamName(team)} is at the maximum of ${MAX} players.`;
      return;
    }
    const next = addPlayer(boardRef.current, team);
    boardRef.current = next;
    setBoard(next);
    const m = msgRef.current;
    if (m) m.textContent = `${teamName(team)} now has ${c.length + 1} players.`;
    ui();
  };

  const handleRemovePlayer = (team: 0 | 1) => {
    const c = boardRef.current.pl.filter((p) => p.t === team);
    if (c.length <= 1) {
      const m = msgRef.current;
      if (m) m.textContent = `${teamName(team)} needs at least 1 player.`;
      return;
    }
    const next = removePlayer(boardRef.current, team);
    boardRef.current = next;
    setBoard(next);
    const m = msgRef.current;
    if (m) m.textContent = `${teamName(team)} now has ${c.length - 1} players.`;
    ui();
  };

  const handleAddStep = () => {
    const i = cur();
    const next = addStep(boardRef.current, i);
    boardRef.current = next;
    setBoard(next);
    tRef.current = i + 1;
    shownRef.current = -1;
    const m = msgRef.current;
    if (m) m.textContent = "Step added.";
    ui();
  };

  const handleDeleteStep = () => {
    if (boardRef.current.steps.length <= 2) {
      const m = msgRef.current;
      if (m) m.textContent = "At least 2 steps are needed.";
      return;
    }
    const i = cur();
    const next = deleteStep(boardRef.current, i);
    boardRef.current = next;
    setBoard(next);
    tRef.current = Math.min(i, boardRef.current.steps.length - 1);
    shownRef.current = -1;
    const m = msgRef.current;
    if (m) m.textContent = "Step deleted.";
    ui();
  };

  const handleReset = () => {
    if (!confirm("Reset to the example? Your edits will be lost.")) return;
    const next = seed();
    boardRef.current = next;
    setBoard(next);
    tRef.current = 0;
    shownRef.current = -1;
    const m = msgRef.current;
    if (m) m.textContent = "Reset.";
    ui();
  };

  const handleTagInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const si = cur();
    const steps = boardRef.current.steps.map((s, idx) => {
      if (idx !== si) return s;
      return { ...s, tag: e.target.value };
    });
    const next = { ...boardRef.current, steps };
    boardRef.current = next;
    setBoard(next);
    const tagEl = document.getElementById("tag");
    if (tagEl) tagEl.textContent = e.target.value;
  };

  const handleCapInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const si = cur();
    const steps = boardRef.current.steps.map((s, idx) => {
      if (idx !== si) return s;
      return { ...s, cap: e.target.value };
    });
    const next = { ...boardRef.current, steps };
    boardRef.current = next;
    setBoard(next);
    const hdEl = document.getElementById("hd");
    if (hdEl) hdEl.textContent = e.target.value;
  };

  const handleSfxInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const si = cur();
    const steps = boardRef.current.steps.map((s, idx) => {
      if (idx !== si) return s;
      return { ...s, sfx: e.target.value };
    });
    const next = { ...boardRef.current, steps };
    boardRef.current = next;
    setBoard(next);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!editRef.current) return;
    const g = (e.target as Element | null)?.closest("[data-id]");
    if (!g) return;
    const svg = svgRef.current;
    if (!svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const id = (g as HTMLElement).dataset.id!;
    const c = getP(id);
    dragRef.current = { id, dx: X(c[0]) - pt.x, dy: Y(c[1]) - pt.y };
    focusIdRef.current = null;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const svg = svgRef.current;
    if (!svg) return;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    setP(
      dragRef.current.id,
      (pt.x + dragRef.current.dx - PX) / PW,
      (pt.y + dragRef.current.dy - PY) / PH,
    );
  };

  const endDrag = () => {
    if (dragRef.current) {
      dragRef.current = null;
      saveBoard(boardRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (!editRef.current) return;
    if (!e.key.startsWith("Arrow")) return;
    const g = (e.target as Element | null)?.closest("[data-id]");
    if (!g) return;
    const d = e.shiftKey ? 0.04 : 0.01;
    const id = (g as HTMLElement).dataset.id!;
    const c = getP(id);
    const dx = e.key === "ArrowRight" ? d : e.key === "ArrowLeft" ? -d : 0;
    const dy = e.key === "ArrowDown" ? d : e.key === "ArrowUp" ? -d : 0;
    focusIdRef.current = id;
    setP(id, c[0] + dx, c[1] + dy);
    saveBoard(boardRef.current);
    e.preventDefault();
  };

  return (
    <div className="p-4">
      <style>{`
        :root{--bg:#0A0B0C;--sf:#121415;--cr:#F2EFE8;--rd:#E5432D;--mt:#9A9890;color-scheme:dark}
        main{max-width:1040px;margin:0 auto;padding:16px}
        .frame{background:var(--cr);padding:5px;clip-path:polygon(0 0,calc(100% - 56px) 0,100% 56px,100% 100%,0 100%)}
        .inner{background:var(--bg);position:relative;clip-path:polygon(0 0,calc(100% - 53px) 0,100% 53px,100% 100%,0 100%)}
        .cap{position:absolute;left:12px;top:12px;z-index:2;max-width:62%;background:var(--cr);color:#0A0B0C;border:3px solid #000;padding:8px 28px 8px 12px;clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}
        .tag{font:700 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;border-left:5px solid var(--rd);padding-left:7px}
        .hd{font:800 clamp(16px,3vw,26px)/1.1 Impact,'Arial Narrow',sans-serif;margin-top:5px}
        svg{display:block;width:100%;height:auto;touch-action:none;user-select:none}
        svg *{vector-effect:non-scaling-stroke}
        .sfx{position:absolute;right:9%;top:24%;z-index:2;font:italic 800 clamp(24px,5vw,46px) Impact,'Arial Narrow',sans-serif;color:var(--rd);-webkit-text-stroke:6px #000;paint-order:stroke;opacity:0;pointer-events:none}
        .sfx.on{animation:pop .9s ease-out}
        @keyframes pop{0%{opacity:0;transform:scale(.6)}15%{opacity:1;transform:scale(1.1)}70%{opacity:1}100%{opacity:0;transform:scale(1)}}
        @media (prefers-reduced-motion:reduce){.sfx.on{animation:none}}
        .bar,.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
        .bar{margin:12px 0}
        button,select,input{font:inherit;color:var(--cr);background:var(--sf);border:1px solid #6b6e70;border-radius:2px;padding:8px 12px;min-height:40px}
        button:hover{border-color:var(--cr)}
        button.pri{background:var(--rd);color:#0A0B0C;border-color:var(--rd);font-weight:700}
        button[aria-pressed=true]{border-color:var(--rd);color:var(--rd)}
        button:disabled{opacity:.4}
        :focus-visible{outline:2px solid var(--rd);outline-offset:2px}
        input[type=range]{flex:1;min-width:140px;accent-color:var(--rd);padding:0}
        .panel{background:var(--sf);border:1px solid #2a2d2f;border-radius:6px;padding:12px;margin-top:12px;display:grid;gap:10px}
        .lab{color:var(--mt);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
        .row input[type=text]{flex:1;min-width:150px}
        .hint{color:var(--mt);font-size:13px;margin:0}
      `}</style>

      <main id="main-content" tabIndex={-1}>
        <header>
          <h1>HALF-SPACE</h1>
          <span>Board prototype</span>
        </header>
        <div className="frame">
          <div className="inner">
            <div className="cap" aria-live="polite">
              <div className="tag" id="tag"></div>
              <div className="hd" id="hd"></div>
            </div>
            <div className="sfx" id="sfx" aria-hidden="true"></div>
            <svg
              ref={svgRef}
              id="st"
              viewBox={VIEWBOX}
              role="group"
              aria-label="Tactics pitch"
              style={{ touchAction: "none", userSelect: "none" }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={handleKeyDown}
            >
              <g ref={baseRef} id="base"></g>
              <g ref={dynRef} id="dyn"></g>
            </svg>
          </div>
        </div>
        <div className="bar" style={{ display: readOnly ? "none" : undefined }}>
          <button ref={playBtnRef} className="pri" id="play" onClick={handlePlay}>
            Play
          </button>
          <button id="rs" onClick={handleRestart}>
            Restart
          </button>
          <select id="spd" aria-label="Speed" defaultValue="1" onChange={handleSpeed}>
            <option value=".5">0.5x</option>
            <option value="1">1x</option>
            <option value="2">2x</option>
          </select>
          <input
            ref={scrubRef}
            type="range"
            id="scrub"
            min="0"
            defaultValue="0"
            aria-label="Timeline"
            onChange={handleScrub}
          />
          <span
            ref={stepsRef}
            id="steps"
            className="row"
            role="group"
            aria-label="Steps"
            onClick={handleStepClick}
          ></span>
          <button ref={editBtnRef} id="edit" aria-pressed="false" onClick={handleEdit}>
            Edit
          </button>
        </div>
        {!readOnly && (
          <p ref={hintRef} className="hint" id="hint">
            Illustrative example. Press Play, or switch to Edit to drag players on the selected
            step.
          </p>
        )}
        {!readOnly && (
          <section ref={toolsRef} className="panel" id="tools" hidden>
            <div className="row">
              <span className="lab">Team A</span>
              <button
                data-rm="0"
                aria-label="Remove a Team A player"
                onClick={() => handleRemovePlayer(0)}
              >
                −
              </button>
              <b ref={n0Ref} id="n0"></b>
              <button
                data-add="0"
                aria-label="Add a Team A player"
                onClick={() => handleAddPlayer(0)}
              >
                +
              </button>
              <span className="lab" style={{ marginLeft: 14 }}>
                Team B
              </span>
              <button
                data-rm="1"
                aria-label="Remove a Team B player"
                onClick={() => handleRemovePlayer(1)}
              >
                −
              </button>
              <b ref={n1Ref} id="n1"></b>
              <button
                data-add="1"
                aria-label="Add a Team B player"
                onClick={() => handleAddPlayer(1)}
              >
                +
              </button>
              <span className="lab" style={{ marginLeft: 14 }}>
                Marker size
              </span>
              <select id="sz" aria-label="Marker size" defaultValue="1" onChange={handleSize}>
                <option value=".75">Small</option>
                <option value="1">Medium</option>
                <option value="1.3">Large</option>
              </select>
            </div>
            <div className="row">
              <span className="lab">Step</span>
              <button id="addS" onClick={handleAddStep}>
                Add step after
              </button>
              <button id="delS" onClick={handleDeleteStep}>
                Delete step
              </button>
              <button id="reset" onClick={handleReset}>
                Reset example
              </button>
            </div>
            <div className="row">
              <input
                ref={tagRef}
                id="itag"
                type="text"
                maxLength={30}
                placeholder="Tag"
                aria-label="Tag"
                defaultValue=""
                onChange={handleTagInput}
              />
              <input
                ref={capRef}
                id="icap"
                type="text"
                maxLength={80}
                placeholder="Caption"
                aria-label="Caption"
                defaultValue=""
                onChange={handleCapInput}
              />
              <input
                ref={sfxRef}
                id="isfx"
                type="text"
                maxLength={12}
                placeholder="Sound word"
                aria-label="Sound word"
                defaultValue=""
                onChange={handleSfxInput}
              />
            </div>
            <p ref={msgRef} className="hint" id="msg" aria-live="polite">
              Drag a shirt or use the arrow keys (Shift for bigger steps).
            </p>
          </section>
        )}
        {readOnly && (
          <button
            onClick={() => {
              playRef.current = !playRef.current;
              lastRef.current = null;
            }}
            aria-pressed={playRef.current}
          >
            {playRef.current ? "Pause" : "Play"}
          </button>
        )}
      </main>
    </div>
  );
}
