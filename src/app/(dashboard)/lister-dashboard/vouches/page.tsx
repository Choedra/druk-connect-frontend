"use client";

import { VouchAppealForm } from "@/src/features/auth/VouchAppealForm";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Mail, Phone, Search, ShieldCheck, Star, X } from "lucide-react";
import { PageHeader, SectionHeader } from "@/src/shared/dashboard/PageHeader";
import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";
import { useAuthStore } from "@/src/features/auth/store/authStore";
import { getListerDashboard } from "@/src/features/lister-dashboard/api/getListerDashboard";
import { createVouchRequest, getReceivedVouches, getSentVouchRequests, getVoucherProfile, searchVouchCandidates, type VouchPage } from "@/src/features/vouches/api/listerVouches";

const action = "inline-flex min-h-10 items-center justify-center rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50";
const panel = "rounded-2xl border border-line bg-white p-5 sm:p-6";
const list = "overflow-hidden rounded-2xl border border-line bg-white";
function date(value: string) {
  return new Intl.DateTimeFormat("en-AU", { dateStyle: "medium" }).format(new Date(value));
}
function ErrorNotice({ error, retry }: { error: Error | null; retry?: () => void }) {
  if (!error) return null;
  return <div role="alert" className="my-4 rounded-xl border border-danger/20 bg-danger-tint p-4 text-sm text-danger"><p>{error.message}</p>{retry && <button type="button" className="mt-2 underline" onClick={retry}>Try again</button>}</div>;
}

export default function VouchesPage() {
  const userId = useAuthStore(state => state.user?.id);
  return <div className="space-y-6 sm:space-y-8">
    <PageHeader title="Vouches" description="See who vouches for you and ask people you know." />
    {userId && <VouchAppealForm compact />}
    {userId && <ListerVouches key={userId} userId={userId} />}
  </div>;
}

function ListerVouches({ userId }: { userId: string }) {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("You know me in the community. Would you please vouch for my account?");
  const [receivedPage, setReceivedPage] = useState(0);
  const [requestsPage, setRequestsPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const summary = useQuery({ queryKey: ["lister-vouches", userId, "summary"], queryFn: getListerDashboard, refetchInterval: 30000 });
  const received = useQuery({ queryKey: ["lister-vouches", userId, "received", receivedPage], queryFn: () => getReceivedVouches(receivedPage), refetchInterval: 30000 });
  const requests = useQuery({ queryKey: ["lister-vouches", userId, "requests", requestsPage], queryFn: () => getSentVouchRequests(requestsPage), refetchInterval: 30000 });
  const members = useQuery({ queryKey: ["lister-vouches", userId, "search", query], queryFn: ({ signal }) => searchVouchCandidates(query, signal), enabled: query.length >= 2, staleTime: 0 });
  const send = useMutation({
    mutationFn: (targetUserId: string) => createVouchRequest(targetUserId, message.trim()),
    onSuccess: () => {
      setRequestsPage(0);
      void client.invalidateQueries({ queryKey: ["lister-vouches", userId] });
    },
  });
  const stats = summary.data;
  return <>
    <section aria-label="Community reputation">
      <ErrorNotice error={summary.error} retry={() => void summary.refetch()} />
      {summary.isPending && <p role="status" className="text-sm text-muted">Loading your reputation…</p>}
      {stats && <div className="flex items-center gap-4 rounded-2xl bg-panel p-5 text-panel-fg sm:p-6">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/10"><ShieldCheck className="h-6 w-6" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold leading-6">{stats.activeVouchCount} {stats.activeVouchCount === 1 ? "member vouches" : "members vouch"} for you</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-panel-muted">
            {stats.averageRating == null
              ? "No reviews yet"
              : <><Star className="h-3.5 w-3.5 fill-current text-[#f5a524]" aria-hidden="true" /><span>{stats.averageRating.toFixed(1)} from {stats.approvedReviewCount} {stats.approvedReviewCount === 1 ? "review" : "reviews"}</span></>}
          </p>
        </div>
      </div>}
    </section>

    <section className={panel}>
      <h2 className="text-lg font-bold tracking-[-0.015em] text-ink sm:text-xl">Ask someone to vouch for you</h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">Two vouches is the minimum, not a limit. Search by name or shared email.</p>
      <label className="relative mt-4 block max-w-2xl"><span className="sr-only">Search community members</span><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden="true" /><input type="search" value={search} maxLength={100} onChange={event => { setSearch(event.target.value); send.reset(); }} placeholder="Search by name or shared email…" className="h-11 w-full rounded-full border border-line bg-background pl-10 pr-4 text-sm text-ink outline-none focus:border-brand" /></label>
      {search.trim().length === 1 && <p className="mt-2 text-xs text-muted">Enter at least two characters.</p>}
      {query.length >= 2 && search.trim() === query && <div className="mt-5 max-w-2xl">
        <label className="block text-sm font-medium text-ink">Your message<textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={500} rows={3} className="mt-2 w-full rounded-xl border border-line bg-background p-3 text-sm outline-none focus:border-brand" /></label>
        {members.isPending && <p role="status" className="py-5 text-sm text-muted">Searching members…</p>}
        <ErrorNotice error={members.error} retry={() => void members.refetch()} />
        <ErrorNotice error={send.error} />
        {send.isSuccess && <p role="status" className="mt-4 text-sm text-jade">Your vouch request was sent.</p>}
        {members.data?.map(member => <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4 last:border-0">
          <div className="flex min-w-0 items-center gap-3"><ProfileAvatar name={member.name} imageUrl={member.profileImageUrl} className="h-10 w-10 text-sm" /><div className="min-w-0"><p className="font-semibold text-ink">{member.name}</p><p className="mt-1 break-all text-xs text-muted">{[member.location, member.email].filter(Boolean).join(" · ") || "Community member · Email private"}</p></div></div>
          <button type="button" className={action} disabled={send.isPending || member.withdrawnBefore || member.alreadyVouched || member.requestPending || !message.trim() || (send.isSuccess && send.variables === member.userId)} onClick={() => send.mutate(member.userId)}>{member.withdrawnBefore ? "Previously withdrawn" : member.alreadyVouched ? "Already vouched" : member.requestPending || (send.isSuccess && send.variables === member.userId) ? "Requested" : send.isPending && send.variables === member.userId ? "Sending…" : "Ask to vouch"}</button>
        </div>)}
        {members.isSuccess && members.data.length === 0 && <p className="py-6 text-sm text-muted">No members found. Try another name or shared email.</p>}
      </div>}
    </section>

    <section><SectionHeader title="Your vouches" description="Members who currently vouch for you." />
      <ErrorNotice error={received.error} retry={() => void received.refetch()} />
      <div className={list}>
        {received.isPending && <p role="status" className="p-5 text-sm text-muted">Loading your vouches…</p>}
        {received.data?.items.map(vouch => <article key={vouch.vouchId} className="border-b border-line p-4 last:border-0 sm:p-5"><div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><ProfileAvatar name={vouch.member.name} imageUrl={vouch.member.profileImageUrl} className="h-11 w-11 shrink-0 text-sm" /><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-ink">{vouch.member.name}</h3><p className="mt-0.5 truncate text-xs text-muted">{[vouch.member.location, `Vouched ${date(vouch.vouchedAt)}`].filter(Boolean).join(" · ")}</p></div></div><button type="button" className={`${action} shrink-0`} aria-expanded={selected === vouch.member.userId} onClick={() => setSelected(selected === vouch.member.userId ? null : vouch.member.userId)}>{selected === vouch.member.userId ? "Hide" : "Profile"}</button></div>
          {selected === vouch.member.userId && <VoucherDetails userId={userId} memberId={vouch.member.userId} onClose={() => setSelected(null)} />}
        </article>)}
        {received.data?.items.length === 0 && <p className="p-6 text-center text-sm text-muted">No active vouches yet. Accepted vouches will appear here.</p>}
      </div>
      {received.data && <Pagination data={received.data} onPage={page => { setSelected(null); setReceivedPage(page); }} />}
    </section>

    <section><SectionHeader title="Requests you've sent" />
      <ErrorNotice error={requests.error} retry={() => void requests.refetch()} />
      <div className={list}>
        {requests.isPending && <p role="status" className="p-5 text-sm text-muted">Loading your requests…</p>}
        {requests.data?.items.map(request => <div key={request.requestId} className="flex items-center justify-between gap-3 border-b border-line p-4 last:border-0 sm:p-5"><div className="flex min-w-0 items-center gap-3"><ProfileAvatar name={request.memberName} imageUrl={request.profileImageUrl} className="h-10 w-10 shrink-0 text-sm" /><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{request.memberName}</p><p className="mt-0.5 text-xs text-muted">{request.status === "ACCEPTED" ? "Vouched" : "Requested"} {date(request.respondedAt || request.requestedAt)}</p></div></div><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${request.status === "ACCEPTED" ? "bg-jade-tint text-jade" : request.status === "DECLINED" ? "bg-danger-tint text-danger" : "bg-background text-muted"}`}>{request.status.toLowerCase()}</span></div>)}
        {requests.data?.items.length === 0 && <p className="p-6 text-center text-sm text-muted">No requests yet. Search above to ask someone you know.</p>}
      </div>
      {requests.data && <Pagination data={requests.data} onPage={setRequestsPage} />}
    </section>

    <HowVouchesWork />
  </>;
}

function VoucherDetails({ userId, memberId, onClose }: { userId: string; memberId: string; onClose: () => void }) {
  const profile = useQuery({ queryKey: ["lister-vouches", userId, "profile", memberId], queryFn: () => getVoucherProfile(memberId), staleTime: 0, gcTime: 0, refetchOnMount: "always", refetchInterval: 15000 });
  return <section aria-label="Member profile" className="mt-4 rounded-xl border border-line bg-background p-5">
    <div className="flex justify-between gap-4"><h4 className="font-semibold text-ink">Member profile</h4><button type="button" aria-label="Close member profile" onClick={onClose}><X className="h-4 w-4" /></button></div>
    {profile.isFetching && <p role="status" className="mt-3 text-sm text-muted">Checking current profile visibility…</p>}
    <ErrorNotice error={profile.error} retry={() => void profile.refetch()} />
    {profile.data && !profile.isFetching && !profile.isError && <div className="mt-4 space-y-4">
      <div className="flex items-center gap-3"><ProfileAvatar name={profile.data.name} imageUrl={profile.data.profileImageUrl} className="h-12 w-12" /><div><p className="font-semibold text-ink">{profile.data.name}</p>{profile.data.location && <p className="mt-1 text-sm text-muted">{profile.data.location}</p>}</div></div>
      {profile.data.bio && <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">{profile.data.bio}</p>}
      <div className="flex items-center gap-3 text-sm"><Mail className="h-4 w-4 shrink-0 text-muted" />{profile.data.email ? <a href={`mailto:${profile.data.email}`} className="break-all text-brand underline">{profile.data.email}</a> : <span className="text-muted">Email private</span>}</div>
      <div className="flex items-center gap-3 text-sm"><Phone className="h-4 w-4 shrink-0 text-muted" />{profile.data.phoneNumber ? <a href={`tel:${profile.data.phoneNumber}`} className="break-all text-brand underline">{profile.data.phoneNumber}</a> : <span className="text-muted">Phone number private</span>}</div>
      <p className="border-t border-line pt-3 text-xs leading-5 text-muted">Members control their contact visibility in Settings. Private details are not shared.</p>
    </div>}
  </section>;
}

function Pagination({ data, onPage }: { data: VouchPage<unknown>; onPage: (page: number) => void }) {
  if (data.totalPages <= 1) return null;
  return <nav aria-label="Results pages" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted"><span>Page {data.currentPage + 1} of {data.totalPages} · {data.totalElements} total</span><div className="flex gap-2"><button type="button" className={action} disabled={!data.hasPrevious} onClick={() => onPage(data.currentPage - 1)}>Previous</button><button type="button" className={action} disabled={!data.hasNext} onClick={() => onPage(data.currentPage + 1)}>Next</button></div></nav>;
}
function HowVouchesWork() {
  return (
    <details className="group rounded-2xl border border-line bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 text-sm font-semibold text-ink sm:p-6 [&::-webkit-details-marker]:hidden">
        How vouches work
        <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-line px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
        <p className="max-w-2xl text-sm leading-6 text-muted">
          A vouch is a recommendation from another member of the Bhutanese
          community. It helps people feel more confident when choosing your
          services.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <VouchStep
            number="01"
            title="Build connections"
            description="Connect with people in the community through your services and interactions."
          />
          <VouchStep
            number="02"
            title="Ask for a vouch"
            description="Find someone who knows you and send them a request from your dashboard."
          />
          <VouchStep
            number="03"
            title="Grow your reputation"
            description="Accepted vouches become part of your public reputation on Bhutanese Marketplace."
          />
        </div>
      </div>
    </details>
  );
}

function VouchStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <span className="text-xs font-semibold tracking-[0.1em] text-brand">
        {number}
      </span>

      <h3 className="mt-2 text-sm font-semibold text-ink">{title}</h3>

      <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
