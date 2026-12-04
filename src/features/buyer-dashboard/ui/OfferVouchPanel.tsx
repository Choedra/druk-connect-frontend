"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Search, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/src/features/auth/store/authStore";
import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";
import { VoucherTermsNotice } from "@/src/features/legal/VoucherTermsNotice";
import { offerVouch, searchListersToVouch, type ListerToVouch } from "../api/offerVouch";

const primaryButton =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-linear-to-r from-saffron to-ember px-4 text-sm font-bold text-ink shadow-[0_10px_24px_-12px_rgba(255,122,26,0.85)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 motion-reduce:transition-none sm:h-10";
const secondaryButton =
  "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full border border-line bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50 sm:h-10";

export function OfferVouchPanel() {
  const buyerId = useAuthStore((state) => state.user?.id);
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ListerToVouch | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const listers = useQuery({
    queryKey: ["buyer-vouch-listers", buyerId, query],
    queryFn: ({ signal }) => searchListersToVouch(query, signal),
    enabled: !!buyerId && query.length >= 2,
    staleTime: 0,
  });
  const give = useMutation({
    mutationFn: offerVouch,
    onSuccess: () => {
      setSelected(null);
      setConfirmed(false);
      for (const key of [
        "buyer-vouch-listers",
        "given-vouches",
        "incoming-vouch-requests",
        "lister-vouches",
        "vouch-count",
        "buyer-dashboard",
        "lister-dashboard",
      ]) {
        void client.invalidateQueries({ queryKey: [key] });
      }
    },
  });

  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-7">
      <div className="flex items-start gap-3.5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink sm:text-xl">Vouch for a lister</h2>
          <p className="mt-0.5 text-sm leading-6 text-muted">
            Know someone who lists here? Your vouch helps them get started. Listers need at least two.
          </p>
        </div>
      </div>

      <label className="relative mt-5 block">
        <span className="sr-only">Find a lister to vouch for</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint" aria-hidden="true" />
        <input
          type="search"
          maxLength={100}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setSelected(null);
            setConfirmed(false);
            give.reset();
          }}
          placeholder="Search by name or email"
          className="h-12 w-full rounded-2xl border border-line bg-white pl-11 pr-4 text-base text-ink outline-none transition placeholder:text-faint hover:border-line-strong focus:border-accent focus:ring-[3.5px] focus:ring-accent/15"
        />
      </label>
      {search.trim().length === 1 && <p className="mt-2 text-xs text-muted">Type at least two characters.</p>}

      {give.isSuccess && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-2xl bg-pine-soft px-4 py-3 text-sm font-semibold text-pine">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          {give.data.message} {give.data.listerName}
        </p>
      )}
      {give.isError && (
        <p role="alert" className="mt-4 rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm text-danger">
          {give.error.message}
        </p>
      )}

      {query.length >= 2 && search.trim() === query && (
        <div className="mt-4">
          {listers.isPending && (
            <p role="status" className="text-sm text-muted">
              Finding listers…
            </p>
          )}
          {listers.isError && (
            <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm text-danger">
              <p>{listers.error.message}</p>
              <button type="button" className="mt-1 font-bold underline" onClick={() => void listers.refetch()}>
                Try again
              </button>
            </div>
          )}

          {!!listers.data?.length && (
            <ul className="flex flex-col gap-3">
              {listers.data.map((lister) => (
                <li key={lister.userId} className="rounded-2xl border border-line bg-cream/60 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProfileAvatar name={lister.name} imageUrl={lister.profileImageUrl} className="h-12 w-12 text-sm" />
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-ink">{lister.name}</h3>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {[lister.location, lister.email].filter(Boolean).join(" · ") || "Community lister"}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-pine">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {lister.activeVouches} {lister.activeVouches === 1 ? "vouch" : "vouches"}
                        </p>
                      </div>
                    </div>

                    {lister.alreadyVouched ? (
                      <span className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-pine-soft px-4 text-sm font-bold text-pine">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Already vouched
                      </span>
                    ) : (
                      selected?.userId !== lister.userId && (
                        <button
                          type="button"
                          className={primaryButton}
                          disabled={give.isPending}
                          onClick={() => {
                            setSelected(lister);
                            setConfirmed(false);
                            give.reset();
                          }}
                        >
                          Vouch for {lister.name.split(" ")[0]}
                        </button>
                      )
                    )}
                  </div>

                  {selected?.userId === lister.userId && !lister.alreadyVouched && (
                    <form
                      className="mt-4 space-y-4 rounded-2xl border border-accent-line bg-white p-3.5 sm:p-4"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (confirmed) give.mutate(lister.userId);
                      }}
                    >
                      <p className="font-bold text-ink">Vouch for {lister.name}?</p>
                      {lister.requestPending && (
                        <p className="text-xs text-muted">This will also accept their pending vouch request.</p>
                      )}
                      <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink">
                        <input
                          type="checkbox"
                          checked={confirmed}
                          onChange={(event) => setConfirmed(event.target.checked)}
                          className="mt-1 h-4.5 w-4.5 shrink-0 accent-accent"
                          required
                        />
                        <span>I know this lister personally and want to vouch for them.</span>
                      </label>
                      <VoucherTermsNotice action="giving a vouch" />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={give.isPending}
                          className={`${secondaryButton} flex-1 sm:flex-none`}
                          onClick={() => {
                            setSelected(null);
                            setConfirmed(false);
                          }}
                        >
                          Cancel
                        </button>
                        <button type="submit" disabled={!confirmed || give.isPending} className={`${primaryButton} flex-1 sm:flex-none`}>
                          {give.isPending ? "Adding your vouch…" : "Confirm vouch"}
                        </button>
                      </div>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}

          {listers.isSuccess && listers.data.length === 0 && (
            <p className="rounded-2xl border-2 border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              No listers found. Try another name or email.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
