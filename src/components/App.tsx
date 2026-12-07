"use client";
/* eslint-disable react-hooks/set-state-in-effect -- state is read from localStorage after mount to avoid hydration mismatches */

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { dailyTheme, getDailyQuestions, getPracticeQuestions, getQuestionsByIds, type PracticeFilter } from "@/lib/api";
import { challengeNumber, dayIndex, dayKey } from "@/lib/daily";
import { readChallenge } from "@/lib/share";
import { sfx } from "@/lib/sound";
import * as store from "@/lib/storage";
import type { GameState, Settings } from "@/lib/storage";
import type { PublicQuestion } from "@/lib/types";
import { FinalResults } from "./FinalResults";
import { Game } from "./Game";
import { Home } from "./Home";
import { HowToPlay } from "./HowToPlay";
import { PracticeSetup } from "./PracticeSetup";
import { TopBar } from "./TopBar";
import Admin from "./admin/Admin";

type View = "home" | "daily" | "daily-results" | "practice-setup" | "practice" | "practice-results";

export default function App() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("home");
  const [day, setDay] = useState("");
  const [settings, setSettings] = useState<Settings>({ sound: true, theme: "system", seenHowTo: true, hardMode: false });
  const [systemDark, setSystemDark] = useState(false);
  const [help, setHelp] = useState(false);
  const [daily, setDaily] = useState<GameState | null>(null);
  const [dailyQs, setDailyQs] = useState<PublicQuestion[]>([]);
  const [practice, setPractice] = useState<GameState | null>(null);
  const [practiceQs, setPracticeQs] = useState<PublicQuestion[]>([]);
  const [filter, setFilter] = useState<PracticeFilter>({ categories: [], difficulty: "any" });
  const [dailyStats, setDailyStats] = useState(() => ({ played: 0, totalScore: 0, best: 0, currentStreak: 0, maxStreak: 0, lastCompletedDay: null, bullseyes: 0, history: [] }) as store.DailyStats);
  const [practiceStats, setPracticeStats] = useState<store.PracticeStats>({ played: 0, totalScore: 0, best: 0, bullseyes: 0 });
  const [friend, setFriend] = useState<{ number: number; score: number } | null>(null);
  const reduced = !!useReducedMotion();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    const sync = () => setAdmin(window.location.hash === "#admin");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const number = day ? challengeNumber(day) : 0;
  const themeName = day ? dailyTheme(dayIndex(day))?.name : undefined;

  useEffect(() => setDay(dayKey()), []);

  // Load everything from local storage after mount (avoids hydration mismatches).
  useEffect(() => {
    if (!day) return;
    const s = store.loadSettings();
    setSettings(s);
    setDailyStats(store.loadDailyStats(day));
    setPracticeStats(store.loadPracticeStats());
    setDaily(store.loadDaily(day));
    setFriend(readChallenge());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onMq);
    void getDailyQuestions(day).then(setDailyQs);
    if (!s.seenHowTo) setHelp(true);
    setReady(true);
    return () => mq.removeEventListener("change", onMq);
  }, [day]);

  const dark = settings.theme === "dark" || (settings.theme === "system" && systemDark);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dark]);

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    store.saveSettings(next);
  };

  const closeHelp = useCallback(() => {
    setHelp(false);
    if (!settings.seenHowTo) {
      const next = { ...settings, seenHowTo: true };
      setSettings(next);
      store.saveSettings(next);
    }
  }, [settings]);

  const go = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const playDaily = () => {
    if (settings.sound) sfx.unlock();
    const existing = store.loadDaily(day);
    if (existing?.done) {
      setDaily(existing);
      return go("daily-results");
    }
    const g: GameState = existing ?? { mode: "daily", key: day, number, ids: dailyQs.map((q) => q.id), results: [], index: 0, done: false, hard: settings.hardMode };
    if (!existing) store.saveDaily(g);
    setDaily(g);
    go("daily");
  };

  const openPractice = async () => {
    const saved = store.loadPracticeGame();
    if (saved && !saved.done && saved.results.length > 0) {
      setPracticeQs(await getQuestionsByIds(saved.ids));
      setPractice(saved);
      return go("practice");
    }
    go("practice-setup");
  };

  const startPractice = async () => {
    if (settings.sound) sfx.unlock();
    const qs = await getPracticeQuestions(filter, store.loadRecent());
    const g: GameState = { mode: "practice", key: `p${Date.now()}`, ids: qs.map((q) => q.id), results: [], index: 0, done: false, hard: settings.hardMode };
    store.pushRecent(g.ids);
    store.savePracticeGame(g);
    setPracticeQs(qs);
    setPractice(g);
    go("practice");
  };

  const onRollover = useCallback(() => {
    setDay(dayKey());
  }, []);

  const topBar = (back?: boolean) => (
    <TopBar
      onBack={back ? () => go("home") : undefined}
      onHelp={() => setHelp(true)}
      sound={settings.sound}
      onSound={() => updateSettings({ sound: !settings.sound })}
      dark={dark}
      onTheme={() => updateSettings({ theme: dark ? "light" : "dark" })}
    />
  );

  if (!ready) {
    return <div className="min-h-dvh" />;
  }

  if (admin) {
    return (
      <Admin
        onExit={() => {
          history.replaceState(null, "", window.location.pathname + window.location.search);
          setAdmin(false);
          void getDailyQuestions(day).then(setDailyQs);
        }}
      />
    );
  }

  return (
    <>
      {view === "daily" && daily && dailyQs.length > 0 ? (
        <Game
          key={`daily-${daily.key}`}
          state={daily}
          questions={dailyQs}
          sound={settings.sound}
          reduced={reduced}
          topBar={topBar(true)}
          onChange={(g) => {
            store.saveDaily(g);
            setDaily(g);
          }}
          onFinish={(g) => {
            setDailyStats(store.recordDaily(g.key, g.number ?? number, g.results));
            go("daily-results");
          }}
        />
      ) : view === "practice" && practice && practiceQs.length > 0 ? (
        <Game
          key={practice.key}
          state={practice}
          questions={practiceQs}
          sound={settings.sound}
          reduced={reduced}
          topBar={topBar(true)}
          onChange={(g) => {
            store.savePracticeGame(g);
            setPractice(g);
          }}
          onFinish={(g) => {
            setPracticeStats(store.recordPractice(g.results));
            store.clearPracticeGame();
            setPractice(g);
            go("practice-results");
          }}
        />
      ) : (
        <main className="mx-auto w-full max-w-[460px] px-4 pb-10">
          {topBar(view !== "home")}
          {view === "home" && (
            <Home
              day={day}
              number={number}
              daily={daily}
              stats={dailyStats}
              reduced={reduced}
              friend={friend}
              onPlay={playDaily}
              onPractice={openPractice}
              onHelp={() => setHelp(true)}
              onRollover={onRollover}
              hardMode={settings.hardMode}
              themeName={themeName}
              onHardMode={(v) => updateSettings({ hardMode: v })}
            />
          )}
          {view === "daily-results" && daily && (
            <FinalResults
              mode="daily"
              number={daily.number ?? number}
              results={daily.results}
              questions={dailyQs}
              dailyStats={dailyStats}
              onPractice={() => go("practice-setup")}
              onHome={() => go("home")}
              reduced={reduced}
              friendScore={friend && friend.number === (daily.number ?? number) ? friend.score : null}
              hard={daily.hard}
              themeName={themeName}
            />
          )}
          {view === "practice-setup" && <PracticeSetup filter={filter} setFilter={setFilter} stats={practiceStats} onStart={startPractice} hardMode={settings.hardMode} onHardMode={(v) => updateSettings({ hardMode: v })} />}
          {view === "practice-results" && practice && (
            <FinalResults
              mode="practice"
              results={practice.results}
              questions={practiceQs}
              practiceStats={practiceStats}
              hard={practice.hard}
              onPractice={startPractice}
              onHome={() => go("home")}
              reduced={reduced}
            />
          )}
        </main>
      )}
      <HowToPlay open={help} onClose={closeHelp} />
    </>
  );
}
