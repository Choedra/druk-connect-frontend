import { AVAILABILITY_DAYS, type AvailabilityDay } from "../utils/availability";

export function AvailabilityDaysField({
  value,
  onChange,
  disabled = false,
}: {
  value: AvailabilityDay[];
  onChange: (days: AvailabilityDay[]) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled}>
      <div>
        <legend className="text-sm font-semibold text-ink">Availability</legend>

        <p className="mt-1 text-sm text-muted">
          Tap the days when customers can access your service.
        </p>
      </div>

      {/* Large tap targets: each day is a toggle chip wrapping a real checkbox. */}
      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {AVAILABILITY_DAYS.map((day) => (
          <label
            key={day}
            className="flex h-11 cursor-pointer items-center justify-center rounded-full border border-line bg-background text-sm font-semibold text-muted transition-colors hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand"
          >
            <input
              type="checkbox"
              name="availability"
              value={day}
              checked={value.includes(day)}
              onChange={(event) =>
                onChange(
                  AVAILABILITY_DAYS.filter((item) =>
                    item === day ? event.target.checked : value.includes(item),
                  ),
                )
              }
              className="sr-only"
            />
            <span aria-hidden="true">{day[0] + day.slice(1, 3).toLowerCase()}</span>
            <span className="sr-only">{day[0] + day.slice(1).toLowerCase()}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
