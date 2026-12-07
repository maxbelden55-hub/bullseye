"use client";

import { useState } from "react";
import type { Verification } from "@/lib/adminStore";
import { makeRange } from "@/lib/range";
import { formatNumber, pointsFor } from "@/lib/scoring";
import type { Category, Difficulty, Question } from "@/lib/types";

interface Props {
  initial: Question | null;
  verification?: Verification;
  existingIds: string[];
  categories: Category[];
  onCancel: () => void;
  onSave: (q: Question, verified: boolean, note: string) => void;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

export function QuestionEditor({ initial, verification, existingIds, categories, onCancel, onSave }: Props) {
  const [q, setQ] = useState<Question>(
    initial ?? { id: "", question: "", answer: 0, unit: "", category: categories[0], difficulty: "medium", fact: "", source: { name: "", url: "" }, approximate: false },
  );
  const [answerText, setAnswerText] = useState(initial ? String(initial.answer) : "");
  const [verified, setVerified] = useState(!!verification);
  const [note, setNote] = useState(verification?.note ?? "");
  const isNew = !initial;
  const answer = Number(answerText);
  const id = isNew ? `custom-${slug(q.question) || "question"}` : q.id;
  const idTaken = isNew && existingIds.includes(id);
  const errors = [
    !q.question.trim() && "Write the question.",
    !(answer > 0) && "The answer must be a number above 0.",
    !q.fact.trim() && "Add a fun fact for the reveal.",
    !q.source.name.trim() && "Name a source.",
    !/^https?:\/\//.test(q.source.url) && "Add a source link starting with https://",
    idTaken && "A question with this wording already exists.",
  ].filter(Boolean) as string[];
  const range = answer > 0 ? makeRange(id, answer, q.unit) : null;

  const set = <K extends keyof Question>(k: K, v: Question[K]) => setQ({ ...q, [k]: v });

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 p-4" onClick={onCancel}>
      <div className="card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={isNew ? "New question" : "Edit question"}>
        <h2 className="mb-3 text-xl font-black">{isNew ? "New question" : "Edit question"}</h2>
        <div className="grid gap-3">
          <Field label="Question">
            <textarea className="field min-h-20" value={q.question} onChange={(e) => set("question", e.target.value)} placeholder="How many…?" />
          </Field>
          <div className="grid grid-cols-[1fr_1fr_80px] gap-2">
            <Field label="Answer">
              <input className="field tabular" inputMode="decimal" value={answerText} onChange={(e) => setAnswerText(e.target.value.replace(/[^\d.]/g, ""))} />
            </Field>
            <Field label="Unit">
              <input className="field" value={q.unit} onChange={(e) => set("unit", e.target.value)} placeholder="feet" />
            </Field>
            <Field label="Prefix">
              <input className="field" value={q.prefix ?? ""} onChange={(e) => set("prefix", e.target.value || undefined)} placeholder="$" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Category">
              <select className="field" value={q.category} onChange={(e) => set("category", e.target.value as Category)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Difficulty">
              <select className="field" value={q.difficulty} onChange={(e) => set("difficulty", e.target.value as Difficulty)}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={q.approximate} onChange={(e) => set("approximate", e.target.checked)} className="h-5 w-5" />
            Approximate answer (shown as &quot;about&quot;)
          </label>
          <Field label="Fun fact">
            <textarea className="field min-h-16" value={q.fact} onChange={(e) => set("fact", e.target.value)} />
          </Field>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Source name">
              <input className="field" value={q.source.name} onChange={(e) => set("source", { ...q.source, name: e.target.value })} />
            </Field>
            <Field label="Source link">
              <input className="field" value={q.source.url} onChange={(e) => set("source", { ...q.source, url: e.target.value })} placeholder="https://" />
            </Field>
          </div>
          {range && (
            <div className="rounded-xl bg-bg p-3 text-sm">
              <div>
                Players will see the range{" "}
                <b className="tabular">
                  {q.prefix}
                  {formatNumber(range.min)} – {q.prefix}
                  {formatNumber(range.max)} {q.unit}
                </b>{" "}
                (hidden in hard mode).
              </div>
              <div className="mt-1 text-xs text-muted">
                Scoring check: a guess of {formatNumber(Math.round(answer * 0.8 * 100) / 100)} scores {pointsFor(answer * 0.8, answer)}, and {formatNumber(Math.round(answer * 1.5 * 100) / 100)} scores{" "}
                {pointsFor(answer * 1.5, answer)}.
              </div>
            </div>
          )}
          <div className="rounded-xl p-3" style={{ boxShadow: "inset 0 0 0 2px var(--line)" }}>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="h-5 w-5" />
              Answer verified against the source
            </label>
            {verified && <input className="field mt-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note, e.g. checked NPS page Dec 2026" />}
            {verification && <p className="mt-1 text-xs text-muted">Last verified {verification.at}</p>}
          </div>
        </div>
        {errors.length > 0 && (
          <ul className="mt-3 list-disc pl-5 text-sm text-red">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={errors.length > 0} onClick={() => onSave({ ...q, id, answer, question: q.question.trim() }, verified, note.trim())}>
            Save question
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}
