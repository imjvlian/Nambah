export default function RoadmapCard({
  title,
  status,
  copy,
}: {
  title: string;
  status: "live" | "foundation" | "planned";
  copy: string;
}) {
  return (
    <article className="acc-roadmap-card">
      <div>
        <strong>{title}</strong>
        <span className={`acc-roadmap-status ${status}`}>
          {status === "live"
            ? "Jalan"
            : status === "foundation"
              ? "Pondasi"
              : "Direncanakan"}
        </span>
      </div>
      <p>{copy}</p>
    </article>
  );
}
