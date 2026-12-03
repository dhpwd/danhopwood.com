import type { ImageMetadata } from "astro";
import danMurray from "@/assets/images/cloud-box/dan-murray.jpg";

// What customers have said about the cloud box setup, shown on
// /cloud-box-setup in this order. A row goes in only once the person quoted
// has agreed to it. An empty list renders nothing.
export type Testimonial = {
  // The person's words, without quote marks
  quote: string;
  name: string;
  // Role and company, or the company alone, with an award after it if any
  role: string;
  photo?: ImageMetadata;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Dan guided me through the process end to end which honestly looked insanely painful and technical but at the end of our session I was all set up to use claude seamlessly across any device day or night on my own server just like he promised so it's been amazing!",
    name: "Dan Murray",
    role: "Co-founder, Heights. Great British Entrepreneur of the Year 2026",
    photo: danMurray,
  },
];
