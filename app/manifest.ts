import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VisualGarage BW · Interactive Auto Service",
    short_name: "VisualGarage",
    description: "Interactive visual car diagnostics, instant BWP quotes, and workshop bay tracking in Gaborone.",
    start_url: "/",
    display: "standalone",
    background_color: "#090d16",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
