import { notFound } from "next/navigation";

// Any unknown address shows the site's "page not found" screen with the header and footer.
export default function CatchAll() {
  notFound();
}
