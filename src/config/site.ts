const DEFAULT_SITE_URL = "https://www.zdossantos.fr";
const DEFAULT_GOOGLE_SITE_VERIFICATION =
  "AKgIx9bxdB_uJ7h2DyJmHSRsBguhPl3Kh4SE84DXEu8";

const rawSiteUrl = import.meta.env.PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;

export const siteEnv = {
  siteUrl: rawSiteUrl.replace(/\/+$/, ""),
  googleAnalyticsId: import.meta.env.PUBLIC_GA_ID?.trim(),
  googleSiteVerification:
    import.meta.env.PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    DEFAULT_GOOGLE_SITE_VERIFICATION,
} as const;

export const siteMetadata = {
  defaultTitle: "Zacharie Dos Santos – Développeur freelance à Dijon",
  defaultDescription:
    "Développeur full stack freelance à Dijon, je crée des applications web et mobiles avec Laravel, Vue.js et React. Découvrez mes projets et contactez-moi.",
  author: "Zacharie Dos Santos",
  socialLinks: {
    github: "https://github.com/zdossantos",
    malt: "https://www.malt.com/profile/zachariedossantos",
    linkedin: "https://www.linkedin.com/in/zacharie-dos-santos-6106441aa/",
  },
  email: "zacharie21000@gmail.com",
};
