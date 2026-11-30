"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ImagePlus } from "lucide-react";

import { useCreateListing } from "../hooks/useCreateListing";
import { useMyRestrictions } from "../../lister-restrictions/hooks/useMyRestrictions";
import { AvailabilityDaysField } from "./AvailabilityDaysField";
import type { AvailabilityDay } from "../utils/availability";
import MicroFeedbackForm from "../../feedback/ui/MicroFeedbackForm";
import { LISTING_CATEGORIES } from "../constants/categories";
import { PageHeader } from "@/src/shared/dashboard/PageHeader";
import { showSuccess } from "@/src/shared/ui/toast";

/** The form is split into short steps so it is comfortable on a phone. */
const STEPS = ["Service", "Location", "Availability & price", "Photos"] as const;

export default function NewListingPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [pricingType, setPricingType] = useState<"PAID" | "FREE">("PAID");
  const isLastStep = step === STEPS.length - 1;

  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [serverError, setServerError] = useState("");
  const [showMicroFeedback, setShowMicroFeedback] = useState(false);

  const { mutate: createListing, isPending } = useCreateListing();

  const {
    data: restrictions,
    isPending: isRestrictionLoading,
    isError: isRestrictionError,
    error: restrictionError,
  } = useMyRestrictions();

  const canCreateListing = restrictions?.canCreateListings === true;

  /** Checks the fields on the current step; shows the browser's message on the first invalid one. */
  const validateStep = () => {
    const section = formRef.current?.querySelector<HTMLElement>(`[data-step="${step}"]`);
    const fields = section?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      "input, select, textarea",
    );
    for (const field of Array.from(fields ?? [])) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    if (STEPS[step] === "Availability & price" && availability.length === 0) {
      setServerError("Select at least one available day.");
      return false;
    }
    return true;
  };

  const goTo = (next: number) => {
    setServerError("");
    setStep(next);
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError("");

    // Pressing Enter on an earlier step moves forward instead of submitting.
    if (!validateStep()) return;
    if (!isLastStep) {
      goTo(step + 1);
      return;
    }

    const formData = new FormData(event.currentTarget);

    const pricingType = formData.get("pricingType") as "PAID" | "FREE";

    const dietaryOptions = formData.getAll("dietaryOptions") as string[];

    const data = {
      listingTitle: formData.get("listingTitle") as string,
      listingCategory: formData.get("listingCategory") as string,
      suburb: formData.get("suburb") as string,
      state: formData.get("state") as string,
      postcode: formData.get("postcode") as string,
      coverageSuburb: String(formData.get("coverageSuburb") || "").trim(),
      description: formData.get("description") as string,
      serviceType: formData.get("serviceType") as string,
      dietaryOptions,
      availability: availability.join(","),
      pricingType: formData.get("pricingType") as "PAID" | "FREE",
      rateAmount:
        pricingType === "PAID" ? Number(formData.get("rateAmount")) : null,
    };

    createListing(
      {
        data,
        images,
      },
      {
        onSuccess: () => {
          setShowMicroFeedback(true);
          showSuccess("Listing created.");
        },
        onError: (error) => {
          setServerError(
            error.message || "Unable to create listing. Please try again.",
          );
        },
      },
    );
  };

  if (showMicroFeedback) {
    return (
      <MicroFeedbackForm
        onDone={() => router.push("/lister-dashboard/listings")}
      />
    );
  }

  return (
    <div className="w-full max-w-3xl">
      <PageHeader
        back={{ href: "/lister-dashboard/listings", label: "Back to listings" }}
        title="Create a listing"
        description="People in the community will find and contact you through it."
      />

      {isRestrictionLoading ? (
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <p className="text-sm text-muted">
            Checking your account permissions...
          </p>
        </div>
      ) : isRestrictionError ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-900">
            Unable to verify your account status
          </h2>

          <p className="mt-2 text-sm text-red-800">
            {restrictionError.message ||
              "Please try again before creating a listing."}
          </p>
        </div>
      ) : !canCreateListing ? (
        <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

            <div>
              <h2 className="font-semibold text-amber-900">
                Listing creation restricted
              </h2>

              <p className="mt-2 text-sm leading-6 text-amber-800">
                {restrictions?.message ??
                  "Your account is currently not allowed to create new listings."}
              </p>

              {restrictions?.reference && (
                <p className="mt-3 text-sm text-amber-800">
                  Reference: {restrictions.reference}
                </p>
              )}

              {restrictions?.sourceListingTitle && (
                <p className="mt-1 text-sm text-amber-800">
                  Reported listing: {restrictions.sourceListingTitle}
                </p>
              )}

              {restrictions?.appealAllowed && (
                <p className="mt-3 text-sm font-medium text-amber-900">
                  You may appeal this restriction.
                </p>
              )}

              <Link
                href="/lister-dashboard/listings"
                className="mt-5 inline-flex h-10 items-center rounded-full border border-amber-400 px-4 text-sm font-semibold text-amber-900 hover:bg-amber-100"
              >
                Back to my listings
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          // Validation runs per step in validateStep(): native submit validation would
          // trip over required fields on steps that are still hidden.
          noValidate
          className="scroll-mt-20 overflow-hidden rounded-2xl border border-line bg-white"
        >
          {/* Progress */}
          <div className="border-b border-line px-5 pb-4 pt-5 sm:px-8 sm:pt-6">
            <p className="text-xs font-semibold text-muted" aria-live="polite">
              Step {step + 1} of {STEPS.length}
              <span className="text-faint"> · </span>
              <span className="text-ink">{STEPS[step]}</span>
            </p>
            <ol className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {STEPS.map((label, index) => (
                <li
                  key={label}
                  className={`h-1.5 rounded-full transition-colors ${index <= step ? "bg-brand" : "bg-line"}`}
                />
              ))}
            </ol>
          </div>

          {/* Steps stay mounted (hidden when not current) so FormData sees every field on submit. */}
          <section data-step={0} hidden={step !== 0} className="space-y-5 p-5 sm:p-8">
            <StepTitle title="About your service" description="Tell people what you offer." />

            <Field
              label="Service title"
              name="listingTitle"
              placeholder="e.g. Authentic Bhutanese Home Cooking"
              required
            />

            <SelectField
              label="Listing category"
              name="listingCategory"
              options={[...LISTING_CATEGORIES]}
              required
            />

            <SelectField
              label="Service type"
              name="serviceType"
              options={[
                "Home Catering",
                "Community Meal",
                "Restaurant",
                "Meal Preparation",
                "Food Delivery",
                "Other",
              ]}
              required
            />

            <TextAreaField
              label="Description"
              name="description"
              placeholder="Describe your service, what you offer, and anything customers should know."
              required
            />
          </section>

          <section data-step={1} hidden={step !== 1} className="space-y-5 p-5 sm:p-8">
            <StepTitle title="Where you offer it" description="Buyers filter by state, so be specific." />

            <Field label="Suburb" name="suburb" placeholder="e.g. Parramatta" autoComplete="address-level2" required />

            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              <SelectField
                label="State"
                name="state"
                options={["NSW", "VIC", "QLD", "SA", "WA", "TAS", "ACT", "NT"]}
                required
              />

              <Field
                label="Postcode"
                name="postcode"
                placeholder="e.g. 2150"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                autoComplete="postal-code"
                required
              />
            </div>

            <div>
              <label htmlFor="coverageSuburb" className="text-sm font-semibold text-ink">
                Areas you cover <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="coverageSuburb"
                name="coverageSuburb"
                maxLength={500}
                placeholder="e.g. Sydney, Parramatta, Blacktown"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-muted">
                Suburbs, cities or states where you provide this service.
              </p>
            </div>
          </section>

          <section data-step={2} hidden={step !== 2} className="space-y-7 p-5 sm:p-8">
            <AvailabilityDaysField value={availability} onChange={setAvailability} disabled={isPending} />

            <fieldset>
              <legend className="text-sm font-semibold text-ink">Pricing</legend>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
                {(
                  [
                    ["PAID", "Paid", "Customers pay you"],
                    ["FREE", "Free", "No charge"],
                  ] as const
                ).map(([value, title, hint]) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-background p-3.5 transition-colors hover:border-brand has-[:checked]:border-brand has-[:checked]:bg-brand-tint sm:p-4"
                  >
                    <input
                      type="radio"
                      name="pricingType"
                      value={value}
                      checked={pricingType === value}
                      onChange={() => setPricingType(value)}
                      className="mt-0.5 h-4 w-4 accent-brand"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-ink">{title}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {pricingType === "PAID" && (
              <div>
                <label htmlFor="rateAmount" className="text-sm font-semibold text-ink">
                  Rate (AUD)
                </label>
                <div className="relative mt-2">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">$</span>
                  <input
                    id="rateAmount"
                    name="rateAmount"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    placeholder="35.00"
                    required
                    className={`${inputBase} pl-7`}
                  />
                </div>
              </div>
            )}
          </section>

          <section data-step={3} hidden={step !== 3} className="space-y-4 p-5 sm:p-8">
            <StepTitle title="Add photos" description="Clear photos help people choose you." />

            <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-background px-6 text-center transition-colors hover:border-brand hover:bg-brand-tint">
              <ImagePlus className="h-7 w-7 text-muted" aria-hidden="true" />

              <span className="mt-3 text-sm font-semibold text-ink">
                {images.length > 0
                  ? `${images.length} image${images.length > 1 ? "s" : ""} selected`
                  : "Upload images"}
              </span>

              <span className="mt-1 text-xs text-muted">PNG or JPG up to 5MB each</span>

              <input
                type="file"
                name="images"
                accept="image/png,image/jpeg"
                multiple
                className="sr-only"
                onChange={(event) => {
                  setImages(Array.from(event.target.files ?? []));
                }}
              />
            </label>

            {images.length > 0 && (
              <ul className="space-y-2">
                {images.map((image) => (
                  <li
                    key={`${image.name}-${image.lastModified}`}
                    className="flex items-center justify-between rounded-xl border border-line bg-background px-3 py-2"
                  >
                    <p className="truncate text-sm text-ink">{image.name}</p>
                    <p className="ml-4 shrink-0 text-xs text-muted">
                      {(image.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {serverError && (
            <div role="alert" className="mx-5 mb-1 rounded-xl bg-red-50 px-4 py-3 sm:mx-8">
              <p className="text-sm text-red-700">{serverError}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 border-t border-line bg-background p-4 sm:px-8 sm:py-5">
            {step === 0 ? (
              <Link
                href="/lister-dashboard/listings"
                className="inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold text-muted transition-colors hover:text-ink"
              >
                Cancel
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                disabled={isPending}
                className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/25 disabled:opacity-60"
              >
                Back
              </button>
            )}

            <button
              type="submit"
              disabled={isPending || isRestrictionLoading || !canCreateListing}
              className="inline-flex h-11 min-w-32 flex-1 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            >
              {isLastStep ? (isPending ? "Creating..." : "Create listing") : "Continue"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

const inputBase =
  "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-base text-ink outline-none transition-colors placeholder:text-faint focus:border-brand sm:text-sm";
const inputClass = `mt-2 ${inputBase}`;

function StepTitle({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-lg font-bold tracking-[-0.015em] text-ink">{title}</h2>
      <p className="mt-0.5 text-sm text-muted">{description}</p>
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  type = "text",
  required = false,
  ...inputProps
}: {
  label: string;
  name: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
} & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "min" | "step" | "inputMode" | "pattern" | "maxLength" | "autoComplete"
>) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        {...inputProps}
        className={inputClass}
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  optionLabels,
  required = false,
}: {
  label: string;
  name: string;
  options: string[];
  optionLabels?: Record<string, string>;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>

      <select
        id={name}
        name={name}
        defaultValue=""
        required={required}
        className={inputClass}
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>

        {options.map((option) => (
          <option key={option} value={option}>
            {optionLabels?.[option] ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextAreaField({
  label,
  name,
  placeholder,
  required = false,
}: {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>

      <textarea
        id={name}
        name={name}
        rows={5}
        placeholder={placeholder}
        required={required}
        className="mt-2 w-full resize-none rounded-xl border border-line bg-background px-3.5 py-3 text-base leading-6 text-ink outline-none transition-colors placeholder:text-faint focus:border-brand sm:text-sm"
      />
    </div>
  );
}
