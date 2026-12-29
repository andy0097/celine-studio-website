/**
 * The site's content as Sanity documents: the copy that used to live in
 * src/content/*.ts (English) with a Romanian draft next to it.
 *
 * Used twice:
 * - `npm run seed` writes it to seed/production.ndjson and imports it into
 *   the dataset (images are uploaded from /public), see scripts/seed.ts;
 * - the site falls back to it when the dataset doesn't have a document yet
 *   (or Sanity can't be reached), so pages always render (src/sanity/lib/fetch.ts).
 *
 * After the import, Sanity is the source: edit there, not here.
 * Placeholders (XX values, team, venues, FAQ drafts) are marked as in the design.
 * Romanian is a draft to review with Celine (decision 0.3).
 */
import { button, img, item, L, lines, ref, refItem, richText, slugs, type Doc, type Loc, type SeedAsset } from "./helpers";

/* ---------- Image files (public/) ---------- */

const A = {
  livingRoom: { id: "image-seed-living-room", path: "images/hero/living-room.png", width: 2852, height: 1864 },
  livingRoomSketch: { id: "image-seed-living-room-sketch", path: "images/hero/living-room_sketch.png", width: 1456, height: 720 },
  livingRoomPanel: { id: "image-seed-living-room-panel", path: "images/projects/living-room_panel.png", width: 386, height: 467 },
  kitchen: { id: "image-seed-kitchen", path: "images/projects/kitchen.png", width: 1440, height: 1920 },
  kitchenPanel: { id: "image-seed-kitchen-panel", path: "images/projects/kitchen_panel.png", width: 600, height: 726 },
  dining: { id: "image-seed-dining", path: "images/projects/dining.png", width: 1440, height: 1920 },
  diningPanel: { id: "image-seed-dining-panel", path: "images/projects/dining_panel.png", width: 620, height: 750 },
  bathroom: { id: "image-seed-bathroom", path: "images/projects/residential/bathroom.png", width: 1440, height: 1084 },
  bathroomSketch: { id: "image-seed-bathroom-sketch", path: "images/projects/residential/bathroom_sketch.png", width: 616, height: 464 },
  lighting: { id: "image-seed-lighting", path: "images/custom-elements/lighting.png", width: 1080, height: 1440 },
  kitchenJoinery: { id: "image-seed-kitchen-joinery", path: "images/projects/kitchen.png", width: 1440, height: 1920 },
  staircase: { id: "image-seed-staircase", path: "images/custom-elements/staircase.png", width: 1440, height: 1920 },
  streetCoffeeBar: { id: "image-seed-street-coffee-bar", path: "images/projects/horeca/street-coffee-bar.jpg", width: 1800, height: 2400 },
  pizzaLabSeating: { id: "image-seed-pizza-lab-seating", path: "images/projects/horeca/pizza-lab-seating.jpg", width: 2880, height: 1920 },
  pizzaLabCounter: { id: "image-seed-pizza-lab-counter", path: "images/projects/horeca/pizza-lab-counter.jpg", width: 1600, height: 2400 },
  pizzaLabOwners: { id: "image-seed-pizza-lab-owners", path: "images/projects/horeca/pizza-lab-owners.jpg", width: 1200, height: 1600 },
  kitchenArch: { id: "image-seed-kitchen-arch", path: "images/projects/residential/kitchen-arch.jpg", width: 1590, height: 2000 },
  livingDining: { id: "image-seed-living-dining", path: "images/projects/residential/living-dining.jpg", width: 2000, height: 1500 },
  diningLiving: { id: "image-seed-dining-living", path: "images/projects/residential/dining-living.jpg", width: 1500, height: 2000 },
  livingWindow: { id: "image-seed-living-window", path: "images/projects/residential/living-window.jpg", width: 2000, height: 1500 },
  streetCoffeeShelvesBar: { id: "image-seed-street-coffee-shelves-bar", path: "images/projects/horeca/street-coffee-shelves-bar.jpg", width: 1650, height: 2200 },
  streetCoffeeBench: { id: "image-seed-street-coffee-bench", path: "images/projects/horeca/street-coffee-bench.jpg", width: 1650, height: 2200 },
  streetCoffeeShelving: { id: "image-seed-street-coffee-shelving", path: "images/projects/horeca/street-coffee-shelving.jpg", width: 1650, height: 2200 },
  streetCoffeeMachine: { id: "image-seed-street-coffee-machine", path: "images/projects/horeca/street-coffee-machine.jpg", width: 1237, height: 2200 },
  streetCoffeeMenu: { id: "image-seed-street-coffee-menu", path: "images/projects/horeca/street-coffee-menu.jpg", width: 1650, height: 2200 },
  // Drawn as stand-ins until the studio's own plans are added
  sampleFloorPlan: { id: "image-seed-sample-floor-plan", path: "images/projects/placeholder/sample-floor-plan.png", width: 1440, height: 1800 },
  sampleLightingPlan: { id: "image-seed-sample-lighting-plan", path: "images/projects/placeholder/sample-lighting-plan.png", width: 1440, height: 1800 },
  sampleElevation: { id: "image-seed-sample-elevation", path: "images/projects/placeholder/sample-kitchen-elevation.png", width: 1600, height: 1120 },
} satisfies Record<string, SeedAsset>;

export const SEED_ASSETS: SeedAsset[] = Object.values(A);

/* ---------- Image library (photo documents) ---------- */

/** The short description of each image: shown after its FIG. number wherever the image appears. */
const DESCRIPTIONS: Record<string, Loc> = {
  "photo-living-room": L("Living, Apartament Oradea", "Living room, Apartment Oradea"),
  "photo-living-room-sketch": L("Living, schiță de concept", "Living room, concept sketch"),
  "photo-living-room-panel": L("Living, schiță", "Living room, sketch"),
  "photo-kitchen": L("Bucătărie, arcadă din stejar", "Kitchen, oak arch"),
  "photo-kitchen-panel": L("Mobilier de bucătărie, detaliu", "Kitchen joinery, detail"),
  "photo-dining": L("Dining, bibliotecă arcuită din stejar", "Dining area, arched oak shelving"),
  "photo-dining-panel": L("Rafturi arcuite, detaliu", "Arched shelving, detail"),
  "photo-bathroom": L("Baie, oglindă iluminată și marmură", "Bathroom, backlit mirror and marble"),
  "photo-lighting": L("Corp de iluminat din oțel brunat", "Blackened steel light fixture"),
  "photo-kitchen-joinery": L("Mobilier de bucătărie, stejar", "Kitchen joinery, oak"),
  "photo-staircase": L("Scară curbă, tencuială și stejar", "Curved staircase, plaster and oak"),
  "photo-street-coffee-bar": L("Barul, stejar și oțel brunat", "The bar, oak and blackened steel"),
  "photo-pizza-lab-seating": L("Mese lângă fereastră, Pizza Lab", "Tables by the window, Pizza Lab"),
  "photo-pizza-lab-counter": L("Bar curbat din inox", "Curved steel counter"),
  "photo-pizza-lab-owners": L("Proprietarii, Pizza Lab", "The owners, Pizza Lab"),
  "photo-bathroom-sketch": L("Baie, schiță de concept", "Bathroom, concept sketch"),
  "photo-kitchen-arch": L("Bucătărie, randare", "Kitchen, render"),
  "photo-living-dining": L("Living deschis spre dining, randare", "Living room open to the dining area, render"),
  "photo-dining-living": L("Dining și living, randare", "Dining and living room, render"),
  "photo-living-window": L("Living, draperii și măsuță din lemn", "Living room, curtains and wooden table"),
  "photo-street-coffee-shelves-bar": L("Rafturile luminate de lângă bar", "Lit shelves beside the bar"),
  "photo-street-coffee-bench": L("Banca ondulată cu jardinieră", "Curved bench with planter"),
  "photo-street-coffee-shelving": L("Raft cu nișe din stejar", "Shelving with oak niches"),
  "photo-street-coffee-machine": L("Espressorul, sub corpul de iluminat", "Espresso machine under the light fixture"),
  "photo-street-coffee-menu": L("Meniul și rafturile din stejar", "The menu and the oak shelves"),
  "photo-sample-floor-plan": L("Plan de mobilare, exemplu", "Furniture plan, sample"),
  "photo-sample-lighting-plan": L("Plan de iluminat, exemplu", "Lighting plan, sample"),
  "photo-sample-elevation": L("Desfășurată de bucătărie, exemplu", "Kitchen elevation, sample"),
};

function photo(
  id: string,
  name: string,
  asset: SeedAsset,
  alt: Loc,
  options: { sketch?: SeedAsset; hotspot?: { x: number; y: number }; project?: string } = {},
): Doc {
  return {
    _id: id,
    _type: "photo",
    name,
    image: img(asset, options.hotspot),
    ...(options.sketch ? { sketch: img(options.sketch) } : {}),
    description: DESCRIPTIONS[id],
    alt,
    ...(options.project ? { project: ref(options.project) } : {}),
  };
}

const photos: Doc[] = [
  photo(
    "photo-living-room",
    "Apartment Oradea — living room",
    A.livingRoom,
    L(
      "Living cu lustră din răchită, canapea joasă și măsuțe rotunde de cafea",
      "Living room with a woven pendant light, low sectional sofa and round coffee tables",
    ),
    { sketch: A.livingRoomSketch, hotspot: { x: 0.5, y: 0.6 }, project: "caseStudy-apartment-oradea" },
  ),
  photo(
    "photo-living-room-sketch",
    "Apartment Oradea — living room, design sketch",
    A.livingRoomSketch,
    L(
      "Schiță de design a livingului: lustră, canapea și măsuțe rotunde de cafea",
      "Design sketch of the living room: pendant light, sofa and round coffee tables",
    ),
    { hotspot: { x: 0.4, y: 0.5 }, project: "caseStudy-apartment-oradea" },
  ),
  photo(
    "photo-living-room-panel",
    "Hero panel — living room sketch",
    A.livingRoomPanel,
    L("Schiță a livingului", "Sketch of the living room"),
  ),
  photo(
    "photo-kitchen",
    "Apartment Oradea — kitchen",
    A.kitchen,
    L(
      "Bucătărie cu arcadă din stejar, placare din piatră și insulă canelată cu scaune de bar",
      "Kitchen with an oak arch, stone splashback and fluted island with bar stools",
    ),
    { hotspot: { x: 0.55, y: 0.5 }, project: "caseStudy-apartment-oradea" },
  ),
  photo("photo-kitchen-panel", "Hero panel — kitchen detail", A.kitchenPanel, L("Detaliu de mobilier de bucătărie", "Detail of the kitchen joinery")),
  photo(
    "photo-dining",
    "Dining with arched shelving",
    A.dining,
    L(
      "Zonă de dining cu rafturi arcuite din stejar, masă din marmură și bancă tapițată cu model",
      "Dining area with arched oak shelving, marble table and patterned bench",
    ),
  ),
  photo("photo-dining-panel", "Hero panel — dining detail", A.diningPanel, L("Detaliu al rafturilor arcuite", "Detail of the arched shelving")),
  photo(
    "photo-bathroom",
    "Home remodel Oradea — bathroom",
    A.bathroom,
    L(
      "Baie cu oglindă rotundă iluminată, blat din marmură și duș walk-in",
      "Bathroom with a round backlit mirror, marble vanity and walk-in shower",
    ),
    { sketch: A.bathroomSketch, project: "caseStudy-home-remodel-oradea" },
  ),
  photo(
    "photo-lighting",
    "Street Coffee — custom light fixture",
    A.lighting,
    L(
      "Corp de iluminat oval din oțel brunat cu benzi LED încastrate, deasupra barului Street Coffee",
      "Oval blackened-steel light fixture with inset LED strips over the Street Coffee bar",
    ),
    { hotspot: { x: 0.5, y: 0.3 }, project: "caseStudy-street-coffee" },
  ),
  photo(
    "photo-kitchen-joinery",
    "Kitchen joinery — oak",
    A.kitchenJoinery,
    L(
      "Bucătărie din stejar cu nișă arcuită, rafturi deschise și insulă canelată",
      "Oak kitchen with an arched niche, open shelving and a fluted island",
    ),
    { hotspot: { x: 0.6, y: 0.5 } },
  ),
  photo(
    "photo-staircase",
    "Staircase — plaster and oak",
    A.staircase,
    L(
      "Scară curbă din tencuială cu trepte din stejar, lângă un copac de interior",
      "Curved plaster staircase with oak treads beside an indoor tree",
    ),
    { hotspot: { x: 0.5, y: 0.4 } },
  ),
  photo(
    "photo-street-coffee-bar",
    "Street Coffee — bar",
    A.streetCoffeeBar,
    L(
      "Bar din lemn și piatră închisă la culoare la Street Coffee, sub un corp de iluminat oval din oțel",
      "Wood and dark stone bar at Street Coffee, under an oval steel light fixture",
    ),
    { project: "caseStudy-street-coffee" },
  ),
  photo(
    "photo-pizza-lab-seating",
    "Pizza Lab — seating",
    A.pizzaLabSeating,
    L("Mese din lemn și scaune cu spătar din ratan, în lumina ferestrelor de la Pizza Lab", "Wooden tables and cane-back chairs in the window light at Pizza Lab"),
    { hotspot: { x: 0.5, y: 0.6 }, project: "caseStudy-pizza-lab" },
  ),
  photo(
    "photo-pizza-lab-counter",
    "Pizza Lab — counter",
    A.pizzaLabCounter,
    L("Bar curbat din inox și bănci din lemn la Pizza Lab, cu rafturi arcuite în fundal", "Curved steel counter and wooden benches at Pizza Lab, with arched shelving behind"),
    { project: "caseStudy-pizza-lab" },
  ),
  photo(
    "photo-pizza-lab-owners",
    "Pizza Lab — portrait",
    A.pizzaLabOwners,
    L("Doi oameni în fața rafturilor arcuite de la Pizza Lab", "Two people in front of the arched shelving at Pizza Lab"),
    { project: "caseStudy-pizza-lab" },
  ),
  photo("photo-bathroom-sketch", "Home remodel Oradea — bathroom sketch", A.bathroomSketch, L("Schiță de design a băii", "Design sketch of the bathroom")),
  photo("photo-kitchen-arch", "Render — kitchen with oak arch", A.kitchenArch, L("Randare: bucătărie cu arcadă din stejar și insulă gri", "Render: kitchen with an oak arch and a grey island")),
  photo("photo-living-dining", "Render — living and dining", A.livingDining, L("Randare: living deschis spre dining, cu bibliotecă arcuită", "Render: living room open to the dining area, with arched shelving")),
  photo("photo-dining-living", "Render — dining towards living", A.diningLiving, L("Randare: masă de dining și canapea, în lumina ferestrelor", "Render: dining table and sofa in the window light")),
  photo("photo-living-window", "Render — living room windows", A.livingWindow, L("Randare: living cu draperii deschise la culoare și măsuță din lemn", "Render: living room with pale curtains and a wooden coffee table")),
  ...(
    [
      ["photo-street-coffee-shelves-bar", "Street Coffee — shelves behind the bar", A.streetCoffeeShelvesBar, L("Rafturi înalte luminate, lângă barul Street Coffee", "Tall lit shelves beside the Street Coffee bar")],
      ["photo-street-coffee-bench", "Street Coffee — bench", A.streetCoffeeBench, L("Bancă ondulată cu jardinieră și mese rotunde la Street Coffee", "Curved bench with a planter and round tables at Street Coffee")],
      ["photo-street-coffee-shelving", "Street Coffee — shelving", A.streetCoffeeShelving, L("Raft din lemn închis cu nișe de stejar la Street Coffee", "Dark wood shelving with oak niches at Street Coffee")],
      ["photo-street-coffee-machine", "Street Coffee — espresso machine", A.streetCoffeeMachine, L("Espressor pe bar, sub corpul de iluminat din oțel", "Espresso machine on the bar, under the steel light fixture")],
      ["photo-street-coffee-menu", "Street Coffee — menu wall", A.streetCoffeeMenu, L("Meniul de pe perete, lângă rafturile din stejar", "The menu on the wall, beside the oak shelves")],
    ] as const
  ).map(([id, name, asset, alt]) => photo(id, name, asset, alt, { project: "caseStudy-street-coffee" })),
  photo("photo-sample-floor-plan", "PLACEHOLDER — furniture plan", A.sampleFloorPlan, L("Plan de mobilare (exemplu)", "Furniture plan (sample)")),
  photo("photo-sample-lighting-plan", "PLACEHOLDER — lighting plan", A.sampleLightingPlan, L("Plan de iluminat (exemplu)", "Lighting plan (sample)")),
  photo("photo-sample-elevation", "PLACEHOLDER — kitchen elevation", A.sampleElevation, L("Desfășurată de bucătărie (exemplu)", "Kitchen elevation (sample)")),
];

/* ---------- Testimonials ---------- */

function testimonial(id: string, quote: { ro: string; en: string }, clientName: string, initials: string, project: { ro: string; en: string }, extra: Record<string, unknown> = {}): Doc {
  return { _id: id, _type: "testimonial", quote, clientName, initials, project, ...extra };
}

const testimonials: Doc[] = [
  testimonial(
    "testimonial-ana-muresan",
    L(
      "Ne doream o cameră liniștită în care să poată trăi toată familia. Celine ne-a explicat fiecare pas, iar rezultatul pare să fi fost dintotdeauna al nostru.",
      "We wanted a calm room the whole family could live in. Celine walked us through every step, and the result feels like it was always ours.",
    ),
    "Ana Mureșan",
    "AM",
    L("Proprietară | Rezidențial — Living, Oradea", "Homeowner | Residential — Living room, Oradea"),
    { image: ref("photo-living-room") },
  ),
  testimonial(
    "testimonial-mihai-pop-light",
    L(
      "Oaspeții noștri observă mai întâi lumina. Corpul de iluminat unicat a devenit semnătura cafenelei, iar tot proiectul s-a încadrat în termen.",
      "Our guests notice the light first. The custom fixture became the signature of our café, and the whole project ran on schedule.",
    ),
    "Mihai Pop",
    "MP",
    L("Proprietar de cafenea | HORECA — Street Coffee, Oradea", "Café owner | HORECA — Street Coffee, Oradea"),
    { image: ref("photo-lighting"), caseStudy: ref("caseStudy-street-coffee") },
  ),
  testimonial(
    "testimonial-mihai-pop-seats",
    L(
      "Ne-au întrebat de la început câte locuri vrem și cum merge servirea la orele de vârf. Tot proiectul a fost construit în jurul acestor răspunsuri.",
      "They asked us from the start how many seats we wanted and how service runs at peak hours. The whole project was built around those answers.",
    ),
    "Mihai Pop",
    "MP",
    L("Proprietar | Street Coffee, Oradea", "Owner | Street Coffee, Oradea"),
    { caseStudy: ref("caseStudy-street-coffee") },
  ),
  // Placeholder: the name and the quote are to be replaced with the owners' own
  testimonial(
    "testimonial-pizza-lab",
    L(
      "Oaspeții noștri observă mai întâi lumina. Corpul de iluminat unicat a devenit semnătura cafenelei, iar tot proiectul s-a încadrat în termen.",
      "Our guests notice the light first. The custom fixture became the signature of our café, and the whole project ran on schedule.",
    ),
    "Nume Prenume",
    "NP",
    L("Proprietari, Pizza Lab", "Owners, Pizza Lab"),
    { image: ref("photo-pizza-lab-owners"), caseStudy: ref("caseStudy-pizza-lab") },
  ),
  testimonial(
    "testimonial-pavel-kitchen",
    L(
      "Fiecare desen, mostră de material și linie de buget au fost clare înainte să înceapă lucrările. Fără surprize, doar o bucătărie în care ne place să gătim.",
      "Every drawing, material sample and budget line was clear before work started. No surprises, just a kitchen we love cooking in.",
    ),
    "Ioana & Radu Pavel",
    "IP",
    L("Proprietari | Rezidențial — Renovare bucătărie", "Homeowners | Residential — Kitchen remodel"),
    { image: ref("photo-kitchen-joinery") },
  ),
  testimonial(
    "testimonial-daniel-crisan",
    L(
      "Celine a transformat o scară dificilă în cea mai frumoasă parte a casei. Echipa ei s-a ocupat de detalii la care nu ne-am fi gândit niciodată.",
      "Celine turned a difficult staircase into the most beautiful part of the house. Her team handled details we would never have thought of.",
    ),
    "Daniel Crișan",
    "DC",
    L("Proprietar | Rezidențial — Casă privată", "Homeowner | Residential — Private house"),
    { image: ref("photo-staircase") },
  ),
  testimonial(
    "testimonial-pavel-house",
    L(
      "Știam cum vrem să trăim, dar nu și cum să ajungem acolo. Fiecare decizie ne-a fost explicată, iar la jumătatea șantierului nu mai rămăsese nimic de descifrat singuri.",
      "We knew how we wanted to live, but not how to get there. Every decision was explained, and halfway through the build there was nothing left for us to decode alone.",
    ),
    "Ioana & Radu Pavel",
    "IP",
    L("Proprietari | Casă de familie, Cluj", "Homeowners | Family house, Cluj"),
    { caseStudy: ref("caseStudy-family-house-cluj") },
  ),
  testimonial(
    "testimonial-pavel-build",
    L(
      "Fiecare desen, material și cost a fost stabilit înainte să înceapă constructorii. La jumătatea șantierului nu mai rămăsese nimic de descifrat singuri.",
      "Every drawing, material and cost was agreed before the builders started. Halfway through the build there was nothing left for us to decode alone.",
    ),
    "Ioana & Radu Pavel",
    "IP",
    L("Proprietari | Casă de familie, Cluj", "Homeowners | Family house, Cluj"),
    { caseStudy: ref("caseStudy-family-house-cluj") },
  ),
];

/* ---------- FAQ (answers marked "Draft" are to confirm with Celine) ---------- */

function faq(id: string, question: { ro: string; en: string }, answer: { ro: string; en: string }, topics: string[]): Doc {
  return { _id: id, _type: "faq", question, answer, topics };
}

const faqs: Doc[] = [
  faq(
    "faq-cost",
    L("Cât costă un proiect?", "How much does a project cost?"),
    L(
      "Depinde de suprafață și de amploare. După briefing primești un onorariu fix pentru fiecare etapă, așa că știi totalul înainte să înceapă orice lucru de design.",
      "It depends on the area and the scope. After the briefing you get a fixed fee for each stage, so you know the total before any design work starts.",
    ),
    ["general", "book"],
  ),
  faq(
    "faq-duration",
    L("Cât durează?", "How long does it take?"),
    L(
      "Draft: majoritatea apartamentelor durează câteva săptămâni de la briefing la planurile de execuție; casele și localurile durează mai mult. Primești un calendar odată cu briefingul.",
      "Draft: most apartments take a few weeks from briefing to construction drawings; houses and venues take longer. You get a schedule with the brief.",
    ),
    ["general", "book"],
  ),
  faq(
    "faq-one-stage",
    L("Pot rezerva o singură etapă?", "Can I book only one stage?"),
    L(
      "Da. Poți alege tot procesul sau doar etapele de care ai nevoie: un plan de amenajare, randările sau vizite pe șantier cât lucrările sunt deschise.",
      "Yes. You can take the full process or only the stages you need — a layout, the renders, or site visits while the work is open.",
    ),
    ["general", "book"],
  ),
  faq(
    "faq-outside-oradea",
    L("Lucrați și în afara Oradiei?", "Do you work outside Oradea?"),
    L(
      "Draft: da, în toată România. Vizitele pe șantier în afara Oradiei le planificăm împreună, iar deplasarea este inclusă în onorariu.",
      "Draft: yes, across Romania. Site visits outside Oradea are planned together and the travel is agreed in the fee.",
    ),
    ["general", "book"],
  ),
  faq(
    "faq-builders",
    L("Lucrați cu constructorii noștri?", "Do you work with our builders?"),
    L(
      "Da. Constructorii, instalatorii și tâmplarii tăi primesc de la noi desenele după care lucrează, iar noi le răspundem la întrebări pe șantier.",
      "Yes. We hand your builders, installers and joiners the drawings they work from, and answer their questions on site.",
    ),
    ["general", "book"],
  ),
  faq(
    "faq-onsite-scope",
    L("Ce putem acoperi într-o vizită?", "What can we cover in one visit?"),
    L(
      "De obicei una până la trei camere: ajustări de amenajare, finisaje, puncte de lumină și detalii de mobilier. Întrebările mai mari se rezolvă mai bine cu un proiect complet.",
      "Usually one to three rooms: layout tweaks, finishes, lighting points and joinery details. Bigger questions are better solved with a full design.",
    ),
    ["onSite"],
  ),
  faq(
    "faq-onsite-builder",
    L("Poate veni și constructorul meu?", "Can my builder join?"),
    L(
      "Draft: da, și ajută: deciziile se iau împreună cu cei care le vor construi, așa că nimic nu se pierde pe drum.",
      "Draft: yes, and it helps — decisions are made with the people who will build them, so nothing is lost in translation.",
    ),
    ["onSite"],
  ),
  faq(
    "faq-onsite-travel",
    L("Vă deplasați în afara Oradiei?", "Do you travel outside Oradea?"),
    L(
      "Draft: da. Vizitele în afara Oradiei se programează împreună, iar deplasarea se adaugă la onorariu.",
      "Draft: yes. Visits outside Oradea are scheduled together and the travel is added to the fee.",
    ),
    ["onSite"],
  ),
  faq(
    "faq-onsite-credit",
    L("Se poate deduce onorariul dintr-un proiect complet?", "Can the fee count toward a full project?"),
    L(
      "Draft: dacă alegi un proiect complet în câteva luni, onorariul vizitei se scade din prima etapă.",
      "Draft: if you go on to a full design within a few months, the visit fee is deducted from the first stage.",
    ),
    ["onSite"],
  ),
];

/* ---------- Team (placeholders) ---------- */

const team: Doc[] = [
  {
    _id: "teamMember-celine",
    _type: "teamMember",
    name: "Celine — Full name",
    role: L("Fondatoare, designer de interior", "Founder, interior designer"),
    bio: L(
      "Scurtă biografie: formare, domenii de interes, un proiect rezidențial și unul HORECA pe care le-a condus.",
      "Short bio — background, focus, a residential and a HORECA project she led.",
    ),
  },
  {
    _id: "teamMember-2",
    _type: "teamMember",
    name: "Full name",
    role: L("Funcție", "Job title"),
    bio: L("Scurtă biografie: două rânduri despre rolul în fiecare proiect.", "Short bio — two lines about their role in each project."),
  },
];

/* ---------- Case studies ---------- */

/** What the studio provided, as listed over a case study's photo. */
const SERVICES = [
  L("Consultanță", "Consultation"),
  L("Design 2D", "2D design"),
  L("Randări 3D", "3D rendering"),
  L("Materiale", "Materials"),
  L("Supervizare", "Supervision"),
];

function titled(title: { ro: string; en: string }, text: { ro: string; en: string }) {
  return item("titledText", { title, text });
}

const caseStudies: Doc[] = [
  {
    _id: "caseStudy-apartment-oradea",
    _type: "caseStudy",
    title: L("Apartament, Oradea", "Apartment, Oradea"),
    slug: slugs("apartament-oradea", "apartment-oradea"),
    category: "residential",
    number: "01",
    summary: L(
      "Un apartament de oraș reorganizat în jurul luminii naturale și al depozitării, cu mobilier făcut pe măsură.",
      "A city apartment reorganised around natural light and storage, with furniture made to measure.",
    ),
    location: L("Oradea", "Oradea"),
    year: 2025,
    cover: ref("photo-kitchen"),
    hasPage: true,
    lead: L("Un apartament de oraș refăcut în jurul luminii și al depozitării.", "A city apartment rebuilt around light and storage."),
    hero: ref("photo-living-room"),
    services: lines(SERVICES),
    // Draft copy and stand-in images: to replace with the project's own
    stages: {
      concept: {
        text: L(
          "Am păstrat compartimentarea care funcționa deja și am regândit tot restul în jurul luminii și al depozitării, ca fiecare obiect să aibă locul lui.",
          "We kept the layout that already worked and rethought everything else around light and storage, so every object has a place.",
        ),
        deliverables: lines([
          L("Releveul spațiului existent", "Survey of the existing space"),
          L("Schițe de concept", "Concept sketches"),
          L("Plan de zonare", "Zoning plan"),
          L("Paletă de materiale și culori", "Material and colour palette"),
        ]),
        images: ["photo-kitchen", "photo-living-room-sketch", "photo-bathroom-sketch"].map(refItem),
      },
      planning: {
        text: L(
          "Bucătăria se deschide spre living, cu o insulă care separă și depozitează în același timp. Mobilierul e desenat pe dimensiunile camerei, fără goluri și fără colțuri moarte.",
          "The kitchen opens to the living area, with an island that both separates and stores. The furniture is drawn to the room’s dimensions, with no gaps and no dead corners.",
        ),
        images: ["photo-sample-floor-plan", "photo-sample-lighting-plan", "photo-sample-elevation"].map(refItem),
      },
      renderings: {
        text: L(
          "Imagini realiste după care să decizi: lumina de zi, materialele și mobilierul, văzute împreună înainte să înceapă lucrările.",
          "Realistic images to decide with: daylight, materials and furniture seen together before any work begins.",
        ),
        images: ["photo-kitchen-arch", "photo-dining-living", "photo-living-dining"].map(refItem),
      },
      execution: {
        text: L(
          "Lumina e montată în straturi, generală, de lucru și ambientală, pe scenarii separate. Am urmărit lucrările pe șantier până la ultimul raft.",
          "Lighting is installed in layers, general, task and ambient, on separate scenes. We followed the work on site until the last shelf was in.",
        ),
        images: ["photo-dining", "photo-staircase", "photo-bathroom", "photo-living-window"].map(refItem),
      },
    },
    gallery: ["photo-kitchen", "photo-bathroom", "photo-staircase", "photo-dining"].map(refItem),
    testimonial: ref("testimonial-ana-muresan"),
    next: ref("caseStudy-street-coffee"),
    seo: {
      title: L("Apartament, Oradea — Celine Studio", "Apartment, Oradea — Celine Studio"),
    },
  },
  {
    _id: "caseStudy-family-house-cluj",
    _type: "caseStudy",
    title: L("Casă de familie, Cluj", "Family house, Cluj"),
    slug: slugs("casa-de-familie-cluj", "family-house-cluj"),
    category: "residential",
    number: "02",
    summary: L(
      "O casă de familie în tonuri calde și nuc, gândită după orele zilei și după felul în care familia se mișcă prin ea.",
      "A family home in warm tones and walnut, planned around the hours of the day and how the family moves through it.",
    ),
    location: L("Cluj", "Cluj"),
    year: 2024,
    cover: ref("photo-dining"),
    hasPage: false,
    lead: L("O casă de familie în tonuri calde și nuc.", "A family home in warm tones and walnut."),
    hero: ref("photo-dining"),
  },
  {
    _id: "caseStudy-home-remodel-oradea",
    _type: "caseStudy",
    title: L("Renovare casă, Oradea", "Home remodel, Oradea"),
    slug: slugs("renovare-casa-oradea", "home-remodel-oradea"),
    category: "residential",
    number: "03",
    summary: L(
      "Renovarea unei case mid-century — baie, bucătărie și rafturi desenate ca o singură familie de detalii.",
      "A mid-century home remodel — bathroom, kitchen and shelving drawn as one family of details.",
    ),
    location: L("Oradea", "Oradea"),
    year: 2024,
    cover: ref("photo-bathroom"),
    hasPage: false,
    lead: L("Renovarea unei case mid-century.", "A mid-century home remodel."),
    hero: ref("photo-bathroom"),
  },
  {
    _id: "caseStudy-street-coffee",
    _type: "caseStudy",
    title: L("Street Coffee", "Street Coffee"),
    slug: slugs("street-coffee", "street-coffee"),
    category: "horeca",
    kind: L("Cafenea", "Café"),
    number: "01",
    summary: L(
      "O cafenea reorganizată după viteza barului și valoarea fiecărui loc, cu un corp de iluminat unicat.",
      "A café reorganised around how fast the bar serves and how much every seat counts, with a custom light fixture.",
    ),
    location: L("Timișoara", "Timișoara"),
    cover: ref("photo-lighting"),
    tallPhoto: ref("photo-street-coffee-bar"),
    hasPage: true,
    lead: L(
      "O cafenea reorganizată după cât de repede servește barul și cât contează fiecare loc.",
      "A café reorganised around how fast the bar serves and how much every seat counts.",
    ),
    hero: ref("photo-street-coffee-bar"),
    services: lines([...SERVICES.filter((s) => s.en !== "3D rendering"), L("Iluminat unicat", "Custom lighting")]),
    // Draft copy. No renderings for this project yet, so that stage is left out.
    stages: {
      concept: {
        text: L(
          "O cafenea organizată după cât de repede servește barul și cât contează fiecare loc. Corpul de iluminat din oțel urmează forma barului și devine semnul locului.",
          "A café organised around how fast the bar serves and how much every seat counts. The steel light fixture follows the shape of the bar and becomes the sign of the place.",
        ),
        deliverables: lines([
          L("Analiza fluxurilor pentru clienți și personal", "Guest and staff flow analysis"),
          L("Plan de zonare", "Zoning plan"),
          L("Desenul corpului de iluminat", "Drawing of the light fixture"),
        ]),
        images: ["photo-lighting", "photo-street-coffee-menu"].map(refItem),
      },
      planning: {
        text: L(
          "Zonele de lucru sunt destul de scurte încât comenzile să circule fără ca cineva să se încrucișeze. Banca și mesele urmează traseul clienților.",
          "Work zones are short enough that orders move without anyone crossing paths. The bench and tables follow the route guests take.",
        ),
        images: ["photo-sample-lighting-plan", "photo-sample-elevation"].map(refItem),
      },
      execution: {
        text: L(
          "Oțel brunat, stejar și tencuială caldă: finisaje alese să rămână frumoase după mii de cești, ușor de curățat și greu de marcat.",
          "Blackened steel, oak and warm plaster: finishes chosen to stay beautiful after thousands of cups, easy to clean and hard to mark.",
        ),
        images: ["photo-street-coffee-bar", "photo-street-coffee-shelves-bar", "photo-street-coffee-bench", "photo-street-coffee-shelving", "photo-street-coffee-machine"].map(refItem),
      },
    },
    gallery: ["photo-lighting", "photo-kitchen", "photo-dining", "photo-living-room-sketch"].map(refItem),
    testimonial: ref("testimonial-mihai-pop-seats"),
    next: ref("caseStudy-apartment-oradea"),
  },
  {
    _id: "caseStudy-pizza-lab",
    _type: "caseStudy",
    title: L("Pizza Lab", "Pizza Lab"),
    slug: slugs("pizza-lab", "pizza-lab"),
    category: "horeca",
    kind: L("Restaurant", "Restaurant"),
    number: "04",
    summary: L(
      "Un restaurant luminos, cu un bar curbat din inox, bănci din lemn și rafturi arcuite, luminate din interior.",
      "A bright restaurant with a curved steel counter, wooden benches and arched shelving lit from within.",
    ),
    cover: ref("photo-pizza-lab-seating"),
    tallPhoto: ref("photo-pizza-lab-counter"),
    hasPage: false,
    lead: L("Un restaurant luminos, organizat în jurul unui bar curbat din inox.", "A bright restaurant, organised around a curved steel counter."),
    hero: ref("photo-pizza-lab-seating"),
  },
  {
    _id: "caseStudy-restaurant",
    _type: "caseStudy",
    title: L("Restaurant — exemplu", "Restaurant — placeholder"),
    slug: slugs("restaurant", "restaurant"),
    category: "horeca",
    number: "02",
    summary: L("Exemplu — se înlocuiește cu un proiect real.", "Placeholder — replace with a real project."),
    cover: ref("photo-dining"),
    hasPage: false,
    lead: L("Exemplu.", "Placeholder."),
    hero: ref("photo-dining"),
  },
  {
    _id: "caseStudy-bistro-bar",
    _type: "caseStudy",
    title: L("Bistro bar", "Bistro bar"),
    slug: slugs("bistro-bar", "bistro-bar"),
    category: "horeca",
    kind: L("Bar", "Bar"),
    number: "03",
    summary: L("Exemplu — se înlocuiește cu un proiect real.", "Placeholder — replace with a real project."),
    cover: ref("photo-kitchen"),
    hasPage: false,
    lead: L("Exemplu.", "Placeholder."),
    hero: ref("photo-kitchen"),
  },
];

/* ---------- Site settings ---------- */

const siteSettings: Doc = {
  _id: "siteSettings",
  _type: "siteSettings",
  contact: {
    email: "hello@celinestudio.ro",
    phone: "+40 745 123 456",
    address: L("Str. Republicii 12, Oradea 410167, România", "Str. Republicii 12, Oradea 410167, Romania"),
  },
  cta: {
    headline: L("Totul începe cu o conversație.", "It all starts with a conversation."),
    button: button(L("Programează o consultanță gratuită", "Book a free consultation"), "/book-a-consultation", "primary"),
  },
  footer: {
    projects: [
      refItem("caseStudy-apartment-oradea"),
      refItem("caseStudy-street-coffee"),
      refItem("caseStudy-home-remodel-oradea"),
      refItem("caseStudy-family-house-cluj"),
    ],
    tagline: L("Interioare rezidențiale și HORECA — Oradea, România", "Residential & HORECA interiors — Oradea, Romania"),
    newsletterTitle: L("Abonează-te la newsletter", "Join our newsletter"),
    newsletterText: L("Proiecte noi și note din studio, de câteva ori pe an.", "New projects and studio notes, a few times a year."),
    legalLinks: [
      item("link", { label: L("Politica de confidențialitate", "Privacy policy"), kind: "page", page: "/privacy" }),
      item("link", { label: L("Instagram", "Instagram"), kind: "external", url: "https://www.instagram.com/" }),
    ],
  },
  seo: {
    title: L("Celine Studio — Design interior rezidențial și HORECA", "Celine Studio — Residential & HORECA interior design"),
    description: L(
      "Celine Studio — arhitectură de interior și design pentru case, cafenele, restaurante și hoteluri. Oradea, România.",
      "Celine Studio — interior architecture and design for homes, cafés, restaurants and hotels. Oradea, Romania.",
    ),
  },
};

/* ---------- Pages (singletons, id = type name) ---------- */

const BOOK_CTA = L("Programează o consultanță", "Book a consultation");
const SITE_VISIT_CTA = L("Programează o vizită pe șantier", "Schedule a site visit");


const homePage: Doc = {
  _id: "homePage",
  _type: "homePage",
  hero: {
    headline: L("Design interior rezidențial și HORECA", "Residential & HORECA interior design"),
    button: button(BOOK_CTA, "/book-a-consultation"),
    slides: [
      item("heroSlide", {
        title: L("Living luminos și deschis", "Light, open living room"),
        location: L("Oradea", "Oradea"),
        image: ref("photo-living-room"),
        panel: ref("photo-living-room-panel"),
        project: ref("caseStudy-apartment-oradea"),
      }),
      item("heroSlide", {
        title: L("Apartament japandi", "Japandi apartment"),
        location: L("Oradea", "Oradea"),
        image: ref("photo-kitchen"),
        panel: ref("photo-kitchen-panel"),
      }),
      item("heroSlide", {
        title: L("Casă minimalistă", "Minimalist house"),
        location: L("Cluj", "Cluj"),
        image: ref("photo-dining"),
        panel: ref("photo-dining-panel"),
      }),
    ],
  },
  projects: {
    residential: [refItem("caseStudy-apartment-oradea"), refItem("caseStudy-family-house-cluj"), refItem("caseStudy-home-remodel-oradea")],
    horeca: [refItem("caseStudy-street-coffee"), refItem("caseStudy-restaurant"), refItem("caseStudy-bistro-bar")],
  },
  customElements: {
    headline: L("Elemente unicat proiectate de noi", "Custom elements that we have designed"),
    items: [
      item("customElement", { title: L("Iluminat", "Lighting"), image: ref("photo-lighting") }),
      item("customElement", { title: L("Mobilier de bucătărie", "Kitchen joinery"), image: ref("photo-kitchen-joinery") }),
      item("customElement", { title: L("Scară", "Staircase"), image: ref("photo-staircase") }),
    ],
  },
  process: {
    headline: L("Procesul nostru", "Our process"),
    paragraphs: [
      item("localeText", L(
        "La Celine Studio, abordarea noastră face drumul de la concept la final cât mai simplu și mai plăcut cu putință.",
        "Our approach at Celine Studio is designed to make your journey from concept to completion as smooth and enjoyable as possible.",
      )),
      item("localeText", L(
        "Prin procesul nostru în patru etape punem pe primul loc claritatea, colaborarea și viziunea ta. La fiecare pas te ținem informat, inspirat și implicat.",
        "With our four-stage process, we prioritise clarity, collaboration and your unique vision. At every step, we keep you informed, inspired and involved.",
      )),
    ],
    button: button(L("Descoperă procesul nostru", "Discover our process"), "/process"),
    image: ref("photo-living-room-sketch"),
  },
  testimonials: {
    headline: L("Cuvinte frumoase de la clienții noștri", "Kind words from our clients"),
    items: [
      refItem("testimonial-ana-muresan"),
      refItem("testimonial-mihai-pop-light"),
      refItem("testimonial-pavel-kitchen"),
      refItem("testimonial-daniel-crisan"),
    ],
  },
  seo: {
    title: L("Celine Studio — Design interior rezidențial și HORECA", "Celine Studio — Residential & HORECA interior design"),
    description: L(
      "Celine Studio — arhitectură de interior și design pentru case, cafenele, restaurante și hoteluri. Oradea, România.",
      "Celine Studio — interior architecture and design for homes, cafés, restaurants and hotels. Oradea, Romania.",
    ),
  },
};

const residentialPage: Doc = {
  _id: "residentialPage",
  _type: "residentialPage",
  hero: {
    headline: L("Rezidențial", "Residential"),
    subheadline: L("Fiecare proiect pornește de la felul în care trăiești.", "Every project starts with the way you live."),
    button: button(BOOK_CTA, "/book-a-consultation"),
    image: ref("photo-living-room"),
  },
  projects: {
    headline: L("Proiecte finalizate", "Completed projects"),
    items: [refItem("caseStudy-apartment-oradea"), refItem("caseStudy-family-house-cluj"), refItem("caseStudy-home-remodel-oradea")],
  },
  testimonial: { item: ref("testimonial-pavel-house") },
  onSite: {
    headline: L("Ai nevoie doar de un sfat pe șantier?", "Just need advice on your build site?"),
    subheadline: L(
      "Compartimentări, finisaje și lumină decise pe loc, cât lucrările sunt încă deschise.",
      "Layouts, finishes and lighting decided on the spot, while the work is still open.",
    ),
    button: button(SITE_VISIT_CTA, "/on-site-consultancy"),
    image: ref("photo-staircase"),
  },
  seo: {
    title: L("Rezidențial — Celine Studio", "Residential — Celine Studio"),
    description: L(
      "Design interior rezidențial: compartimentări în jurul luminii și al depozitării, mobilier desenat pe măsură, vizite pe șantier până la ultimul raft.",
      "Residential interior design: layouts around light and storage, furniture drawn to measure, site visits until the last shelf is in.",
    ),
  },
};

const horecaPage: Doc = {
  _id: "horecaPage",
  _type: "horecaPage",
  hero: {
    headline: L("HORECA", "HORECA"),
    subheadline: L("Un spațiu la fel de unic ca ideea ta.", "A space as unique as your idea."),
    button: button(BOOK_CTA, "/book-a-consultation"),
    image: ref("photo-pizza-lab-seating"),
  },
  // The last one is a placeholder until there is a third real project
  projects: {
    headline: L("Proiecte", "Projects"),
    items: [refItem("caseStudy-street-coffee"), refItem("caseStudy-pizza-lab"), refItem("caseStudy-bistro-bar")],
  },
  numbers: {
    headline: L("Peste 20 de localuri\ndeschise, 500+ locuri.", "Over 20 venues\nopened, 500+ seats."),
  },
  timeline: {
    headline: L("De la concept\nla deschidere în 10 săptămâni.", "From concept\nto opening in 10 weeks."),
    steps: [
      titled(L("Concept", "Concept"), L("Fluxul clienților, zonele de lucru și atmosfera localului.", "Guest flow, work areas and the atmosphere of the venue.")),
      titled(L("Planuri", "Plans"), L("Desene tehnice, randări, materiale și mobilier pe măsură.", "Technical drawings, renders, materials and made-to-measure furniture.")),
      titled(L("Avize", "Permits"), L("Documentația pentru avize și autorizații.", "The documentation for permits and approvals.")),
      titled(L("Șantier", "On site"), L("Vizite pe șantier și decizii luate la timp.", "Site visits and decisions made on time.")),
      titled(L("Deschidere", "Opening"), L("Ultimele detalii, apoi primii clienți.", "The last details, then the first guests.")),
    ],
  },
  testimonial: { item: ref("testimonial-pizza-lab") },
  cta: {
    headline: L("Planifici un\nlocal nou?", "Planning a\nnew venue?"),
    button: button(L("Programează o vizită pe șantier", "Book a site visit"), "/site-visit", "primary"),
  },
  seo: {
    title: L("HORECA — Celine Studio", "HORECA — Celine Studio"),
    description: L(
      "Cafenele, restaurante și hoteluri gândite după cum funcționează cu adevărat servirea — fluxul clienților, traseele personalului, orele de vârf.",
      "Cafés, restaurants and hotels planned around how service really runs — guest flow, staff routes, peak hours — and built to be remembered.",
    ),
  },
};

const processPage: Doc = {
  _id: "processPage",
  _type: "processPage",
  hero: {
    headline: L("De la idee la spațiu", "From idea to a space"),
    subheadline: L(
      "Fără surprize la jumătatea șantierului: fiecare desen, material și cost e stabilit înainte să înceapă etapa următoare.",
      "No surprises halfway through the build: every drawing, material and cost is agreed before the next stage starts.",
    ),
    button: button(BOOK_CTA, "/book-a-consultation"),
  },
  steps: {
    items: [
    item("processStep", {
      title: L("Briefing", "Briefing"),
      text: L(
        "Ne întâlnim la fața locului, măsurăm totul și vorbim despre cum trăiești sau cum funcționează localul tău, despre buget și calendar.",
        "We meet on site, measure everything and talk through how you live or how your venue works, the budget and the timeline.",
      ),
      receive: lines([L("Releveul spațiului", "Measured survey of the space"), L("Brief scris, buget și calendar", "Written brief, budget and schedule")]),
      image: ref("photo-staircase"),
    }),
    item("processStep", {
      title: L("Design 2D", "2D design"),
      text: L(
        "Variante de amenajare pe plan, până când e stabilit cum funcționează spațiul — înainte să alegem cum arată.",
        "Layout options on plan, until the way the space works is settled — before anything is chosen for how it looks.",
      ),
      receive: lines([L("2–3 variante de amenajare", "2 to 3 layout options"), L("Planul final de mobilare", "Final furniture plan")]),
      image: ref("photo-living-room-sketch"),
    }),
    item("processStep", {
      title: L("Randări 3D și documentație", "3D renders & documentation"),
      text: L(
        "Imagini realiste ale fiecărei camere, materiale alese împreună, apoi desenele după care lucrează constructorii și tâmplarii.",
        "Realistic images of every room, materials chosen together, then the drawings your builders and joiners work from.",
      ),
      receive: lines([L("Randări 3D pentru fiecare cameră", "3D renders of each room"), L("Lista de materiale și planuri de execuție", "Materials list and construction drawings")]),
      image: ref("photo-living-room"),
    }),
    item("processStep", {
      title: L("Supervizarea designului", "Design supervision"),
      text: L(
        "Venim pe șantier și răspundem la întrebările constructorilor, ca ce se construiește să fie ce s-a desenat.",
        "We visit the site and answer the builders’ questions, so what gets built matches what was drawn.",
      ),
      receive: lines([L("Vizite programate pe șantier", "Scheduled site visits"), L("O verificare finală la predare", "A final walk-through at handover")]),
      image: ref("photo-kitchen"),
    }),
    ],
  },
  services: {
    headline: L("Toate serviciile noastre", "All our services"),
    items: lines([
      L("Briefing și analiza spațiului", "Briefing & space analysis"),
      L("Concept și planuri 2D", "Concept & 2D plans"),
      L("Randări 3D și materiale", "3D renders & materials"),
      L("Planuri de execuție", "Construction drawings"),
      L("Mobilier la comandă", "Custom furniture"),
      L("Consultanță pe șantier", "On-site consultancy"),
    ]),
    photos: ["photo-pizza-lab-seating", "photo-street-coffee-bench", "photo-living-dining"].map(refItem),
  },
  faq: {
    headline: L("Întrebări pe care le auzim des", "Questions we hear often"),
    items: ["faq-cost", "faq-duration", "faq-one-stage", "faq-outside-oradea", "faq-builders"].map(refItem),
  },
  seo: {
    title: L("Proces — Celine Studio", "Process — Celine Studio"),
    description: L(
      "Patru etape. La fiecare știi exact ce primești și ce decizi.",
      "Four stages. At each one you know exactly what you receive and what you decide.",
    ),
  },
};

const studioPage: Doc = {
  _id: "studioPage",
  _type: "studioPage",
  hero: {
    headline: L("Design care face viața de zi cu zi mai ușoară", "Design that makes daily life easier"),
    subheadline: L(
      "Pentru familiile care locuiesc în camerele noastre și pentru proprietarii care își conduc afacerea în ele.",
      "For the families who live in our rooms and the owners who run their business in them.",
    ),
    image: ref("photo-dining"),
    since: L("Din 20XX", "Since 20XX"),
  },
  philosophy: {
    headline: L("Gândim totul în jurul unui lucru, omul.", "We design around one thing, people."),
    subheadline: L(
      "Pornim de la felul în care trăiești sau lucrezi, nu de la un stil. Stabilim întâi cum funcționează spațiul, urmărim lumina zilei și desenăm pe măsură ce nu se găsește de-a gata. Știi mereu ce primești, cât costă și de ce.",
      "We start from the way you live or work, not from a style. We settle how the space works first, follow the daylight, and draw to measure what we can't find ready-made. You always know what you get, what it costs and why.",
    ),
    principles: lines([
      L("Întâi funcțiunea", "Function first"),
      L("Lumina dă forma planului", "Light shapes the plan"),
      L("Desenat pe măsură", "Drawn to measure"),
      L("Fiecare decizie explicată", "Every decision explained"),
    ]),
  },
  work: {
    headline: L("Proiectele noastre", "Our work"),
    images: [
      item("workImage", { image: ref("photo-kitchen"), tall: true }),
      item("workImage", { image: ref("photo-bathroom"), tall: false }),
      item("workImage", { image: ref("photo-lighting"), tall: false }),
      item("workImage", { image: ref("photo-staircase"), tall: true }),
      item("workImage", { image: ref("photo-living-room"), tall: true }),
      item("workImage", { image: ref("photo-living-room-sketch"), tall: false }),
    ],
    button: button(L("Vezi toate proiectele", "See all projects"), "/residential"),
  },
  team: {
    headline: L("Oamenii din spatele desenelor", "The people behind the drawings"),
    items: [refItem("teamMember-celine"), refItem("teamMember-2")],
  },
  seo: {
    title: L("Studio — Celine Studio", "Studio — Celine Studio"),
    description: L(
      "Design care face viața de zi cu zi mai ușoară — pentru familiile care locuiesc în camerele noastre și pentru proprietarii care își conduc afacerea în ele.",
      "Design that makes daily life easier — for the families who live in our rooms and the owners who run their business in them.",
    ),
  },
};

const onSitePage: Doc = {
  _id: "onSitePage",
  _type: "onSitePage",
  hero: {
    headline: L("Sfaturi pe șantier, cât lucrările sunt încă deschise", "Advice on your build site, while the work is open"),
    subheadline: L(
      "Nu ești pregătit pentru un proiect complet? Un designer vine pe șantier, se uită la ce s-a construit și te ajută să decizi pe loc compartimentări, finisaje și lumină.",
      "Not ready for a full design? A designer comes to the site, looks at what’s built and helps you decide layouts, finishes and lighting on the spot.",
    ),
    button: button(SITE_VISIT_CTA, "/site-visit"),
    image: ref("photo-staircase"),
  },
  visit: {
    headline: L("Cum decurge o vizită", "How a visit works"),
    duration: L("XX ore", "XX hours"),
    fee: L("XXX lei", "XXX lei"),
    steps: [
      titled(L("Înainte", "Before"), L("Trimite-ne fotografii, planuri și întrebările tale, ca vizita să fie folosită pentru decizii.", "Send us photos, plans and your questions so the visit is spent on decisions.")),
      titled(L("Pe șantier", "On site"), L("Parcurgem spațiul împreună — și cu constructorul tău, dacă vrei — și lămurim fiecare întrebare.", "We walk the space with you — and your builder if you like — and settle each question.")),
      titled(L("După", "After"), L("Un rezumat scris al fiecărei decizii, cu schițe acolo unde ajută.", "A written summary of every decision, with sketches where they help.")),
    ],
  },
  faq: {
    headline: L("Despre vizitele pe șantier", "About site visits"),
    items: ["faq-onsite-scope", "faq-onsite-builder", "faq-onsite-travel", "faq-onsite-credit"].map(refItem),
  },
  seo: {
    title: L("Consultanță pe șantier — Celine Studio", "On-site consultancy — Celine Studio"),
    description: L(
      "Nu ești pregătit pentru un proiect complet? Un designer vine pe șantier și te ajută să decizi pe loc compartimentări, finisaje și lumină.",
      "Not ready for a full design? A designer comes to the site and helps you decide layouts, finishes and lighting on the spot.",
    ),
  },
};

const bookPage: Doc = {
  _id: "bookPage",
  _type: "bookPage",
  hero: {
    headline: L("Hai să vorbim despre spațiul tău", "Let’s talk about your space"),
    subheadline: L(
      "Spune-ne despre proiect. Te sunăm în cel mult o zi lucrătoare pentru o consultanță gratuită de 30 de minute.",
      "Tell us about the project. We’ll call you within one working day for a free 30-minute consultation.",
    ),
    image: ref("photo-living-room"),
  },
  testimonials: {
    items: ["testimonial-pavel-build", "testimonial-ana-muresan", "testimonial-mihai-pop-light", "testimonial-daniel-crisan"].map(refItem),
  },
  faq: {
    headline: L("Întrebări pe care le auzim des", "Questions we hear often"),
    items: ["faq-cost", "faq-duration", "faq-one-stage", "faq-outside-oradea", "faq-builders"].map(refItem),
  },
  seo: {
    title: L("Programează o consultanță — Celine Studio", "Book a consultation — Celine Studio"),
    description: L(
      "Consultanță gratuită de 30 de minute. Spune-ne despre proiect și te sunăm în cel mult o zi lucrătoare.",
      "Free 30-minute consultation. Tell us about the project and we’ll call you within one working day.",
    ),
  },
};

const visitPage: Doc = {
  _id: "visitPage",
  _type: "visitPage",
  hero: {
    headline: L("Hai să ne vedem pe șantier", "Let’s meet on your site"),
    subheadline: L(
      "Spune-ne unde e șantierul și ce vrei să lămurim. Te sunăm în cel mult o zi lucrătoare ca să stabilim ziua.",
      "Tell us where the site is and what you’d like to settle. We’ll call you within one working day to agree on the day.",
    ),
    image: ref("photo-kitchen-joinery"),
  },
  faq: {
    headline: L("Despre vizitele pe șantier", "About site visits"),
    items: ["faq-onsite-scope", "faq-onsite-builder", "faq-onsite-travel", "faq-onsite-credit"].map(refItem),
  },
  seo: {
    title: L("Programează o vizită pe șantier — Celine Studio", "Request a site visit — Celine Studio"),
    description: L(
      "Alex și Celine vin pe șantier și te ajută să decizi pe loc compartimentări, finisaje și lumină. Spune-ne unde și când.",
      "Alex and Celine come to your site and help you decide layouts, finishes and lighting on the spot. Tell us where and when.",
    ),
  },
};

const privacyPage: Doc = {
  _id: "privacyPage",
  _type: "privacyPage",
  text: {
    headline: L("Politica de confidențialitate", "Privacy policy"),
    chapters: [
      item("privacyChapter", {
        title: L("Cine suntem", "Who we are"),
        anchor: { _type: "slug", current: "who-we-are" },
        body: richText(
          "Celine Studio Art este un studio de design interior cu sediul în Oradea, România. Suntem operatorul datelor personale pe care ni le transmiți prin acest site, prin e-mail sau telefonic.",
          "Celine Studio Art is an interior design studio based in Oradea, Romania. We are the controller of the personal data you share with us through this website, by email or by phone.",
        ),
      }),
      item("privacyChapter", {
        title: L("Ce date colectăm", "Data we collect"),
        anchor: { _type: "slug", current: "data-we-collect" },
        body: richText(
          "Când programezi o consultanță sau o vizită pe șantier, ori te abonezi la newsletter colectăm numele, adresa de e-mail, numărul de telefon, orașul sau adresa șantierului și detaliile despre proiect pe care alegi să ni le dai. Colectăm și statistici de bază, anonime, despre cum este folosit site-ul.",
          "When you book a consultation or a site visit, or join our newsletter we collect your name, email, phone number, city or site address and the details you choose to share about your project. We also collect basic, anonymous analytics about how the site is used.",
        ),
      }),
      item("privacyChapter", {
        title: L("De ce le folosim", "Why we use it"),
        anchor: { _type: "slug", current: "why-we-use-it" },
        body: richText(
          "Doar ca să răspundem cererii tale, să pregătim o ofertă, să ducem proiectul la bun sfârșit dacă ne alegi și — dacă te-ai abonat — să îți trimitem câteva note din studio pe an. Nu vindem niciodată datele tale.",
          "Only to reply to your request, prepare a proposal, run the project if you hire us, and — if you subscribed — send a few studio notes a year. We never sell your data.",
        ),
      }),
      item("privacyChapter", {
        title: L("Cât timp le păstrăm", "How long we keep it"),
        anchor: { _type: "slug", current: "how-long-we-keep-it" },
        body: richText(
          "Solicitările se păstrează XX luni. Documentele de proiect se păstrează atât cât cere legislația din România.",
          "Enquiries are kept for XX months. Project records are kept as long as Romanian law requires.",
        ),
      }),
      item("privacyChapter", {
        title: L("Drepturile tale", "Your rights"),
        anchor: { _type: "slug", current: "your-rights" },
        body: richText(
          "Conform GDPR poți cere să îți vezi, corectezi, exporți sau ștergi datele și îți poți retrage consimțământul oricând. Poți depune și o plângere la ANSPDCP, autoritatea română pentru protecția datelor.",
          "Under the GDPR you can ask to see, correct, export or delete your data, and you can withdraw consent at any time. You can also complain to ANSPDCP, the Romanian data protection authority.",
        ),
      }),
      item("privacyChapter", {
        title: L("Contact", "Contact"),
        anchor: { _type: "slug", current: "contact" },
        body: richText(
          "Scrie-ne la hello@celinestudio.ro pentru orice întrebare despre datele tale.",
          "Write to hello@celinestudio.ro with any question about your data.",
        ),
      }),
    ],
    note: L(
      "Text provizoriu — trebuie verificat de un avocat înainte de lansare.",
      "Placeholder copy — to be reviewed by a lawyer before launch.",
    ),
  },
  seo: {
    title: L("Politica de confidențialitate — Celine Studio", "Privacy policy — Celine Studio"),
    description: L(
      "Cum colectează, folosește și păstrează Celine Studio Art datele tale personale.",
      "How Celine Studio Art collects, uses and keeps your personal data.",
    ),
  },
};

/** Every seed document, in import order (images first, then what references them). */
/** Every section that can be hidden starts shown. The opening always shows; Book and Site visit have no closing invitation. */
function withSectionsShown(page: Doc): Doc {
  const fixed = ["hero", "seo"];
  const sections = ["bookPage", "visitPage"].includes(page._type as string) ? page : { cta: {}, ...page };
  return Object.fromEntries(
    Object.entries(sections).map(([name, value]) => [
      name,
      value && typeof value === "object" && !Array.isArray(value) && !fixed.includes(name) ? { visible: true, ...value } : value,
    ]),
  ) as Doc;
}

export const SEED_DOCUMENTS: Doc[] = [
  ...photos,
  ...testimonials,
  ...faqs,
  ...team,
  ...caseStudies,
  siteSettings,
  ...[homePage, residentialPage, horecaPage, processPage, studioPage, onSitePage, bookPage, visitPage].map(withSectionsShown),
  privacyPage,
];
