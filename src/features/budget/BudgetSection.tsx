import { useState, type SubmitEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  budgetUpdated,
  selectTotalBudget,
  selectTotalSpent,
  selectRemainingBudget,
  selectIsOverBudget,
} from "./budgetSlice";
import { usePreferences } from "../../context/PreferencesContext";

function BudgetSection() {
  const dispatch = useAppDispatch();
  const { formatMoney } = usePreferences();

  const totalBudget = useAppSelector(selectTotalBudget);
  const spent = useAppSelector(selectTotalSpent);
  const remaining = useAppSelector(selectRemainingBudget);
  const isOverBudget = useAppSelector(selectIsOverBudget);

  const [draft, setDraft] = useState(String(totalBudget));

  const percentUsed =
    totalBudget > 0 ? Math.min(100, Math.round((spent / totalBudget) * 100)) : 0;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    dispatch(budgetUpdated(draft));
  };

  return (
    <section
      aria-labelledby="budget-heading"
      className="rounded-lg border bg-white p-4 shadow-sm dark:bg-slate-800 dark:border-slate-700 space-y-4"
    >
      <h2 id="budget-heading" className="text-lg font-bold">
        Budget
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="total-budget" className="text-sm font-medium">
            Total budget (RWF)
          </label>
          <input
            id="total-budget"
            type="number"
            min="0"
            step="1000"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="rounded border px-2 py-1 text-sm dark:bg-slate-900 dark:border-slate-600 focus:outline-2 focus:outline-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-2 focus:outline-offset-2 focus:outline-emerald-500"
        >
          Set budget
        </button>
      </form>

      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Total</dt>
          <dd className="font-semibold">{formatMoney(totalBudget)}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Spent</dt>
          <dd className="font-semibold">{formatMoney(spent)}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Remaining</dt>
          <dd
            className={`font-semibold ${
              isOverBudget ? "text-red-600 dark:text-red-400" : ""
            }`}
          >
            {formatMoney(remaining)}
          </dd>
        </div>
      </dl>

      <div>
        <div
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentUsed}
          className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
        >
          <div
            className={`h-full ${isOverBudget ? "bg-red-500" : "bg-emerald-500"}`}
            style={{ width: `${percentUsed}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {percentUsed}% of budget used
        </p>
      </div>

      {isOverBudget && (
        <p
          role="alert"
          className="rounded border border-red-300 bg-red-50 p-2 text-sm font-medium text-red-700 dark:border-red-700 dark:bg-red-950 dark:text-red-300"
        >
          Over budget by {formatMoney(Math.abs(remaining))}. Remove an activity or raise your budget.
        </p>
      )}
    </section>
  );
}

export default BudgetSection;
