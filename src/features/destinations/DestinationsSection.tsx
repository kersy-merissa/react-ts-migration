import { useState, useMemo, type MouseEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchDestinations } from "../../api/destinationsApi";
import { activityAdded, selectDays } from "../itinerary/itinerarySlice";
import { usePreferences } from "../../context/PreferencesContext";
import type { Destination } from "../../types";

export default function DestinationsSection() {
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedRegion = searchParams.get("region") || "ALL";
  const selectedType = searchParams.get("type") || "ALL";

  const dispatch = useAppDispatch();
  const days = useAppSelector(selectDays);
  const { formatMoney } = usePreferences();

  const { data = [], isLoading, isError, error } = useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
  });

  const regions = useMemo(() => ["ALL", ...new Set(data.map((d) => d.region))], [data]);
  const types = useMemo(() => ["ALL", ...new Set(data.map((d) => d.type))], [data]);

  const filtered = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesRegion = selectedRegion === "ALL" || item.region === selectedRegion;
      const matchesType = selectedType === "ALL" || item.type === selectedType;
      return matchesSearch && matchesRegion && matchesType;
    });
  }, [data, search, selectedRegion, selectedType]);

  const updateFilter = (key: "region" | "type", value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === "ALL") next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const handleAdd = (e: MouseEvent<HTMLButtonElement>, dest: Destination) => {
    const selectEl = e.currentTarget.previousElementSibling;
    // Narrow from Element | null before reading .value
    if (!(selectEl instanceof HTMLSelectElement)) return;
    dispatch(
      activityAdded({
        destinationId: dest.id,
        title: dest.name,
        costRwf: dest.costRwf,
        dayId: selectEl.value,
      })
    );
  };

  return (
    <section aria-labelledby="destinations-heading" className="space-y-4">
      <h2 id="destinations-heading" className="text-xl font-bold">
        1. Browse Destinations
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="dest-search" className="block text-sm font-medium mb-1">
            Search Destination
          </label>
          <input
            id="dest-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. Rwanda, Kenya..."
            className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
          />
        </div>

        <div>
          <label htmlFor="region-filter" className="block text-sm font-medium mb-1">
            Region (URL Filter)
          </label>
          <select
            id="region-filter"
            value={selectedRegion}
            onChange={(e) => updateFilter("region", e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="type-filter" className="block text-sm font-medium mb-1">
            Trip Type (URL Filter)
          </label>
          <select
            id="type-filter"
            value={selectedType}
            onChange={(e) => updateFilter("type", e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-700"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <p className="text-sm text-slate-500">Loading destinations...</p>}
      {isError && (
        <p role="alert" className="text-sm text-red-600">
          Error: {error.message}
        </p>
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <p className="text-sm text-slate-500">No destinations match your filter.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((dest) => (
          <article
            key={dest.id}
            className="rounded-lg border p-4 shadow-sm flex flex-col justify-between bg-white dark:bg-slate-800 dark:border-slate-700"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="font-semibold text-base">{dest.name}</h3>
                {dest.flag && (
                  <img src={dest.flag} alt={`${dest.name} flag`} className="w-7 h-5 object-cover rounded" />
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dest.region} • {dest.type}
              </p>
              <p className="mt-2 font-bold text-emerald-600 dark:text-emerald-400">
                {formatMoney(dest.costRwf)}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <label htmlFor={`day-select-${dest.id}`} className="sr-only">
                Choose day for {dest.name}
              </label>
              <select
                id={`day-select-${dest.id}`}
                defaultValue="Day 1"
                className="rounded border px-2 py-1.5 text-xs dark:bg-slate-700 dark:border-slate-600"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={(e) => handleAdd(e, dest)}
                className="flex-1 rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 focus:outline-2 focus:outline-offset-2 focus:outline-emerald-500"
              >
                + Add to Trip
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
