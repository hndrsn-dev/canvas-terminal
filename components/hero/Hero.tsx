type HeroProps = {
  visible?: boolean;
};

export function Hero({ visible = true }: HeroProps) {
  return (
    <div
      className={`pointer-events-none text-center transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <h1 className="text-[clamp(2.2rem,4vw,3.4rem)] font-normal leading-tight tracking-[0.02em] text-[var(--ink)]">
        Eron Henderson
      </h1>
      <div className="mx-auto my-5 h-px w-12 bg-[var(--olive)] opacity-60" />
      <p className="mx-auto max-w-[340px] text-[clamp(0.62rem,1.1vw,0.75rem)] uppercase leading-relaxed tracking-[0.12em] text-[var(--ink-mid)]">
        I design technology that respects
        <br />
        the people using it.
      </p>
    </div>
  );
}
