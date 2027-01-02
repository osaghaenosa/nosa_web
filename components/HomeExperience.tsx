"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PortraitImg } from "@/components/PortraitImg";
import {
  CONTACT_EMAIL,
  HERO_CHIPS,
  PLACEHOLDERS,
  PROJECTS,
} from "@/lib/portfolio-data";

export function HomeExperience() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<HTMLElement | null>(null);
  const mkRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Cursor parallax on home stage
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    if (
      !(
        window.matchMedia &&
        window.matchMedia("(hover:hover) and (pointer:fine)").matches
      )
    ) {
      return;
    }
    const onMove = (e: PointerEvent) => {
      st.style.setProperty(
        "--mx",
        ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3)
      );
      st.style.setProperty(
        "--my",
        ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3)
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Story: reveal on scroll, image parallax, journey trail
  useEffect(() => {
    const story = storyRef.current;
    const trail = trailRef.current;
    const mk = mkRef.current;
    if (!story || !trail || !mk) return;

    const rm = !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion:reduce)").matches
    );

    const items = story.querySelectorAll(
      ".intro>*,.chap h2,.chap p,.chap figure,.bleed blockquote,.projects>*,.testi>*,.outro>*"
    );
    items.forEach((el) => el.classList.add("rv"));

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && !rm) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io?.unobserve(e.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      items.forEach((el) => io?.observe(el));
    } else {
      items.forEach((el) => el.classList.add("in"));
    }

    const pxs = story.querySelectorAll<HTMLElement>(".px");
    const chaps = story.querySelectorAll<HTMLElement>(".chap");
    let tk = 0;

    const frame = () => {
      tk = 0;
      const vh = window.innerHeight;
      items.forEach((el) => {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < vh * 0.96) {
          el.classList.add("in");
          io?.unobserve(el);
        }
      });
      if (!rm) {
        pxs.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) return;
          const pr = Math.max(
            -1,
            Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)
          );
          const child = el.firstElementChild as HTMLElement | null;
          if (child) {
            child.style.transform = `translate3d(0,${(
              -pr *
              r.height *
              (el.classList.contains("bleed") ? 0.14 : 0.08)
            ).toFixed(1)}px,0)`;
          }
        });
      }

      const sr = story.getBoundingClientRect();
      const pg = Math.max(
        0,
        Math.min(1, (-sr.top + vh * 0.3) / Math.max(1, sr.height - vh * 0.3))
      );
      trail.classList.toggle("on", sr.top < vh * 0.5 && sr.bottom > vh * 0.5);
      trail.style.setProperty("--p", `${(pg * 100).toFixed(2)}%`);
      let cur = 0;
      chaps.forEach((c, i) => {
        if (c.getBoundingClientRect().top < vh * 0.5) cur = i + 1;
      });
      mk.textContent = cur === 0 ? "·" : cur > 8 ? "E" : String(cur);
    };

    const req = () => {
      if (!tk) tk = requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    req();

    return () => {
      cancelAnimationFrame(tk);
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", req);
      io?.disconnect();
    };
  }, []);

  // Swipe cards: mouse drag support
  useEffect(() => {
    const tr = trackRef.current;
    if (!tr) return;
    let dn = false;
    let sx = 0;
    let sl = 0;

    const onDragStart = (e: DragEvent) => e.preventDefault();
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dn = true;
      sx = e.clientX;
      sl = tr.scrollLeft;
      tr.classList.add("drag");
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dn) tr.scrollLeft = sl - (e.clientX - sx);
    };
    const onPointerUp = () => {
      if (dn) {
        dn = false;
        tr.classList.remove("drag");
      }
    };

    tr.addEventListener("dragstart", onDragStart);
    tr.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      tr.removeEventListener("dragstart", onDragStart);
      tr.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const stepCards = (dir: number) => {
    const tr = trackRef.current;
    if (!tr) return;
    const card = tr.querySelector<HTMLElement>(".pcard");
    const rm = !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion:reduce)").matches
    );
    const stepW = (card ? card.offsetWidth : 300) + 20;
    tr.scrollBy({ left: dir * stepW, behavior: rm ? "auto" : "smooth" });
  };

  const scrollToStory = () => {
    const story = storyRef.current;
    if (!story) return;
    const rm = !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion:reduce)").matches
    );
    story.scrollIntoView({ behavior: rm ? "auto" : "smooth" });
  };

  return (
    <div className="view-home">
      <aside className="trail" ref={trailRef} aria-hidden="true">
        <i className="fill" />
        <b className="mk" ref={mkRef}>
          ·
        </b>
      </aside>

      <div className="hero">
        <div className="stage" ref={stageRef} id="stage">
          <div className="avatar">
            <div>
              <PortraitImg
                alt="Nosa Osaghae portrait"
                width={400}
                height={400}
              />
            </div>
          </div>
          <div className="chips">
            {HERO_CHIPS.map((chip) => (
              <Link
                key={chip.cls}
                className={`chip ${chip.cls}`}
                href="/works"
                aria-label={chip.label}
              >
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={chip.src}
                    alt={chip.alt}
                    width={100}
                    height={100}
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <h1 className="say">
          Hello, my name is Nosa. <em>I edit, I code, I build.</em>
        </h1>

        <div className="cta">
          <span className="open">
            <span className="dot" aria-hidden="true" />
            Open to new roles
          </span>
          <a className="btn" href={`mailto:${CONTACT_EMAIL}`}>
            <span className="roll">
              <span data-t="Contact Me">Contact Me</span>
            </span>
          </a>
        </div>

        <button className="cue" type="button" onClick={scrollToStory}>
          Scroll to read the story <span aria-hidden="true">↓</span>
        </button>
      </div>

      <div className="story" ref={storyRef} id="story">
        <div className="wrap intro">
          <p className="eyebrow">The story</p>
          <h2 className="title">The Boy Who Refused to Stay in One Lane</h2>
          <p className="lede">
            A story about curiosity, creativity, ambition, and the journey of
            Nosa Osaghae.
          </p>
        </div>

        <article className="wrap chap">
          <div className="ch-h">
            <span className="ch-n">01</span>
            <h2>A Mind That Couldn’t Settle</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch01-gate.jpg"
                alt="Nosa Osaghae standing outside gated campus grounds in a blazer"
                width={800}
                height={1000}
                style={{ objectPosition: "center 22%" }}
              />
            </figure>
            <div>
              <p>Some people grow up knowing exactly what they want to become.</p>
              <p>
                Others spend their lives discovering new things, developing
                different interests, and constantly wondering what else they
                could do.
              </p>
              <p>Nosa Osaghae belongs to the second category.</p>
              <p>
                His curiosity has always extended beyond one particular field.
                Technology fascinated him. So did creativity, business,
                programming, design, and the endless possibilities that came
                with the internet.
              </p>
              <p>
                He wasn’t just interested in using technology. He wanted to
                understand how things worked and how he could create something
                of his own.
              </p>
              <p>
                He studied Mathematics at Ambrose Alli University, graduating in
                2024.
              </p>
              <p>
                But getting a degree didn’t mean his learning journey was over.
                If anything, it was just another starting point.
              </p>
              <p>
                Over the years, he explored programming, web development,
                content creation, and several other creative and technical
                disciplines.
              </p>
            </div>
          </div>
        </article>

        <article className="wrap chap alt">
          <div className="ch-h">
            <span className="ch-n">02</span>
            <h2>The Unexpected Obsession</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch02-studio-phone.jpg"
                alt="Nosa Osaghae smiling in a studio holding his phone"
                width={800}
                height={1000}
                style={{ objectPosition: "center 18%" }}
              />
            </figure>
            <div>
              <p>
                In early 2026, Nosa began taking video editing more seriously.
              </p>
              <p>
                He didn’t have an expensive workstation or a sophisticated
                studio.
              </p>
              <p>He started with his phone.</p>
              <p>
                He explored editing, sound design, cinematography, pacing,
                transitions, and the psychology behind keeping someone’s
                attention.
              </p>
              <p>
                He discovered that editing wasn’t simply about putting clips
                together.
              </p>
              <p>It was about making people feel something.</p>
              <p>
                A few seconds could communicate an idea that would otherwise
                take several minutes. A sound effect could completely change the
                atmosphere of a scene. A well-timed transition could make an
                ordinary video feel cinematic.
              </p>
              <p>He became fascinated.</p>
              <p>And he learned quickly.</p>
              <p>
                Within months, he had developed skills that would take many
                people considerably longer to explore.
              </p>
              <p>But there was a problem.</p>
              <p>He needed money.</p>
              <p>
                Not just to buy equipment, but to create more opportunities for
                himself.
              </p>
              <p>So he made a decision.</p>
              <p>
                He bought a phone using borrowed money, intending to use it to
                improve his editing work.
              </p>
              <p>
                It wasn’t the safest financial decision, but he had a plan.
              </p>
              <p>
                He would use the phone to create, find clients, and earn enough
                to pay back the debt.
              </p>
              <p>And that was exactly what happened.</p>
              <p>
                Within a few months, he had paid off the debt through his
                editing work.
              </p>
              <p>
                He had also earned approximately $1,000 from video editing.
              </p>
              <p>
                For someone who had only recently started taking the craft
                seriously, that was more than just money.
              </p>
              <p>It was evidence.</p>
              <p>
                Evidence that something he had learned on his own could become
                something people were willing to pay for.
              </p>
            </div>
          </div>
        </article>

        <div className="bleed px">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/story/bleed01-frame.jpg"
            alt="Nosa Osaghae framing a shot with his hands"
            width={1600}
            height={700}
            style={{ objectPosition: "center 38%" }}
          />
          <blockquote>It was about making people feel something.</blockquote>
        </div>

        <article className="wrap chap">
          <div className="ch-h">
            <span className="ch-n">03</span>
            <h2>Building Things That Don’t Exist Yet</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch03-team-office.jpg"
                alt="Nosa Osaghae standing with collaborators in an office"
                width={800}
                height={1000}
                style={{ objectPosition: "center 22%" }}
              />
            </figure>
            <div>
              <p>But video editing wasn’t the only thing happening.</p>
              <p>Somewhere between editing projects, Nosa was still building.</p>
              <p>He had an entrepreneurial side that refused to stay quiet.</p>
              <p>
                There was Zacnos Technology, a company he co-founded, with
                ambitions to build a serious technology business.
              </p>
              <p>
                There was Zacnos Inventory, a software product designed to help
                businesses manage their inventory, branches, products, and
                operations.
              </p>
              <p>There were other ideas, too.</p>
              <p>
                Sharp Aza, a financial technology concept built around bill
                payments, gift cards, cryptocurrency conversions, and referrals.
              </p>
              <p>
                And then there were smaller experiments, unfinished
                applications, integrations, and technical challenges.
              </p>
              <p>
                He was learning how to connect APIs, build backends, create
                interfaces, deploy applications, and solve problems that didn’t
                always have straightforward answers.
              </p>
              <p>Sometimes, the challenge wasn’t writing the code.</p>
              <p>It was getting a payment provider to cooperate.</p>
              <p>
                Sometimes, it was figuring out why an API wasn’t returning the
                expected information.
              </p>
              <p>
                Sometimes, it was discovering that a project needed another
                three things before it could work properly.
              </p>
              <p>But he kept experimenting.</p>
              <p>
                Because there was something he enjoyed about taking an idea that
                existed only in his head and gradually turning it into something
                real.
              </p>
              <p>He wasn’t just interested in having ideas.</p>
              <p>He wanted to ship them.</p>
            </div>
          </div>
        </article>

        <section className="wrap projects">
          <p className="eyebrow">Projects done so far</p>
          <h2>What he’s built and made</h2>
          <div className="swipe">
            <div className="track" ref={trackRef} id="track">
              {PROJECTS.map((proj) => (
                <article className="pcard" key={proj.title}>
                  <span className="ico">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proj.icon}
                      alt={proj.iconAlt}
                      width={100}
                      height={100}
                    />
                  </span>
                  <h3>{proj.title}</h3>
                  <small>{proj.role}</small>
                  <p>{proj.description}</p>
                  {proj.href ? (
                    proj.href.startsWith("http") ? (
                      <a
                        href={proj.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "inline-block",
                          marginTop: "12px",
                          fontSize: "13px",
                          fontWeight: 600,
                          textDecoration: "underline",
                          textUnderlineOffset: "4px",
                        }}
                      >
                        Visit {proj.title} ↗
                      </a>
                    ) : (
                      <Link
                        href={proj.href}
                        style={{
                          display: "inline-block",
                          marginTop: "12px",
                          fontSize: "13px",
                          fontWeight: 600,
                          textDecoration: "underline",
                          textUnderlineOffset: "4px",
                        }}
                      >
                        View portfolio →
                      </Link>
                    )
                  ) : null}
                </article>
              ))}
            </div>
            <div className="ctrl">
              <span>Swipe or drag →</span>
              <div>
                <button
                  type="button"
                  onClick={() => stepCards(-1)}
                  aria-label="Previous project"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => stepCards(1)}
                  aria-label="Next project"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </section>

        <article className="wrap chap alt">
          <div className="ch-h">
            <span className="ch-n">04</span>
            <h2>The Invisible Wall</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch04-client-meeting.jpg"
                alt="Nosa Osaghae in a business meeting across a desk"
                width={800}
                height={1000}
                style={{ objectPosition: "center 24%" }}
              />
            </figure>
            <div>
              <p>Then came one of the most frustrating parts of the journey.</p>
              <p>Finding customers.</p>
              <p>
                Nosa had developed his editing skills. He had created a
                portfolio. He had improved his online presence and started
                positioning himself as a video editor.
              </p>
              <p>
                He wanted to work with serious clients, preferably international
                businesses and creators who understood the value of good
                storytelling.
              </p>
              <p>
                He wasn’t interested in spending his time editing videos for
                almost nothing.
              </p>
              <p>
                He wanted to earn $50 per video, then $100, eventually $200 or
                $300 and beyond.
              </p>
              <p>So he started reaching out.</p>
              <p>And reaching out.</p>
              <p>And reaching out.</p>
              <p>
                He sent more than 500 tailored cold emails in approximately a
                month.
              </p>
              <p>The result?</p>
              <p>Zero responses.</p>
              <p>LinkedIn wasn’t much better.</p>
              <p>
                Messages went unread. Others received no replies. Potential
                opportunities disappeared before conversations could even begin.
              </p>
              <p>It was frustrating because there was a strange contradiction.</p>
              <p>He knew he could edit.</p>
              <p>He knew he could create.</p>
              <p>He knew he had something valuable to offer.</p>
              <p>But the market wasn’t responding.</p>
              <p>And that introduced a completely different lesson.</p>
              <p>
                Being good at something and knowing how to sell it are two very
                different skills.
              </p>
              <p>
                He began exploring sales strategies, cold email systems, Apollo,
                positioning, negotiation, and even the possibility of having a
                separate sales-facing identity to handle business conversations.
              </p>
              <p>
                He was beginning to understand that building a successful
                creative career required more than creativity.
              </p>
              <p>It required distribution.</p>
              <p>It required communication.</p>
              <p>
                It required getting the right people to notice the value of what
                you could do.
              </p>
              <p>
                And perhaps most importantly, it required learning how to turn
                attention into money.
              </p>
            </div>
          </div>
        </article>

        <div className="bleed px">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/story/bleed02-sky-resolve.jpg"
            alt="Nosa Osaghae outdoors beneath open clouds"
            width={1600}
            height={700}
            style={{ objectPosition: "center 14%" }}
          />
          <blockquote>
            Being good at something and knowing how to sell it are two very
            different skills.
          </blockquote>
        </div>

        <article className="wrap chap">
          <div className="ch-h">
            <span className="ch-n">05</span>
            <h2>The Uncomfortable Reality of Being a Creator</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch05-creator-mic.jpg"
                alt="Nosa Osaghae filming content outdoors with a wireless microphone"
                width={800}
                height={1000}
                style={{ objectPosition: "center 22%" }}
              />
            </figure>
            <div>
              <p>There was another challenge.</p>
              <p>Nosa wanted to create content about his journey.</p>
              <p>
                He wanted to share ideas about video editing, technology, AI,
                business, and the things he was learning.
              </p>
              <p>He experimented with TikTok and Instagram.</p>
              <p>
                At one point, his TikTok account reached 500 followers and
                accumulated thousands of likes, with individual videos reaching
                tens of thousands of views.
              </p>
              <p>
                He also had experience with a YouTube channel in the finance and
                economics niche that crossed 1,000 subscribers, with one video
                surpassing 120,000 views.
              </p>
              <p>He understood the potential of content.</p>
              <p>
                But he also experienced the unpredictable side of social media.
              </p>
              <p>
                Accounts struggling to get visibility. Videos receiving barely
                any views. Instagram suspensions. Engagement dropping after
                periods of inactivity.
              </p>
              <p>
                It was a reminder that creating good content doesn’t
                automatically guarantee distribution.
              </p>
              <p>Still, he kept thinking about content.</p>
              <p>
                Not necessarily because he wanted to become an internet
                celebrity.
              </p>
              <p>
                He saw content as an opportunity to build an audience, establish
                credibility, attract clients, and eventually sell products.
              </p>
              <p>He was beginning to see the bigger picture.</p>
              <p>
                A person who can create something valuable, communicate its
                value, and distribute it effectively has a powerful combination
                of skills.
              </p>
            </div>
          </div>
        </article>

        <article className="wrap chap alt">
          <div className="ch-h">
            <span className="ch-n">06</span>
            <h2>The World Is Changing Again</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch06-sunlight.jpg"
                alt="Nosa Osaghae outdoors in bright sunlight"
                width={800}
                height={1000}
                style={{ objectPosition: "center 22%" }}
              />
            </figure>
            <div>
              <p>Then came AI.</p>
              <p>
                And suddenly, the rules seemed to be changing all over again.
              </p>
              <p>
                Tools that once required specialised knowledge were becoming
                accessible to almost everyone.
              </p>
              <p>
                People could generate images, videos, websites, presentations,
                voiceovers, and even entire applications with AI.
              </p>
              <p>
                For someone like Nosa, who had spent years exploring technology
                and creativity, this was both exciting and slightly unsettling.
              </p>
              <p>What would happen to video editing?</p>
              <p>Would clients still pay for editors?</p>
              <p>Would people prefer to do everything themselves?</p>
              <p>Would the value of technical skills decrease?</p>
              <p>But he began noticing something interesting.</p>
              <p>
                As AI made creating things easier, another problem became more
                important.
              </p>
              <p>Knowing what to create.</p>
              <p>Knowing who needs it.</p>
              <p>Knowing how to position it.</p>
              <p>And knowing how to sell it.</p>
              <p>
                Perhaps the opportunity wasn’t simply to teach people how to use
                AI.
              </p>
              <p>
                Perhaps it was to teach people how to use their skills,
                knowledge, and available tools to create something people would
                actually pay for.
              </p>
              <p>That was a different conversation.</p>
              <p>And it was one he was increasingly interested in having.</p>
            </div>
          </div>
        </article>

        <article className="wrap chap">
          <div className="ch-h">
            <span className="ch-n">07</span>
            <h2>The Man Behind the Projects</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch07-environment.jpg"
                alt="Nosa Osaghae standing on a sandy street beside a wooden bench and zinc shed"
                width={800}
                height={1000}
                style={{ objectPosition: "center 20%" }}
              />
            </figure>
            <div>
              <p>
                Of course, there is another side to Nosa’s story that doesn’t
                appear in project screenshots or portfolio websites.
              </p>
              <p>The environment.</p>
              <p>The limitations.</p>
              <p>The equipment.</p>
              <p>The electricity.</p>
              <p>The internet.</p>
              <p>The shared living space.</p>
              <p>
                The reality of trying to build a creative career without always
                having the ideal conditions to do so.
              </p>
              <p>He doesn’t have every resource he wants.</p>
              <p>
                His laptop isn’t a powerful editing workstation. His creative
                setup isn’t the dream studio he imagines. Sometimes, even
                recording a simple video requires finding a way to work around
                his surroundings.
              </p>
              <p>
                But these limitations haven’t stopped him from exploring.
              </p>
              <p>He has learned to work with what is available.</p>
              <p>
                And perhaps that explains something about his personality.
              </p>
              <p>He is constantly looking for another way.</p>
              <p>If one tool isn’t working, he looks for another.</p>
              <p>
                If a business model isn’t working, he considers a different one.
              </p>
              <p>
                If a project is too expensive to build conventionally, he looks
                for APIs, integrations, and cheaper alternatives.
              </p>
              <p>
                If an opportunity isn’t producing results, he starts examining
                the system behind it.
              </p>
              <p>He is not always certain what the next move should be.</p>
              <p>But he rarely runs out of things to try.</p>
            </div>
          </div>
        </article>

        <div className="bleed px">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/story/bleed03-looking-up.jpg"
            alt="Nosa Osaghae looking upward against blue sky and white clouds"
            width={1600}
            height={700}
            style={{ objectPosition: "center 12%" }}
          />
          <blockquote>He is constantly looking for another way.</blockquote>
        </div>

        <article className="wrap chap alt">
          <div className="ch-h">
            <span className="ch-n">08</span>
            <h2>The Next Version</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/ch08-creative-studio.jpg"
                alt="Nosa Osaghae inside a creative studio"
                width={800}
                height={1000}
                style={{ objectPosition: "center 22%" }}
              />
            </figure>
            <div>
              <p>December 2026.</p>
              <p>Nosa is still figuring things out.</p>
              <p>
                He has experimented with programming, built software products,
                explored entrepreneurship, created videos, earned money from
                editing, tried content creation, and spent countless hours
                thinking about how to turn his abilities into a sustainable
                business.
              </p>
              <p>He has made progress.</p>
              <p>
                He has also encountered disappointments that aren’t particularly
                exciting to talk about.
              </p>
              <p>Some projects haven’t reached the level he imagined.</p>
              <p>Some opportunities haven’t materialised.</p>
              <p>Some of his best ideas are still ideas.</p>
              <p>
                And the gap between where he is and where he wants to be remains
                significant.
              </p>
              <p>But there is one thing worth noticing.</p>
              <p>
                He is no longer approaching the world from just one direction.
              </p>
              <p>He understands technology.</p>
              <p>He understands creativity.</p>
              <p>
                He understands how businesses operate, at least enough to keep
                experimenting with building them.
              </p>
              <p>He is learning sales.</p>
              <p>He is exploring AI.</p>
              <p>
                And he is increasingly discovering that these interests don’t
                necessarily have to compete with one another.
              </p>
              <p>They can work together.</p>
              <p>
                A developer who understands storytelling can build better
                products.
              </p>
              <p>
                A video editor who understands business can sell more valuable
                services.
              </p>
              <p>
                A creator who understands technology can build tools that solve
                problems.
              </p>
              <p>
                And an entrepreneur who understands all three has more ways to
                create opportunities.
              </p>
              <p>
                Maybe the goal was never to become just a video editor, just a
                developer, or just a businessman.
              </p>
              <p>
                Maybe the real goal was to become someone capable of building
                things, telling stories, and turning ideas into opportunities.
              </p>
              <p>Someone who can create value in more than one way.</p>
            </div>
          </div>
        </article>

        <section className="wrap testi">
          <p className="eyebrow">In their words</p>
          <h2>What clients say after working with Nosa</h2>
          <div className="tgrid">
            <figure className="tcard" style={{ margin: 0 }}>
              <span className="qm" aria-hidden="true">
                “
              </span>
              <p className="tq">
                I honestly didn’t believe this level of creativity could come
                from this part of the world. Nosa proved me wrong with every
                single edit he delivered.
              </p>
              <div className="who">
                <span className="av">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PLACEHOLDERS.avatar}
                    alt="Client avatar 1"
                    width={96}
                    height={96}
                  />
                </span>
                <div>
                  <b>Client Name</b>
                  <small>Role, Company</small>
                </div>
              </div>
            </figure>

            <figure className="tcard" style={{ margin: 0 }}>
              <span className="qm" aria-hidden="true">
                “
              </span>
              <p className="tq">
                He understood my vision straight away and turned it into
                something better than I had imagined. The videos got attention,
                and the results followed.
              </p>
              <div className="who">
                <span className="av">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PLACEHOLDERS.avatar}
                    alt="Client avatar 2"
                    width={96}
                    height={96}
                  />
                </span>
                <div>
                  <b>Client Name</b>
                  <small>Role, Company</small>
                </div>
              </div>
            </figure>

            <figure className="tcard" style={{ margin: 0 }}>
              <span className="qm" aria-hidden="true">
                “
              </span>
              <p className="tq">
                Professional, fast and endlessly creative. Working with Nosa
                changed my expectations, and the results spoke for themselves.
              </p>
              <div className="who">
                <span className="av">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={PLACEHOLDERS.avatar}
                    alt="Client avatar 3"
                    width={96}
                    height={96}
                  />
                </span>
                <div>
                  <b>Client Name</b>
                  <small>Role, Company</small>
                </div>
              </div>
            </figure>
          </div>
        </section>

        <article className="wrap chap">
          <div className="ch-h">
            <span className="ch-n">E</span>
            <h2>The Story Is Still Being Written</h2>
          </div>
          <div className="ch-grid">
            <figure className="px">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/story/epilogue-vision.jpg"
                alt="Nosa Osaghae editorial portrait in a tailored brown suit and amber glasses"
                width={800}
                height={1000}
                style={{ objectPosition: "center top" }}
              />
            </figure>
            <div>
              <p>
                If you met Nosa today, you might see a video editor trying to
                get more international clients.
              </p>
              <p>Or a developer working on another software idea.</p>
              <p>Or an entrepreneur thinking about his next business.</p>
              <p>
                Or a creator trying to understand how AI will change the way
                people work.
              </p>
              <p>
                But none of those descriptions tells the entire story.
              </p>
              <p>
                Because beneath all the projects, experiments, ambitions, and
                frustrations is someone still trying to answer one important
                question:
              </p>
              <p className="q">
                What can I build with everything I know, everything I have
                learned, and everything I am yet to discover?
              </p>
              <p>He doesn’t have the final answer.</p>
              <p>Not yet.</p>
              <p>
                He is still learning. Still experimenting. Still making
                mistakes. Still trying to find the right opportunities.
              </p>
              <p>And perhaps that is the most interesting part.</p>
            </div>
          </div>
        </article>

        <div className="wrap outro">
          <p className="eyebrow">End of Chapter One · December 2026</p>
          <h2>Let’s build something together.</h2>
          <Link className="btn" href="/contact">
            <span className="roll">
              <span data-t="Get in touch">Get in touch</span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
