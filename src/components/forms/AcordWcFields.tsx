"use client";

import { useState } from "react";
import {
  CLASS_ROWS,
  CONTACTS,
  COVERAGE_OPTIONS,
  COVERAGE_OTHER_DESCRIPTION,
  EL_FIELDS,
  EL_LIMITS,
  EXPERIENCE,
  EXPLANATION_MAX,
  IDENTIFICATION,
  POLICY_DATES,
  PRIOR_PREMIUM,
  PRIOR_ROWS,
  TRAVEL_STATES,
  WFH_MIRROR,
  UW_QUESTIONS,
  WORK_FROM_HOME_COUNT,
  WORK_STATES,
  classFields,
  explanationName,
  priorFields,
  PRIOR_YEAR1_YEAR,
  type TextDef,
} from "./acord-wc-spec";

// ACORD 130 intake additions for /quote. Every control is a real named, UNCONTROLLED input (or a
// controlled radio) so the page's FormData(form) picks it up; collapsed <details> keep their inputs
// in the DOM, so nothing is lost when a section is closed. All fields here are OPTIONAL, except the 23 Yes or No
// groups under Operations and exposures (required since package 2044).
// See acord-wc-spec.ts for the rules.

interface Classes {
  inputClass: string;
  labelClass: string;
  mutedTextClass?: string;
  borderClass?: string;
}

const Group = ({ title, note, children, borderClass = "border-adobe", required = false }: { title: string; note?: string; children: React.ReactNode; borderClass?: string; required?: boolean }) => (
  <details open={required || undefined} className={`rounded-xl border ${borderClass} px-4 py-3`}>
    <summary className="cursor-pointer min-h-[44px] flex items-center font-heading font-bold text-sm uppercase tracking-wider">
      {title}{" "}
      {!required && <span className="ml-2 text-xs font-normal normal-case opacity-70">(optional)</span>}
    </summary>
    {note && <p className="text-xs opacity-70 mt-1">{note}</p>}
    <div className="space-y-4 pt-4">{children}</div>
  </details>
);

export function AcordWcFields({ inputClass, labelClass, mutedTextClass = "text-mocha", borderClass = "border-adobe" }: Classes) {
  const [wfh, setWfh] = useState("");
  const [ans, setAns] = useState<Record<string, string>>({});
  const [attempted, setAttempted] = useState(false);
  const setYN = (name: string, value: string) => setAns((p) => ({ ...p, [name]: value }));

  const text = (d: TextDef, key?: string) => (
    <div key={key ?? d.name}>
      <label htmlFor={`acord-${d.name}`} className={labelClass}>{d.label}</label>
      <input
        id={`acord-${d.name}`}
        name={d.name}
        type={d.type ?? "text"}
        inputMode={d.inputMode}
        placeholder={d.placeholder}
        maxLength={d.max}
        autoComplete="off"
        className={inputClass}
      />
    </div>
  );

  const radioWrap = `inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border ${borderClass} px-4 py-2 text-sm font-semibold`;
  const yesNo = (name: string, label: string, gated = true, required = false) => (
    <fieldset key={name} className="space-y-2">
      <legend className={labelClass}>{label}</legend>
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={label}>
        {["Yes", "No"].map((o) => (
          <label key={o} className={radioWrap}>
            <input
              type="radio"
              name={name}
              value={o}
              checked={ans[name] === o}
              onChange={() => setYN(name, o)}
              onInvalid={
                required
                  ? (ev) => {
                      setAttempted(true);
                      const section = ev.currentTarget.closest("details");
                      if (section) section.open = true;
                    }
                  : undefined
              }
              required={required}
              className="h-5 w-5 accent-current"
            />
            {o}
          </label>
        ))}
      </div>
      {required && attempted && !ans[name] && (
        <p className="text-xs text-mocha">Please answer Yes or No.</p>
      )}
      {gated && ans[name] === "Yes" && (
        <div>
          <label htmlFor={`acord-${explanationName(name)}`} className={labelClass}>Please explain (short answer)</label>
          <textarea
            id={`acord-${explanationName(name)}`}
            name={explanationName(name)}
            rows={2}
            maxLength={EXPLANATION_MAX}
            className={`${inputClass} resize-none`}
          />
        </div>
      )}
    </fieldset>
  );

  const grid = (children: React.ReactNode) => <div className="grid sm:grid-cols-2 gap-4">{children}</div>;

  return (
    <div className="space-y-4 pt-5 border-t border-adobe">
      <div>
        <h3 className="font-heading font-bold text-sm uppercase tracking-wider">More for your application</h3>
        <p className="text-xs opacity-70 mt-0.5">
          The Yes or No questions under Operations and exposures are required. Everything else is optional: the more you fill in, the fewer follow-up questions we need. Never enter a Social Security Number, driver license number or policy number anywhere on this form.
        </p>
      </div>

      <Group title="Business identification" borderClass={borderClass}>
        {grid(<>{IDENTIFICATION.slice(0, 2).map((d) => text(d))}</>)}
        {grid(<>{IDENTIFICATION.slice(2, 4).map((d) => text(d))}</>)}
        {grid(<>{IDENTIFICATION.slice(4).map((d) => text(d))}</>)}
      </Group>

      <Group title="Contacts" note="Who we should call." borderClass={borderClass}>
        {grid(<>{CONTACTS.map((d) => text(d))}</>)}
      </Group>

      <Group title="Policy requested" note="Dates, states and limits you want quoted." borderClass={borderClass}>
        {POLICY_DATES.map((d) => text(d))}
        {text(WORK_STATES)}
        {grid(
          <>
            {EL_FIELDS.map((f) => (
              <div key={f.name}>
                <label htmlFor={`acord-${f.name}`} className={labelClass}>{f.label}</label>
                <select id={`acord-${f.name}`} name={f.name} defaultValue="" className={`${inputClass} bg-white`}>
                  <option value="">Select...</option>
                  {EL_LIMITS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            ))}
          </>,
        )}
        {COVERAGE_OPTIONS.map((q) => yesNo(q.name, q.label, false))}
        <div>
          <label htmlFor={`acord-${COVERAGE_OTHER_DESCRIPTION.name}`} className={labelClass}>{COVERAGE_OTHER_DESCRIPTION.label}</label>
          <input id={`acord-${COVERAGE_OTHER_DESCRIPTION.name}`} name={COVERAGE_OTHER_DESCRIPTION.name} type="text" maxLength={COVERAGE_OTHER_DESCRIPTION.max} autoComplete="off" className={inputClass} />
        </div>
      </Group>

      <Group title="Payroll by class and state" note="Add the details behind each class code you listed above. Estimates are fine." borderClass={borderClass}>
        {Array.from({ length: CLASS_ROWS }, (_, i) => i + 1).map((n) => (
          <details key={n} open={n === 1} className={`rounded-xl border ${borderClass} px-4 py-3`}>
            <summary className="cursor-pointer min-h-[44px] flex items-center text-sm font-semibold">Class {n} details</summary>
            <div className="space-y-4 pt-3">
              {grid(<>{classFields(n).slice(0, 2).map((d) => text(d))}</>)}
              {grid(<>{classFields(n).slice(2).map((d) => text(d))}</>)}
            </div>
          </details>
        ))}
      </Group>

      <Group title="Experience mod and past coverage" note="Carrier name, premium and claims for earlier policy years (the most recent year is covered in Current or prior coverage and Loss history above). Enter 0 if there were no claims. Do not include policy numbers or claimant names." borderClass={borderClass}>
        {text(EXPERIENCE)}
        {text(PRIOR_PREMIUM)}
        {text(PRIOR_YEAR1_YEAR)}
        {Array.from({ length: PRIOR_ROWS - 1 }, (_, i) => i + 2).map((n) => (
          <details key={n} className={`rounded-xl border ${borderClass} px-4 py-3`}>
            <summary className="cursor-pointer min-h-[44px] flex items-center text-sm font-semibold">{`Policy year ${n} back`}</summary>
            <div className="space-y-4 pt-3">
              {grid(<>
                {priorFields(n).map((d) => text(d))}
              </>)}
            </div>
          </details>
        ))}
      </Group>

      <Group title="Operations and exposures" required note="Answer each one, Yes or No. If you answer Yes, add a one-line explanation." borderClass={borderClass}>
        {UW_QUESTIONS.map((q) => (
          <div key={q.name} className="space-y-3">
            {yesNo(q.name, q.label, true, true)}
            {q.name === "uwTravelOutOfState" && ans[q.name] === "Yes" && text(TRAVEL_STATES)}
            {q.name === "uwWorkFromHome" && ans[q.name] === "Yes" && (
              <div>
                <label htmlFor={`acord-${WORK_FROM_HOME_COUNT.name}`} className={labelClass}>{WORK_FROM_HOME_COUNT.label}</label>
                <input id={`acord-${WORK_FROM_HOME_COUNT.name}`} name={WORK_FROM_HOME_COUNT.name} type="text" inputMode="numeric" maxLength={WORK_FROM_HOME_COUNT.max} autoComplete="off" onChange={(e) => setWfh(e.target.value)} className={inputClass} />
                <input type="hidden" name={WFH_MIRROR} value={wfh} />
              </div>
            )}
          </div>
        ))}
      </Group>
    </div>
  );
}
