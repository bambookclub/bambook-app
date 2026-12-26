import { notFound } from "next/navigation";

// Any address the app does not have shows its own "not found" page.
export default function Missing() {
  notFound();
}
