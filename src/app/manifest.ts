import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UNI-TECH 021",
    short_name: "UNI-TECH",
    description: "Stambene zajednice, nalozi i istorija radova na jednom mestu.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4efe5",
    theme_color: "#0f766e",
    lang: "sr",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

