import { Route, Routes } from "react-router-dom";
import SiteLayout from "@/components/patterns/SiteLayout";
import HomePage from "@/pages/HomePage";
import NotFound from "@/pages/NotFound";
import Oops from "@/pages/Oops";
import AdoptablePetsOverviewPage from "@/pages/standards/AdoptablePetsOverviewPage";
import AdoptablePetsLocalStandardPage from "@/pages/standards/AdoptablePetsLocalStandardPage";
import AdoptablePetsPetfinderEmbedStandardPage from "@/pages/standards/AdoptablePetsPetfinderEmbedStandardPage";
import AdoptablePetsAdoptAPetEmbedStandardPage from "@/pages/standards/AdoptablePetsAdoptAPetEmbedStandardPage";
import AdoptablePetsGetBuddyEmbedStandardPage from "@/pages/standards/AdoptablePetsGetBuddyEmbedStandardPage";
import AdoptablePetsHybridStandardPage from "@/pages/standards/AdoptablePetsHybridStandardPage";
import EventsNewsStandardPage from "@/pages/standards/EventsNewsStandardPage";
import NewsHighlightStandardPage from "@/pages/standards/NewsHighlightStandardPage";
import DogSpotlightStandardPage from "@/pages/standards/DogSpotlightStandardPage";
import JourneyTimelineStandardPage from "@/pages/standards/JourneyTimelineStandardPage";
import MemorialSectionStandardPage from "@/pages/standards/MemorialSectionStandardPage";
import PromoModalStandardPage from "@/pages/standards/PromoModalStandardPage";
import PageSearchStandardPage from "@/pages/standards/PageSearchStandardPage";
import CuratedLinksStandardPage from "@/pages/standards/CuratedLinksStandardPage";
import SocialPostEmbedStandardPage from "@/pages/standards/SocialPostEmbedStandardPage";
import AdoptablePetsPawPlacerEmbedStandardPage from "@/pages/standards/AdoptablePetsPawPlacerEmbedStandardPage";
import AdoptablePetsPawPlacerApiStandardPage from "@/pages/standards/AdoptablePetsPawPlacerApiStandardPage";
import AdoptablePetsPawPlacerSdkStandardPage from "@/pages/standards/AdoptablePetsPawPlacerSdkStandardPage";
import FaqStandardPage from "@/pages/standards/FaqStandardPage";
import FoundStandardPage from "@/pages/standards/FoundStandardPage";
import MissingStandardPage from "@/pages/standards/MissingStandardPage";
import FormEmbedModalStandardPage from "@/pages/standards/FormEmbedModalStandardPage";
import ApplicationProcessStandardPage from "@/pages/standards/ApplicationProcessStandardPage";
import ApplicationConfirmationExamplePage from "@/pages/examples/ApplicationConfirmationExamplePage";
import FlyerLibraryStandardPage from "@/pages/standards/FlyerLibraryStandardPage";
import FlyerBuilderStandardPage from "@/pages/standards/FlyerBuilderStandardPage";
import PartnersStandardPage from "@/pages/standards/PartnersStandardPage";
import RecognitionStandardPage from "@/pages/standards/RecognitionStandardPage";
import ImpactStatsStandardPage from "@/pages/standards/ImpactStatsStandardPage";
import SpendBreakdownStandardPage from "@/pages/standards/SpendBreakdownStandardPage";
import ImpactAccountabilityStandardPage from "@/pages/standards/ImpactAccountabilityStandardPage";
import DetailedImpactStandardPage from "@/pages/standards/DetailedImpactStandardPage";
import MediaCarouselStandardPage from "@/pages/standards/MediaCarouselStandardPage";
import MediaCarouselTileStandardPage from "@/pages/standards/MediaCarouselTileStandardPage";
import PlaceholderStandardPage from "@/pages/standards/PlaceholderStandardPage";
import MediaGalleryStandardPage from "@/pages/standards/MediaGalleryStandardPage";
import PayPalButtonsOverviewPage from "@/pages/standards/PayPalButtonsOverviewPage";
import PayPalButtonsDonateStandardPage from "@/pages/standards/PayPalButtonsDonateStandardPage";
import PayPalButtonsHostedStandardPage from "@/pages/standards/PayPalButtonsHostedStandardPage";
import PlacementHelpStandardPage from "@/pages/standards/PlacementHelpStandardPage";
import SuccessStoriesStandardPage from "@/pages/standards/SuccessStoriesStandardPage";
import TemplateStandardsHomePage from "@/pages/standards/TemplateStandardsHomePage";
import TestimonialsStandardPage from "@/pages/standards/TestimonialsStandardPage";
import ZeffyDonatePatternPage from "@/pages/standards/ZeffyDonatePatternPage";
import GivebutterPatternPage from "@/pages/standards/GivebutterPatternPage";
import KennelDisplayToolsStandardPage from "@/pages/standards/KennelDisplayToolsStandardPage";
import DocumentsStandardPage from "@/pages/standards/DocumentsStandardPage";
import BlogStandardPage from "@/pages/standards/BlogStandardPage";
import EventsNewsExampleEventDetailPage from "@/pages/examples/EventsNewsExampleEventDetailPage";
import BlogExamplePostPage from "@/pages/examples/BlogExamplePostPage";
import PetProfileExamplePage from "@/pages/examples/PetProfileExamplePage";
import NewsArticleExamplePage from "@/pages/news/NewsArticleExamplePage";
import NewsVideoArticleExamplePage from "@/pages/news/NewsVideoArticleExamplePage";
import NewsSocialEmbedArticleExamplePage from "@/pages/news/NewsSocialEmbedArticleExamplePage";
import AdoptableSlideshowPage from "@/pages/tools/AdoptableSlideshowPage";
import RescueBinder2UpPage from "@/pages/tools/RescueBinder2UpPage";
import RescueBinderCustomPage from "@/pages/tools/RescueBinderCustomPage";
import RescueBinderPagesPage from "@/pages/tools/RescueBinderPagesPage";
import KennelCardFlyerPage from "@/pages/tools/KennelCardFlyerPage";
import KennelCards2UpPage from "@/pages/tools/KennelCards2UpPage";
import DocumentsIndexPage from "@/pages/tools/DocumentsIndexPage";
import AdoptionCertificatePage from "@/pages/tools/AdoptionCertificatePage";
import PetMedicalRecordPage from "@/pages/tools/PetMedicalRecordPage";
import BusinessCardSimplePage from "@/pages/tools/BusinessCardSimplePage";
import BusinessCardGenericPage from "@/pages/tools/BusinessCardGenericPage";
import BusinessCardTeamPage from "@/pages/tools/BusinessCardTeamPage";
import PrintableImagePage from "@/pages/tools/PrintableImagePage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/oops" element={<Oops />} />
        <Route
          path="/examples/events-news/events/event-adoption-fridays"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-adoption-fridays" />}
        />
        <Route
          path="/examples/events-news/events/event-biweekly-supply-drive"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-biweekly-supply-drive" />}
        />
        <Route
          path="/examples/events-news/events/event-second-weekend-fair"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-second-weekend-fair" />}
        />
        <Route
          path="/examples/events-news/events/event-monthly-5th-orientation"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-monthly-5th-orientation" />}
        />
        <Route
          path="/examples/events-news/events/event-community-fundraiser"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-community-fundraiser" />}
        />
        <Route
          path="/examples/events-news/events/event-past-adoption-showcase"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-past-adoption-showcase" />}
        />
        <Route
          path="/examples/events-news/events/event-basket-raffle-monthly"
          element={<EventsNewsExampleEventDetailPage eventSlug="event-basket-raffle-monthly" />}
        />
        <Route
          path="/examples/events-news/events/news-field-rescue-spotlight"
          element={<EventsNewsExampleEventDetailPage eventSlug="news-field-rescue-spotlight" />}
        />
        <Route
          path="/examples/events-news/events/news-volunteer-recruitment"
          element={<EventsNewsExampleEventDetailPage eventSlug="news-volunteer-recruitment" />}
        />
        <Route path="/news/example-article" element={<NewsArticleExamplePage />} />
        <Route path="/news/example-video-article" element={<NewsVideoArticleExamplePage />} />
        <Route path="/news/example-social-embed-article" element={<NewsSocialEmbedArticleExamplePage />} />
        <Route path="/examples/blog/:slug" element={<BlogExamplePostPage />} />
        <Route path="/examples/adoptable-pets/:slug" element={<PetProfileExamplePage />} />
        <Route path="/standards" element={<TemplateStandardsHomePage />} />
        <Route path="/standards/adoptable-pets" element={<AdoptablePetsOverviewPage />} />
        <Route path="/standards/adoptable-pets/local" element={<AdoptablePetsLocalStandardPage />} />
        <Route path="/standards/adoptable-pets/petfinder-embed" element={<AdoptablePetsPetfinderEmbedStandardPage />} />
        <Route path="/standards/adoptable-pets/adopt-a-pet-embed" element={<AdoptablePetsAdoptAPetEmbedStandardPage />} />
        <Route path="/standards/adoptable-pets/getbuddy-embed" element={<AdoptablePetsGetBuddyEmbedStandardPage />} />
        <Route path="/standards/adoptable-pets/hybrid" element={<AdoptablePetsHybridStandardPage />} />
        <Route path="/standards/events-news" element={<EventsNewsStandardPage />} />
        <Route path="/standards/news-highlight" element={<NewsHighlightStandardPage />} />
        <Route path="/standards/dog-spotlight" element={<DogSpotlightStandardPage />} />
        <Route path="/standards/journey-timeline" element={<JourneyTimelineStandardPage />} />
        <Route path="/standards/memorial-section" element={<MemorialSectionStandardPage />} />
        <Route path="/standards/promo-modal" element={<PromoModalStandardPage />} />
        <Route path="/standards/page-search" element={<PageSearchStandardPage />} />
        <Route path="/standards/curated-links" element={<CuratedLinksStandardPage />} />
        <Route path="/standards/social-post-embed" element={<SocialPostEmbedStandardPage />} />
        <Route path="/standards/adoptable-pets/pawplacer-embed" element={<AdoptablePetsPawPlacerEmbedStandardPage />} />
        <Route path="/standards/adoptable-pets/pawplacer-api" element={<AdoptablePetsPawPlacerApiStandardPage />} />
        <Route path="/standards/adoptable-pets/pawplacer-sdk" element={<AdoptablePetsPawPlacerSdkStandardPage />} />
        <Route path="/standards/faq" element={<FaqStandardPage />} />
        <Route path="/standards/found" element={<FoundStandardPage />} />
        <Route path="/standards/missing" element={<MissingStandardPage />} />
        <Route path="/standards/form-embed-modal" element={<FormEmbedModalStandardPage />} />
        <Route path="/standards/application-process" element={<ApplicationProcessStandardPage />} />
        <Route path="/standards/flyer-library" element={<FlyerLibraryStandardPage />} />
        <Route path="/standards/flyer-builder" element={<FlyerBuilderStandardPage />} />
        <Route path="/standards/partners" element={<PartnersStandardPage />} />
        <Route path="/standards/recognition" element={<RecognitionStandardPage />} />
        <Route path="/standards/impact-stats" element={<ImpactStatsStandardPage />} />
        <Route path="/standards/spend-breakdown" element={<SpendBreakdownStandardPage />} />
        <Route path="/standards/impact-accountability" element={<ImpactAccountabilityStandardPage />} />
        <Route path="/standards/detailed-impact" element={<DetailedImpactStandardPage />} />
        <Route path="/standards/media-carousel" element={<MediaCarouselStandardPage />} />
        <Route path="/standards/media-carousel-tile" element={<MediaCarouselTileStandardPage />} />
        <Route path="/standards/placeholder" element={<PlaceholderStandardPage />} />
        <Route path="/standards/media-gallery" element={<MediaGalleryStandardPage />} />
        <Route path="/standards/paypal-buttons" element={<PayPalButtonsOverviewPage />} />
        <Route path="/standards/paypal-buttons/donate-button" element={<PayPalButtonsDonateStandardPage />} />
        <Route path="/standards/paypal-buttons/hosted-buttons" element={<PayPalButtonsHostedStandardPage />} />
        <Route path="/standards/zeffy-donate" element={<ZeffyDonatePatternPage />} />
        <Route path="/standards/givebutter" element={<GivebutterPatternPage />} />
        <Route path="/standards/placement-help" element={<PlacementHelpStandardPage />} />
        <Route path="/standards/success-stories" element={<SuccessStoriesStandardPage />} />
        <Route path="/standards/testimonials" element={<TestimonialsStandardPage />} />
        <Route path="/standards/kennel-display-tools" element={<KennelDisplayToolsStandardPage />} />
        <Route path="/standards/documents" element={<DocumentsStandardPage />} />
        <Route path="/standards/blog" element={<BlogStandardPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/examples/application-process/received/:id" element={<ApplicationConfirmationExamplePage />} />
      <Route path="/tools/adoptable-slideshow" element={<AdoptableSlideshowPage />} />
      <Route path="/tools/rescue-binder-2up" element={<RescueBinder2UpPage />} />
      <Route path="/tools/rescue-binder-custom" element={<RescueBinderCustomPage />} />
      <Route path="/tools/rescue-binder-pages" element={<RescueBinderPagesPage />} />
      <Route path="/tools/kennel-card-flyer" element={<KennelCardFlyerPage />} />
      <Route path="/tools/kennel-cards-2up" element={<KennelCards2UpPage />} />
      <Route path="/tools/documents-index" element={<DocumentsIndexPage />} />
      <Route path="/tools/adoption-certificate" element={<AdoptionCertificatePage />} />
      <Route path="/tools/pet-medical-record" element={<PetMedicalRecordPage />} />
      <Route path="/tools/business-card-simple" element={<BusinessCardSimplePage />} />
      <Route path="/tools/business-card-generic" element={<BusinessCardGenericPage />} />
      <Route path="/tools/business-card-team" element={<BusinessCardTeamPage />} />
      <Route path="/tools/printable-image" element={<PrintableImagePage />} />
    </Routes>
  );
};

export default AppRoutes;
