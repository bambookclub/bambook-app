import { siInstagram, siTelegram } from "simple-icons";
import { socials } from "@/lib/socials";

const icons = { Telegram: siTelegram, Instagram: siInstagram };

export default function Socials() {
  return (
    <p className="socials">
      {socials.filter((s) => s.url).map((s) => (
        <a key={s.name} className={s.name.toLowerCase()} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[s.name].path} /></svg>
        </a>
      ))}
    </p>
  );
}
