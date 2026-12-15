export function Portrait({ name }) {
  const path = "equipo/" + name.toLowerCase() + ".webp";
  return (
    <div>
      {!__TEAM_FILES__.includes(path) ? (
        <span className="silhouette" />
      ) : (
        <img loading="lazy" alt="" src={"/" + path} />
      )}
      {name}
    </div>
  );
}
