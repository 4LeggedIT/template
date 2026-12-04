import type { JourneyRegistry } from "@/lib/application-process";

/**
 * The example site's application journeys: one registry that its process steps, form buttons and confirmation pages
 * all read. The ids are open; a site adds, renames or drops any of them. `embedUrl` here is a sample confirmation page
 * on this site so the standards page can show the pop-up closing; a real site uses its provider's embed URL.
 */
export const EXAMPLE_CONFIRMATION_BASE = "/examples/application-process/received";

export const exampleJourneys = {
  adoption: {
    tone: "celebratory",
    form: {
      url: "https://example.org/apply/adoption",
      embedUrl: `${EXAMPLE_CONFIRMATION_BASE}/adoption`,
      title: { en: "Adoption application", es: "Solicitud de adopción" },
      buttonLabel: { en: "Apply to adopt", es: "Solicitar adopción" },
    },
    steps: [
      {
        id: "meet",
        phase: "before",
        title: { en: "Meet a dog you like", es: "Conozca a un perro que le guste" },
        description: { en: "Browse the dogs who are available and pick one.", es: "Vea los perros disponibles y elija uno." },
        link: { label: { en: "View available dogs", es: "Ver perros disponibles" }, to: "/standards" },
      },
      {
        id: "apply",
        phase: "apply",
        title: { en: "Complete the application", es: "Complete la solicitud" },
        description: {
          en: "Tell us about you and your home so we can find the right match.",
          es: "Cuéntenos sobre usted y su hogar para encontrar la mejor pareja.",
        },
      },
      {
        id: "call",
        phase: "after",
        title: { en: "Phone call", es: "Llamada telefónica" },
        description: {
          en: "We call to talk about the dog, your expectations and any questions you have.",
          es: "Le llamamos para hablar del perro, de sus expectativas y de cualquier duda.",
        },
      },
      {
        id: "meet-and-greet",
        phase: "after",
        title: { en: "Meet and greet", es: "Encuentro con el perro" },
        description: {
          en: "Meet the dog in person to be sure it is a good fit for everyone.",
          es: "Conozca al perro en persona para confirmar que encaja con todos.",
        },
      },
      {
        id: "contract",
        phase: "after",
        title: { en: "Adoption contract", es: "Contrato de adopción" },
        description: {
          en: "Sign the contract and welcome your new family member home.",
          es: "Firme el contrato y reciba a su nuevo integrante en casa.",
        },
      },
      {
        id: "follow-up",
        phase: "after",
        showOnConfirmation: false,
        title: { en: "Follow-up", es: "Seguimiento" },
        description: { en: "We check in after the adoption to see how things are going.", es: "Le contactamos después de la adopción para saber cómo va todo." },
      },
    ],
    confirmation: {
      seoTitle: { en: "Adoption application received", es: "Solicitud de adopción recibida" },
      heading: { en: "Thank you for applying to adopt!", es: "¡Gracias por solicitar una adopción!" },
      intro: {
        en: "We received your application. Our team will review it and reach out soon.",
        es: "Recibimos su solicitud. Nuestro equipo la revisará y le contactará pronto.",
      },
      primary: { label: { en: "Meet our dogs", es: "Conozca a nuestros perros" }, to: "/adoptable-dogs" },
    },
  },
  foster: {
    tone: "celebratory",
    form: {
      url: "https://example.org/apply/foster",
      embedUrl: `${EXAMPLE_CONFIRMATION_BASE}/foster`,
      title: { en: "Foster application", es: "Solicitud de hogar temporal" },
      buttonLabel: { en: "Apply to foster", es: "Solicitar ser hogar temporal" },
    },
    steps: [
      {
        id: "apply",
        phase: "apply",
        title: { en: "Submit an application", es: "Envíe una solicitud" },
        description: {
          en: "Tell us about your home and your experience with dogs.",
          es: "Cuéntenos sobre su hogar y su experiencia con perros.",
        },
      },
      {
        id: "review",
        phase: "after",
        title: { en: "Application review", es: "Revisión de la solicitud" },
        description: {
          en: "We review your application to make sure it suits the dogs and your household.",
          es: "Revisamos la solicitud para asegurar que convenga a los perros y a su hogar.",
        },
      },
      {
        id: "matched",
        phase: "after",
        title: { en: "Get matched", es: "Reciba un perro" },
        description: {
          en: "Once approved, we match you with a dog that fits your lifestyle.",
          es: "Una vez aprobada, le asignamos un perro que se ajuste a su estilo de vida.",
        },
      },
    ],
    confirmation: {
      seoTitle: { en: "Foster application received", es: "Solicitud de hogar temporal recibida" },
      heading: { en: "Thank you for applying to foster!", es: "¡Gracias por solicitar ser hogar temporal!" },
      intro: { en: "We received your application and will get back to you soon.", es: "Recibimos su solicitud y le responderemos pronto." },
      primary: { label: { en: "About fostering", es: "Sobre el hogar temporal" }, to: "/foster" },
    },
  },
  surrender: {
    tone: "supportive",
    form: {
      url: "https://example.org/apply/surrender",
      embedUrl: `${EXAMPLE_CONFIRMATION_BASE}/surrender`,
      title: { en: "Surrender request", es: "Solicitud de entrega de un perro" },
      buttonLabel: { en: "Request help with your dog", es: "Pedir ayuda con su perro" },
    },
    steps: [
      {
        id: "request",
        phase: "apply",
        title: { en: "Send a request", es: "Envíe una solicitud" },
        description: { en: "Tell us about your dog and your situation.", es: "Cuéntenos sobre su perro y su situación." },
      },
      {
        id: "reply",
        phase: "after",
        title: { en: "We reply personally", es: "Le respondemos personalmente" },
        description: {
          en: "A volunteer reads your request and writes back to talk through the options.",
          es: "Una persona voluntaria lee su solicitud y le escribe para revisar las opciones.",
        },
      },
    ],
    confirmation: {
      seoTitle: { en: "Request received", es: "Solicitud recibida" },
      heading: { en: "We received your request", es: "Recibimos su solicitud" },
      intro: {
        en: "We know this is not an easy decision. A person will read it and reply as soon as we can.",
        es: "Sabemos que no es una decisión fácil. Una persona la leerá y le responderá lo antes posible.",
      },
      contact: {
        text: { en: "Need to reach us sooner? Write to", es: "¿Necesita comunicarse antes? Escriba a" },
        href: "mailto:help@example.org",
        label: "help@example.org",
      },
    },
  },
} satisfies JourneyRegistry;
