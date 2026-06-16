"use client";

import { REPAIR_STATUSES, STATUS_LABELS, type RepairStatus } from "@/lib/constants";

interface RepairStepperProps {
  currentStatus: RepairStatus;
}

export default function RepairStepper({ currentStatus }: RepairStepperProps) {
  const currentIndex = REPAIR_STATUSES.indexOf(currentStatus);

  return (
    <div className="w-full">
      <ol className="relative flex flex-col gap-0 sm:flex-row sm:items-start sm:justify-between">
        {REPAIR_STATUSES.map((status, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isUpcoming = index > currentIndex;

          return (
            <li
              key={status}
              className="relative flex flex-1 items-start gap-4 pb-8 last:pb-0 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center"
            >
              {index < REPAIR_STATUSES.length - 1 && (
                <>
                  <span
                    aria-hidden
                    className={`absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 sm:left-1/2 sm:top-5 sm:h-0.5 sm:w-full sm:-translate-x-1/2 ${
                      isCompleted ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  />
                </>
              )}

              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors ${
                  isCompleted
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : isCurrent
                      ? "border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>

              <div className="min-w-0 flex-1 sm:flex-none">
                <p
                  className={`text-sm font-semibold leading-tight ${
                    isCurrent
                      ? "text-blue-700"
                      : isCompleted
                        ? "text-emerald-700"
                        : isUpcoming
                          ? "text-slate-400"
                          : "text-slate-600"
                  }`}
                >
                  {STATUS_LABELS[status]}
                </p>
                {isCurrent && (
                  <p className="mt-1 text-xs font-medium text-blue-600">
                    Trenutni status
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
