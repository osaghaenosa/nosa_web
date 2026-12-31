"use client";

import { useEffect, useRef } from "react";
import { DirectContactForm } from "@/components/DirectContactForm";
import type { BuilderBlock, CustomPageRecord } from "@/lib/storage";

function CodeRunner({
  html,
  css,
  js,
}: {
  html: string;
  css: string;
  js: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trimmedJs = js.trim();
    if (!trimmedJs || !containerRef.current) return;

    const script = document.createElement("script");
    script.textContent = `(function(){try{\n${trimmedJs}\n}catch(e){console.error("Custom page JS error:",e);}})();`;
    containerRef.current.appendChild(script);

    return () => {
      script.remove();
    };
  }, [html, css, js]);

  return (
    <div ref={containerRef} className="custom-code-page">
      {css.trim() ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

function HtmlEmbedBlock({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scripts = el.querySelectorAll("script");
    const created: HTMLScriptElement[] = [];
    scripts.forEach((orig) => {
      const s = document.createElement("script");
      if (orig.src) s.src = orig.src;
      else s.textContent = orig.textContent;
      orig.replaceWith(s);
      created.push(s);
    });
    return () => {
      created.forEach((s) => s.remove());
    };
  }, [code]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: code }} />;
}

function renderBlock(block: BuilderBlock, slug: string) {
  const isCentered = block.align === "center";

  switch (block.type) {
    case "hero":
      return (
        <section
          key={block.id}
          className="wrap page"
          style={{
            textAlign: isCentered ? "center" : "left",
            paddingBottom: "clamp(24px,4vw,48px)",
          }}
        >
          {block.subheading ? (
            <p
              style={{
                fontSize: "13px",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--mute)",
                margin: "0 0 14px",
              }}
            >
              {block.subheading}
            </p>
          ) : null}
          {block.heading ? (
            <h2
              style={{
                margin: isCentered ? "0 auto 20px" : "0 0 20px",
                maxWidth: "16ch",
              }}
            >
              {block.heading}
            </h2>
          ) : null}
          {block.body ? (
            <p
              className="lead"
              style={{
                margin: isCentered ? "0 auto 28px" : "0 0 28px",
              }}
            >
              {block.body}
            </p>
          ) : null}
          {block.buttonLabel ? (
            <a className="btn" href={block.buttonHref || "#"}>
              <span className="roll">
                <span data-t={block.buttonLabel}>{block.buttonLabel}</span>
              </span>
            </a>
          ) : null}
        </section>
      );

    case "text":
      return (
        <section
          key={block.id}
          className="wrap"
          style={{
            paddingTop: "clamp(24px,4vw,48px)",
            paddingBottom: "clamp(24px,4vw,48px)",
            textAlign: isCentered ? "center" : "left",
          }}
        >
          {block.heading ? (
            <h3 className="sub" style={{ marginBottom: "16px" }}>
              {block.heading}
            </h3>
          ) : null}
          {block.body ? (
            <p
              style={{
                fontSize: "clamp(17px,1.8vw,21px)",
                lineHeight: 1.65,
                color: "var(--fg)",
                maxWidth: "42em",
                margin: isCentered ? "0 auto" : 0,
                whiteSpace: "pre-wrap",
              }}
            >
              {block.body}
            </p>
          ) : null}
        </section>
      );

    case "feature_grid":
      return (
        <section
          key={block.id}
          className="wrap"
          style={{
            paddingTop: "clamp(24px,4vw,48px)",
            paddingBottom: "clamp(24px,4vw,48px)",
          }}
        >
          <div className="tiles">
            <div className="tile">
              <h3>{block.heading || "Feature One"}</h3>
              <p>{block.body || "Description for feature one."}</p>
            </div>
            <div className="tile">
              <h3>{block.secondaryHeading || "Feature Two"}</h3>
              <p>{block.secondaryBody || "Description for feature two."}</p>
            </div>
          </div>
        </section>
      );

    case "image":
      return (
        <section
          key={block.id}
          className="wrap"
          style={{
            paddingTop: "clamp(20px,3vw,40px)",
            paddingBottom: "clamp(20px,3vw,40px)",
          }}
        >
          <div className="ph" style={{ maxHeight: "560px" }}>
            {block.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={block.imageUrl}
                alt={block.imageAlt || block.heading || "Section image"}
                style={{ width: "100%", maxHeight: "560px", objectFit: "cover" }}
              />
            ) : null}
          </div>
          {block.heading ? (
            <p
              style={{
                marginTop: "12px",
                fontSize: "14px",
                color: "var(--mute)",
              }}
            >
              {block.heading}
            </p>
          ) : null}
        </section>
      );

    case "cta":
      return (
        <section key={block.id} className="wrap outro">
          {block.subheading ? (
            <p className="eyebrow">{block.subheading}</p>
          ) : null}
          {block.heading ? <h2>{block.heading}</h2> : null}
          {block.buttonLabel ? (
            <a className="btn" href={block.buttonHref || "/contact"}>
              <span className="roll">
                <span data-t={block.buttonLabel}>{block.buttonLabel}</span>
              </span>
            </a>
          ) : null}
        </section>
      );

    case "contact_form":
      return (
        <section key={block.id} className="wrap page">
          <DirectContactForm sourcePage={slug} />
        </section>
      );

    case "html_embed":
      return (
        <section key={block.id} className="wrap">
          <HtmlEmbedBlock code={block.code || ""} />
        </section>
      );

    default:
      return null;
  }
}

export function CustomPageRenderer({ page }: { page: CustomPageRecord }) {
  if (page.mode === "code") {
    return <CodeRunner html={page.html} css={page.css} js={page.js} />;
  }

  return (
    <div style={{ paddingBottom: "48px" }}>
      {page.blocks.map((block) => renderBlock(block, page.slug))}
    </div>
  );
}
