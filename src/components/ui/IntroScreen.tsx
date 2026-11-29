interface IntroScreenProps { onBegin: () => void; }

export function IntroScreen({ onBegin }: IntroScreenProps) {
  return <main className="intro-screen">
    <div className="intro-label">ALTAIR / LATENT SPACE</div>
    <div className="intro-layout">
      <section>
        <h1>See the shape<br />of your data.</h1>
        <p>Explore vectors, attention, and changing embeddings in an interactive
          3D workspace. Start with a synthetic sample, then bring your own CSV or JSON.</p>
        <button type="button" onClick={onBegin}>Explore sample data <span aria-hidden="true">↗</span></button>
        <small>Mouse and keyboard ready. Camera gestures are optional.</small>
      </section>
      <figure aria-label="Illustration of a connected point cloud">
        <svg viewBox="0 0 400 360" role="img" aria-label="Connected points">
          <g fill="none" stroke="currentColor" strokeOpacity=".25">
            <path d="M50 180 120 70 220 110 330 55 350 210 240 290 110 310 50 180 220 110 240 290 120 70 350 210 110 310" />
            <path d="M120 70 110 310M50 180 350 210M330 55 240 290" />
          </g>
          {[[50,180],[120,70],[220,110],[330,55],[350,210],[240,290],[110,310]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="currentColor" />)}
        </svg>
        <figcaption>One dataset. Several views. Each tells a different story.</figcaption>
      </figure>
    </div>
    <div className="intro-footer">Synthetic demonstrations / local processing / no account</div>
  </main>;
}
