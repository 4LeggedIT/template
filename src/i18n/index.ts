import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "@/locales/en/common.json";
import enHome from "@/locales/en/home.json";
import enErrors from "@/locales/en/errors.json";
import enStandardsHome from "@/locales/en/standardsHome.json";
import enAdoptablePets from "@/locales/en/adoptablePets.json";
import enAdoptablePetsAdoptAPetEmbed from "@/locales/en/adoptablePetsAdoptAPetEmbed.json";
import enAdoptablePetsGetBuddyEmbed from "@/locales/en/adoptablePetsGetBuddyEmbed.json";
import enAdoptablePetsHybrid from "@/locales/en/adoptablePetsHybrid.json";
import enAdoptablePetsLocal from "@/locales/en/adoptablePetsLocal.json";
import enAdoptablePetsPetfinderEmbed from "@/locales/en/adoptablePetsPetfinderEmbed.json";
import enAdoptablePetsPawPlacerEmbed from "@/locales/en/adoptablePetsPawPlacerEmbed.json";
import enAdoptablePetsPawPlacerApi from "@/locales/en/adoptablePetsPawPlacerApi.json";
import enAdoptablePetsPawPlacerSdk from "@/locales/en/adoptablePetsPawPlacerSdk.json";
import enDogSpotlight from "@/locales/en/dogSpotlight.json";
import enEventsNews from "@/locales/en/eventsNews.json";
import enJourneyTimeline from "@/locales/en/journeyTimeline.json";
import enMemorialSection from "@/locales/en/memorialSection.json";
import enPromoModal from "@/locales/en/promoModal.json";
import enPageSearch from "@/locales/en/pageSearch.json";
import enCuratedLinks from "@/locales/en/curatedLinks.json";
import enSocialPostEmbed from "@/locales/en/socialPostEmbed.json";
import enSuccessStories from "@/locales/en/successStories.json";
import enTestimonials from "@/locales/en/testimonials.json";
import enFlyerLibrary from "@/locales/en/flyerLibrary.json";
import enFlyerBuilder from "@/locales/en/flyerBuilder.json";
import enMediaCarousel from "@/locales/en/mediaCarousel.json";
import enMediaCarouselTile from "@/locales/en/mediaCarouselTile.json";
import enPlaceholder from "@/locales/en/placeholder.json";
import enMediaGallery from "@/locales/en/mediaGallery.json";
import enFaqPattern from "@/locales/en/faqPattern.json";
import enNewsHighlight from "@/locales/en/newsHighlight.json";
import enFormEmbedModal from "@/locales/en/formEmbedModal.json";
import enApplicationProcess from "@/locales/en/applicationProcess.json";
import enPaypalButtons from "@/locales/en/paypalButtons.json";
import enPaypalButtonsDonate from "@/locales/en/paypalButtonsDonate.json";
import enPaypalButtonsHosted from "@/locales/en/paypalButtonsHosted.json";
import enZeffyDonate from "@/locales/en/zeffyDonate.json";
import enGivebutter from "@/locales/en/givebutter.json";
import enPartnersPattern from "@/locales/en/partnersPattern.json";
import enRecognitionPattern from "@/locales/en/recognitionPattern.json";
import enImpactStats from "@/locales/en/impactStats.json";
import enSpendBreakdown from "@/locales/en/spendBreakdown.json";
import enImpactAccountability from "@/locales/en/impactAccountability.json";
import enDetailedImpact from "@/locales/en/detailedImpact.json";
import enKennelDisplayTools from "@/locales/en/kennelDisplayTools.json";
import enDocuments from "@/locales/en/documents.json";
import enFound from "@/locales/en/found.json";
import enMissing from "@/locales/en/missing.json";
import enPlacementHelp from "@/locales/en/placementHelp.json";
import enBlog from "@/locales/en/blog.json";

import esCommon from "@/locales/es/common.json";
import esHome from "@/locales/es/home.json";
import esErrors from "@/locales/es/errors.json";
import esStandardsHome from "@/locales/es/standardsHome.json";
import esAdoptablePets from "@/locales/es/adoptablePets.json";
import esAdoptablePetsAdoptAPetEmbed from "@/locales/es/adoptablePetsAdoptAPetEmbed.json";
import esAdoptablePetsGetBuddyEmbed from "@/locales/es/adoptablePetsGetBuddyEmbed.json";
import esAdoptablePetsHybrid from "@/locales/es/adoptablePetsHybrid.json";
import esAdoptablePetsLocal from "@/locales/es/adoptablePetsLocal.json";
import esAdoptablePetsPetfinderEmbed from "@/locales/es/adoptablePetsPetfinderEmbed.json";
import esAdoptablePetsPawPlacerEmbed from "@/locales/es/adoptablePetsPawPlacerEmbed.json";
import esAdoptablePetsPawPlacerApi from "@/locales/es/adoptablePetsPawPlacerApi.json";
import esAdoptablePetsPawPlacerSdk from "@/locales/es/adoptablePetsPawPlacerSdk.json";
import esDogSpotlight from "@/locales/es/dogSpotlight.json";
import esEventsNews from "@/locales/es/eventsNews.json";
import esJourneyTimeline from "@/locales/es/journeyTimeline.json";
import esMemorialSection from "@/locales/es/memorialSection.json";
import esPromoModal from "@/locales/es/promoModal.json";
import esPageSearch from "@/locales/es/pageSearch.json";
import esCuratedLinks from "@/locales/es/curatedLinks.json";
import esSocialPostEmbed from "@/locales/es/socialPostEmbed.json";
import esSuccessStories from "@/locales/es/successStories.json";
import esTestimonials from "@/locales/es/testimonials.json";
import esFlyerLibrary from "@/locales/es/flyerLibrary.json";
import esFlyerBuilder from "@/locales/es/flyerBuilder.json";
import esMediaCarousel from "@/locales/es/mediaCarousel.json";
import esMediaCarouselTile from "@/locales/es/mediaCarouselTile.json";
import esPlaceholder from "@/locales/es/placeholder.json";
import esMediaGallery from "@/locales/es/mediaGallery.json";
import esFaqPattern from "@/locales/es/faqPattern.json";
import esNewsHighlight from "@/locales/es/newsHighlight.json";
import esFormEmbedModal from "@/locales/es/formEmbedModal.json";
import esApplicationProcess from "@/locales/es/applicationProcess.json";
import esPaypalButtons from "@/locales/es/paypalButtons.json";
import esPaypalButtonsDonate from "@/locales/es/paypalButtonsDonate.json";
import esPaypalButtonsHosted from "@/locales/es/paypalButtonsHosted.json";
import esZeffyDonate from "@/locales/es/zeffyDonate.json";
import esGivebutter from "@/locales/es/givebutter.json";
import esPartnersPattern from "@/locales/es/partnersPattern.json";
import esRecognitionPattern from "@/locales/es/recognitionPattern.json";
import esImpactStats from "@/locales/es/impactStats.json";
import esSpendBreakdown from "@/locales/es/spendBreakdown.json";
import esImpactAccountability from "@/locales/es/impactAccountability.json";
import esDetailedImpact from "@/locales/es/detailedImpact.json";
import esKennelDisplayTools from "@/locales/es/kennelDisplayTools.json";
import esDocuments from "@/locales/es/documents.json";
import esFound from "@/locales/es/found.json";
import esMissing from "@/locales/es/missing.json";
import esPlacementHelp from "@/locales/es/placementHelp.json";
import esBlog from "@/locales/es/blog.json";

const isBrowser = typeof window !== "undefined";
const savedLanguage = isBrowser ? (localStorage.getItem("language") ?? "en") : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      home: enHome,
      errors: enErrors,
      standardsHome: enStandardsHome,
      adoptablePets: enAdoptablePets,
      adoptablePetsAdoptAPetEmbed: enAdoptablePetsAdoptAPetEmbed,
      adoptablePetsGetBuddyEmbed: enAdoptablePetsGetBuddyEmbed,
      adoptablePetsHybrid: enAdoptablePetsHybrid,
      adoptablePetsLocal: enAdoptablePetsLocal,
      adoptablePetsPetfinderEmbed: enAdoptablePetsPetfinderEmbed,
      adoptablePetsPawPlacerEmbed: enAdoptablePetsPawPlacerEmbed,
      adoptablePetsPawPlacerApi: enAdoptablePetsPawPlacerApi,
      adoptablePetsPawPlacerSdk: enAdoptablePetsPawPlacerSdk,
      dogSpotlight: enDogSpotlight,
      eventsNews: enEventsNews,
      journeyTimeline: enJourneyTimeline,
      memorialSection: enMemorialSection,
      promoModal: enPromoModal,
      curatedLinks: enCuratedLinks,
      pageSearch: enPageSearch,
      socialPostEmbed: enSocialPostEmbed,
      successStories: enSuccessStories,
      testimonials: enTestimonials,
      flyerLibrary: enFlyerLibrary,
      flyerBuilder: enFlyerBuilder,
      mediaCarousel: enMediaCarousel,
      mediaCarouselTile: enMediaCarouselTile,
      placeholder: enPlaceholder,
      mediaGallery: enMediaGallery,
      faqPattern: enFaqPattern,
      newsHighlight: enNewsHighlight,
      formEmbedModal: enFormEmbedModal,
      applicationProcess: enApplicationProcess,
      paypalButtons: enPaypalButtons,
      paypalButtonsDonate: enPaypalButtonsDonate,
      paypalButtonsHosted: enPaypalButtonsHosted,
      zeffyDonate: enZeffyDonate,
      givebutter: enGivebutter,
      partnersPattern: enPartnersPattern,
      recognitionPattern: enRecognitionPattern,
      impactStats: enImpactStats,
      spendBreakdown: enSpendBreakdown,
      impactAccountability: enImpactAccountability,
      detailedImpact: enDetailedImpact,
      kennelDisplayTools: enKennelDisplayTools,
      documents: enDocuments,
      found: enFound,
      missing: enMissing,
      placementHelp: enPlacementHelp,
      blog: enBlog,
    },
    es: {
      common: esCommon,
      home: esHome,
      errors: esErrors,
      standardsHome: esStandardsHome,
      adoptablePets: esAdoptablePets,
      adoptablePetsAdoptAPetEmbed: esAdoptablePetsAdoptAPetEmbed,
      adoptablePetsGetBuddyEmbed: esAdoptablePetsGetBuddyEmbed,
      adoptablePetsHybrid: esAdoptablePetsHybrid,
      adoptablePetsLocal: esAdoptablePetsLocal,
      adoptablePetsPetfinderEmbed: esAdoptablePetsPetfinderEmbed,
      adoptablePetsPawPlacerEmbed: esAdoptablePetsPawPlacerEmbed,
      adoptablePetsPawPlacerApi: esAdoptablePetsPawPlacerApi,
      adoptablePetsPawPlacerSdk: esAdoptablePetsPawPlacerSdk,
      dogSpotlight: esDogSpotlight,
      eventsNews: esEventsNews,
      journeyTimeline: esJourneyTimeline,
      memorialSection: esMemorialSection,
      promoModal: esPromoModal,
      curatedLinks: esCuratedLinks,
      pageSearch: esPageSearch,
      socialPostEmbed: esSocialPostEmbed,
      successStories: esSuccessStories,
      testimonials: esTestimonials,
      flyerLibrary: esFlyerLibrary,
      flyerBuilder: esFlyerBuilder,
      mediaCarousel: esMediaCarousel,
      mediaCarouselTile: esMediaCarouselTile,
      placeholder: esPlaceholder,
      mediaGallery: esMediaGallery,
      faqPattern: esFaqPattern,
      newsHighlight: esNewsHighlight,
      formEmbedModal: esFormEmbedModal,
      applicationProcess: esApplicationProcess,
      paypalButtons: esPaypalButtons,
      paypalButtonsDonate: esPaypalButtonsDonate,
      paypalButtonsHosted: esPaypalButtonsHosted,
      zeffyDonate: esZeffyDonate,
      givebutter: esGivebutter,
      partnersPattern: esPartnersPattern,
      recognitionPattern: esRecognitionPattern,
      impactStats: esImpactStats,
      spendBreakdown: esSpendBreakdown,
      impactAccountability: esImpactAccountability,
      detailedImpact: esDetailedImpact,
      kennelDisplayTools: esKennelDisplayTools,
      documents: esDocuments,
      found: esFound,
      missing: esMissing,
      placementHelp: esPlacementHelp,
      blog: esBlog,
    },
  },
  lng: savedLanguage,
  fallbackLng: "en",
  ns: [
    "common",
    "home",
    "errors",
    "standardsHome",
    "adoptablePets",
    "adoptablePetsAdoptAPetEmbed",
    "adoptablePetsGetBuddyEmbed",
    "adoptablePetsHybrid",
    "adoptablePetsLocal",
    "adoptablePetsPetfinderEmbed",
    "adoptablePetsPawPlacerEmbed",
    "adoptablePetsPawPlacerApi",
    "adoptablePetsPawPlacerSdk",
    "dogSpotlight",
    "eventsNews",
    "journeyTimeline",
    "memorialSection",
    "promoModal",
    "curatedLinks",
    "pageSearch",
    "socialPostEmbed",
    "successStories",
    "testimonials",
    "flyerLibrary",
    "flyerBuilder",
    "mediaCarousel",
    "mediaCarouselTile",
    "placeholder",
    "mediaGallery",
    "faqPattern",
    "newsHighlight",
    "formEmbedModal",
    "applicationProcess",
    "paypalButtons",
    "paypalButtonsDonate",
    "paypalButtonsHosted",
    "zeffyDonate",
    "givebutter",
    "partnersPattern",
    "recognitionPattern",
    "impactStats",
    "spendBreakdown",
    "impactAccountability",
    "detailedImpact",
    "kennelDisplayTools",
    "documents",
    "found",
    "missing",
    "placementHelp",
  ],
  defaultNS: "common",
  interpolation: { escapeValue: false },
});

if (isBrowser) {
  document.documentElement.lang = savedLanguage;
}

export default i18n;
