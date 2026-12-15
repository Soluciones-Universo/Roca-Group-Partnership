// Separate scroll tracks allow the copy and the product to come to rest
// independently, without duplicating a form or changing its tab order.
export default function Chapter({ id, children, demo, demoId }) {
  return (
    <section id={id} className="split">
      <div className="beat" data-beat="copy">
        <div className="copy">{children}</div>
      </div>
      <div id={demoId} className="beat" data-beat="demo">
        {demo}
      </div>
    </section>
  );
}
