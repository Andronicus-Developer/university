import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Erudian360 — All-in-One School Management Platform",
    short_name: "Erudian360",
    description:
      "Unify admissions, attendance, exams, fees, and campus governance for K-12 schools, universities, and vocational institutions.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#3882F6",
    icons: [
      {
        src: "/icons/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icons/icon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
