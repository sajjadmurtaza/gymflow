"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ExerciseFormGuide,
  FormDetails,
  howToGuide,
} from "@/components/workout/ExerciseFormGuide";
import {
  ExerciseScene,
  howKey,
  sceneForExercise,
} from "@/components/visuals/ExerciseScene";
import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { getExercise, trackingOf } from "@/data/exercises/catalog";
import { useWallClock } from "@/components/shell/useWallClock";
import { barClass, sheetClass } from "@/components/shell/AppShell";
import {
  STORED_NOTE_LIMIT,
  type ActiveWorkoutRecord,
} from "@/services/storage";
import {
  getExerciseLoadRules,
  validateRestSeconds,
  validateSet,
} from "@/engines/load-rules";
import { findSubstitutions } from "@/engines/substitution";
import { recommendProgression } from "@/engines/progression";
import {
  equipmentName,
  exerciseName,
  format,
  matchLabel,
  muscleName,
  progressionText,
} from "@/i18n";
import { useCopy } from "@/i18n/client";
import type {
  EquipmentId,
  ExerciseLog,
  MachineSetup,
  WorkoutSession,
} from "@/types";
import {
  activeFromDay,
  activeFromFocus,
  chooseSession,
  getBestSet,
  localizePlanName,
  machinesForFocus,
  previousLoad,
  readWorkoutSlug,
  restartWorkout,
  seedOpenLoad,
  sessionPrs,
  usableReps,
} from "@/services/session-plan";
import { StartOver } from "@/components/workout/StartOver";
import { formatHoursMinutes } from "@/services/lifestyle";
import { lifeCopy } from "@/i18n/lifestyle";
import { progressCopy } from "@/i18n/progress";
import { estimated1rm, platesPerSide, warmupLadder } from "@/services/lift";
import { describeSetError, teachCopy } from "@/i18n/teach";
import {
  summarizeSessions,
  sessionTonnage,
  trainedMinutes,
} from "@/services/stats";
import {
  formatClock,
  heldElapsedMs,
  remainingMinutes,
  restRemaining,
  starterWeightKg,
  snapToStep,
  weightStep,
} from "@/services/timing";
import {
  clearActive,
  dismissCoach,
  loadActive,
  loadCoachDismissed,
  loadGym,
  loadHistory,
  loadProfile,
  loadProgram,
  mondayIndex,
  rebuildProgram,
  saveActive,
  saveCompleted,
  saveGym,
} from "@/services/storage";

export default function WorkoutPage() {
  return <WorkoutScreen />;
}

function WorkoutScreen() {
  const router = useRouter();
  const params = useParams<{ session?: string[] }>();
  const slug = params.session?.[0] ?? null;
  const route = readWorkoutSlug(slug);
  const focus = route.focus;
  const weekday = route.weekday;
  const { copy, guide, flow, href, locale } = useCopy();
  const [record, setRecord] = useState<ActiveWorkoutRecord | null | undefined>(
    undefined,
  );
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [equipment, setEquipment] = useState<EquipmentId[]>([]);
  const [closedRestAt, setClosedRestAt] = useState<number | null>(null);
  const stampRef = useRef(0);
  const [swapOpen, setSwapOpen] = useState(false);
  const [doneStats, setDoneStats] = useState<ReturnType<
    typeof summarizeSessions
  > | null>(null);
  const [coach, setCoach] = useState(false);
  const writes = useRef(Promise.resolve());
  const [seatDraft, setSeatDraft] = useState("");
  const [backrestDraft, setBackrestDraft] = useState("");
  const [draftExerciseId, setDraftExerciseId] = useState<string | null>(null);
  const [setups, setSetups] = useState<MachineSetup[]>([]);

  useEffect(() => {
    let live = true;
    Promise.all([
      loadActive(),
      loadHistory(),
      loadGym(),
      loadProgram(),
      loadProfile(),
    ]).then(async ([active, past, gym, program, profile]) => {
      if (!live) return;
      setCoach(!(await loadCoachDismissed()));
      setHistory(past);
      setEquipment(gym?.availableEquipment ?? []);
      setSetups(gym?.machineSetups ?? []);
      if (!route.known) {
        if (live) setRecord(null);
        return;
      }
      const requested = chooseSession({
        focus,
        dayId: null,
        weekday,
        active,
        days: program?.days ?? [],
        programId: program?.id ?? "active-program",
        equipment: gym?.availableEquipment ?? [],
        gymId: "main-gym",
      });
      async function open(next: ActiveWorkoutRecord | null, persist: boolean) {
        if (!next) {
          if (live) setRecord(null);
          return;
        }
        const seeded = seedOpenLoad(next, past);
        if (persist || seeded !== next) await saveActive(seeded);
        if (live) setRecord(seeded);
      }
      if (focus || weekday !== null) {
        if (!requested && active?.focusId === focus) await clearActive();
        const seeded = requested ? seedOpenLoad(requested, past) : null;
        if (seeded && seeded !== active) await saveActive(seeded);
        if (live) setRecord(seeded);
        return;
      }
      if (requested) {
        await open(requested, false);
        return;
      }
      const today = program?.days.find(
        (day) => day.dayOfWeek === mondayIndex(),
      );
      if (today && program && profile) {
        await open(activeFromDay(today, "main-gym", program.id), true);
        return;
      }
      if (live) setRecord(null);
    });
    return () => {
      live = false;
    };
  }, [focus, weekday, route.known]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [record?.exerciseIndex]);

  useEffect(() => {
    if (record?.restStartedAt == null) return;
    document
      .getElementById("set-log")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [record?.restStartedAt]);

  useEffect(() => {
    const tick = () => {
      stampRef.current = Date.now();
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, []);

  function commit(next: ActiveWorkoutRecord) {
    setRecord(next);
    writes.current = writes.current
      .then(() => saveActive(next))
      .catch(() => undefined);
  }

  if (record === undefined)
    return <main className="px-5 pt-16 text-muted">{copy.workoutSession}</main>;
  if (!record || record.slots.length === 0) {
    const needed = focus ? machinesForFocus(focus) : [];
    if (focus && needed.length > 0) {
      return (
        <MachinePicker
          title={focusLabel(focus, guide)}
          equipment={needed}
          locale={locale}
          addLabel={guide.add}
          startLabel={guide.startThis}
          gymLabel={guide.openGym}
          findLabel={guide.findMachine}
          gymHref={href("/gym")}
          onStart={(ids) => void startWithMachines(ids)}
        />
      );
    }
    return (
      <main className="px-5 pt-16">
        <p className="text-[17px]">{guide.emptyGym}</p>
        <Link
          href={href("/gym")}
          className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime font-semibold text-graphite"
        >
          {guide.openGym}
        </Link>
      </main>
    );
  }

  if (doneStats) {
    const minutes = trainedMinutes(record.session);
    const sets = record.session.exercises.reduce(
      (sum, log) => sum + log.sets.length,
      0,
    );
    const timeLabel =
      minutes >= 60 ? formatHoursMinutes(minutes * 60_000) : String(minutes);
    const firstId =
      record.session.exercises[0]?.performedExerciseId ??
      record.slots[0]?.exerciseId;
    const floor = progressCopy(locale);
    const volume = sessionTonnage(record.session);
    const records = sessionPrs(record.session, history);
    return (
      <main className="flex min-h-full flex-col px-5 pb-4 pt-8">
        <p className="text-[13px] font-medium tracking-[0.14em] text-ok">
          {copy.workoutDoneTitle}
        </p>
        <h1 className="mt-2 text-[32px] font-semibold">
          {title(record, guide)}
        </h1>
        <section className="mt-5 overflow-hidden rounded-[24px] bg-surface">
          {firstId && (
            <ExerciseScene id={firstId} className="h-40 w-full object-cover" />
          )}
          <div className="p-5">
            <p className="text-[40px] font-semibold leading-none tabular-nums">
              {timeLabel}
            </p>
            {minutes < 60 && (
              <p className="mt-1 text-[14px] text-muted">
                {copy.workoutMinutes}
              </p>
            )}
            <p className="mt-4 text-[15px] text-muted">
              {format(copy.workoutSummary, {
                sets,
                exercises: record.slots.length,
              })}
            </p>
            <p className="mt-1 text-[15px]">
              {guide.totalWorkouts} · {doneStats.total}
            </p>
            {volume > 0 ? (
              <p className="mt-1 text-[15px] text-lime">
                {format(floor.volumeKg, { kg: volume })}
              </p>
            ) : null}
          </div>
        </section>
        {records.length > 0 ? (
          <section className="mt-3 rounded-[20px] bg-surface p-5">
            <p className="text-[13px] font-medium tracking-[0.14em] text-lime">
              {floor.personalRecords}
            </p>
            <ul className="mt-3 space-y-2">
              {records.map((row) => (
                <li
                  key={row.id}
                  className="flex justify-between gap-3 text-[15px]"
                >
                  <span className="min-w-0 truncate">
                    {exerciseName(locale, row.id)}
                  </span>
                  <span className="shrink-0 tabular-nums text-lime">
                    {row.weightKg} {copy.workoutUnit} × {row.reps}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <ul className="mt-3 space-y-2">
          {record.session.exercises.map((log) => (
            <li
              key={log.performedExerciseId}
              className="rounded-[16px] bg-surface p-3"
            >
              <div className="min-w-0">
                <p className="text-[16px] font-semibold">
                  {exerciseName(locale, log.performedExerciseId)}
                </p>
                <p className="text-[13px] text-muted">
                  {log.sets.map((set) => set.reps).join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-auto h-14 rounded-[20px] bg-lime font-semibold text-graphite"
          onClick={() => router.push(href("/"))}
        >
          {copy.workoutDone}
        </button>
      </main>
    );
  }

  const index = Math.min(record.exerciseIndex, record.slots.length - 1);
  const slot = record.slots[index]!;
  const log = record.session.exercises[index];
  const exerciseId = log?.performedExerciseId ?? slot.exerciseId;
  const nextSlot = record.slots[index + 1];
  const nextExerciseId = nextSlot
    ? (record.session.exercises[index + 1]?.performedExerciseId ??
      nextSlot.exerciseId)
    : null;
  const exercise = getExercise(exerciseId);
  const savedSetup = setups.find((item) => item.exerciseId === exerciseId);
  const editingSetup = draftExerciseId === exerciseId;
  const seat = editingSetup ? seatDraft : (savedSetup?.seatPosition ?? "");
  const backrest = editingSetup
    ? backrestDraft
    : (savedSetup?.backPadPosition ?? "");
  function editSeat(value: string) {
    if (!editingSetup) setBackrestDraft(savedSetup?.backPadPosition ?? "");
    setDraftExerciseId(exerciseId);
    setSeatDraft(value);
  }
  function editBackrest(value: string) {
    if (!editingSetup) setSeatDraft(savedSetup?.seatPosition ?? "");
    setDraftExerciseId(exerciseId);
    setBackrestDraft(value);
  }
  const tracking = exercise ? trackingOf(exercise).trackingType : "weight_reps";
  const timed = tracking === "duration";
  const loadRules = exercise ? getExerciseLoadRules(exercise) : null;
  const reps = timed
    ? typeof record.draftReps === "number" &&
      Number.isFinite(record.draftReps) &&
      record.draftReps >= 1
      ? Math.round(record.draftReps)
      : 4
    : usableReps(record.draftReps);
  const completed = log?.sets.length ?? 0;
  const bodyOnly =
    timed ||
    tracking === "bodyweight_reps" ||
    tracking === "reps_only" ||
    loadRules?.allowsExternalLoad === false;
  const weight = bodyOnly
    ? 0
    : completed === 0
      ? snapToStep(exerciseId, record.draftWeightKg)
      : record.draftWeightKg;
  const setCheck = exercise
    ? validateSet({
        exercise: { ...exercise, trackingType: tracking },
        weight,
        reps,
        assistanceKg: tracking === "assisted_reps" ? weight : undefined,
        durationMinutes: timed ? reps : undefined,
      })
    : null;
  const weightIssue = setCheck?.errors.find(
    (issue) => issue.field === "weight" || issue.field === "assistance",
  );
  const repIssue = setCheck?.errors.find(
    (issue) => issue.field === "reps" || issue.field === "duration",
  );
  const life = lifeCopy(locale);
  const teach = teachCopy(locale);
  const armAddOn = slot.accessoryType === "arms" || slot.reason === "arms";
  const restOpen =
    record.restStartedAt !== null && record.restStartedAt !== closedRestAt;
  const prior = lastLog(history, exerciseId);
  const best = getBestSet(history, exerciseId);
  const liftingPr = Boolean(!timed && best && weight > best.weightKg);
  const plates =
    !timed && weight > 0 && exercise?.equipment.includes("barbell")
      ? platesPerSide(weight)
      : null;
  const oneRm = !timed ? estimated1rm(weight, reps) : null;
  const liftCopy = progressCopy(locale);
  const loggedSets = log?.sets ?? [];
  const volume = sessionTonnage(record.session);
  const previousSession = lastSession(history);
  const ramps = !timed && completed === 0 ? warmupLadder(weight) : [];
  const suggestion = prior
    ? recommendProgression(
        exerciseId,
        prior,
        slot.repRange,
        prior.sets[0] ? "prev" : "prev",
      )
    : null;

  function goTo(target: number) {
    if (target < 0 || target >= record!.slots.length) return;
    const upcoming = record!.slots[target]!;
    const nextId =
      record!.session.exercises[target]?.performedExerciseId ??
      upcoming.exerciseId;
    const logged = record!.session.exercises[target]?.sets.at(-1);
    const nextPrior = previousLoad(history, nextId);
    commit({
      ...record!,
      exerciseIndex: target,
      restStartedAt: null,
      draftWeightKg:
        logged?.weightKg ?? nextPrior?.weightKg ?? starterWeightKg(nextId),
      draftReps: usableReps(
        logged?.reps ?? nextPrior?.reps ?? upcoming.repRange.min,
      ),
    });
  }

  function completeSet() {
    if (!log || (bodyOnly ? Boolean(repIssue) : !setCheck?.valid)) return;
    const nextLog: ExerciseLog = {
      ...log,
      sets: [
        ...log.sets,
        {
          setNumber: log.sets.length + 1,
          weightKg:
            tracking === "assisted_reps" ||
            tracking === "bodyweight_reps" ||
            tracking === "reps_only" ||
            timed
              ? 0
              : weight,
          reps: reps,
          assistanceKg: tracking === "assisted_reps" ? weight : undefined,
          durationMinutes: timed ? reps : undefined,
          completedAt: new Date(),
        },
      ],
    };
    const exercises = record!.session.exercises.map((item, itemIndex) =>
      itemIndex === index ? nextLog : item,
    );
    const session = { ...record!.session, exercises };
    if (nextLog.sets.length < slot.sets) {
      commit({
        ...record!,
        session,
        draftReps: reps,
        draftWeightKg: weight,
        restStartedAt: record!.pausedAt ?? stampRef.current,
        restDurationSeconds: slot.restSeconds,
      });
      return;
    }
    if (index < record!.slots.length - 1) {
      const upcoming = record!.slots[index + 1]!;
      const nextId =
        session.exercises[index + 1]?.performedExerciseId ??
        upcoming.exerciseId;
      const nextPrior = previousLoad(history, nextId);
      commit({
        ...record!,
        session,
        exerciseIndex: index + 1,
        restStartedAt: null,
        draftWeightKg: nextPrior?.weightKg ?? starterWeightKg(nextId),
        draftReps: usableReps(nextPrior?.reps ?? upcoming.repRange.min),
      });
      return;
    }
    const openPause = record!.pausedAt
      ? Math.max(0, stampRef.current - record!.pausedAt)
      : 0;
    const finished = {
      ...session,
      completedAt: new Date(stampRef.current),
      pausedMs: (record!.totalPausedMs ?? 0) + openPause,
    };
    void saveCompleted(finished)
      .then(async () => {
        await clearActive();
        const all = await loadHistory();
        setDoneStats(summarizeSessions(all));
      })
      .catch(() => undefined);
  }

  function togglePause() {
    const stamp = stampRef.current;
    if (record!.pausedAt) {
      const pauseLen = Math.max(0, stamp - record!.pausedAt);
      commit({
        ...record!,
        pausedAt: undefined,
        totalPausedMs: (record!.totalPausedMs ?? 0) + pauseLen,
        restStartedAt:
          record!.restStartedAt === null
            ? null
            : record!.restStartedAt + pauseLen,
      });
      return;
    }
    commit({ ...record!, pausedAt: stamp });
  }

  function swapTo(id: string) {
    const exercises = record!.session.exercises.map((item, itemIndex) =>
      itemIndex === index
        ? { ...item, performedExerciseId: id, wasSwapped: true, sets: [] }
        : item,
    );
    const slots = record!.slots.map((item, itemIndex) =>
      itemIndex === index ? { ...item, exerciseId: id } : item,
    );
    const swapped = previousLoad(history, id);
    commit({
      ...record!,
      slots,
      session: { ...record!.session, exercises },
      draftWeightKg: swapped?.weightKg ?? starterWeightKg(id),
      draftReps: usableReps(
        swapped?.reps ?? record!.slots[index]!.repRange.min,
      ),
      restStartedAt: null,
    });
    setSwapOpen(false);
  }

  const matches = swapOpen ? findSubstitutions(exerciseId, equipment, 4) : [];
  const steps = exercise?.instructions
    ? [...exercise.instructions.setup, ...exercise.instructions.execution]
    : exercise?.formCues?.length
      ? exercise.formCues
      : guide[howKey(sceneForExercise(exerciseId))].split("|");
  const mistakes =
    exercise?.instructions?.mistakes ?? exercise?.commonMistakes ?? [];

  return (
    <main className="px-5 pb-[calc(13rem+max(1rem,env(safe-area-inset-bottom)))] pt-6">
      {coach && (
        <section className="mb-4 rounded-[20px] bg-surface p-4">
          <p className="text-[16px] font-semibold">{guide.firstTimeTitle}</p>
          <p className="mt-2 text-[14px] text-muted">
            {guide.firstTimeSteps.split("|").join(" · ")}
          </p>
          <button
            type="button"
            className="mt-3 text-lime"
            onClick={() => {
              void dismissCoach().then(() => setCoach(false));
            }}
          >
            {flow.continue}
          </button>
        </section>
      )}
      <header className="flex items-start justify-between gap-3">
        <button
          type="button"
          className="text-2xl"
          onClick={() => router.push(href("/"))}
        >
          ‹
        </button>
        <div className="text-center">
          <p className="text-[17px] font-semibold">{title(record, guide)}</p>
          <p className="text-[13px] text-muted">
            {format(guide.exerciseOf, {
              current: index + 1,
              total: record.slots.length,
            })}
          </p>
        </div>
        <WallTime locale={locale} pausedAt={record.pausedAt} />
      </header>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-elevated">
        <div
          className="h-full bg-lime"
          style={{
            width: `${((index + completed / slot.sets) / record.slots.length) * 100}%`,
          }}
        />
      </div>
      {loggedSets.length > 0 && (
        <ul className="mt-3 space-y-2">
          {loggedSets.map((set) => (
            <li
              key={set.setNumber}
              className="flex items-center justify-between rounded-[14px] bg-surface px-4 py-3"
            >
              <span className="text-[14px] text-muted">
                {format(guide.setOf, {
                  current: set.setNumber,
                  total: slot.sets,
                })}
              </span>
              <span className="text-[16px] font-semibold tabular-nums">
                {timed
                  ? format(guide.minutes, { count: set.reps })
                  : `${set.weightKg} ${copy.workoutUnit} · ${set.reps}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {previousSession && (
        <section className="mt-3 rounded-[16px] bg-surface p-4">
          <p className="text-[13px] text-muted">{guide.lastWorkout}</p>
          <ul className="mt-2 space-y-2">
            {previousSession.exercises
              .filter((item) => item.sets.length > 0)
              .map((item) => (
                <li
                  key={item.performedExerciseId}
                  className="flex items-center justify-between gap-3 text-[15px]"
                >
                  <span className="min-w-0 truncate">
                    {exerciseName(locale, item.performedExerciseId)}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">
                    {(() => {
                      const last = item.sets.at(-1);
                      if (!last) return "";
                      return `${last.weightKg > 0 ? `${last.weightKg} ${copy.workoutUnit} · ` : ""}${item.sets.map((set) => set.reps).join(" / ")}`;
                    })()}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}
      <ol className="mt-4 space-y-1">
        <li className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">
          {teach.workoutList}
        </li>
        {record.slots.map((item, itemIndex) => {
          const id =
            record.session.exercises[itemIndex]?.performedExerciseId ??
            item.exerciseId;
          const finished =
            (record.session.exercises[itemIndex]?.sets.length ?? 0) >=
            item.sets;
          return (
            <li key={`${id}-${itemIndex}`}>
              <button
                type="button"
                onClick={() => goTo(itemIndex)}
                className={`text-left text-[15px] ${itemIndex === index ? "font-semibold text-lime" : "text-muted"}`}
              >
                {finished ? "✓" : itemIndex === index ? "●" : "○"}{" "}
                {exerciseName(locale, id)}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex items-center justify-between gap-3">
        <SessionElapsed
          record={record}
          index={index}
          completed={completed}
          label={guide.clockElapsed}
          remainingLabel={guide.remaining}
          volumeLabel={
            volume > 0 ? format(liftCopy.volumeKg, { kg: volume }) : ""
          }
        />
        <button
          type="button"
          className="text-[15px] font-semibold text-ink"
          onClick={togglePause}
        >
          {record.pausedAt ? life.resume : life.pause}
        </button>
      </div>
      <StartOver
        label={flow.startOver}
        ask={flow.startOverAsk}
        confirm={flow.startOverYes}
        keep={flow.startOverKeep}
        onRestart={() => commit(seedOpenLoad(restartWorkout(record), history))}
      />

      <h1 className="mt-4 text-[24px] font-semibold">
        {exerciseName(locale, exerciseId)}
      </h1>
      <p className="mt-1 text-[15px] text-muscle">
        {exercise?.primaryMuscles
          .map((id) => muscleName(locale, id))
          .join(" · ")}
        {armAddOn ? (
          <span className="text-muted"> · {teach.armAccessory}</span>
        ) : slot.accessoryType === "core" ? (
          <span className="text-muted"> · {teach.coreAccessory}</span>
        ) : null}
      </p>
      {exercise?.loadMeaning === "per_side" ||
      exercise?.sideTracking === "per_side" ||
      exercise?.trackingSide === "both" ? (
        <p className="mt-2 text-[14px] text-muted">{teach.perSide}</p>
      ) : null}
      <p
        id="how-to"
        className="mt-4 text-[13px] uppercase tracking-[0.12em] text-muted"
      >
        {teach.howTo}
      </p>
      {nextExerciseId ? (
        <link
          rel="preload"
          as="image"
          href={`/exercise-guides/${nextExerciseId.replaceAll("_", "-")}/overview.webp`}
        />
      ) : null}
      <ExerciseFormGuide
        key={exerciseId}
        guide={
          exercise
            ? howToGuide(exercise)
            : {
                overviewImage: `/exercise-guides/${exerciseId.replaceAll("_", "-")}/overview.webp`,
                positions: steps.slice(0, 3).map((callout, index) => ({
                  key: String(index),
                  label: callout.split(" ").slice(0, 3).join(" "),
                  callout,
                })),
                checks: steps.slice(0, 3),
              }
        }
        cuesLabel={teach.keyCues}
        enlargeLabel={teach.enlarge}
        closeLabel={teach.close}
        previousLabel={teach.previous}
        nextLabel={teach.next}
      />

      <div id="set-log" className="scroll-mb-56">
        {restOpen ? (
          <RestCountdown
            record={record}
            completed={completed}
            onDone={() => setClosedRestAt(record.restStartedAt)}
            onAdd={() => {
              const next = record.restDurationSeconds + 15;
              if (!validateRestSeconds(next).valid) return;
              commit({ ...record, restDurationSeconds: next });
            }}
            onSkip={() => commit({ ...record, restStartedAt: null })}
            onSetup={() =>
              document
                .getElementById("how-to")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          />
        ) : (
          <>
            <p className="mt-5 text-[13px] tracking-[0.12em] text-lime">
              {completed >= slot.sets
                ? copy.workoutDoneTitle
                : format(guide.setOf, {
                    current: completed + 1,
                    total: slot.sets,
                  })}
            </p>
            {liftingPr && best ? (
              <p className="mt-2 text-[15px] font-semibold text-lime">
                {liftCopy.best} {best.weightKg} {copy.workoutUnit}
              </p>
            ) : null}
            {oneRm ? (
              <p className="mt-2 text-[14px] text-muted">
                {liftCopy.estimated1rm} {oneRm} {copy.workoutUnit}
              </p>
            ) : null}
            {plates ? (
              <p className="mt-1 text-[14px] text-muted">
                {format(liftCopy.platesPerSide, {
                  bar: plates.barKg,
                  side: plates.sideKg,
                })}
              </p>
            ) : null}
            {ramps.length > 0 ? (
              <p className="mt-2 text-[14px] text-muted">
                {liftCopy.warmup} {ramps.map((load) => `${load}`).join(" · ")}{" "}
                {copy.workoutUnit}
              </p>
            ) : null}
            {timed ? (
              <p className="mt-3 text-[15px] text-muted">{flow.easyCardio}</p>
            ) : prior ? (
              <div className="mt-4 overflow-hidden rounded-[16px] bg-surface">
                <div className="grid grid-cols-3 px-3 py-2 text-[12px] uppercase tracking-[0.12em] text-muted">
                  <span>{teach.set}</span>
                  <span>{teach.previous}</span>
                  <span>{teach.today}</span>
                </div>
                {Array.from({ length: slot.sets }, (_, setIndex) => {
                  const old = prior.sets[setIndex];
                  const now = loggedSets[setIndex];
                  return (
                    <button
                      key={setIndex}
                      type="button"
                      disabled={!old}
                      onClick={() =>
                        old &&
                        commit({
                          ...record,
                          draftWeightKg: old.weightKg,
                          draftReps: usableReps(old.reps),
                        })
                      }
                      className={`grid w-full grid-cols-3 border-t border-white/5 px-3 py-3 text-left text-[15px] disabled:opacity-60 ${setIndex === completed ? "text-lime" : ""}`}
                    >
                      <span>{setIndex + 1}</span>
                      <span className="tabular-nums">
                        {old
                          ? `${old.weightKg > 0 ? `${old.weightKg} ${copy.workoutUnit} × ` : ""}${old.reps}`
                          : "—"}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {now
                          ? `${now.weightKg > 0 ? `${now.weightKg} ${copy.workoutUnit} × ` : ""}${now.reps}`
                          : "—"}
                      </span>
                    </button>
                  );
                })}
                <p className="px-3 pb-3 text-[12px] text-muted">
                  {teach.useThis}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-[15px] text-muted">{flow.firstWeight}</p>
            )}
            {!timed && suggestion && (
              <p className="mt-2 text-[14px]">
                {guide.recommended} {suggestion.recommendedWeightKg}{" "}
                {copy.workoutUnit}. {progressionText(locale, suggestion.reason)}
              </p>
            )}
            {timed ? (
              <Adjuster
                label={flow.howLong}
                value={reps}
                step={1}
                min={1}
                max={360}
                hint={format(guide.minutes, { count: reps })}
                error={
                  repIssue
                    ? describeSetError(
                        locale,
                        repIssue,
                        loadRules?.equipmentType,
                      )
                    : undefined
                }
                onChange={(value) =>
                  commit({
                    ...record,
                    draftWeightKg: 0,
                    draftReps:
                      Number.isFinite(value) && value >= 1
                        ? Math.round(value)
                        : 4,
                  })
                }
              />
            ) : (
              <>
                {tracking === "bodyweight_reps" ||
                tracking === "reps_only" ||
                bodyOnly ? null : (
                  <Adjuster
                    label={copy.workoutWeight}
                    value={weight}
                    step={loadRules?.step ?? weightStep(exerciseId)}
                    min={loadRules?.minWeight}
                    max={loadRules?.maxWeight}
                    unit={`${copy.workoutUnit}${loadRules?.loadMeaning === "per_side" ? ` ${teach.perSideMark}` : ""}`}
                    hint={guide.typeWeight}
                    error={
                      weightIssue
                        ? describeSetError(
                            locale,
                            weightIssue,
                            loadRules?.equipmentType,
                          )
                        : undefined
                    }
                    onChange={(value) =>
                      commit({ ...record, draftWeightKg: value })
                    }
                  />
                )}
                <Adjuster
                  label={copy.workoutReps}
                  value={reps}
                  step={1}
                  min={1}
                  max={100}
                  hint={guide.typeWeight}
                  error={
                    repIssue
                      ? describeSetError(
                          locale,
                          repIssue,
                          loadRules?.equipmentType,
                        )
                      : undefined
                  }
                  onChange={(value) =>
                    commit({ ...record, draftReps: usableReps(value) })
                  }
                />
              </>
            )}
            <p className="mt-6 text-[13px] uppercase tracking-[0.12em] text-muted">
              {teach.findMachine}
            </p>
            <div className="mt-2 flex items-center gap-3 rounded-[14px] bg-surface p-3">
              <div className="w-16 shrink-0 overflow-hidden rounded-[10px]">
                <ExerciseScene
                  id={exerciseId}
                  className="aspect-square w-full object-cover"
                  sizes="64px"
                />
              </div>
              <p className="text-[14px] text-muted">{guide.usuallyLooks}</p>
            </div>
            {exercise?.equipment.every((id) => id === "bodyweight") ? null : (
              <div className="mt-3 space-y-3 text-[15px]">
                <label className="block">
                  {flow.seatPosition}
                  <input
                    value={seat.slice(0, STORED_NOTE_LIMIT)}
                    maxLength={STORED_NOTE_LIMIT}
                    placeholder={flow.addPosition}
                    onChange={(event) =>
                      editSeat(event.target.value.slice(0, STORED_NOTE_LIMIT))
                    }
                    onBlur={() => void remember(exerciseId, seat, backrest)}
                    className="mt-1 h-12 w-full rounded-[12px] bg-surface px-3 text-ink placeholder:text-muted"
                  />
                </label>
                <label className="block">
                  {flow.backrestPosition}
                  <input
                    value={backrest.slice(0, STORED_NOTE_LIMIT)}
                    maxLength={STORED_NOTE_LIMIT}
                    placeholder={flow.addPosition}
                    onChange={(event) =>
                      editBackrest(
                        event.target.value.slice(0, STORED_NOTE_LIMIT),
                      )
                    }
                    onBlur={() => void remember(exerciseId, seat, backrest)}
                    className="mt-1 h-12 w-full rounded-[12px] bg-surface px-3 text-ink placeholder:text-muted"
                  />
                </label>
              </div>
            )}
            <FormDetails
              summary={teach.moreDetails}
              setup={exercise?.instructions?.setup ?? []}
              movement={
                exercise?.instructions?.execution ??
                (exercise?.formGuide ? [] : steps)
              }
              mistakes={mistakes}
              why={armAddOn ? teach.whyAccessory : undefined}
              setupLabel={copy.workoutSetup}
              movementLabel={copy.workoutMovement}
              mistakesLabel={teach.mistakes}
            />
            <div
              className={`fixed bottom-0 left-1/2 z-20 -translate-x-1/2 bg-graphite/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 ${barClass}`}
            >
              <button
                type="button"
                onClick={completeSet}
                disabled={bodyOnly ? Boolean(repIssue) : !setCheck?.valid}
                className="h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
              >
                {copy.workoutCompleteSet}
              </button>
              <button
                type="button"
                className="mt-2 h-11 w-full text-[14px] text-muted"
                onClick={() => setSwapOpen(true)}
              >
                {flow.machineBusyAsk}
              </button>
            </div>
          </>
        )}
      </div>

      {swapOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70">
          <section
            className={`max-h-[80vh] overflow-y-auto rounded-t-[28px] bg-surface px-5 pb-8 pt-5 ${sheetClass}`}
          >
            <h2 className="text-[22px] font-semibold">
              {format(copy.swapReplace, {
                name: exerciseName(locale, exerciseId),
              })}
            </h2>
            {matches.length === 0 && (
              <p className="mt-4 text-muted">{copy.swapEmpty}</p>
            )}
            {matches.map((match) => (
              <button
                key={match.exerciseId}
                type="button"
                className="mt-3 w-full rounded-[16px] bg-elevated p-4 text-left"
                onClick={() => swapTo(match.exerciseId)}
              >
                <p className="font-semibold">
                  {exerciseName(locale, match.exerciseId)}
                </p>
                <p className="text-[13px] text-muscle">
                  {match.exercise.primaryMuscles
                    .map((id) => muscleName(locale, id))
                    .join(" · ")}
                </p>
                <p className="text-[13px] text-lime">
                  {matchLabel(locale, match.matchScore)}
                </p>
              </button>
            ))}
            <button
              type="button"
              className="mt-4 h-12 w-full text-muted"
              onClick={() => setSwapOpen(false)}
            >
              {flow.skipForNow}
            </button>
          </section>
        </div>
      )}
    </main>
  );

  async function startWithMachines(ids: EquipmentId[]) {
    const gym = await loadGym();
    const profile = await loadProfile();
    const now = new Date();
    const nextEquipment = [
      ...new Set([...(gym?.availableEquipment ?? []), ...ids]),
    ];
    await saveGym({
      id: "main-gym",
      name: gym?.name ?? "",
      availableEquipment: nextEquipment,
      machineSetups: gym?.machineSetups ?? [],
      isDefault: true,
      createdAt: gym?.createdAt ?? now,
      updatedAt: now,
    });
    if (profile) await rebuildProgram(profile, nextEquipment);
    const built = focus
      ? activeFromFocus(focus, nextEquipment, "main-gym")
      : null;
    if (!built) return;
    const seeded = seedOpenLoad(built, history);
    await saveActive(seeded);
    setEquipment(nextEquipment);
    setRecord(seeded);
    window.scrollTo(0, 0);
  }

  async function remember(id: string, nextSeat: string, nextBack: string) {
    const gym = await loadGym();
    if (!gym) return;
    const seatPosition = nextSeat.trim();
    const backPadPosition = nextBack.trim();
    const others = gym.machineSetups.filter((item) => item.exerciseId !== id);
    const machineSetups =
      seatPosition || backPadPosition
        ? [
            ...others,
            {
              exerciseId: id,
              seatPosition: seatPosition || undefined,
              backPadPosition: backPadPosition || undefined,
              savedAt: new Date(),
            },
          ]
        : others;
    await saveGym({ ...gym, machineSetups, updatedAt: new Date() });
    setSetups(machineSetups);
  }
}

function title(
  record: ActiveWorkoutRecord,
  guide: {
    upperBody: string;
    lowerBody: string;
    fullBody: string;
    quickTitle: string;
    chest: string;
    back: string;
    legs: string;
    shoulders: string;
    arms: string;
  },
): string {
  if (record.headline === "quick") {
    const labels: Record<string, string> = {
      chest: guide.chest,
      back: guide.back,
      legs: guide.legs,
      shoulders: guide.shoulders,
      arms: guide.arms,
      full: guide.fullBody,
      recovery: guide.quickTitle,
    };
    return (
      labels[record.focusId] ?? labels[record.programLabel] ?? guide.quickTitle
    );
  }
  return localizePlanName(record.programLabel, {
    upper: guide.upperBody,
    lower: guide.lowerBody,
    full: guide.fullBody,
    push: guide.chest,
    pull: guide.back,
    legs: guide.legs,
  });
}

function lastLog(
  history: WorkoutSession[],
  exerciseId: string,
): ExerciseLog | null {
  const ordered = [...history].sort(
    (a, b) =>
      new Date(b.completedAt ?? 0).getTime() -
      new Date(a.completedAt ?? 0).getTime(),
  );
  for (const session of ordered) {
    const log = session.exercises.find(
      (item) => item.performedExerciseId === exerciseId && item.sets.length > 0,
    );
    if (log) return log;
  }
  return null;
}

function lastSession(history: WorkoutSession[]): WorkoutSession | null {
  return (
    [...history]
      .filter(
        (session) =>
          session.completedAt &&
          session.exercises.some((item) => item.sets.length > 0),
      )
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? 0).getTime() -
          new Date(a.completedAt ?? 0).getTime(),
      )[0] ?? null
  );
}

function Adjuster({
  label,
  value,
  step,
  min,
  max,
  unit,
  hint,
  error,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  unit?: string;
  hint: string;
  error?: string;
  onChange: (value: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const current =
    typeof value === "number" && Number.isFinite(value) ? value : 4;
  return (
    <div className="mt-4">
      <p className="text-[13px] text-muted">{label}</p>
      <div className="relative z-30 mt-2 flex h-16 items-center justify-between rounded-[20px] bg-surface px-2">
        <button
          type="button"
          className="h-12 w-12 rounded-[14px] bg-elevated text-xl"
          onClick={() => {
            if (min !== undefined && current - step < min) return;
            onChange(round(current - step));
          }}
        >
          −
        </button>
        {editing ? (
          <input
            autoFocus
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
              const parsed = Number(draft);
              if (draft.trim() !== "" && !Number.isNaN(parsed))
                onChange(parsed);
              setEditing(false);
            }}
            className="w-36 bg-transparent text-center text-[28px] font-semibold outline-none"
          />
        ) : (
          <button
            type="button"
            className="text-[28px] font-semibold tabular-nums"
            onClick={() => {
              setDraft(String(current));
              setEditing(true);
            }}
          >
            {current}
            {unit ? ` ${unit}` : ""}
          </button>
        )}
        <button
          type="button"
          className="h-12 w-12 rounded-[14px] bg-elevated text-xl"
          onClick={() => {
            if (max !== undefined && current + step > max) return;
            onChange(round(current + step));
          }}
        >
          +
        </button>
      </div>
      {error ? (
        <p className="mt-1 text-[13px] text-amber-300">⚠ {error}</p>
      ) : (
        <p className="mt-1 text-[12px] text-muted">{hint}</p>
      )}
    </div>
  );
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function focusLabel(
  focus: string,
  guide: {
    fullBody: string;
    chest: string;
    back: string;
    legs: string;
    shoulders: string;
    arms: string;
    quickTitle: string;
  },
): string {
  if (focus === "full") return guide.fullBody;
  if (
    focus === "chest" ||
    focus === "back" ||
    focus === "legs" ||
    focus === "shoulders" ||
    focus === "arms"
  )
    return guide[focus];
  return guide.quickTitle;
}

function MachinePicker({
  title,
  equipment,
  locale,
  addLabel,
  startLabel,
  gymLabel,
  findLabel,
  gymHref,
  onStart,
}: {
  title: string;
  equipment: EquipmentId[];
  locale: Parameters<typeof equipmentName>[0];
  addLabel: string;
  startLabel: string;
  gymLabel: string;
  findLabel: string;
  gymHref: string;
  onStart: (ids: EquipmentId[]) => void;
}) {
  const [picked, setPicked] = useState<EquipmentId[]>([]);
  return (
    <main className="px-5 pb-4 pt-12">
      <h1 className="text-[32px] font-semibold">{title}</h1>
      <p className="mt-2 text-[15px] text-muted">{findLabel}</p>
      <div className="mt-6 grid grid-cols-2 gap-2">
        {equipment.map((id) => {
          const on = picked.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() =>
                setPicked((current) =>
                  current.includes(id)
                    ? current.filter((item) => item !== id)
                    : [...current, id],
                )
              }
              className={`rounded-[16px] p-3 text-left ${on ? "bg-lime/15 ring-1 ring-lime" : "bg-surface"}`}
            >
              <div className="overflow-hidden rounded-[12px]">
                <EquipmentIcon id={id} />
              </div>
              <p className="mt-2 text-[15px] font-semibold">
                {equipmentName(locale, id)}
              </p>
              <p
                className={`mt-1 text-[13px] ${on ? "text-lime" : "text-muted"}`}
              >
                {on ? `✓ ${addLabel}` : `+ ${addLabel}`}
              </p>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={picked.length === 0}
        onClick={() => onStart(picked)}
        className="mt-6 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
      >
        {startLabel}
      </button>
      <Link
        href={gymHref}
        className="mt-3 flex h-12 items-center justify-center text-[15px] text-muted"
      >
        {gymLabel}
      </Link>
    </main>
  );
}

function WallTime({ locale, pausedAt }: { locale: string; pausedAt?: number }) {
  const now = useWallClock(pausedAt === undefined, 60_000);
  const stamp = pausedAt ?? now;
  return (
    <p className="text-[13px] tabular-nums text-muted">
      {new Date(stamp).toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </p>
  );
}

function SessionElapsed({
  record,
  index,
  completed,
  label,
  remainingLabel,
  volumeLabel,
}: {
  record: ActiveWorkoutRecord;
  index: number;
  completed: number;
  label: string;
  remainingLabel: string;
  volumeLabel: string;
}) {
  const now = useWallClock(record.pausedAt === undefined);
  const cursor = record.pausedAt ?? now;
  const started = new Date(record.session.startedAt).getTime();
  const clock = formatClock(
    Math.floor(heldElapsedMs(started, cursor, record) / 1000),
  );
  const resting = restRemaining(
    record.restStartedAt,
    record.restDurationSeconds,
    cursor,
  );
  const left = remainingMinutes(record.slots, index, completed, resting ?? 0);
  return (
    <p className="text-[14px] text-muted">
      {format(label, { time: clock })} ·{" "}
      {format(remainingLabel, { count: left })}
      {volumeLabel ? ` · ${volumeLabel}` : ""}
    </p>
  );
}

function RestCountdown({
  record,
  completed,
  onDone,
  onAdd,
  onSkip,
  onSetup,
}: {
  record: ActiveWorkoutRecord;
  completed: number;
  onDone: () => void;
  onAdd: () => void;
  onSkip: () => void;
  onSetup: () => void;
}) {
  const { copy, guide, flow } = useCopy();
  const now = useWallClock(record.pausedAt === undefined);
  const cursor = record.pausedAt ?? now;
  const left =
    restRemaining(record.restStartedAt, record.restDurationSeconds, cursor) ??
    0;
  const slot =
    record.slots[
      Math.min(record.exerciseIndex, Math.max(0, record.slots.length - 1))
    ];
  useEffect(() => {
    if (left === 0) onDone();
  }, [left, onDone]);
  if (!slot || left === 0) return null;
  return (
    <section className="mt-6 text-center">
      <p className="text-ok">{format(guide.setComplete, { set: completed })}</p>
      <p className="mt-3 text-[13px] text-muted">{guide.restLeft}</p>
      <p className="text-6xl font-semibold tabular-nums">{formatClock(left)}</p>
      <p className="mt-3 text-[15px]">
        {format(guide.nextSetLabel, {
          current: completed + 1,
          total: slot.sets,
        })}
      </p>
      <p className="text-muted">
        {record.draftWeightKg} {copy.workoutUnit} ·{" "}
        {slot.repRange.min === slot.repRange.max
          ? slot.repRange.min
          : `${slot.repRange.min}–${slot.repRange.max}`}
      </p>
      <div className="mt-6 flex justify-center gap-8">
        <button type="button" onClick={onAdd}>
          {copy.workoutAddRest}
        </button>
        <button type="button" className="text-muted" onClick={onSkip}>
          {copy.workoutSkip}
        </button>
      </div>
      <button
        type="button"
        className="mt-4 text-[14px] text-muted"
        onClick={onSetup}
      >
        {flow.viewForm}
      </button>
    </section>
  );
}
