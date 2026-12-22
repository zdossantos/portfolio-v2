const DEFAULT_GOOGLE_SITE_VERIFICATION =
  "AKgIx9bxdB_uJ7h2DyJmHSRsBguhPl3Kh4SE84DXEu8";

export const siteEnv = {
  googleAnalyticsId: import.meta.env.PUBLIC_GA_ID?.trim(),
  googleSiteVerification:
    import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    DEFAULT_GOOGLE_SITE_VERIFICATION,
} as const;

export const laravel = {
  path: "/developpeur-laravel-freelance/",
  name: "Développeur Laravel freelance à Dijon",
  description: "Je développe des applications web sur mesure avec Laravel et Vue.js à Dijon et à distance. Découvrez mes réalisations et comment cadrer votre projet.",
};

export const siteMetadata = {
  defaultTitle: "Zacharie Dos Santos – Développeur freelance à Dijon",
  defaultDescription:
    "Développeur web freelance à Dijon, je crée des applications métier avec Laravel et Vue.js et des applications mobiles pour iOS et Android. Parlons de votre projet.",
  author: "Zacharie Dos Santos",
  socialLinks: {
    github: "https://github.com/zdossantos",
    malt: "https://www.malt.com/profile/zachariedossantos",
    linkedin: "https://www.linkedin.com/in/zacharie-dos-santos-6106441aa/",
  },
  email: "zacharie21000@gmail.com",
};
