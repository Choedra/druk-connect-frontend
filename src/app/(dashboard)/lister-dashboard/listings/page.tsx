"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search, Store } from "lucide-react";

import { useMyListings } from "@/src/features/listing/hooks/useMyListings";
import type { Listing } from "@/src/features/listing/types/listing";
import { useDeleteListing } from "@/src/features/listing/hooks/useDeleteListing";
import { useUpdateListing } from "@/src/features/listing/hooks/useUpdateListing";
import { EditListingModal } from "@/src/features/listing/ui/EditListingModal";
import { ListerListingRow } from "@/src/features/listing/ui/ListerListingRow";
import { PageHeader, buttonPrimary } from "@/src/shared/dashboard/PageHeader";
import { showSuccess } from "@/src/shared/ui/toast";

const STATUS_OPTIONS = ["All", "Active", "Draft", "Paused"];

export default function ListingsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [deletingListingId, setDeletingListingId] = useState<string | null>(
    null,
  );
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  const updateListingMutation = useUpdateListing();

  const { data, isLoading, isError } = useMyListings();

  const deleteListingMutation = useDeleteListing();

  const listings = data?.listings ?? [];

  const filteredListings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return listings.filter((listing) => {
      const matchesSearch =
        !normalizedSearch ||
        listing.listingTitle.toLowerCase().includes(normalizedSearch) ||
        listing.listingCategory.toLowerCase().includes(normalizedSearch) ||
        listing.suburb.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        status === "All" ||
        listing.status.toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [listings, search, status]);

  function handleDelete(listing: Listing) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${listing.listingTitle}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingListingId(listing.id);

    deleteListingMutation.mutate(listing.id, {
      onSuccess: () => showSuccess("Listing deleted."),
      onSettled: () => {
        setDeletingListingId(null);
      },
    });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <PageHeader
        title="My listings"
        description="Edit, view or remove the services you offer."
        actions={
          <Link href="/lister-dashboard/listings/new" className={buttonPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create listing
          </Link>
        }
      />

      {/* Toolbar */}
      <section className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-md">
          <span className="sr-only">Search your listings</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your listings..."
            className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-base text-ink outline-none transition-colors placeholder:text-faint focus:border-brand sm:text-sm"
          />
        </label>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Filter by status">
            {STATUS_OPTIONS.map((option) => {
              const active = status === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatus(option)}
                  className={`h-9 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                    active ? "bg-ink text-white" : "text-muted hover:bg-white hover:text-ink"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {!isLoading && (
            <p className="shrink-0 text-xs text-muted lg:hidden" aria-live="polite">
              {filteredListings.length} {filteredListings.length === 1 ? "listing" : "listings"}
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      {isLoading ? (
        <ListingsLoading />
      ) : isError ? (
        <ErrorState />
      ) : filteredListings.length > 0 ? (
        <ListingsTable
          listings={filteredListings}
          deletingListingId={deletingListingId}
          onDelete={handleDelete}
          onEdit={listing => { updateListingMutation.reset(); setEditingListing(listing); }}
        />
      ) : (
        <EmptyState search={search} hasListings={listings.length > 0} />
      )}

      {editingListing && (
        <EditListingModal
          key={editingListing.id}
          listing={editingListing}
          error={updateListingMutation.error?.message}
          isUpdating={updateListingMutation.isPending}
          onClose={() => {
            if (!updateListingMutation.isPending) {
              setEditingListing(null);
            }
          }}
          onSubmit={(data) => {
            updateListingMutation.mutate(
              {
                listingId: editingListing.id,
                data,
              },
              {
                onSuccess: () => {
                  setEditingListing(null);
                  showSuccess("Listing updated.");
                },
              },
            );
          }}
        />
      )}
    </div>
  );
}

function ListingsTable({
  listings,
  deletingListingId,
  onDelete,
  onEdit,
}: {
  listings: Listing[];
  deletingListingId: string | null;
  onDelete: (listing: Listing) => void;
  onEdit: (listing: Listing) => void;
}) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {listings.map((listing) => (
        <li key={listing.id}>
          <ListerListingRow
            listing={listing}
            onEdit={onEdit}
            onDelete={onDelete}
            isDeleting={deletingListingId === listing.id}
          />
        </li>
      ))}
    </ul>
  );
}

function ListingsLoading() {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white" aria-busy="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className={`animate-pulse px-5 py-5 ${
            index !== 2 ? "border-b border-line" : ""
          }`}
        >
          <div className="flex gap-4">
            <div className="h-16 w-16 shrink-0 rounded-xl bg-background sm:h-20 sm:w-20" />

            <div className="flex-1 space-y-3">
              <div className="h-3 w-24 rounded bg-background" />
              <div className="h-5 w-48 rounded bg-background" />
              <div className="h-3 w-28 rounded bg-background" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorState() {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-danger-tint text-danger">
        <Store className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-lg font-bold tracking-[-0.015em] text-ink">
        Unable to load listings
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        Something went wrong while loading your listings. Please try again.
      </p>
    </div>
  );
}

function EmptyState({
  search,
  hasListings,
}: {
  search: string;
  hasListings: boolean;
}) {
  const hasFilters = Boolean(search.trim());

  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-brand-tint text-brand">
        <Store className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-lg font-bold tracking-[-0.015em] text-ink">
        {hasFilters
          ? "No listings found"
          : hasListings
            ? "No matching listings"
            : "You have no listings yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {hasFilters
          ? "Try changing your search or status filter."
          : hasListings
            ? "Try changing your status filter to find your listings."
            : "Create your first listing and start offering your services to the community."}
      </p>

      {!hasFilters && !hasListings && (
        <Link
          href="/lister-dashboard/listings/new"
          className={`${buttonPrimary} mt-6`}
        >
          <Plus className="h-4 w-4" />
          Create listing
        </Link>
      )}
    </div>
  );
}
