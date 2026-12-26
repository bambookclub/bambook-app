import { faces } from "@/lib/reactions";

/** A reaction as a panda's face; the emoji says the same to a screen reader. */
export default function Face({ mark, size = 32 }: { mark: string | null; size?: number }) {
  if (!mark || !faces[mark]) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="face" src={`/pandas/${mark}.webp`} alt={faces[mark]} width={size} height={size} />;
}
