import { mkdir, rm, writeFile } from "node:fs/promises";
import config from "../site.config.mjs";
import { services } from "./services.mjs";

const output = new URL("../dist/", import.meta.url);
const brand = "Sándor Mihály";
const siteName = brand + " | Masszázs";
const configuredOrigin = process.env.NETLIFY === "true" ? process.env.URL : config.origin;
const origin = configuredOrigin ? new URL(configuredOrigin).origin : "";
const phone = config.telephone.trim();
const phoneURI = phone ? "tel:" + phone.replace(/[^\d+]/g, "") : "";
if (phone && !/^tel:\+[1-9]\d{7,14}$/.test(phoneURI)) {
  throw new Error("A telefonszámot nemzetközi formátumban adja meg, országkóddal.");
}
const locality = config.locality.trim();
const address = [config.postalCode, locality].filter(Boolean).join(" ");
const fullAddress = [address, config.streetAddress].filter(Boolean).join(", ");
const displayAddress = config.streetAddress && !fullAddress.endsWith(".") ? fullAddress + "." : fullAddress;
const mapsUrl = config.mapsUrl?.trim();

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function servicePath(slug) {
  return "/technikak/" + slug + "/";
}

function photo(image, alt, className = "", eager = false) {
  const sizes = { hero: [1536, 1024], studio: [1100, 733], gyogymasszazs: [1080, 720], "lagy-csontkovacsolas": [752, 450], "sport-d-scanner": [752, 450] };
  const [width, height] = sizes[image] ?? [752, 496];
  return `<img class="${className}" src="/media/${image}.webp" width="${width}" height="${height}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function wordmark() {
  return `<a class="wordmark" href="/" aria-label="${brand} – kezdőlap">
    <span class="monogram" aria-hidden="true">SM</span>
    <span class="wordmark-name">${brand}<small>Masszázs</small></span>
  </a>`;
}

function header(home) {
  return `<a class="skip-link" href="#tartalom">Ugrás a tartalomra</a>
  <header class="site-header">
    <div class="wrap header-inner">
      ${wordmark()}
      <nav aria-label="Főmenü">
        <a href="${home ? "" : "/"}#technikak">Technikák</a>
        <a href="${home ? "" : "/"}#rolam">Rólam</a>
        <a href="${home ? "" : "/"}#kapcsolat">Kapcsolat</a>
      </nav>
      <a class="button button-outline header-action" href="${phoneURI || (home ? "#kapcsolat" : "/#kapcsolat")}">Időpont-egyeztetés</a>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="wrap footer-inner">
    ${wordmark()}
    <p>A fényképek illusztrációk.</p>
    <a href="/#kapcsolat">Kapcsolat</a>
  </div></footer>`;
}

function page({ title, description, path, image, imageAlt, structured, body, home = false }) {
  const socialImage = origin ? origin + "/media/" + image + ".jpg" : "";
  return `<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#1b221c">
  <meta name="description" content="${escape(description)}">
  <meta name="robots" content="max-image-preview:large">
  <title>${escape(title)}</title>
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/favicon.png" type="image/png" sizes="96x96">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
  <link rel="stylesheet" href="/site.css">
  <meta property="og:locale" content="hu_HU">
  <meta property="og:site_name" content="${escape(siteName)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">${origin ? `
  <link rel="canonical" href="${escape(origin + path)}">
  <meta property="og:url" content="${escape(origin + path)}">
  <meta property="og:image" content="${escape(socialImage)}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(imageAlt)}">
  <meta name="twitter:image" content="${escape(socialImage)}">
  <meta name="twitter:image:alt" content="${escape(imageAlt)}">` : ""}
  <script type="application/ld+json">${JSON.stringify({"@context": "https://schema.org", "@graph": structured}).replaceAll("<", "\\u003c")}</script>
</head>
<body>
  ${header(home)}
  <main id="tartalom">${body}</main>
  ${footer()}
</body>
</html>
`;
}

function card(service, featured = false) {
  return `<a class="service-card${featured ? " service-card-featured" : ""}" href="${servicePath(service.slug)}">
    <div class="service-photo">${photo(service.image, service.alt)}</div>
    <div class="service-copy">
      <div><span class="eyebrow service-kind">${service.category}</span><h3>${service.name}</h3></div>
      <span class="card-plus" aria-hidden="true"></span>
      <p>${service.summary}</p>
    </div>
  </a>`;
}

function compactCard(service) {
  return `<a class="compact-card" href="${servicePath(service.slug)}">
    ${photo(service.image, service.alt)}
    <div><h3>${service.name}</h3><p>${service.summary}</p></div>
    <span class="card-plus" aria-hidden="true"></span>
  </a>`;
}

function contact() {
  return `<section class="contact-section" id="kapcsolat">
    <div class="wrap contact-inner">
      <div>
        <p class="eyebrow">Kapcsolat</p>
        <h2>Várom hívását <em>szeretettel.</em></h2>
        <p>Első alkalommal átbeszéljük, miért érkezik, és milyen masszázs illik az igényeihez.</p>
      </div>
      <div class="contact-details">
        <span class="monogram" aria-hidden="true">SM</span>
        <h3>${brand}</h3>
        <p>Svéd- és sportmasszőr</p>
        ${displayAddress ? `<p class="contact-address">${escape(displayAddress)}</p>` : ""}
        ${mapsUrl ? `<a class="contact-map" href="${escape(mapsUrl)}">Megnyitás a Google Térképen</a>` : ""}
        ${phone ? `<a class="button button-accent" href="${escape(phoneURI)}">Hívás · ${escape(phone)}</a>` : `<p class="contact-pending">Az időpont-egyeztetéshez szükséges telefonszám hamarosan elérhető.</p>`}
      </div>
    </div>
  </section>`;
}

const heroAlt = "Kézzel végzett vállmasszázs egy csendes, meleg fényű stúdióban";
const homeTitle = "Gyógymasszázs, svéd- és sportmasszázs" + (locality ? " · " + locality : "") + " | " + brand;
const homeDescription = "Gyógymasszázs, svédmasszázs és sportmasszázs Sándor Mihálynál" +
  (locality ? " · " + locality : "") + ". A személyre szabott alkalom állapotfelméréssel indul.";

const homeBody = `
  <section class="hero">
    <div class="hero-image">${photo("hero", heroAlt, "", true)}</div>
    <div class="wrap hero-inner">
      <div class="hero-content">
        <p class="eyebrow hero-eyebrow">Gyógymasszázs, svéd- és sportmasszázs</p>
        <h1>Masszázs, az Ön<br>testére <em>szabva.</em></h1>
        <p class="hero-intro">Minden alkalom felméréssel kezdődik. A masszázs fogásait, ritmusát és erősségét az Ön igényeihez igazítom.</p>
        <div class="hero-actions">
          <a class="button button-accent" href="${phoneURI || "#kapcsolat"}">Időpont-egyeztetés</a>
          <a class="quiet-link" href="#technikak">Technikák megismerése</a>
        </div>
        ${displayAddress ? `<p class="hero-location">${escape(displayAddress)}</p>` : ""}
      </div>
    </div>
  </section>

  <div class="principles">
    <ul class="wrap">
      <li><span class="tick" aria-hidden="true"></span>Állapotfelmérés minden alkalommal</li>
      <li><span class="tick" aria-hidden="true"></span>Személyre szabott masszázs</li>
      <li><span class="tick" aria-hidden="true"></span>Gyógymasszőr, Svéd- és sportmasszőri képesítés</li>
    </ul>
  </div>

  <section class="services-section wrap" id="technikak" aria-labelledby="technikak-cim">
    <div class="section-heading">
      <div><p class="eyebrow">Technikák</p><h2>Masszázs és <em>átmozgatás</em></h2></div>
      <p>Ismerje meg a fogásokat és az eszközöket, amelyek a személyre szabott alkalom részét képezhetik.</p>
    </div>
    <div class="services-grid">${services.slice(0, 7).map((service, index) => card(service, index === 0)).join("\n")}</div>
    <div class="equipment">
      <h3 class="equipment-title">További eszközös technikák</h3>
      <div class="compact-grid">${services.slice(7).map(compactCard).join("\n")}</div>
    </div>
  </section>

  <section class="about-section" id="rolam">
    <div class="wrap about-grid">
      <figure class="studio-image">${photo("studio", "Meleg fényű masszázsstúdió sötét kárpitozású masszázsággyal")}</figure>
      <div class="about-content">
        <p class="eyebrow">Bemutatkozás</p>
        <h2>Sándor <em>Mihály</em></h2>
        <p>Gyógymasszőr, svéd- és sportmasszőr vagyok. A masszázst ahhoz igazítom, hogyan mozog, milyen terhelés éri a mindennapokban, és milyen erősség esik jól Önnek.</p>
        <h3>Képesítéseim</h3>
        <ul class="qualifications">
          <li>Gyógymasszőr</li><li>Sportmasszőr</li><li>Svédmasszőr</li>
          <li>Lágy csontkovácsolás</li><li>Ízületi kimozgatás</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="visit-section wrap" id="elso-alkalom">
    <div class="section-heading">
      <div><p class="eyebrow">Első alkalom</p><h2>Így zajlik <em>a masszázs</em></h2></div>
      <p>Az állapotfelmérés az Ön céljairól, terheléséről, előzményeiről és komfortjáról szól.</p>
    </div>
    <ol class="visit-steps">
      <li><h3>Állapotfelmérés</h3><p>Átbeszéljük, mivel érkezik, mely területekre figyeljünk, és mit érdemes kerülni.</p></li>
      <li><h3>Közös egyeztetés</h3><p>Kiválasztjuk a fogásokat, az erősséget és az esetleges eszközös kiegészítést.</p></li>
      <li><h3>Személyre szabott alkalom</h3><p>Masszázs közben is kérhet változtatást a tempón, a nyomáson vagy az érintett területen.</p></li>
    </ol>
    <div class="faq">
      <div><p class="eyebrow">Tudnivalók</p><h2>Gyakori kérdések</h2></div>
      <div class="faq-items">
        <details><summary>Előre ki kell választanom a technikát?</summary><p>Elég, ha elmondja, miért érkezik. A megfelelő masszázsfogásokat és az opcionális eszközös kiegészítést a felmérés után egyeztetjük.</p></details>
        <details><summary>Hogyan készüljek az első alkalomra?</summary><p>Jelezze előre, ha sérülése, műtétje, tartós panasza vagy beültetett eszköze van, illetve ha várandós vagy véralvadásgátlót szed. Ez segít megbeszélni, milyen fogások és eszközök jöhetnek szóba.</p></details>
        <details><summary>Miben különbözik a svéd- és a sportmasszázs?</summary><p>A <a href="${servicePath("svedmasszazs")}">svédmasszázs</a> klasszikus simító és gyúró fogásokra épül. A <a href="${servicePath("sportmasszazs")}">sportmasszázs</a> célzottan veszi figyelembe a sportágat, az edzés időpontját és a gyakrabban igénybe vett izomcsoportokat.</p></details>
      </div>
    </div>
  </section>
  ${contact()}`;

const providerId = origin + "/#szolgaltato";
const hasStreetAddress = Boolean(locality && config.streetAddress);
const provider = {
  "@type": hasStreetAddress ? "LocalBusiness" : "Person",
  "@id": providerId,
  name: brand,
  ...(origin && {url: origin + "/"}),
  ...(phone && {telephone: phone}),
  ...(hasStreetAddress && mapsUrl && {hasMap: mapsUrl}),
  ...(fullAddress && {address: {
    "@type": "PostalAddress",
    ...(locality && {addressLocality: locality}),
    ...(config.streetAddress && {streetAddress: config.streetAddress}),
    ...(config.postalCode && {postalCode: config.postalCode}),
    addressCountry: "HU",
  }}),
};
const website = {
  "@type": "WebSite",
  "@id": origin + "/#webhely",
  name: siteName,
  inLanguage: "hu-HU",
  ...(origin && {url: origin + "/"}),
};

const homePage = page({
  title: homeTitle,
  description: homeDescription,
  path: "/",
  image: "hero",
  imageAlt: heroAlt,
  structured: [provider, website, {
    "@type": "WebPage",
    "@id": origin + "/#oldal",
    name: homeTitle,
    description: homeDescription,
    inLanguage: "hu-HU",
    isPartOf: {"@id": website["@id"]},
    about: {"@id": providerId},
    ...(origin && {
      url: origin + "/",
      primaryImageOfPage: {"@type": "ImageObject", contentUrl: origin + "/media/hero.webp"},
    }),
  }],
  body: homeBody,
  home: true,
});

await mkdir(output, {recursive: true});
await writeFile(new URL("index.html", output), homePage);

const serviceBySlug = new Map(services.map(service => [service.slug, service]));
for (const service of services) {
  const path = servicePath(service.slug);
  const related = service.relatedSlugs.map(slug => serviceBySlug.get(slug));
  const title = (service.searchName ?? service.name) + " | " + brand;
  const description = service.searchDescription;
  const serviceId = origin + path + "#szolgaltatas";
  const breadcrumbId = origin + path + "#navigacio";

  const body = `
  <div class="detail-top">
    <div class="wrap">
      <nav class="breadcrumbs" aria-label="Oldal helye"><a href="/">Főoldal</a><span aria-hidden="true">/</span><a href="/#technikak">Technikák</a></nav>
      <div class="detail-heading">
        <div>
          <p class="eyebrow">${service.category}</p>
          <h1>${service.name}</h1>
          <p>${service.intro}</p>
          <a class="button button-accent" href="${phoneURI || "/#kapcsolat"}">Időpont-egyeztetés</a>
          ${locality ? `<p class="hero-location">${escape(locality)}</p>` : ""}
        </div>
        <figure>${photo(service.image, service.alt, "", true)}</figure>
      </div>
    </div>
  </div>
  <div class="wrap detail-content">
    <article class="detail-article" aria-label="A technika részletei">
      ${service.sections.map(([label, copy]) => `<section><h2>${label}</h2><p>${copy}</p></section>`).join("\n")}
      ${service.sources.length ? `<aside class="sources" aria-label="Szakmai források"><h2>Szakmai források</h2><ul>${service.sources.map(([label, uri]) => `<li><a href="${escape(uri)}">${escape(label)}</a></li>`).join("")}</ul></aside>` : ""}
    </article>
    <aside class="detail-aside">
      <p class="eyebrow">Az első alkalom</p>
      <h2>Állapotfelméréssel kezdünk</h2>
      <p>A technikát és az erősséget az előzetes egyeztetés és a visszajelzései alapján választjuk ki.</p>
      <a href="/#elso-alkalom">Az alkalom menete</a>
    </aside>
  </div>
  <section class="related">
    <div class="wrap">
      <div class="related-heading"><h2>További technikák</h2><a class="button button-light" href="/">Vissza a főoldalra</a></div>
      <div class="compact-grid">${related.map(compactCard).join("\n")}</div>
    </div>
  </section>`;

  const structured = [
    {
      "@type": "Service",
      "@id": serviceId,
      name: service.name,
      description: service.summary,
      provider: {"@id": providerId},
      ...(origin && {url: origin + path, image: origin + "/media/" + service.image + ".webp"}),
      ...(locality && {areaServed: {"@type": "City", name: locality}}),
    },
    {
      "@type": "WebPage",
      "@id": origin + path + "#oldal",
      name: title,
      description,
      inLanguage: "hu-HU",
      isPartOf: {"@id": website["@id"]},
      mainEntity: {"@id": serviceId},
      ...(origin && {
        url: origin + path,
        breadcrumb: {"@id": breadcrumbId},
        primaryImageOfPage: {"@type": "ImageObject", contentUrl: origin + "/media/" + service.image + ".webp"},
      }),
    },
    provider,
    website,
  ];
  if (origin) {
    structured.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        {"@type": "ListItem", position: 1, name: "Főoldal", item: origin + "/"},
        {"@type": "ListItem", position: 2, name: service.name, item: origin + path},
      ],
    });
  }
  const dir = new URL("." + path, output);
  await mkdir(dir, {recursive: true});
  await writeFile(new URL("index.html", dir), page({
    title,
    description,
    path,
    image: service.image,
    imageAlt: service.alt,
    structured,
    body,
  }));
}

if (origin) {
  const pages = [
    {path: "/", images: ["hero", "studio"]},
    ...services.map(service => ({path: servicePath(service.slug), images: [service.image]})),
  ];
  const entries = pages.map(({path, images}) => {
    const imageEntries = images.map(image => `    <image:image><image:loc>${escape(origin + "/media/" + image + ".webp")}</image:loc></image:image>`).join("\n");
    return `  <url>\n    <loc>${escape(origin + path)}</loc>\n${imageEntries}\n  </url>`;
  }).join("\n");
  await writeFile(new URL("sitemap.xml", output), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries}\n</urlset>\n`);
} else {
  await rm(new URL("sitemap.xml", output), {force: true});
}
await writeFile(new URL("robots.txt", output), "User-agent: *\nAllow: /\n" + (origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""));
