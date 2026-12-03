import type { ImageMetadata } from "astro";

// What customers have said about the cloud box setup, shown on
// /cloud-box-setup in this order. A row goes in only once the person quoted
// has agreed to it. An empty list renders nothing.
export type Testimonial = {
  // The person's words, without quote marks
  quote: string;
  name: string;
  // Role and company, or the company alone
  role: string;
  photo?: ImageMetadata;
};

export const TESTIMONIALS: Testimonial[] = [];
