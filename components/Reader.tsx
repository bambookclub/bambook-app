/** A person: photo (or first letter) with the panda they have earned next to it. */
export default function Reader({ name, photo, level, label, big }: { name: string; photo?: string; level: number; label?: string; big?: boolean }) {
  return (
    <span className={big ? "reader big" : "reader"}>
      <span className="face">{photo ? <img src={photo} alt="" /> : name.slice(0, 1).toUpperCase()}</span>
      {level >= 0 && <img className="panda" width={185} height={220} src={`/art/p${level}.png`} alt={label ?? ""} />}
    </span>
  );
}
