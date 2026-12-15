import {notFound} from "next/navigation";

// Sends unknown /[locale]/* paths to the localized not-found page.
// Replaced by the Sanity page route in step 6.
export default function CatchAll() {
  notFound();
}
