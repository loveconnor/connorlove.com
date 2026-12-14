import { mediaById, type Project } from "@/content/registry";
import { terniveStudies, type TerniveProof } from "@/content/ternive";
import { Artifact } from "@/components/composition/media";
import { FigureProof, KerningProof, OpticalProof } from "./ternive-controls";
import "./ternive-study.css";

function WorkingProof() {
  return (
    <div className="proof-working">
      <div className="proof-sheet">
        <h3>The morning edition</h3>
        <p>The first train left Zürich just after eight. By the time we reached the lake, the clouds had lifted and the water looked almost white.</p>
        <p>Across the aisle, a woman opened a newspaper. A bold headline ran across the fold. Beneath it, the same letters appeared again at a fraction of their size.</p>
        <em>“Look at the spaces.”</em>
      </div>
      <div className="proof-sheet proof-tint">
        <div className="proof-label">Overview <span>December 2026</span></div>
        <p>Available balance</p>
        <strong>$12,840.50</strong>
        <dl>
          <div><dt>Studio rent</dt><dd>−1,480.00</dd></div>
          <div><dt>Print proofs</dt><dd>−264.50</dd></div>
          <div><dt>Identity design</dt><dd>+4,200.00</dd></div>
        </dl>
      </div>
    </div>
  );
}

function Proof({ name, weights }: { name: TerniveProof; weights: string[] }) {
  switch (name) {
    case "construction":
    case "anatomy":
    case "join":
    case "terminals":
      return <Artifact media={mediaById.get(`ternive.${name}`)!} caption={false} />;
    case "kerning":
      return <KerningProof />;
    case "optical":
      return <OpticalProof />;
    case "weight":
      return (
        <div className="proof-sheet proof-tint">
          {weights.map((label, i) => (
            <div className="proof-weight" key={label}>
              <span>{300 + i * 100}</span>
              <span>{label}</span>
              <p style={{ fontWeight: 300 + i * 100 }}>Everything in place.</p>
            </div>
          ))}
        </div>
      );
    case "italic":
      return (
        <div className="proof-sheet proof-accent proof-italic">
          <div className="proof-pair">
            <div><div className="proof-label">Upright</div>agf</div>
            <div><div className="proof-label">Italic · 10°</div><em>agf</em></div>
          </div>
          <p><em>A passing thought.</em></p>
        </div>
      );
    case "figures":
      return <FigureProof />;
    case "mono":
      return (
        <div className="proof-sheet proof-accent proof-mono">
          <div className="proof-label">Ternive Mono <span>300 — 800</span></div>
          <p>O0 Il1 <em>O0 Il1</em></p>
          <pre>
            <em>{"// One cell per character"}</em>{"\n"}
            <strong>const</strong>{' cells = ["W", ".", "i"];\n'}
            <strong>const</strong> width = cells.length * 600;
          </pre>
        </div>
      );
    case "working":
      return <WorkingProof />;
    case "characters":
      return (
        <div className="proof-sheet proof-characters">
          <p>ABCDEFGHIJKLM<br />NOPQRSTUVWXYZ<br />abcdefghijklm<br />nopqrstuvwxyz</p>
          <div>Ångström &nbsp; Łódź &nbsp; São Paulo &nbsp; İstanbul</div>
          <em>Crème brûlée &nbsp; Straße &nbsp; Dvořák &nbsp; Zürich</em>
        </div>
      );
  }
}

export function TerniveStudy({ project }: { project: Project }) {
  return (
    <article className="section type-study" aria-label="Drawing Ternive">
      <header className="proof-sheet proof-accent proof-noon">
        <div className="proof-label">Ternive <span>First proof &nbsp; / &nbsp; n + o</span></div>
        <h2>{project.decision.title}</h2>
        <p>noon</p>
        <div>{project.decision.body}</div>
      </header>
      {terniveStudies.map(({ title, paragraphs, proof }, i) => (
        <section className="study-chapter" key={proof} id={proof}>
          <div className="study-text">
            <h2><span>{String(i + 1).padStart(2, "0")}</span>{title}</h2>
            <div>{paragraphs.map(t => <p className="t-body" key={t}>{t}</p>)}</div>
          </div>
          <Proof name={proof} weights={project.stack} />
        </section>
      ))}
    </article>
  );
}
