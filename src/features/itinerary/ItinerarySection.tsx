import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  selectDays,
  selectActivitiesForDay,
  activityReordered,
  activityMovedToDay,
  activityRemoved,
  activityNoteUpdated,
} from "./itinerarySlice";
import { usePreferences } from "../../context/PreferencesContext";

interface DayColumnProps {
  dayId: string;
  allDays: string[];
}

function DayColumn({ dayId, allDays }: DayColumnProps) {
  const activities = useAppSelector((state) => selectActivitiesForDay(state, dayId));
  const dispatch = useAppDispatch();
  const { formatMoney } = usePreferences();

  return (
    <div className="rounded-lg border p-3 bg-slate-50 dark:bg-slate-800/60 dark:border-slate-700 space-y-3">
      <h3 className="font-bold text-base border-b pb-1 dark:border-slate-700">{dayId}</h3>

      {activities.length === 0 ? (
        <p className="text-xs text-slate-500">No activities planned for {dayId}.</p>
      ) : (
        <ul className="space-y-3">
          {activities.map((item, idx) => (
            <li
              key={item.id}
              className="rounded border bg-white p-3 shadow-xs dark:bg-slate-800 dark:border-slate-700 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{item.title}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    {formatMoney(item.costRwf)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    aria-label={`Move ${item.title} up`}
                    onClick={() => dispatch(activityReordered({ id: item.id, direction: "up" }))}
                    className="rounded border px-2 py-1 text-xs disabled:opacity-40 focus:outline-2 focus:outline-emerald-500"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === activities.length - 1}
                    aria-label={`Move ${item.title} down`}
                    onClick={() => dispatch(activityReordered({ id: item.id, direction: "down" }))}
                    className="rounded border px-2 py-1 text-xs disabled:opacity-40 focus:outline-2 focus:outline-emerald-500"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => dispatch(activityRemoved(item.id))}
                    className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700 focus:outline-2 focus:outline-red-500"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor={`move-${item.id}`} className="text-xs">
                  Move to:
                </label>
                <select
                  id={`move-${item.id}`}
                  value={item.dayId}
                  onChange={(e) =>
                    dispatch(activityMovedToDay({ id: item.id, targetDayId: e.target.value }))
                  }
                  className="rounded border px-2 py-1 text-xs dark:bg-slate-700 dark:border-slate-600"
                >
                  {allDays.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`note-${item.id}`} className="sr-only">
                  Notes for {item.title}
                </label>
                <input
                  id={`note-${item.id}`}
                  type="text"
                  value={item.note}
                  onChange={(e) =>
                    dispatch(activityNoteUpdated({ id: item.id, note: e.target.value }))
                  }
                  placeholder="Add notes (e.g. Morning hike)..."
                  className="w-full rounded border px-2 py-1 text-xs dark:bg-slate-700 dark:border-slate-600"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ItinerarySection() {
  const days = useAppSelector(selectDays);

  return (
    <section aria-labelledby="itinerary-heading" className="space-y-4">
      <h2 id="itinerary-heading" className="text-xl font-bold">
        2. Trip Itinerary Builder
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {days.map((day) => (
          <DayColumn key={day} dayId={day} allDays={days} />
        ))}
      </div>
    </section>
  );
}
