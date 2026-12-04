"use client";

import { serviceLocation, whatsAppEnquiryUrl } from "@/src/features/listing/utils/serviceContact";
import { ProfileAvatar } from "@/src/features/profile/ProfileAvatar";

import { formatAvailabilityDays } from "../../listing/utils/availability";

import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  Clock3,
  Eye,
  Flag,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getReviewEligibility,
  getReviewInvitation,
  recordReviewContact,
} from "../../reviews/api/reviewRequests";
import { useAuthStore } from "../../auth/store/authStore";

import type {
  ListingDetails,
  ListingImage,
  ListingReview,
} from "../../listing/types/listing";
import { ReviewForm } from "../../reviews/ui/ReviewForm";
import { useReportScam } from "../../listing/hooks/useReportScam";
import ReportScamModal from "./ReportScamModal";
import { formatListingPrice } from "../../listing/ui/ListerListingRow";
import { getCategoryMeta } from "../../listing/constants/categories";

type ServiceDetailProps = {
  listing: ListingDetails;
  reviewRequestId?: string;
  autoReview?: boolean;
  contactReturn?: boolean;
};

const whatsAppButton =
  "items-center justify-center gap-2 rounded-full bg-linear-to-r from-saffron to-ember text-[15px] font-bold text-ink shadow-[0_10px_24px_-10px_rgba(255,122,26,0.8)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.97] motion-reduce:transition-none";

const card = "rounded-3xl border border-line bg-white p-5 sm:p-7";
const noticeClass = "mt-4 rounded-2xl border border-accent-line bg-accent-tint px-4 py-3 text-sm leading-6 text-accent-dark";
const errorClass = "mt-4 rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm leading-6 text-danger";

export function BuyerServiceDetail({
  listing,
  reviewRequestId,
  autoReview = false,
  contactReturn = false,
}: ServiceDetailProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [showReviewPrompt, setShowReviewPrompt] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const router = useRouter();
  const client = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const [reviewError, setReviewError] = useState("");
  const [reviewNotice, setReviewNotice] = useState("");
  const [invitationDismissed, setInvitationDismissed] = useState(false);
  const waitingForReturn = useRef(false);
  const contactRecorded = useRef<ReturnType<typeof recordReviewContact> | null>(
    null,
  );
  const reportScamMutation = useReportScam();

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportError, setReportError] = useState("");
  const [reportNotice, setReportNotice] = useState("");
  const eligibility = useQuery({
    queryKey: ["review-eligibility", listing.id, userId],
    queryFn: () => getReviewEligibility(listing.id),
    enabled: Boolean(userId),
    retry: false,
  });
  const invitation = useQuery({
    queryKey: ["review-invitation", reviewRequestId, userId],
    queryFn: () => getReviewInvitation(reviewRequestId!),
    enabled: Boolean(reviewRequestId && userId),
    retry: false,
  });
  const validInvitation =
    invitation.data?.listingId === listing.id &&
    invitation.data?.buyerUserId === userId;
  const invitationReview =
    autoReview && (!reviewRequestId || validInvitation) && !invitationDismissed;
  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState !== "visible" || !waitingForReturn.current)
        return;
      waitingForReturn.current = false;
      void (contactRecorded.current || Promise.resolve(null))
        .then(() => getReviewEligibility(listing.id))
        .then((result) => {
          void client.invalidateQueries({
            queryKey: ["review-eligibility", listing.id, userId],
          });
          if (result.canReview) setShowReviewPrompt(true);
          else setReviewNotice(result.message);
        })
        .catch((error) => setReviewError(error.message));
    };
    window.addEventListener("focus", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [listing.id, userId, client]);

  const images = listing.images
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const handleWhatsAppContacted = () => {
    setReviewError("");
    waitingForReturn.current = true;
    contactRecorded.current = recordReviewContact(listing.id);
    void contactRecorded.current
      .then(() =>
        client.invalidateQueries({
          queryKey: ["review-eligibility", listing.id, userId],
        }),
      )
      .catch((error) => {
        waitingForReturn.current = false;
        setReviewError(error.message);
      });
  };

  // Opens the pre-filled enquiry and records the contact so a review can be offered.
  const handleWhatsApp = () => {
    if (!listing.lister.whatsappLink) return;
    window.open(whatsAppEnquiryUrl(listing, window.location.origin)!, "_blank", "noopener,noreferrer");
    handleWhatsAppContacted();
  };

  const handleReviewPromptYes = () => {
    setShowReviewPrompt(false);
    setShowReviewModal(true);
    setInvitationDismissed(true);
  };

  const handleReviewPromptClose = () => {
    setShowReviewPrompt(false);
    setInvitationDismissed(true);
  };

  const handleReviewModalClose = () => {
    setShowReviewModal(false);
    setInvitationDismissed(true);
    if (reviewRequestId || contactReturn)
      router.replace(`/buyer-dashboard/services/${listing.id}`, {
        scroll: false,
      });
  };

  const handleReportClick = () => {
    setReportError("");
    setReportNotice("");
    setReportReason("");
    setReportDetails("");
    setShowReportModal(true);
  };

  const handleReportSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setReportError("");
    setReportNotice("");

    try {
      await reportScamMutation.mutateAsync({
        listingId: listing.id,
        reason: reportReason,
        details: reportDetails.trim(),
      });

      setShowReportModal(false);
      setReportNotice(
        "Your report has been submitted successfully. Thank you for helping keep the community safe.",
      );
    } catch (error) {
      setReportError(
        error instanceof Error
          ? error.message
          : "Failed to submit your report. Please try again.",
      );
    }
  };

  return (
    <>
      {/* The buyer dashboard layout provides <main>, padding, page width and the warm glow. */}
      <div className={listing.lister.whatsappLink ? "pb-24 lg:pb-16" : "lg:pb-16"}>
        <ServiceBreadcrumb listing={listing} />

        {reviewError && (
          <p role="alert" className={errorClass}>
            {reviewError}
          </p>
        )}
        {reviewNotice && (
          <p role="status" className={noticeClass}>
            {reviewNotice}
          </p>
        )}
        {invitation.error && (
          <p role="alert" className={errorClass}>
            {invitation.error.message} Sign in with the invited Buyer account.
          </p>
        )}
        {reviewRequestId && invitation.isPending && (
          <p role="status" className="mt-4 text-sm text-muted">
            Checking your review invitation…
          </p>
        )}
        {invitation.data && !validInvitation && (
          <p role="alert" className={errorClass}>
            This invitation is for a different service or account.
          </p>
        )}
        {eligibility.error && (
          <p role="alert" className={errorClass}>
            {eligibility.error.message}
          </p>
        )}
        {eligibility.data?.canReview && (
          <div className="mt-4 flex flex-col gap-3 rounded-3xl border border-accent-line bg-white p-4 shadow-[0_18px_40px_-28px_rgba(255,122,26,0.6)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
                <Star className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm leading-6 text-ink">
                <span className="font-bold">Used this service?</span> Share how it went to help the next person decide.
              </p>
            </div>
            <button
              type="button"
              className={`${whatsAppButton} flex h-11 shrink-0 px-5`}
              onClick={() => setShowReviewModal(true)}
            >
              Leave a review
            </button>
          </div>
        )}
        {reviewRequestId &&
          validInvitation &&
          eligibility.data &&
          !eligibility.data.canReview && (
            <p role="status" className={noticeClass}>
              {eligibility.data.message}
            </p>
          )}

        {reportError && (
          <p role="alert" className={errorClass}>
            {reportError}
          </p>
        )}

        {reportNotice && (
          <p role="status" className={noticeClass}>
            {reportNotice}
          </p>
        )}

        <div className="mt-5 grid items-start gap-6 sm:mt-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)] lg:gap-8">
          <div className="min-w-0">
            <ServiceGallery
              images={images}
              title={listing.listingTitle}
              category={listing.listingCategory}
              activeImage={activeImage}
              onImageChange={setActiveImage}
            />

            <ServiceHeader listing={listing} />

            {/* Phones: the lister sits right under the price, not at the bottom. */}
            <div className="mt-4 lg:hidden">
              <ProviderCard
                listing={listing}
                onContact={handleWhatsApp}
                onReport={handleReportClick}
              />
            </div>

            <AboutSection description={listing.description} />

            <ServiceDetailsSection listing={listing} />

            <AvailabilitySection listing={listing} />

            <ReviewsSection listing={listing} />
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="hidden lg:block">
              <ProviderCard
                listing={listing}
                onContact={handleWhatsApp}
                onReport={handleReportClick}
              />
            </div>

            <BookingNotice />
          </aside>
        </div>
      </div>

      {/* Phones: contact stays within reach, just above the bottom tab bar. */}
      {listing.lister.whatsappLink && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-cream/90 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-extrabold">{getPriceLabel(listing)}</p>
              <p className="truncate text-xs text-muted">{listing.lister.name}</p>
            </div>
            <button type="button" onClick={handleWhatsApp} className={`${whatsAppButton} inline-flex h-12 shrink-0 px-5`}>
              <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
              WhatsApp
            </button>
          </div>
        </div>
      )}

      {(showReviewPrompt || (contactReturn && !invitationDismissed)) &&
        eligibility.data?.canReview &&
        !showReviewModal && (
          <ReviewPrompt
            listingTitle={listing.listingTitle}
            onYes={handleReviewPromptYes}
            onClose={handleReviewPromptClose}
          />
        )}

      {(showReviewModal || invitationReview) && eligibility.data?.canReview && (
        <ReviewModal
          listing={listing}
          onClose={handleReviewModalClose}
          onSubmitted={() => {
            handleReviewModalClose();
            setReviewNotice(
              "Review submitted successfully and is awaiting admin approval.",
            );
            void client.invalidateQueries({
              queryKey: ["review-eligibility", listing.id, userId],
            });
            router.refresh();
          }}
        />
      )}

      {showReportModal && (
        <ReportScamModal
          reason={reportReason}
          details={reportDetails}
          error={reportError}
          isSubmitting={reportScamMutation.isPending}
          onReasonChange={setReportReason}
          onDetailsChange={setReportDetails}
          onSubmit={handleReportSubmit}
          onClose={() => {
            if (reportScamMutation.isPending) return;

            setShowReportModal(false);
            setReportError("");
          }}
        />
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Breadcrumb                                                                  */
/* -------------------------------------------------------------------------- */

function ServiceBreadcrumb({ listing }: { listing: ListingDetails }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-sm text-muted"
    >
      <Link
        href="/buyer-dashboard/services"
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 font-bold text-ink transition-colors hover:border-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Browse services
      </Link>

      <span aria-hidden="true">/</span>

      <Link
        href={`/buyer-dashboard/services?category=${encodeURIComponent(listing.listingCategory)}`}
        className="font-semibold transition-colors hover:text-accent-dark"
      >
        {listing.listingCategory}
      </Link>

      <span aria-hidden="true" className="hidden sm:inline">/</span>

      <span className="hidden max-w-60 truncate font-medium text-ink sm:inline">
        {listing.listingTitle}
      </span>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Service header                                                              */
/* -------------------------------------------------------------------------- */

function ServiceHeader({ listing }: { listing: ListingDetails }) {
  return (
    <section className={`mt-4 ${card}`}>
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full border border-accent-line bg-accent-tint px-3 py-1 text-xs font-bold text-accent-dark">
          {listing.listingCategory}
        </span>
        {listing.serviceType && (
          <span className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-bold text-muted">
            {listing.serviceType}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="max-w-2xl text-[1.85rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-balance sm:text-[2.5rem]">
          {listing.listingTitle}
        </h1>

        <PriceBlock listing={listing} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        {serviceLocation(listing) && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {serviceLocation(listing)}
          </span>
        )}

        {listing.averageRatingStar > 0 && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Star className="h-4 w-4 fill-[#f5a524] text-[#f5a524]" aria-hidden="true" />
            {listing.averageRatingStar.toFixed(1)}
            <span className="font-normal text-muted">
              ({listing.totalReviewer} {listing.totalReviewer === 1 ? "review" : "reviews"})
            </span>
          </span>
        )}

        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="h-4 w-4" aria-hidden="true" />
          Posted {formatDate(listing.createdAt)}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <Eye className="h-4 w-4" aria-hidden="true" />
          {listing.views} views
        </span>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

function AboutSection({ description }: { description: string }) {
  return (
    <section className={`mt-4 ${card}`}>
      <SectionHeading>About this service</SectionHeading>

      <p className="max-w-2xl whitespace-pre-line text-base leading-7 text-muted">{description}</p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Service details                                                             */
/* -------------------------------------------------------------------------- */

function ServiceDetailsSection({ listing }: { listing: ListingDetails }) {
  return (
    <section className={`mt-4 ${card}`}>
      <SectionHeading className="mb-1">Service details</SectionHeading>

      <div className="grid sm:grid-cols-2 sm:gap-x-10">
        <DetailRow label="Location" value={serviceLocation(listing) || "Not specified"} />
        <DetailRow label="Coverage suburb" value={listing.coverageSuburb || "Not specified"} />
        <DetailRow label="Service type" value={listing.serviceType} />
        <DetailRow label="Availability" value={formatAvailability(listing.availability)} />
        <DetailRow label="Pricing" value={getPriceLabel(listing)} />
      </div>

      {listing.dietaryOptions?.length > 0 && (
        <div className="mt-5">
          <span className="text-sm text-muted">Dietary options</span>

          <div className="mt-2 flex flex-wrap gap-2">
            {listing.dietaryOptions.map((option) => (
              <span
                key={option}
                className="rounded-full border border-line bg-cream px-3 py-1 text-xs font-bold text-muted"
              >
                {option}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Availability                                                                */
/* -------------------------------------------------------------------------- */

function AvailabilitySection({ listing }: { listing: ListingDetails }) {
  return (
    <section className={`mt-4 ${card}`}>
      <SectionHeading>Availability</SectionHeading>

      <div className="inline-flex items-center gap-2 rounded-full bg-pine-soft px-4 py-2 text-sm font-semibold text-pine">
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
        {formatAvailability(listing.availability)}
      </div>

      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
        Availability can vary depending on the size of your order and your
        requirements. Contact the lister to confirm the details before
        booking.
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Reviews                                                                     */
/* -------------------------------------------------------------------------- */

function ReviewsSection({ listing }: { listing: ListingDetails }) {
  return (
    <section className={`mt-4 ${card}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SectionHeading className="mb-0">Reviews</SectionHeading>

        <RatingSummary rating={listing.averageRatingStar} reviews={listing.totalReviewer} />
      </div>

      {listing.reviews?.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-3">
          {listing.reviews.map((review, index) => (
            <li key={getReviewKey(review, index)}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-line bg-cream px-6 py-10 text-center">
          <p className="font-semibold">No reviews yet</p>
          <p className="mt-1 text-sm text-muted">
            Used this service? Your review helps the next person decide.
          </p>
        </div>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Gallery                                                                     */
/* -------------------------------------------------------------------------- */

function ServiceGallery({
  images,
  title,
  category,
  activeImage,
  onImageChange,
}: {
  images: ListingImage[];
  title: string;
  category: string;
  activeImage: number;
  onImageChange: (index: number) => void;
}) {
  const imageUrls = images.map((image) => getImageUrl(image.imageUrl));

  if (!imageUrls.length) {
    const meta = getCategoryMeta(category);
    const Icon = meta.icon;
    return (
      <div className={`grid aspect-video place-items-center rounded-3xl border border-line ${meta.tile}`}>
        <Icon className="h-16 w-16 opacity-80" strokeWidth={1.4} aria-hidden="true" />
      </div>
    );
  }

  const safeActiveImage = activeImage < imageUrls.length ? activeImage : 0;
  const hasSideImages = imageUrls.length > 1;

  return (
    <div>
      {/* Tablet and desktop gallery */}
      <div className={`hidden aspect-[16/8.5] gap-2 sm:grid ${hasSideImages ? "sm:grid-cols-[2fr_1fr]" : ""}`}>
        <GalleryImage
          image={imageUrls[safeActiveImage]}
          title={title}
          className={`h-full ${hasSideImages ? "rounded-l-3xl rounded-r-lg" : "rounded-3xl"}`}
        />

        {hasSideImages && (
          <div className="grid min-h-0 grid-rows-2 gap-2">
            {imageUrls.slice(1, 3).map((image, index) => {
              const imageIndex = index + 1;

              return (
                <GalleryImage
                  key={image}
                  image={image}
                  title={`${title} image ${imageIndex + 1}`}
                  active={safeActiveImage === imageIndex}
                  onClick={() => onImageChange(imageIndex)}
                  className={`h-full rounded-lg ${index === 0 ? "rounded-tr-3xl" : "rounded-br-3xl"}`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Phone gallery */}
      <div className="sm:hidden">
        <div className="aspect-4/3 overflow-hidden rounded-3xl bg-mist">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from the backend host */}
          <img src={imageUrls[safeActiveImage]} alt={title} className="h-full w-full object-cover" />
        </div>

        {imageUrls.length > 1 && (
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
            {imageUrls.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => onImageChange(index)}
                className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                  safeActiveImage === index ? "border-accent" : "border-transparent"
                }`}
                aria-label={`View image ${index + 1}`}
                aria-pressed={safeActiveImage === index}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- images come from the backend host */}
                <img src={image} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GalleryImage({
  image,
  title,
  active = false,
  onClick,
  className = "",
}: {
  image: string;
  title: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const content = (
    // eslint-disable-next-line @next/next/no-img-element -- images come from the backend host
    <img
      src={image}
      alt={title}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
    />
  );

  if (!onClick) {
    return <div className={`group relative min-h-0 w-full overflow-hidden bg-mist ${className}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative min-h-0 w-full overflow-hidden bg-mist ${
        active ? "ring-2 ring-accent ring-offset-2 ring-offset-cream" : ""
      } ${className}`}
      aria-label={`View ${title}`}
    >
      {content}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Lister                                                                      */
/* -------------------------------------------------------------------------- */

function ProviderCard({
  listing,
  onContact,
  onReport,
}: {
  listing: ListingDetails;
  onContact: () => void;
  onReport: () => void;
}) {
  const { lister } = listing;

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_-30px_rgba(20,22,42,0.3)] sm:p-6">
      <div className="flex items-center gap-3.5">
        <ProfileAvatar name={lister.name} imageUrl={lister.profileImageUrl} className="h-14 w-14 text-base" />

        <div className="min-w-0">
          <h2 className="truncate text-lg font-extrabold tracking-[-0.01em]">{lister.name}</h2>

          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-pine">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            Verified lister
          </p>
        </div>
      </div>

      <VouchSummary activeVouches={lister.activeVouches} vouches={lister.vouches ?? []} />

      <dl className="my-5 grid grid-cols-3 divide-x divide-line rounded-2xl bg-cream py-4">
        <ProviderStat
          value={listing.averageRatingStar > 0 ? listing.averageRatingStar.toFixed(1) : "—"}
          label="Rating"
        />
        <ProviderStat value={String(listing.totalReviewer)} label="Reviews" />
        <ProviderStat value={formatMonthYear(listerMemberDate(listing))} label="Listed" />
      </dl>

      {lister.whatsappLink && (
        <button
          type="button"
          onClick={onContact}
          // On phones the pinned bar above the tabs has this button.
          className={`${whatsAppButton} hidden h-12 w-full px-4 lg:flex`}
        >
          <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
          Message on WhatsApp
        </button>
      )}

      <button
        type="button"
        onClick={onReport}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger-tint"
      >
        <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
        Report a scam or concern
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Vouch summary                                                               */
/* -------------------------------------------------------------------------- */

type Vouch = ListingDetails["lister"]["vouches"][number];

function VouchSummary({
  activeVouches,
  vouches,
}: {
  activeVouches: number;
  vouches: Vouch[];
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const hasVouches = vouches.length > 0;
  const hiddenCount = Math.max(activeVouches - vouches.length, 0);

  return (
    <div className="mt-5 overflow-hidden rounded-2xl bg-pine-soft">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={!hasVouches}
        aria-expanded={open}
        aria-controls={listId}
        className="flex w-full items-center gap-2 px-4 py-3 text-left disabled:cursor-default"
      >
        <ShieldCheck className="h-4 w-4 shrink-0 text-pine" aria-hidden="true" />

        <span className="text-sm font-semibold text-pine">
          Vouched by {activeVouches} {activeVouches === 1 ? "member" : "members"}
        </span>

        {hasVouches && (
          <div className="ml-auto flex items-center gap-2">
            <div className="flex">
              {vouches.slice(0, 3).map((vouch, index) => (
                <VouchAvatar
                  key={vouch.vouchId}
                  name={vouch.voucherName}
                  imageUrl={vouch.profileImageUrl}
                  className={index > 0 ? "-ml-2" : ""}
                />
              ))}
            </div>

            <ChevronDown
              className={`h-4 w-4 text-pine transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </div>
        )}
      </button>

      {open && hasVouches && (
        <ul id={listId} className="max-h-48 space-y-2 overflow-y-auto border-t border-pine/15 px-4 py-3">
          {vouches.map((vouch) => (
            <li key={vouch.vouchId} className="flex items-center gap-2.5">
              <VouchAvatar name={vouch.voucherName} imageUrl={vouch.profileImageUrl} />
              <span className="text-sm font-medium text-ink">{vouch.voucherName}</span>
            </li>
          ))}

          {hiddenCount > 0 && <li className="pl-9 text-xs text-muted">+{hiddenCount} more</li>}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Review prompt                                                               */
/* -------------------------------------------------------------------------- */

function ReviewPrompt({
  listingTitle,
  onYes,
  onClose,
}: {
  listingTitle: string;
  onYes: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 px-4 pb-4 sm:items-center sm:pb-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-prompt-title"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_-20px_rgba(20,22,42,0.45)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
          aria-label="Close review prompt"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-saffron to-flame text-ink">
          <Star className="h-5 w-5" aria-hidden="true" />
        </span>

        <h2 id="review-prompt-title" className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
          Did you use this service?
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          You just contacted <span className="font-semibold text-ink">{listingTitle}</span>. If
          you&apos;ve already used the service, you can share your experience
          with the community.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onYes} className={`${whatsAppButton} flex h-12 flex-1 px-4`}>
            Yes, leave a review
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex h-12 flex-1 items-center justify-center rounded-full border border-line bg-white px-4 text-[15px] font-bold text-ink transition-colors hover:border-accent"
          >
            Not yet
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Review modal                                                                */
/* -------------------------------------------------------------------------- */

function ReviewModal({
  listing,
  onClose,
  onSubmitted,
}: {
  listing: ListingDetails;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/40 px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_-20px_rgba(20,22,42,0.45)] sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
          aria-label="Close review modal"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <div className="pr-8">
          <p className="text-sm font-bold text-accent-dark">Share your experience</p>

          <h2 id="review-modal-title" className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Review {listing.listingTitle}
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Your experience can help other members of the Bhutanese community
            make a confident decision.
          </p>
        </div>

        <div className="mt-6">
          <ReviewForm listingId={listing.id} onSuccess={onSubmitted} />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Booking notice                                                              */
/* -------------------------------------------------------------------------- */

function BookingNotice() {
  return (
    <div className="rounded-3xl border border-accent-line bg-accent-tint p-5">
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />

        <div>
          <h2 className="text-sm font-bold">Before you book</h2>

          <p className="mt-1.5 text-sm leading-6 text-muted">
            Confirm the service details, price, dietary requirements,
            availability, and booking details directly with the lister before
            making payment.
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Small UI components                                                         */
/* -------------------------------------------------------------------------- */

function VouchAvatar({ name, imageUrl, className = "" }: {
  name: string;
  imageUrl?: string | null;
  className?: string;
}) {
  return <ProfileAvatar name={name} imageUrl={imageUrl} className={`h-7 w-7 text-[10px] border-2 border-pine-soft ${className}`} />;
}

function RatingSummary({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-3xl font-extrabold tracking-tight">{rating > 0 ? rating.toFixed(1) : "—"}</span>

      <div>
        <Stars rating={rating} size="h-4 w-4" />

        <p className="mt-1 text-xs text-muted">
          {reviews} {reviews === 1 ? "review" : "reviews"}
        </p>
      </div>
    </div>
  );
}

function Stars({ rating, size }: { rating: number; size: string }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`${size} ${index < rounded ? "fill-[#f5a524] text-[#f5a524]" : "text-line-strong"}`}
        />
      ))}
    </div>
  );
}

function ProviderStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse px-1 text-center">
      <dt className="mt-0.5 text-xs text-muted">{label}</dt>
      <dd className="whitespace-nowrap text-[15px] font-extrabold tracking-tight">{value}</dd>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-3.5">
      <span className="text-sm text-muted">{label}</span>

      <span className="text-right text-sm font-semibold text-ink">{value}</span>
    </div>
  );
}

function ReviewCard({ review }: { review: ListingReview }) {
  const name = review.reviewer?.trim() || review.reviewerName?.trim() || "Community member";
  return (
    <article className="rounded-2xl bg-cream p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ProfileAvatar name={name} imageUrl={review.profileImageUrl} className="h-9 w-9 text-xs" />
          <div>
            <p className="text-sm font-bold">{name}</p>
            {typeof review.rating === "number" && <Stars rating={review.rating} size="h-3.5 w-3.5" />}
          </div>
        </div>

        {(review.submittedAt || review.createdAt) && (
          <span className="text-xs text-muted">{formatDate((review.submittedAt || review.createdAt)!)}</span>
        )}
      </div>

      {review.comment && <p className="mt-3 text-sm leading-6 text-muted">{review.comment}</p>}
    </article>
  );
}

function SectionHeading({
  children,
  className = "mb-4",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <h2 className={`text-lg font-extrabold tracking-[-0.02em] sm:text-xl ${className}`}>{children}</h2>;
}

function PriceBlock({ listing }: { listing: ListingDetails }) {
  return (
    <div className="shrink-0 sm:text-right">
      <div className={`text-3xl font-extrabold tracking-tight ${listing.pricingType === "FREE" ? "text-pine" : "text-ink"}`}>
        {getPriceLabel(listing)}
      </div>

      {listing.pricingType === "PAID" && (
        <p className="mt-1 max-w-52 text-xs leading-5 text-muted sm:ml-auto">
          Contact the lister to confirm the final price and booking details.
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

function getPriceLabel(listing: ListingDetails) {
  if (listing.pricingType === "PAID" && listing.rateAmount == null) {
    return "Contact lister";
  }

  return formatListingPrice(listing);
}

function formatAvailability(availability: ListingDetails["availability"]) {
  return formatAvailabilityDays(availability);
}

function formatMonthYear(value: string) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "—";
  // "Dec 26" fits the narrow stat column on desktop; the full date is in Posted.
  return new Intl.DateTimeFormat("en-AU", { month: "short", year: "2-digit" }).format(date);
}

function formatDate(value: string) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getImageUrl(imageUrl: string) {
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${process.env.NEXT_PUBLIC_BACKEND_URL}${imageUrl}`;
}

function getReviewKey(review: ListingReview, index: number) {
  return (
    review.reviewId ?? review.id ??
    `${review.reviewer ?? review.reviewerName ?? "review"}-${review.submittedAt ?? review.createdAt ?? index}`
  );
}

function listerMemberDate(listing: ListingDetails) {
  /*
   * The current listing API does not provide a memberSince field.
   * Use the listing creation date as a safe fallback until the
   * backend exposes the provider's actual registration date.
   */
  return listing.createdAt;
}
