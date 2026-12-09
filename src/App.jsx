
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ArrowDown,
  ArrowUpRight,
  MoveUpRight,
} from "lucide-react";
import "./App.css";

const BOOKING_URL =
  "https://dashboard.knipklok.nl/shop/857/appointment/treatment/choose?shopId=857&bId=2690&shopSlug=nidaldebarber&barber=2690&bn=fatahthebarberr&redirect=https://knipklok.nl/shops/nidaldebarber";

const photos = Array.from(
  { length: 8 },
  (_, index) => `/images/foto-${index + 1}.jpg`
);

const services = [
  {
    name: "Knippen + baard",
    detail: "Een complete verzorgde look, inclusief baardafwerking.",
    price: "€25",
  },
  {
    name: "Alleen knippen",
    detail: "Een frisse coupe, strak geknipt tot in detail.",
    price: "€20",
  },
  {
    name: "Lijnen bijwerken",
    detail: "Strakke contouren en een nette afwerking.",
    price: "€15",
  },
  {
    name: "Online betalen",
    detail: "Toeslag bij het vooraf online voldoen van je afspraak.",
    price: "+ €5",
  },
  {
    name: "Te laat komen",
    detail: "Toeslag bij te laat arriveren op je afspraak.",
    price: "+ €5",
  },
];

function BarberPole() {
  const poleRef = useRef();

  const stripeTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f7f5ed";
    ctx.fillRect(0, 0, 1024, 1024);

    const drawStripe = (x, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 170, 0);
      ctx.lineTo(x - 430, 1024);
      ctx.lineTo(x - 600, 1024);
      ctx.closePath();
      ctx.fill();
    };

    for (let x = -1000; x < 2200; x += 340) {
      drawStripe(x, "#c91f32");
      drawStripe(x + 170, "#2455a0");
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    texture.needsUpdate = true;

    return texture;
  }, []);

  useEffect(() => {
    return () => stripeTexture.dispose();
  }, [stripeTexture]);

  useFrame((state, delta) => {
    if (!poleRef.current) return;

    const time = state.clock.elapsedTime;
    const entrance = THREE.MathUtils.smoothstep(time, 0.1, 2.2);

    poleRef.current.position.y = THREE.MathUtils.damp(
      poleRef.current.position.y,
      -0.05 + entrance * 0.08 + Math.sin(time * 1.1) * 0.075,
      3,
      delta
    );

    poleRef.current.rotation.y += delta * 0.12;
    poleRef.current.rotation.z = Math.sin(time * 0.5) * 0.025;
    stripeTexture.offset.x -= delta * 0.12;
  });

  return (
    <group ref={poleRef} position={[0, -4.5, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.48, 3.45, 128, 1, false]} />
        <meshPhysicalMaterial
          map={stripeTexture}
          roughness={0.22}
          metalness={0.12}
          clearcoat={0.9}
          clearcoatRoughness={0.16}
        />
      </mesh>

      <mesh position={[0, 1.77, 0]} castShadow>
        <cylinderGeometry args={[0.53, 0.53, 0.12, 96]} />
        <meshStandardMaterial
          color="#d9ddd5"
          metalness={0.95}
          roughness={0.16}
        />
      </mesh>

      <mesh position={[0, 1.9, 0]} castShadow>
        <sphereGeometry args={[0.19, 48, 32]} />
        <meshPhysicalMaterial
          color="#e8e9e1"
          metalness={0.95}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>

      <mesh position={[0, -1.77, 0]} castShadow>
        <cylinderGeometry args={[0.53, 0.53, 0.12, 96]} />
        <meshStandardMaterial
          color="#d9ddd5"
          metalness={0.95}
          roughness={0.16}
        />
      </mesh>

      <mesh position={[0, -1.91, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.43, 0.18, 64]} />
        <meshStandardMaterial
          color="#303a30"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function PoleScene() {
  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight
        position={[4, 5, 6]}
        intensity={3.2}
        color="#fff9ed"
      />
      <directionalLight
        position={[-4, 1, -3]}
        intensity={2.5}
        color="#B9D7AE"
      />
      <pointLight position={[0, -2, 4]} intensity={1.4} color="#B9D7AE" />
      <pointLight position={[2, 2, -2]} intensity={1.6} color="#ffffff" />
      <BarberPole />
    </>
  );
}

function Navbar() {
  const links = [
    ["Home", "#home"],
    ["Diensten", "#behandelingen"],
    ["Over mij", "#over"],
    ["Mijn werk", "#werk"],
    ["Contact", "#contact"],
  ];

  return (
    <header className="navbar">
      <a href="#home" className="brand">
        FATAH<span>THEBARBER</span><i>.</i>
      </a>

      <nav className="nav-links">
        {links.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>

      <a
        className="book-button"
        href={BOOKING_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Boek een afspraak <ArrowUpRight size={15} />
      </a>
    </header>
  );
}

function Eyebrow({ children }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow-dot" />
      {children}
    </p>
  );
}

function Photo({ src, alt, className = "", loading = "lazy", style }) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      style={style}
      onError={(event) => {
        event.currentTarget.classList.add("photo-not-found");
        event.currentTarget.alt =
          "Foto niet gevonden — controleer public/images";
      }}
    />
  );
}

function App() {
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.add("fatah-site");
    return () => document.body.classList.remove("fatah-site");
  }, []);

  return (
    <div className="site">
      <Navbar />

      <main>
        <section className="hero" id="home">
          <div className="hero-background-word" aria-hidden="true">
            FATAH
          </div>

          <div className="hero-copy">
            <div className="hero-kicker reveal">
              <span className="status-dot" />
              BARBER · AMSTERDAM · EST. 2026
            </div>

            <h1 className="hero-title reveal">
              <span>ELKE</span>
              <span className="title-outline">DAG</span>
              <span className="title-green">FRIS.</span>
            </h1>

            <div className="hero-bottom reveal">
              <p>
                Geen standaard knipbeurt.
                <br />
                Een look die helemaal van jou is.
              </p>

              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-cta"
              >
                <span>BOEK JE AFSPRAAK</span>
                <span className="cta-icon">
                  <ArrowUpRight size={20} />
                </span>
              </a>
            </div>
          </div>

          <div className="hero-art barber-pole-art">
            <div className="pole-glow" />
            <Canvas
              className="barber-pole-canvas"
              camera={{ position: [0, 0, 7], fov: 34 }}
              dpr={[1, 1.7]}
              gl={{ antialias: true, alpha: true }}
            >
              <Suspense fallback={null}>
                <PoleScene />
              </Suspense>
            </Canvas>
          </div>

          <div className="hero-side-note">PRECISIE TOT IN ELK DETAIL.</div>

          <a href="#intro" className="scroll-cue">
            <span>ONTDEK MEER</span>
            <ArrowDown size={15} />
          </a>

          <div className="hero-counter">
            01 <span>/</span> 05
          </div>
        </section>

        <section className="marquee" id="intro">
          <div className="marquee-track">
            {Array.from({ length: 4 }).map((_, index) => (
              <div className="marquee-group" key={index}>
                <span>ALLEEN STRAKKE COUPES</span>
                <i>✳</i>
                <span>GEEN SNELWERK</span>
                <i>✳</i>
                <span>OOG VOOR DETAIL</span>
                <i>✳</i>
              </div>
            ))}
          </div>
        </section>

        <section className="manifesto section-wrap section-spacing">
          <div className="manifesto-index reveal">01 — MIJN FILOSOFIE</div>
          <div className="manifesto-content reveal">
            <Eyebrow>MEER DAN ALLEEN KNIPPEN</Eyebrow>
            <h2>
              JOUW COUPE.
              <br />
              JOUW <span>IDENTITEIT.</span>
            </h2>
            <div className="manifesto-foot">
              <p>
                Een goede coupe verandert niet wie je bent.
                Het laat zien wie je bent. Bij Fatah draait alles
                om precisie, persoonlijke aandacht en een resultaat
                dat bij jouw stijl past.
              </p>
              <a
                href="#over"
                className="round-link"
                aria-label="Meer over Fatah"
              >
                <ArrowDown size={21} />
              </a>
            </div>
          </div>
        </section>

        <section
          className="services section-wrap section-spacing"
          id="behandelingen"
        >
          <div className="section-topline reveal">
            <Eyebrow>02 — MIJN AANBOD</Eyebrow>
            <span>GOED HAAR IS GEEN TOEVAL.</span>
          </div>

          <div className="section-heading reveal">
            <h2>
              DIENSTEN
              <br />
              <span>& PRIJZEN.</span>
            </h2>
            <p>
              Van een frisse coupe tot strakke contouren.
              Bekijk de behandelingen en kies wat bij jou past.
            </p>
          </div>

          <div className="service-list">
            {services.map((service, index) => (
              <a
                className="service-row reveal"
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                key={service.name}
              >
                <span className="service-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="service-info">
                  <h3>{service.name}</h3>
                  <p>{service.detail}</p>
                </div>

                <strong className="service-price">{service.price}</strong>

                <span className="service-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </a>
            ))}
          </div>

          <p className="price-note">
            Alle genoemde prijzen zijn in euro's. De toeslagen gelden
            wanneer de betreffende situatie van toepassing is.
          </p>
        </section>

        <section className="about-section" id="over">
          <div className="about-inner section-wrap">
            <div className="about-image-wrap reveal">
              <Photo
                src={photos[2]}
                alt="Fatah in zijn barbershop"
                className="about-image"
                loading="eager"
                style={{ objectFit: "cover" }}
              />
              <span className="image-index">FTB — AMSTERDAM</span>
              <span className="image-caption">DE PLEK. HET VAK.</span>
            </div>

            <div className="about-copy reveal">
              <Eyebrow>03 — OVER MIJ</Eyebrow>
              <h2>
                OVER
                <br />
                <span>MIJ.</span>
              </h2>
              <p>
                Een goede coupe begint met luisteren. Wat past bij jou?
                Welke stijl zoek je? En hoe zorgen we dat ieder detail klopt?
              </p>
              <p>
                Ik combineer persoonlijke aandacht met oog voor
                afwerking. Geen haastwerk. Gewoon goed vakmanschap.
              </p>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underlined-link"
              >
                KOM IN DE STOEL ZITTEN <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </section>

        <section className="gallery section-wrap section-spacing" id="werk">
          <div className="section-topline reveal">
            <Eyebrow>04 — MIJN WERK</Eyebrow>
            <span>ECHT WERK. ECHTE RESULTATEN.</span>
          </div>

          <div className="gallery-heading reveal">
            <h2>
              RECENTE
              <br />
              <span>KNIPBEURTEN.</span>
            </h2>
            <p>Bekijk mijn recente werk.</p>
          </div>

          <div className="gallery-grid">
            {photos.map((photo, index) => (
              <figure
                className={`gallery-item gallery-item-${index + 1} reveal`}
                key={photo}
              >
                <Photo
                  src={photo}
                  alt={`Knipbeurt van Fatah, foto ${index + 1}`}
                  style={
                    index === 0 || index === 5
                      ? { objectFit: "contain", transform: "none" }
                      : undefined
                  }
                />
                <figcaption>
                  <span>FTB / 0{index + 1}</span>
                  <MoveUpRight size={17} />
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="booking-section" id="boeken">
          <div className="booking-bg-type">BOEK</div>
          <div className="booking-inner section-wrap reveal">
            <Eyebrow>05 — JOUW VOLGENDE STAP</Eyebrow>
            <h2>
              JE KNIPBEURT
              <br />
              <span>WACHT OP JE.</span>
            </h2>
            <p>
              Klaar voor een frisse look? Kies je behandeling
              en plan eenvoudig je afspraak via Knipklok.
            </p>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="booking-button"
            >
              <span>BOEK NU VIA KNIPKLOK</span>
              <ArrowUpRight size={20} />
            </a>
          </div>
        </section>

        <section className="contact section-wrap section-spacing" id="contact">
          <div className="contact-heading reveal">
            <Eyebrow>NEEM CONTACT OP</Eyebrow>
            <h2>
              CONTACT<span>.</span>
            </h2>
          </div>

          <div className="contact-grid">
            <article className="contact-card reveal">
              <span className="contact-label">LOCATIE</span>
              <strong>Amsterdam</strong>
              <p>Exact adres volgt</p>
            </article>

            <article className="contact-card reveal">
              <span className="contact-label">OPENINGSTIJDEN</span>
              <strong>Op afspraak</strong>
              <p>Actuele tijden volgen</p>
            </article>

            <article className="contact-card reveal">
              <span className="contact-label">SOCIAL MEDIA</span>
              <strong>Fatah the Barber</strong>
              <p>Instagram-link volgt</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main section-wrap">
          <a href="#home" className="brand footer-brand">
            FATAH<span>THEBARBER</span><i>.</i>
          </a>
          <p>STRAKKE COUPES. GOEDE SFEER.</p>
          <a href="#home" className="back-top">
            TERUG NAAR BOVEN ↑
          </a>
        </div>

        <div className="footer-bottom section-wrap">
          <span>© {new Date().getFullYear()} FATAHTHEBARBER</span>
          <span>AMSTERDAM · NEDERLAND</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
