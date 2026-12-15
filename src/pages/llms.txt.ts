import { projects } from "../config/projects";
import { siteMetadata as meta } from "../config/site";
import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      "# " + meta.defaultTitle,
      meta.defaultDescription,
      meta.email,
      "## Projets",
      ...projects.map(
        (p) =>
          "- [" +
          p.title +
          "](" +
          site +
          "projets/" +
          p.slug +
          "/) — " +
          p.description,
      ),
    ].join("\n\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
