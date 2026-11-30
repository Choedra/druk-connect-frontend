"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { Listing } from "../types/listing";
import type { UpdateListingData } from "../api/updateListing";
import { AvailabilityDaysField } from "./AvailabilityDaysField";
import { availabilityDays } from "../utils/availability";

type Props = { listing: Listing; isUpdating: boolean; error?: string; onClose: () => void; onSubmit: (data: UpdateListingData) => void };
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

export function EditListingModal({ listing, isUpdating, error, onClose, onSubmit }: Props) {
  const [coverageSuburb, setCoverageSuburb] = useState(listing.coverageSuburb || "");
  const [pricingType, setPricingType] = useState(listing.pricingType);
  const [rateAmount, setRateAmount] = useState(listing.rateAmount?.toString() ?? "");
  const [availability, setAvailability] = useState(() => availabilityDays(listing.availability));
  const [retainedIds, setRetainedIds] = useState(() => listing.images.map(image => image.imageId));
  const [uploads, setUploads] = useState<File[]>([]);
  const [validationError, setValidationError] = useState("");

  function addImages(files: File[], replaceId?: string) {
    if (files.some(file => !allowedTypes.includes(file.type))) { setValidationError("Only JPEG, PNG and WEBP images are allowed."); return; }
    const keep = replaceId ? retainedIds.filter(id => id !== replaceId) : retainedIds;
    if (keep.length + uploads.length + files.length > 5) { setValidationError("A listing can contain at most 5 images. Remove an image before adding another."); return; }
    setRetainedIds(keep); setUploads(current => [...current, ...files]); setValidationError("");
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setValidationError("");
    if (!availability.length) { setValidationError("Select at least one available day."); return; }
    if (pricingType === "PAID" && (!Number.isFinite(Number(rateAmount)) || Number(rateAmount) <= 0)) { setValidationError("Enter a rate amount greater than zero for a paid listing."); return; }
    if (retainedIds.length + uploads.length < 1 || retainedIds.length + uploads.length > 5) { setValidationError("Keep between 1 and 5 listing images."); return; }
    onSubmit({ coverageSuburb: coverageSuburb.trim(), pricingType, rateAmount: pricingType === "FREE" ? null : Number(rateAmount), availability: availability.join(","), retainedImageIds: retainedIds, images: uploads });
  }
  const fieldBase = "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-base text-ink outline-none focus:border-brand sm:text-sm";
  const field = `mt-2 ${fieldBase}`;
  const imageCount = retainedIds.length + uploads.length;

  // Phones: a sheet that slides up from the bottom with Save always visible.
  // Larger screens: a centred dialog.
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 max-sm:animate-fade sm:items-center sm:p-4" onMouseDown={event => { if (event.target === event.currentTarget && !isUpdating) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="edit-listing-title" className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl max-sm:animate-sheet sm:max-h-[90vh] sm:rounded-2xl">
      <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-xs font-semibold text-muted">Edit listing</p><h2 id="edit-listing-title" className="mt-0.5 truncate text-lg font-bold tracking-[-0.015em] text-ink">{listing.listingTitle}</h2></div>
        <button type="button" onClick={onClose} disabled={isUpdating} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-background hover:text-ink"><X className="h-5 w-5" aria-hidden="true" /></button>
      </header>
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        {/* A <fieldset> won't act as a scroll container in some browsers, so a div scrolls instead. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <fieldset disabled={isUpdating} className="min-w-0 space-y-7 px-5 py-5 sm:px-6">
          <div>
            <p className="text-sm font-semibold text-ink">Pricing</p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Pricing">
              {(["PAID", "FREE"] as const).map(value => <label key={value} className="flex h-11 cursor-pointer items-center justify-center rounded-full border border-line bg-background text-sm font-semibold text-muted transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-tint has-[:checked]:text-brand has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
                <input type="radio" name="edit-pricing" value={value} checked={pricingType === value} onChange={() => setPricingType(value)} className="sr-only" />{value === "PAID" ? "Paid" : "Free"}
              </label>)}
            </div>
          </div>
          {pricingType === "PAID" && <div><label htmlFor="edit-rate" className="text-sm font-semibold text-ink">Rate ({listing.currencyCode})</label><div className="relative mt-2"><span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">$</span><input id="edit-rate" type="number" inputMode="decimal" min="0.01" max="99999999.99" step="0.01" required value={rateAmount} onChange={event => setRateAmount(event.target.value)} className={`${fieldBase} pl-7`} /></div></div>}
          <div><label htmlFor="edit-coverage" className="text-sm font-semibold text-ink">Areas you cover <span className="font-normal text-muted">(optional)</span></label><input id="edit-coverage" value={coverageSuburb} maxLength={500} placeholder="e.g. Sydney, Parramatta, Blacktown" onChange={event => setCoverageSuburb(event.target.value)} className={field} /><p className="mt-2 text-xs text-muted">Suburbs, cities or states where you provide this service.</p></div>
          <AvailabilityDaysField value={availability} onChange={setAvailability} />
          <div>
            <div className="flex items-baseline justify-between gap-3"><h3 className="text-sm font-semibold text-ink">Photos</h3><p className="text-xs text-muted">{imageCount} of 5</p></div>
            <p className="mt-1 text-xs text-muted">Keep 1–5 photos. Changes are saved when you tap Save changes.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {listing.images.map(image => { const kept = retainedIds.includes(image.imageId); return <div key={image.imageId} className={`overflow-hidden rounded-xl border border-line ${kept ? "" : "opacity-40"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.imageUrl.startsWith("http") ? image.imageUrl : `${process.env.NEXT_PUBLIC_BACKEND_URL}${image.imageUrl}`} alt="Current listing photo" className="aspect-square w-full object-cover" />
                <div className="flex divide-x divide-line border-t border-line text-xs font-semibold">
                  <button type="button" className={`flex-1 py-2 ${kept ? "text-danger" : "text-brand"}`} onClick={() => setRetainedIds(ids => ids.includes(image.imageId) ? ids.filter(id => id !== image.imageId) : [...ids, image.imageId])}>{kept ? "Remove" : "Keep"}</button>
                  {kept && <label className="flex-1 cursor-pointer py-2 text-center text-brand">Replace<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => { addImages(Array.from(event.target.files ?? []), image.imageId); event.target.value = ""; }} /></label>}
                </div>
              </div>; })}
              {uploads.map((file, index) => <div key={`${index}-${file.name}`} className="overflow-hidden rounded-xl border border-brand">
                <UploadPreview file={file} />
                <button type="button" className="w-full border-t border-line py-2 text-xs font-semibold text-danger" onClick={() => setUploads(files => files.filter((_, item) => item !== index))}>Remove new</button>
              </div>)}
              {imageCount < 5 && <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line-strong bg-background text-xs font-semibold text-muted transition-colors hover:border-brand hover:text-brand">
                <ImagePlus className="h-5 w-5" aria-hidden="true" />Add photo
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={event => { addImages(Array.from(event.target.files ?? [])); event.target.value = ""; }} className="sr-only" />
              </label>}
            </div>
          </div>
        </fieldset>
        </div>
        {(validationError || error) && <p role="alert" className="mx-5 mt-3 shrink-0 rounded-xl bg-danger-tint p-3 text-sm text-danger sm:mx-6">{validationError || error}</p>}
        <footer className="flex shrink-0 items-center gap-3 border-t border-line bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:justify-end sm:px-6 sm:pb-4"><button type="button" onClick={onClose} disabled={isUpdating} className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink">Cancel</button><button type="submit" disabled={isUpdating} className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-brand px-6 text-sm font-semibold text-white disabled:opacity-50 sm:flex-none">{isUpdating ? "Saving…" : "Save changes"}</button></footer>
      </form>
    </div>
  </div>;
}
function UploadPreview({ file }: { file: File }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => { const objectUrl = URL.createObjectURL(file); if (image.current) image.current.src = objectUrl; return () => URL.revokeObjectURL(objectUrl); }, [file]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={image} alt="New listing photo preview" className="aspect-square w-full object-cover" />;
}
