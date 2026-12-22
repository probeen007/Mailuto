import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mailuto", short_name: "Mailuto", description: SITE_DESCRIPTION, start_url: "/dashboard", display: "browser",
    background_color: "#ffffff", theme_color: "#5b36ee", icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  };
}
