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
          Select the days when customers can access your service.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {AVAILABILITY_DAYS.map((day) => (
          <label key={day} className="flex items-center gap-2 text-sm text-ink">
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
              className="accent-brand"
            />

            {day[0] + day.slice(1).toLowerCase()}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
