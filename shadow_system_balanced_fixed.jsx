import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Plus, Check, Dumbbell, Book, Brain, Trophy, Cloud, Zap } from "lucide-react";

// Shadow Monarch Life RPG System — Balanced Growth Edition

export default function ShadowSystem() {
  /* ================= SAFE STORAGE ================= */
  const load = (k, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v ?? d;
    } catch {
      return d;
    }
  };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* ================= PLAYER ================= */
  const [level, setLevel] = useState(load("lvl", 1));
  const [rank, setRank] = useState(load("rank", "E"));
  const [xp, setXp] = useState(load("xp", 0));
  const [hp, setHp] = useState(load("hp", 100));
  const [sp, setSp] = useState(load("sp", 0));

  /* ================= STATS ================= */
  const [str, setStr] = useState(load("str", 5));
  const [intt, setIntt] = useState(load("int", 5));
  const [dis, setDis] = useState(load("dis", 5));

  /* ================= SYSTEM ================= */
  const [systemMsg, setSystemMsg] = useState("");

  /* ================= STREAK ================= */
  const [streak, setStreak] = useState(load("streak", 0));
  const [lastDay, setLastDay] = useState(load("lastDay", 0));

  /* ================= TASKS ================= */
  const [tasks, setTasks] = useState(load("tasks", []));
  const [newTask, setNewTask] = useState("");
  const [cat, setCat] = useState("Study");

  /* ================= BOSS ================= */
  const [bossHP, setBossHP] = useState(load("bossHP", 0));
  const [bossMax, setBossMax] = useState(load("bossMax", 0));
  const [bossOn, setBossOn] = useState(load("bossOn", false));

  /* ================= AI QUESTS ================= */
  const [aiQuests, setAiQuests] = useState(load("ai", []));
  const [aiDay, setAiDay] = useState(load("aiDay", 0));

  /* ================= XP CURVE ================= */
  const xpNeed = Math.floor(150 * Math.pow(level, 1.15));

  /* ================= SAVE ================= */
  useEffect(() => {
    save("lvl", level);
    save("rank", rank);
    save("xp", xp);
    save("hp", hp);
    save("sp", sp);
    save("str", str);
    save("int", intt);
    save("dis", dis);
    save("tasks", tasks);
    save("streak", streak);
    save("lastDay", lastDay);
    save("bossOn", bossOn);
    save("bossHP", bossHP);
    save("bossMax", bossMax);
    save("ai", aiQuests);
    save("aiDay", aiDay);
  }, [level, rank, xp, hp, sp, str, intt, dis, tasks, streak, lastDay, bossOn, bossHP, bossMax, aiQuests, aiDay]);

  /* ================= HELPERS ================= */
  const showMsg = (m) => {
    setSystemMsg(m);
    setTimeout(() => setSystemMsg(""), 2500);
  };

  const today = Math.floor(Date.now() / 86400000);

  const updateStreak = () => {
    if (lastDay === today) return;
    setStreak(lastDay === today - 1 ? streak + 1 : 1);
    setLastDay(today);
  };

  const getRank = (l) => {
    if (l < 5) return "E";
    if (l < 10) return "D";
    if (l < 20) return "C";
    if (l < 35) return "B";
    if (l < 50) return "A";
    if (l < 75) return "S";
    return "National";
  };

  /* ================= XP SYSTEM ================= */
  const gainXP = (amount) => {
    let total = xp + amount;
    let lvl = level;

    while (total >= Math.floor(150 * Math.pow(lvl, 1.15))) {
      total -= Math.floor(150 * Math.pow(lvl, 1.15));
      lvl++;
      setSp((s) => s + 2);
      setHp(100 + lvl * 5);
      setRank(getRank(lvl));
      showMsg(`SYSTEM: Level Up → ${lvl}`);
    }

    setLevel(lvl);
    setXp(total);
  };

  /* ================= TASKS ================= */
  const addTask = (title, category) => {
    if (!title.trim()) return;
    setTasks([...tasks, { id: Date.now(), title, category, done: false, day: today }]);
    showMsg("New Quest Registered");
  };

  const complete = (id, c) => {
    const t = tasks.find((x) => x.id === id);
    if (!t || t.done) return;

    setTasks(tasks.map((x) => (x.id === id ? { ...x, done: true } : x)));

    updateStreak();

    // Delayed realistic growth
    if (c === "Workout") setStr((s) => (today - t.day >= 1 ? s + 1 : s));
    if (c === "Study") setIntt((i) => (today - t.day >= 1 ? i + 1 : i));
    if (c === "Discipline") setDis((d) => (today - t.day >= 1 ? d + 1 : d));

    gainXP(20 + streak * 3);
    if (bossOn) attackBoss();

    showMsg("Quest Completed");
  };

  /* ================= BOSS ================= */
  const startBoss = () => {
    const max = 300 + level * 40;
    setBossMax(max);
    setBossHP(max);
    setBossOn(true);
    showMsg("Boss Quest Started");
  };

  const attackBoss = () => {
    const dmg = Math.floor(str * 1.5 + dis);
    const left = bossHP - dmg;

    if (left <= 0) {
      setBossOn(false);
      setBossHP(0);
      gainXP(250);
      showMsg("SYSTEM: Boss Defeated");
    } else setBossHP(left);
  };

  /* ================= AI QUESTS ================= */
  const generateAI = () => {
    if (aiDay === today) return showMsg("Daily quests already generated");

    const pool = {
      Study: ["Revise notes 30 min", "Practice problems", "Read textbook"],
      Workout: ["30 pushups", "Jump training", "Stretch 15 min"],
      Discipline: ["No phone 1h", "Sleep before 11", "Plan tomorrow"],
    };

    setAiQuests([
      { t: pool.Study[Math.floor(Math.random() * 3)], c: "Study" },
      { t: pool.Workout[Math.floor(Math.random() * 3)], c: "Workout" },
      { t: pool.Discipline[Math.floor(Math.random() * 3)], c: "Discipline" },
    ]);

    setAiDay(today);
    showMsg("Daily Quests Generated");
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-indigo-950 to-purple-950 text-indigo-100 p-4 flex justify-center items-center">
      <Card className="w-full max-w-xl bg-black/80 backdrop-blur-xl border border-indigo-500/40 rounded-2xl">
        <CardContent className="p-6 space-y-4">
          {systemMsg && <div className="text-center text-sm text-indigo-300">⚡ {systemMsg}</div>}

          <h1 className="text-2xl font-bold text-center text-indigo-400">SHADOW SYSTEM</h1>

          <div className="grid grid-cols-3 text-sm">
            <p>LVL {level}</p>
            <p>RANK {rank}</p>
            <p>🔥 {streak}</p>
          </div>

          <Progress value={(xp / xpNeed) * 100} />
          <p className="text-xs">XP {xp}/{xpNeed}</p>

          <p className="text-center text-xs text-indigo-400">SYSTEM ACTIVE — Growth Takes Time.</p>
        </CardContent>
      </Card>
    </div>
  );
}
