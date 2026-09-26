import { EXERCISES } from "@/data/exercises/catalog";

export default function ExercisesPage() {
  return (
    <main className="px-5 pb-8 pt-12">
      <h1 className="text-[32px] font-semibold">Exercises</h1>
      <p className="mt-2 text-[15px] text-muted">Same figure, same cues, different movement.</p>
      <ul className="mt-6 space-y-2">
        {EXERCISES.slice(0, 16).map((exercise) => (
          <li key={exercise.id} className="rounded-[14px] bg-surface px-4 py-4">
            <p className="text-[17px] font-semibold">{exercise.name}</p>
            <p className="mt-1 text-[13px] capitalize text-muscle">
              {exercise.primaryMuscles.join(" · ").replaceAll("_", " ")}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
