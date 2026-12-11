import React, { useState, useEffect, useMemo } from "react";

/* ============================================================
   TOUCHLINE — Sport Funding Radar
   Tracks foundations & funders financing sport initiatives
   (sport for development, refugees, mental health, women in
   sport, professional & recreational). AI scan finds open
   calls for proposals; pipeline tracks deadlines & criteria.
   ============================================================ */

const STORAGE_KEY = "touchline:data:v1";

/* ---------- Pre-loaded organisation directory ---------- */
const SEED_ORGS = [
  { name: "Adidas Foundation", website: "https://www.adidasfoundation.org", linkedin: "https://www.linkedin.com/company/adidas-foundation/", linkedinFirst: true, country: "Germany (Herzogenaurach)", focus: ["Social inclusion", "Women & girls", "Gender equality", "Refugees & displacement", "Youth"], regions: ["Global"], sports: "Multi-sport", geography: "Global (programme-specific focus countries)", amounts: "Varies by programme; multi-year grants for selected partners", orgTypes: "Non-profits and INGOs, often applying jointly with a local sport-for-development organisation", gender: "All", audience: "Underserved communities, youth, women and girls", particularities: "Independent non-profit set up by adidas in 2023. Announces calls mainly on LinkedIn (its own page and posts by its staff), often before its website. 2026 calls included Moving for Change (gender equality through sport, East Africa), Play for the Lead (women-led initiatives, France, Germany, Spain), Play Coll3ctive (North America, via Beyond Sport) and the Creativity Pioneers Fund. Also runs the United by Sport community of practice." },
  { name: "Laureus Sport for Good Foundation", website: "https://www.laureus.com/sport-for-good", focus: ["Sport for development", "Youth", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global (national foundations in ~10 countries)", amounts: "Typically €50k–150k, often multi-year", orgTypes: "Registered NGOs, community organisations", gender: "All", audience: "Children & youth facing violence, discrimination, disadvantage", particularities: "Six focus outcomes incl. health, education, women & girls, employability." },
  { name: "Laureus Foundation Switzerland", website: "https://www.laureus.ch", focus: ["Sport for development", "Youth"], sports: "Multi-sport", geography: "Switzerland", amounts: "Project-based", orgTypes: "Swiss non-profits, sport projects", gender: "All", audience: "Disadvantaged children & youth in Switzerland", particularities: "Swiss national arm; supports local programmes (e.g. girls in sport, inclusion)." },
  { name: "Yunus Sports Hub", website: "https://www.yunussportshub.com", focus: ["Social business", "Sport for development"], sports: "Multi-sport", geography: "Global", amounts: "Co-creation / social business models rather than classic grants", orgTypes: "Social businesses, NGOs, event organisers", gender: "All", audience: "Communities via sport-based social business", particularities: "Builds social businesses around sport; legacy programmes with major events." },
  { name: "FIFA Foundation", website: "https://www.fifa.com/social-impact/fifa-foundation", focus: ["Football for good", "Africa", "Latin America"], sports: "Football", geography: "Global", amounts: "Community Programme grants (typically USD 25k–100k)", orgTypes: "Registered NGOs using football", gender: "All", audience: "Children & youth, disadvantaged communities", particularities: "Annual Community Programme call; also recovery and education initiatives." },
  { name: "UEFA Foundation for Children", website: "https://uefafoundation.org", focus: ["Children's rights", "Football for good"], sports: "Football", geography: "Europe + global", amounts: "Up to ~€100k per project", orgTypes: "Non-profits, charities", gender: "All", audience: "Children (health, education, access to sport, refugees)", particularities: "Annual call for projects, usually opening around Jan–Feb." },
  { name: "Olympic Refuge Foundation", website: "https://www.olympics.com/en/olympic-refuge-foundation/", focus: ["Refugees", "Sport for protection", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global (displacement contexts)", amounts: "Multi-year partnership programmes", orgTypes: "NGOs, UN partners, NOCs", gender: "All", audience: "Displaced young people & host communities", particularities: "Sport for protection methodology; works through consortium partnerships." },
  { name: "Olympic Solidarity (IOC)", website: "https://olympics.com/ioc/olympic-solidarity", focus: ["Athlete development", "Sport development"], sports: "Olympic sports", geography: "Global", amounts: "Programme-based via NOCs", orgTypes: "National Olympic Committees only", gender: "All", audience: "Athletes, coaches, NOC structures", particularities: "Funding must be channelled through an NOC — partner accordingly." },
  { name: "Agitos Foundation / IPC", website: "https://www.paralympic.org", focus: ["Para sport", "Inclusion"], sports: "Para sports", geography: "Global", amounts: "Grant Support Programme (historically ~€10k–50k)", orgTypes: "NPCs, para sport federations, NGOs", gender: "All", audience: "People with disabilities", particularities: "Development arm of the Paralympic Movement." },
  { name: "ITTF Foundation", website: "https://ittffoundation.org", focus: ["Sport for development"], sports: "Table tennis", geography: "Global", amounts: "Dream Building Fund (~€10k–25k)", orgTypes: "NGOs, community organisations", gender: "All", audience: "Communities using table tennis for social change", particularities: "Annual Dream Building Fund call; also TT4All events." },
  { name: "Beyond Sport", website: "https://www.beyondsport.org", focus: ["Sport for development"], sports: "Multi-sport", geography: "Global", amounts: "Awards + targeted funds (often USD 5k–50k)", orgTypes: "Non-profits, community groups", gender: "All", audience: "Varies by fund (mental health, racial equity, climate...)", particularities: "Runs themed funds and the Beyond Sport Awards; strong on sport & mental health." },
  { name: "Common Goal", website: "https://www.common-goal.org", focus: ["Football for good"], sports: "Football", geography: "Global", amounts: "Distributes 1% player/coach pledges to vetted organisations", orgTypes: "Football-for-good NGOs (network members)", gender: "All", audience: "Youth via football", particularities: "Join the network to become eligible for allocations and themed initiatives." },
  { name: "Johan Cruyff Foundation", website: "https://www.cruyff-foundation.org", focus: ["Youth", "Disability sport"], sports: "Multi-sport (Cruyff Courts)", geography: "Netherlands + international", amounts: "Project grants + court infrastructure", orgTypes: "Non-profits, municipalities, schools", gender: "All", audience: "Children, incl. children with disabilities", particularities: "Cruyff Courts small pitches; special focus on disability sport projects." },
  { name: "Barça Foundation", website: "https://fundacio.fcbarcelona.com", focus: ["Children", "Sport for development", "Latin America"], sports: "Football, multi-sport", geography: "Spain + global", amounts: "Programme partnerships", orgTypes: "NGOs, institutions", gender: "All", audience: "Vulnerable children (refugees, health, inclusion)", particularities: "Mostly operates own programmes; partnerships rather than open calls." },
  { name: "Women Win", website: "https://www.womenwin.org", focus: ["Women & girls", "Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global South focus", amounts: "Grants via funds it stewards (varies)", orgTypes: "Grassroots women's/girls' organisations, NGOs", gender: "Women & girls", audience: "Adolescent girls & young women", particularities: "Intermediary funder; runs themed funds (e.g. play, economic empowerment)." },
  { name: "Peace and Sport", website: "https://www.peace-sport.org", focus: ["Peace building"], sports: "Multi-sport", geography: "Global", amounts: "Recognition, methodology & network support", orgTypes: "NGOs, champions, institutions", gender: "All", audience: "Communities in fragile/post-conflict contexts", particularities: "April6 campaign; more platform & endorsement than direct grants." },
  { name: "Z Zurich Foundation", website: "https://www.zurich.foundation", focus: ["Mental health", "Wellbeing"], sports: "Sport as a vehicle", geography: "Global (where Zurich operates)", amounts: "Multi-year programmes, often CHF 100k+", orgTypes: "NGOs, partnerships with Zurich business units", gender: "All", audience: "Young people, vulnerable groups", particularities: "Strong adolescent mental health pillar — sport-based approaches fit well." },
  { name: "Fondation Botnar", website: "https://www.fondationbotnar.org", focus: ["Youth wellbeing", "Cities"], sports: "Sport & physical activity as a vehicle", geography: "Global (secondary cities focus)", amounts: "Large multi-year grants (CHF 500k+)", orgTypes: "NGOs, research institutions, consortia", gender: "All", audience: "Young people in intermediary cities", particularities: "Basel-based; digital + wellbeing angle strengthens applications." },
  { name: "Comic Relief", website: "https://www.comicrelief.com", focus: ["Sport for change", "Mental health"], sports: "Multi-sport", geography: "UK + international", amounts: "Typically £50k–500k depending on call", orgTypes: "Registered charities, NGOs", gender: "All", audience: "Varies by funding call", particularities: "Sport Relief heritage; periodic themed open calls." },
  { name: "Sported (UK)", website: "https://sported.org.uk", focus: ["Community sport"], sports: "Multi-sport", geography: "United Kingdom", amounts: "Small grants + capacity support", orgTypes: "Community sport groups, clubs", gender: "All", audience: "Underserved young people", particularities: "Membership network; channels funds and pro-bono expertise to grassroots groups." },
  { name: "Sport England", website: "https://www.sportengland.org", focus: ["Participation", "Recreational sport"], sports: "Multi-sport", geography: "England only", amounts: "Small Grants £300–15k; larger funds up to £millions", orgTypes: "Clubs, charities, public bodies", gender: "All", audience: "Inactive & underrepresented groups", particularities: "Public funder (Lottery/Exchequer); rolling Small Grants Programme." },
  { name: "Erasmus+ Sport (EU)", website: "https://erasmus-plus.ec.europa.eu", focus: ["Sport policy", "Grassroots sport"], sports: "Multi-sport", geography: "EU + programme countries (CH via partners)", amounts: "€30k–400k (partnerships)", orgTypes: "Public bodies, clubs, NGOs, universities (consortia)", gender: "All", audience: "Grassroots sport, coaches, integrity, inclusion", particularities: "Annual call, usually deadline in March; requires multi-country partnership." },
  { name: "GIZ Sport for Development (S4D)", website: "https://www.giz.de", focus: ["Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Africa, Asia, Latin America", amounts: "Tenders & cooperation agreements", orgTypes: "NGOs, implementing partners", gender: "All", audience: "Youth in German development cooperation countries", particularities: "German cooperation; opportunities appear as tenders/partnerships, not classic grants." },
  { name: "AFD — Sport & Development (France)", website: "https://www.afd.fr", focus: ["Sport for development", "Africa"], sports: "Multi-sport", geography: "Africa focus + French-speaking countries", amounts: "Project financing, often large-scale", orgTypes: "NGOs, public entities, federations", gender: "All", audience: "Youth, esp. in Africa (legacy of Paris 2024)", particularities: "French development agency; periodic calls with French NGOs (via FISONG etc.)." },
  { name: "Impact 2024 / Paris 2024 legacy (ANS)", website: "https://www.agencedusport.fr", focus: ["Social impact through sport"], sports: "Multi-sport", geography: "France + some international", amounts: "€10k–100k+ per project", orgTypes: "Associations, clubs, local authorities", gender: "All", audience: "Priority neighbourhoods, inclusion, health", particularities: "Olympic legacy funding stream run with Agence nationale du Sport." },
  { name: "Fondation de France — Allez les filles !", website: "https://www.fondationdefrance.org", focus: ["Women & girls", "Recreational sport"], sports: "Multi-sport", geography: "France", amounts: "Typically €5k–30k", orgTypes: "Associations (non-profits)", gender: "Girls & young women", audience: "Girls 12–25 in priority urban/rural areas", particularities: "Annual call dedicated to girls' access to regular sport practice." },
  { name: "Décathlon Foundation", website: "https://foundation.decathlon.com", focus: ["Inclusion through sport"], sports: "Multi-sport", geography: "Global (countries with Decathlon presence)", amounts: "Typically €5k–50k", orgTypes: "Non-profits, sponsored by a Decathlon employee", gender: "All", audience: "People in vulnerable situations", particularities: "Projects must be championed internally by a Decathlon teammate." },
  { name: "Nike — Community Impact / Made to Play", website: "https://www.nike.com/impact", focus: ["Youth sport", "Play"], sports: "Multi-sport", geography: "Communities near Nike locations (US, EU hubs)", amounts: "Community Impact Fund grants (~USD 5k–20k)", orgTypes: "Local non-profits", gender: "All (strong girls' focus)", audience: "Kids, especially girls, getting active", particularities: "Made to Play partnerships; geographic eligibility is tight." },
  { name: "Stavros Niarchos Foundation", website: "https://www.snf.org", focus: ["Sports", "Social welfare"], sports: "Multi-sport", geography: "Global (Greece emphasis)", amounts: "Wide range, incl. large grants", orgTypes: "Non-profits, institutions", gender: "All", audience: "Varies; sports is a named programme area", particularities: "Rolling inquiries; strong record funding sport infrastructure & access." },
  { name: "Sport for Development Coalition (UK)", website: "https://sportfordevelopmentcoalition.org", focus: ["Sport for development"], sports: "Multi-sport", geography: "United Kingdom", amounts: "Signposts pooled/partner funding", orgTypes: "Coalition member organisations", gender: "All", audience: "UK sport-for-change sector", particularities: "Network body — useful radar for UK funding rounds." },
  { name: "Homeless World Cup Foundation", website: "https://www.homelessworldcup.org", focus: ["Homelessness", "Football for good"], sports: "Street football", geography: "Global (national partners)", amounts: "Network support rather than open grants", orgTypes: "National street football partners", gender: "All", audience: "People experiencing homelessness", particularities: "Partnership model; one national partner per country." },
  { name: "TIBU Africa", website: "https://tibu.africa", linkedin: "", focus: ["Sport for development", "Youth", "Africa"], sports: "Basketball, multi-sport", geography: "Morocco + pan-African", amounts: "Partnerships, incubation & co-created programmes", orgTypes: "NGOs, social entrepreneurs, institutions", gender: "All (girls' programmes)", audience: "Youth, women, people with disabilities", particularities: "Africa's sport-for-development hub; announces calls & partnerships heavily on LinkedIn." },
  { name: "Sport for Refugees Coalition (UNHCR)", website: "https://www.unhcr.org", linkedin: "", focus: ["Refugees", "Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global displacement contexts (strong in Africa & Americas)", amounts: "Pledges, partnerships & pooled initiatives", orgTypes: "NGOs, federations, coalition members", gender: "All", audience: "Refugees and host communities", particularities: "UNHCR-coordinated coalition (Global Refugee Forum); joining opens partnership & funding channels." },
  { name: "Panam Sports — Pan American Solidarity", website: "https://www.panamsports.org/en/programs/pan-american-solidarity/", linkedin: "", focus: ["Sport development", "Latin America", "Professional sport"], sports: "Olympic sports", geography: "Americas (41 member nations)", amounts: "NOC Activities & Athlete Preparation programmes, 2025–2028 cycle", orgTypes: "National Olympic Committees only", gender: "All", audience: "Athletes and NOC structures across the Americas", particularities: "Funding flows through NOCs — projects need NOC partnership; has a Women in Sport commission." },
  { name: "CAF — Development Bank of Latin America", website: "https://www.caf.com", linkedin: "", focus: ["Sport for development", "Latin America", "Inclusion"], sports: "Multi-sport", geography: "Latin America & Caribbean", amounts: "Programme financing & partnerships (multilateral bank)", orgTypes: "Public entities, NGOs via partnerships", gender: "All (gender equality component)", audience: "Low-income children & communities", particularities: "Social Action Program for Sport (historic Right To Play / Special Olympics alliances); opportunities via partnerships & tenders, announced on news pages and LinkedIn." },
  { name: "FIFA Global Citizen Education Fund", website: "https://www.globalcitizen.org/en/projects/fifa-global-citizen-education-fund/", linkedin: "", focus: ["Football for good", "Youth", "Latin America", "Africa"], sports: "Football", geography: "Global South focus", amounts: "USD 50k–250k", orgTypes: "Non-profits using football-based methodologies", gender: "All", audience: "Children & youth — education access", particularities: "Open all year; funds sports-based education methodologies and infrastructure." },
  { name: "W.K. Kellogg Foundation", website: "https://www.wkkf.org", linkedin: "", focus: ["Youth", "Latin America"], sports: "Sport as a vehicle", geography: "Mexico, Haiti, USA", amounts: "By request, year-round", orgTypes: "Non-profits, community organisations", gender: "All", audience: "Children, families, communities", particularities: "Youth development focus — sport-based programmes fit in Mexico & Haiti priority regions." },
  { name: "Draper Richards Kaplan Foundation", website: "https://www.drkfoundation.org", linkedin: "", focus: ["Social entrepreneurship", "Latin America", "Africa"], sports: "Sport as a vehicle", geography: "Global", amounts: "USD 300k over 3 years", orgTypes: "Early-stage non-profits & social enterprises (3+ yrs, full-time leadership)", gender: "All", audience: "Varies — health, human rights, education", particularities: "Rolling applications; venture-philanthropy model suited to scaling sport-for-development organisations." },
  { name: "Peace of Mind Foundation", website: "https://peaceofmind-foundation.org", linkedin: "", focus: ["Mental health", "Latin America"], sports: "Sport as a vehicle", geography: "Latin America & crisis contexts", amounts: "USD 50k–150k, annual calls", orgTypes: "Non-profits", gender: "All", audience: "Children affected by violence or disasters", particularities: "Psychosocial support focus — strong fit for sport & mental health programming." },
  { name: "MIT Solve — StepForward Challenge", website: "https://solve.mit.edu", linkedin: "", focus: ["Youth", "Innovation", "Latin America", "Africa"], sports: "Sport as a vehicle", geography: "Global", amounts: "Up to USD 200k, annual challenge", orgTypes: "Non-profits, social enterprises", gender: "All", audience: "Youth 18–24 — skills & labour inclusion", particularities: "Sport-based employability/digital-skills projects can compete; annual cycles." },
  { name: "UNESCO — Fund for the Elimination of Doping in Sport", website: "https://www.unesco.org/en/sport-and-anti-doping/fund", linkedin: "", focus: ["Sport integrity", "Sport development"], sports: "Multi-sport", geography: "Global (priority to developing countries)", amounts: "Project grants, typically modest (tens of thousands USD)", orgTypes: "Governments / States Parties (NGOs via government partnership)", gender: "All", audience: "Athletes, youth, national anti-doping systems", particularities: "Applications go through the national government — partner with a ministry of sport; funds education, capacity building and policy projects." },
  { name: "New Africa Fund", website: "https://www.newafricafund.org", linkedin: "", focus: ["Africa", "Social entrepreneurship"], sports: "Sport as a vehicle", geography: "Africa", amounts: "Grants + technical support (AFI Program)", orgTypes: "Africa-based civil society organisations & social enterprises", gender: "All", audience: "Communities served by African CSOs with established results", particularities: "US charity (2021); AFI Program runs defined open calls — next window 14 July–14 Aug 2026, with an info webinar on 13 July." },
  { name: "Fondation Wavestone", website: "https://www.fondation-wavestone.com", linkedin: "", focus: ["Children", "Africa"], sports: "Sport as a vehicle", geography: "France + international (many Africa projects)", amounts: "Small project grants", orgTypes: "Associations / non-profits", gender: "All", audience: "Disadvantaged children in poverty or extreme deprivation", particularities: "French corporate foundation with a standing appel à projets; sport-based child-welfare projects can fit the social/education pillars." },
  { name: "PLAY International", website: "https://www.play-international.org/en", linkedin: "", focus: ["Sport for development", "Youth", "Africa"], sports: "Multi-sport (Playdagogie method)", geography: "France, Africa (Senegal, Burundi...), Balkans", amounts: "Consortium & partnership budgets rather than open grants", orgTypes: "NGOs, schools, institutions", gender: "All", audience: "Children & communities via socio-sport education", particularities: "Pioneer French sport-for-development NGO (Groupe SOS); a partner/consortium lead more than a funder — watch for joint bids." },
  { name: "Win Win Afrique", website: "https://winwinafrique.com", linkedin: "", focus: ["Sport for development", "Africa", "Recreational sport"], sports: "Multi-sport (AGORA complexes)", geography: "Côte d'Ivoire + West Africa", amounts: "Infrastructure & programme partnerships", orgTypes: "Public authorities, NGOs, sponsors", gender: "All", audience: "Urban communities — education, health, economic development", particularities: "Builds and runs AGORA multi-sport community complexes (Abidjan); partnership platform rather than grant-maker." },
  { name: "Africa Foundation", website: "https://www.africafoundation.org.za", linkedin: "", focus: ["Africa", "Inclusion"], sports: "Sport as a vehicle", geography: "Southern & East Africa", amounts: "Community project funding", orgTypes: "Community structures near partner conservation areas", gender: "All", audience: "Rural communities (education, health, enterprise)", particularities: "Works with communities adjacent to conservation areas; sport enters via education/youth infrastructure rather than dedicated calls." },
  { name: "GLL Sport Foundation", website: "https://www.gllsportfoundation.org", linkedin: "", focus: ["Professional sport", "Youth"], sports: "Multi-sport", geography: "United Kingdom", amounts: "Athlete awards: training memberships + financial support", orgTypes: "Individual athletes (not organisations)", gender: "All", audience: "Talented young athletes, incl. para athletes", particularities: "One of the UK's largest independent athlete support programmes; annual application window — useful for athlete-level support rather than project grants." },
  { name: "Coalition for Sustainable Development through Sport", website: "https://coalition-sport.org", linkedin: "https://www.linkedin.com/company/coalition-sport", focus: ["Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global", amounts: "Channels public development bank investment into sport", orgTypes: "Public development banks + project pipelines", gender: "All", audience: "Sport-for-development ecosystems", particularities: "Linked to Finance in Common (FICS) and Olympism365; watch its Sport Investment Forum and news for financing windows." },
  { name: "Finance in Common (FiCS)", website: "https://financeincommon.org", linkedin: "", focus: ["Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Global", amounts: "Development-bank scale financing", orgTypes: "Public development banks, governments, large NGOs/consortia", gender: "All", audience: "SDG-aligned sport investment", particularities: "Global network of 500+ public development banks; its sport coalition mobilises large investment commitments (e.g. Olympism365 Summit, ~USD 200M)." },
  { name: "Sport Impact (Africa)", website: "https://sport-impact.org", linkedin: "https://www.linkedin.com/company/sport-impact/", focus: ["Sport for development", "Africa"], sports: "Multi-sport", geography: "Pan-African", amounts: "Structures & manages financing for sport projects", orgTypes: "NGOs, federations, public & private actors", gender: "All", audience: "African sport project developers", particularities: "Independent pan-African hub for structuring, financing mobilisation and coordination; publishes calls for projects — very active on LinkedIn." },
  { name: "Sport en Commun", website: "https://www.sportencommun.org", linkedin: "", focus: ["Sport for development", "Africa"], sports: "Multi-sport", geography: "Pan-African", amounts: "Marketplace connecting projects to funders + hosted calls", orgTypes: "NGOs, clubs, entrepreneurs, federations", gender: "All", audience: "African sport & development projects", particularities: "AFD-backed digital platform; registering a project gives visibility to funders and access to calls posted on the platform." },
  { name: "Lacoste Foundation", website: "https://corporate.lacoste.com/lacoste-foundation/", linkedin: "", focus: ["Youth", "Inclusion"], sports: "Tennis, golf, multi-sport", geography: "France + international", amounts: "Project grants via partner associations", orgTypes: "Non-profits supporting vulnerable youth", gender: "All", audience: "Vulnerable young people 6–25", particularities: "Corporate foundation using sport (notably tennis) as a lever for education and social inclusion; works through selected partner projects." },
  { name: "ENAS — European Network of Academic Sports Services", website: "https://www.enas-sport.net", linkedin: "", focus: ["Recreational sport", "Youth"], sports: "University / multi-sport", geography: "Europe", amounts: "Network membership, awards & Erasmus+ project consortia", orgTypes: "University sport services & higher-education bodies", gender: "All", audience: "Students & university sport staff", particularities: "Not a grant-maker — a network for European university sport; useful gateway to Erasmus+ Sport consortia and the ENAS Award." },
  { name: "Fundación Xcalibur", website: "https://fundacionxcalibur.org", linkedin: "https://www.linkedin.com/company/fundacionxcalibur", country: "Spain", focus: ["Sport for development", "Women & girls", "Africa", "Latin America"], sports: "Football, basketball, multi-sport", geography: "Spain, Uganda, DR Congo, Ghana, Colombia", amounts: "Operates & co-funds own social sports schools and programmes", orgTypes: "Local partners, schools, NGOs (partnership model)", gender: "All (women's empowerment line)", audience: "Vulnerable children, youth & women", particularities: "Corporate foundation of Xcalibur Smart Mapping; social sports schools (Kampala, Medellín), Basket4all in Kinshasa, HERoSTEM for African women — partnership entry rather than open calls." },
  { name: "Asociación Deporte, Cultura y Desarrollo", website: "https://deporteydesarrollo.org", linkedin: "https://es.linkedin.com/company/deporte-y-desarrollo", country: "Spain", focus: ["Sport for development", "Africa", "Latin America"], sports: "Multi-sport", geography: "Spain + Africa & Ibero-America (Kenya, Côte d'Ivoire, Ecuador, Peru, Colombia...)", amounts: "Project-based cooperation budgets", orgTypes: "Local partner NGOs", gender: "All", audience: "Communities via sport & culture cooperation projects", particularities: "Spanish NGO founded 2004; implements with local partners — a peer/consortium ally more than a grant-maker." },
  { name: "Fundación Rafa Nadal", website: "https://www.fundacionrafanadal.org", linkedin: "https://es.linkedin.com/company/fundacion-rafa-nadal", country: "Spain", focus: ["Youth", "Inclusion", "Mental health"], sports: "Tennis, multi-sport", geography: "Spain + India", amounts: "Operates own centres & programmes; selective alliances", orgTypes: "Partner NGOs & institutions", gender: "All (girls' talent focus)", audience: "Socially vulnerable children & teens; youth with intellectual disabilities", particularities: "Sport + education methodology; centres in Palma, Valencia, Madrid; growing mental-health emphasis. Partnership route rather than open calls." },
  { name: "Fundación Pincharrata Universitaria del Deporte (FPU)", website: "https://fpudeporte.org", linkedin: "", country: "Argentina", focus: ["Youth", "Latin America", "Professional sport"], sports: "Multi-sport (sport education)", geography: "Argentina (La Plata)", amounts: "Scholarships (becas) for sport studies", orgTypes: "Individual students; academic partnerships", gender: "All", audience: "Students of sport management, coaching & applied sciences", particularities: "Linked to Club Estudiantes de La Plata's education project; offers academic programmes and scholarships — a training/scholarship play, not a project funder." },
  { name: "Fundación ACS", website: "https://www.fundacionacs.com", linkedin: "", country: "Spain", focus: ["Para sport", "Inclusion"], sports: "Adapted / para sport", geography: "Spain (some international)", amounts: "Sponsorships & collaborations", orgTypes: "Institutions, federations, non-profits", gender: "All", audience: "People with disabilities; culture & heritage", particularities: "Foundation of the ACS construction group; main lines are culture/heritage and accessibility, with a record of supporting Paralympic/adapted sport — approach via sponsorship dossier." },
  { name: "Fundación Prosegur", website: "https://www.fundacionprosegur.com", linkedin: "https://www.linkedin.com/company/prosegur", country: "Spain", focus: ["Youth", "Inclusion", "Latin America"], sports: "Sport as a vehicle", geography: "Spain + 14 countries (strong in Latin America)", amounts: "Programme partnerships (Piecitos Colorados schools, scholarships)", orgTypes: "Schools, NGOs, partner foundations", gender: "All", audience: "Children in vulnerable communities; people with intellectual disabilities", particularities: "Corporate foundation of Prosegur; education-first with LatAm school network (Argentina, Brazil, Chile, Colombia, Paraguay, Peru, Uruguay + Central America) — sport enters via holistic education. No dedicated foundation LinkedIn page; news flows through the Prosegur company page." },
  { name: "FDI — Fundación para el Desarrollo y la Innovación", website: "https://www.fdiformacion.com", linkedin: "", country: "Spain", focus: ["Innovation"], sports: "None (industrial training)", geography: "Valencia region, Spain", amounts: "Training courses, not grants", orgTypes: "Industrial-sector trainees", gender: "All", audience: "Valencian industrial workforce", particularities: "⚠ Likely not relevant: supports Valencian industry through specialised vocational training and innovation — no sport or funding dimension. Kept for reference; untick from scans if not needed." },
  { name: "Fundación Lealtad", website: "https://fundacionlealtad.org", linkedin: "", country: "Spain", focus: ["Inclusion"], sports: "None (NGO accreditation)", geography: "Spain", amounts: "No funding — transparency accreditation ('Sello Dona con Confianza')", orgTypes: "Spanish NGOs seeking accreditation", gender: "All", audience: "Donors & NGOs", particularities: "⚠ Not a funder: accredits Spanish NGOs for transparency and good governance. Useful if you need a Spanish partner vetted, or if a Spanish entity you support wants the seal to unlock corporate donors." },
  { name: "Agenda del Mar", website: "https://agendadelmar.com", linkedin: "", country: "Colombia", focus: ["Inclusion"], sports: "Diving, water sports", geography: "Colombia (Medellín, Bogotá)", amounts: "No grants — environmental education & community platform", orgTypes: "Community initiatives, corporate sponsors (e.g. Grupo Sura)", gender: "All", audience: "Divers, coastal communities, environmental educators", particularities: "⚠ Not a funder: Colombian ocean-education initiative with diving community meetups. Possible partner for blue/water-sport projects in Colombia rather than a funding source." },
  { name: "Fundación Bahía", website: "https://www.fundacionbahia.ngo", linkedin: "", country: "Colombia", focus: ["Inclusion", "Latin America"], sports: "Water sports as a vehicle", geography: "Cartagena, Colombia", amounts: "Implements own programmes (donor-funded)", orgTypes: "Community partners in Cartagena Bay", gender: "All", audience: "Eco-dependent island & coastal communities", particularities: "NGO founded 2014 preserving the marine ecosystem and empowering communities around Cartagena — a potential local implementing partner for Colombia projects, not a grant-maker." },
  { name: "Fundación Mustakis", website: "https://www.fundacionmustakis.org", linkedin: "https://www.linkedin.com/company/fundacionmustakis/", country: "Chile", focus: ["Youth", "Latin America"], sports: "Circus, body & movement programmes", geography: "Chile", amounts: "Grants & strategic partnerships for youth development", orgTypes: "Non-profits, social innovators, educators", gender: "All", audience: "Children & young people (integral development)", particularities: "Chilean family foundation; non-formal education across science, art, nature and body/movement (incl. the Frutillar circus programme) — supports third-party initiatives via grants and alliances." },
  { name: "ACJ Montevideo — YMCA Uruguay", website: "https://www.acj.uy", linkedin: "https://uy.linkedin.com/company/asociaci-n-cristiana-de-j-venes", country: "Uruguay", focus: ["Youth", "Recreational sport", "Mental health", "Latin America"], sports: "Multi-sport (basketball, volleyball heritage)", geography: "Uruguay (Montevideo)", amounts: "Runs own social & sport programmes; partnership budgets", orgTypes: "Community & institutional partners", gender: "All", audience: "Youth & vulnerable communities", particularities: "YMCA Uruguay since 1909; sport university institute (IUACJ), community social programmes, youth mental-health work (ELEVA, YMCA LAC) — strong local implementing partner for Uruguay/Southern Cone." },
  { name: "Best Buddies Colombia", website: "https://www.bestbuddies.org.co", linkedin: "https://co.linkedin.com/company/bestbuddiescol", country: "Colombia", focus: ["Inclusion", "Latin America"], sports: "Sport as a vehicle (unified activities)", geography: "Colombia (Bogotá)", amounts: "Implements inclusion programmes (donor/corporate funded)", orgTypes: "Corporate allies, institutions", gender: "All", audience: "People with intellectual & developmental disabilities", particularities: "Colombian affiliate of Best Buddies International; social & labour inclusion via friendship and employment programmes — natural partner for unified/inclusive sport projects in Colombia." },
  { name: "lululemon Centre for Social Impact", website: "https://grants.lululemon.com/s/?language=en_US", linkedin: "https://www.linkedin.com/company/lululemon", country: "Canada", focus: ["Mental health", "Inclusion", "Recreational sport", "Youth"], sports: "Movement & mindfulness (yoga, running, multi-activity)", geography: "26 countries incl. Switzerland, France, Germany, UK, USA, Mexico", amounts: "Community Wellbeing Grant: up to USD 50k (≤40% of operating budget)", orgTypes: "Registered non-profits/charities (or fiscally sponsored), community-led", gender: "All", audience: "Communities facing barriers to physical, mental & social wellbeing", particularities: "Annual Community Wellbeing Grant (formerly Here to Be), via lululemon Gives; priority to budgets under USD 3M. Register on the grants portal first to verify eligibility — registration unlocks the application." },
  { name: "Opportunities for Youth (radar site)", website: "https://opportunitiesforyouth.org/?s=grant", linkedin: "", country: "Global (online)", focus: ["Youth", "Africa", "Latin America"], sports: "None — aggregator", geography: "Global", amounts: "No funding — publishes grants, fellowships & calls daily", orgTypes: "N/A (signposting platform)", gender: "All", audience: "Youth-focused NGOs & individuals seeking funding", particularities: "⚠ Not a funder: daily-updated aggregator of grants and calls for proposals (Cisco, lululemon, EU facilities...). Useful radar source — check its Grants category weekly alongside your scans." },
  { name: "Inter-American Development Bank (IDB)", website: "https://www.iadb.org", linkedin: "https://www.linkedin.com/company/inter-american-development-bank", country: "USA (Washington D.C.)", focus: ["Sport for development", "Youth", "Latin America"], sports: "Multi-sport (football-led S4D alliances)", geography: "Latin America & the Caribbean", amounts: "Large multi-country project finance via alliances — often USD 100k+ per project", orgTypes: "Governments, club foundations, NGOs & private sector in consortia", gender: "All", audience: "Youth & communities — violence prevention, education, health, girls' empowerment", particularities: "Regional development bank, not a small-grant donor. Paddle Worldwide route: long-horizon consortium with ministries + IDB where canoeing serves youth inclusion & environmental education — needs government entry points." },
  { name: "Right To Play", website: "https://righttoplay.com", linkedin: "https://www.linkedin.com/company/right-to-play", country: "Canada (Toronto)", focus: ["Sport for development", "Youth", "Refugees", "Africa", "Women & girls"], sports: "Play-based & multi-sport methodology", geography: "Africa, Middle East, Asia & parts of the Americas", amounts: "Six-figure country programmes; local partners via sub-grants, resources & training", orgTypes: "Ministries, schools, NGOs — programmes co-developed, not open public calls", gender: "All", audience: "Children & youth, incl. displaced communities", particularities: "Large INGO implementer rather than grant-maker. Paddle Worldwide route: technical partnership embedding canoe-based life-skills into existing education/refugee programmes in Africa or LatAm." },
  { name: "United Through Sport", website: "https://www.unitedthroughsport.org", linkedin: "", country: "United Kingdom", focus: ["Sport for development", "Youth", "Africa", "Latin America", "Inclusion"], sports: "Multi-sport (football-led)", geography: "Africa & South America, expanding to other regions", amounts: "Mix of funding, equipment & volunteer support; varies by project", orgTypes: "Local clubs, schools & community organisations — long-term partnerships", gender: "All", audience: "Disadvantaged children & youth — education, health, life skills", particularities: "Paddle Worldwide route: project partnership adding canoe/kayak as a new sport within its multi-sport youth programmes (e.g. South Africa, South American sites), with funding flowing through UTS." },
  { name: "FundLife International", website: "https://www.fundlife.org", linkedin: "", country: "Philippines (Tacloban)", focus: ["Sport for development", "Youth", "Women & girls", "Football for good"], sports: "Football-led, multi-activity", geography: "Philippines; connected to the global S4D ecosystem", amounts: "Donor/foundation-funded projects (incl. IOC Sport & Active Society grants)", orgTypes: "Schools, NGOs & international donors", gender: "Mixed with gender component", audience: "Children & youth — education, gender equality, resilience", particularities: "Reference model rather than a funder for Africa/LatAm: use its football-based girls' education programme design as a case study when translating into canoe-based contexts." },
  { name: "Cross Cultures (Open Fun Football Schools)", website: "https://ccpa.eu", linkedin: "", country: "Denmark (Copenhagen)", focus: ["Peace building", "Youth", "Football for good"], sports: "Community football", geography: "Europe & neighbouring regions (Balkans, Caucasus, MENA)", amounts: "Training, curricula & in-kind support to host clubs and schools", orgTypes: "Local clubs, schools & NGOs hosting Open Fun Football Schools", gender: "All", audience: "Children — reconciliation, tolerance, social cohesion", particularities: "Methodology inspiration: design 'Fun Canoe/Kayak Days' on the Open Fun model and seek local/public donors, rather than expecting direct funding." },
  { name: "Altus Sport", website: "https://www.altussport.co.za", linkedin: "", country: "South Africa (Pretoria/Tshwane)", focus: ["Sport for development", "Youth", "Africa", "Women & girls"], sports: "Multi-sport (incl. surfing — open to new codes)", geography: "South Africa (Tshwane & Soweto townships, rural communities)", amounts: "Community-level programme funding & in-kind; Laureus-supported", orgTypes: "Community-based organisations, schools, youth groups", gender: "All", audience: "Township & rural youth; youth sport leaders ('Life's a Ball')", particularities: "Founded 1994; trains unemployed youth as coaches. Paddle Worldwide route: partner with Altus/Canoe South Africa to add paddlesport to its programmes, leveraging Altus' donor relationships (Laureus etc.)." },
  { name: "sportanddev (Int. Platform on Sport & Development)", website: "https://www.sportanddev.org", linkedin: "https://www.linkedin.com/company/the-international-platform-for-sport-and-development", country: "Denmark (operated by ISCA)", focus: ["Sport for development", "Youth", "Refugees"], sports: "All — platform, not implementer", geography: "Global (EN/FR/ES/AR), strong Africa & LatAm network", amounts: "No direct funding — visibility, knowledge & funding-call listings", orgTypes: "1,180+ registered organisations across the S4D sector", gender: "All", audience: "S4D organisations, funders, researchers, policymakers", particularities: "⚠ Not a funder: the sector's main hub. Register Paddle Worldwide as a stakeholder and monitor its jobs-and-opportunities feed — funders like ASICS Foundation and Power of Sports announce calls there." },
  { name: "ISCA — Int. Sport and Culture Association", website: "https://www.isca.org", linkedin: "https://www.linkedin.com/company/international-sport-and-culture-association", country: "Denmark (Copenhagen)", focus: ["Recreational sport", "Sport for development", "Youth", "Inclusion"], sports: "Grassroots sport, Sport for All, physical activity", geography: "Global; strong in Europe with projects reaching Africa & LatAm", amounts: "Project grants & capacity-building, mainly EU-funded — tens of thousands per project or more", orgTypes: "Members: clubs, NGOs, municipalities, federations (287 members, 89 countries)", gender: "All", audience: "Grassroots sport & physical activity organisations", particularities: "Operates sportanddev. Promising Paddle Worldwide route: join as a member and co-lead multi-country physical-activity projects (blue spaces, riverside activity) featuring canoe." },
  { name: "Pro Sport Development", website: "https://prosportdev.in", linkedin: "", country: "India (New Delhi)", focus: ["Sport for development", "Youth", "Inclusion", "Women & girls"], sports: "Multi-sport, SDG-framed", geography: "India & broader Asia; global influence via case studies", amounts: "Programme budgets funded by donors; joint-project resources for partners", orgTypes: "NGOs, educational institutions & donors", gender: "Mixed with gender component", audience: "Children & youth — health, education, gender equality", particularities: "Social enterprise, not a funder. Use its SDG case-study framing (SDGs 3, 4, 5, 17) to articulate how canoe projects contribute to the goals when pitching donors for Africa/LatAm." },
  { name: "Sport and Citizenship (Sport et Citoyenneté)", website: "https://www.sportetcitoyennete.com", linkedin: "", country: "France", focus: ["Sport for development", "Inclusion"], sports: "All — policy focus, not implementation", geography: "Primarily Europe; globally relevant policy debates", amounts: "Research & advocacy projects; limited direct funding for community work", orgTypes: "Institutions, sport bodies & researchers", gender: "All", audience: "Policymakers & the sport sector", particularities: "Think tank. Policy ally: leverage its analyses on sport's social impact and governance to strengthen narratives in proposals to the EU, AFD, Laureus and similar funders." },
  { name: "Qatar Fund for Development (QFFD)", website: "https://qatarfund.org.qa", linkedin: "", country: "Qatar (Doha)", focus: ["Sport for development", "Youth", "Peace building"], sports: "Sport integrated into wider development programmes case-by-case", geography: "Middle East & North Africa (Arabic-speaking countries), plus global development portfolio", amounts: "Finances broader development projects; sport components negotiated within them", orgTypes: "Governments & NGOs in MENA", gender: "All", audience: "Development, education & peace programmes", particularities: "Bilateral development fund; supports Arabic S4D resources via sportanddev. Route: government-led proposals in Arabic-speaking countries with sport-for-development framing." },
  { name: "Global Sustainable Sport", website: "https://www.globalsustainablesport.com", linkedin: "", country: "Global (online)", focus: ["Sport for development"], sports: "All — sustainability research & publishing", geography: "Global; assessments delivered from international federations to African grassroots", amounts: "No direct grants — frameworks, assessments, education & campaigns", orgTypes: "Sports organisations seeking sustainability alignment", gender: "All", audience: "Federations, clubs, events, foundations", particularities: "⚠ Not a funder: its '7 Sustainable Pillars of Sport' framework is a positioning tool. Route: frame paddling as a blue-space, climate-resilient sport (river & lake ecosystems) to strengthen bids to climate-linked donors." },
  { name: "New Balance Foundation", website: "https://www.newbalancefoundation.org", linkedin: "", country: "USA (Boston)", focus: ["Youth", "Mental health", "Sport for development", "Inclusion"], sports: "Multi-sport & physical activity", geography: "Global — strong North America base, international reach via Beyond Sport", amounts: "USD 150M+ granted since 1981; 'Futures in Motion' gives hyperlocal multi-year grants", orgTypes: "Legally registered, outcomes-driven, community-led youth sport organisations", gender: "All", audience: "Youth — physical & mental health, education, career readiness", particularities: "Futures in Motion is delivered with Beyond Sport (already in this directory) as grant-making partner. Route: back local canoe clubs/NGOs applying in eligible African or Latin American communities, framing paddle as a wellbeing & employability tool." },
  { name: "ASICS Foundation", website: "https://corp.asics.com/en/asicsfoundation", linkedin: "", country: "Japan (Kobe)", focus: ["Sport for development", "Youth", "Inclusion", "Women & girls"], sports: "All sport & physical activity ('Sound Mind in a Sound Body')", geography: "India, Vietnam, Indonesia, Cambodia, Japan (where ASICS operates — footprint may expand)", amounts: "Up to JPY 5M/year (~USD 33k) for up to 3 years", orgTypes: "Non-profits of any legal form; non-political, non-religious, non-commercial", gender: "Mixed with gender component", audience: "Economically & socially disadvantaged youth, people with disabilities, women", particularities: "Found via the sportanddev network. Annual cycle: FY2027 window ran 1 Mar–30 Apr 2026 — watch for the next window around spring 2027. Applications in English or Japanese." },
  { name: "Power of Sports Foundation", website: "https://www.thepowerofsports.com/grants", linkedin: "", country: "USA", focus: ["Sport for development", "Mental health", "Women & girls", "Youth", "Inclusion"], sports: "Any sport used as a tool for impact", geography: "United States", amounts: "Programme grants up to USD 25k (request ≤50% of annual operating budget)", orgTypes: "US 501(c)(3) non-profits or fiscally sponsored organisations; one application per org", gender: "All", audience: "Communities served through sport — mental health, education, gender equity, access", particularities: "Found via the sportanddev network. Pillars: Mental Health, Education, Female Advocacy, Socioeconomic Accessibility. 2026 round closed 31 March — annual, watch for the 2027 round. US-registered entities only." },
  { name: "S4D Resource Toolkit (Sport for Development Network Germany)", website: "https://www.sport-for-development.com/home", linkedin: "", country: "Germany (Hamburg)", focus: ["Sport for development", "Youth"], sports: "All — knowledge toolkit, not implementer", geography: "Global (country collection spans Africa, Asia & Latin America)", amounts: "No funding — manuals, guidelines, frameworks & training materials", orgTypes: "Open resource for S4D practitioners & programme designers", gender: "All", audience: "Trainers, coaches, NGOs designing sport-for-development programmes", particularities: "⚠ Not a funder: toolkit built 2017–2025 by GIZ for BMZ with the German Sport University; hosted since Dec 2025 by Sport for Development Network Germany e.V. Use its manuals & country collection to design canoe-based S4D curricula — the network is also a gateway into the German S4D ecosystem." },
  { name: "BMZ — German Federal Ministry for Economic Cooperation (Sport for Development)", website: "https://www.bmz.de/en/issues/sport", linkedin: "https://www.linkedin.com/company/bmz-bund", country: "Germany (Bonn/Berlin)", focus: ["Sport for development", "Youth", "Women & girls", "Refugees", "Africa", "Latin America", "Inclusion"], sports: "Multi-sport (athletics, basketball, football-led programmes)", geography: "40+ partner countries — Uganda, Senegal, Kenya, Colombia, Jordan, northern Iraq and more", amounts: "~€80M for S4D over 2013–2022; flows through GIZ programmes & cooperation agreements, not open grants", orgTypes: "Governments, GIZ implementing partners, NGOs, sport federations & universities", gender: "All", audience: "Children & youth — girls & young women prioritised; displaced communities; people with disabilities", particularities: "The ministry funding GIZ S4D (already in this directory); 1.4M children reached, 180+ sports grounds built in Africa. Route: partner into BMZ/GIZ country programmes and tenders rather than applying directly — displacement contexts (Jordan, Kenya, Colombia, Iraq, Uganda) are a named focus." },
  { name: "Fonds de solidarité — Ville de Genève (DGVS)", website: "https://www.geneve.ch/demarches/demande-subvention-fonds-solidarite-ville-geneve", linkedin: "", country: "Switzerland (Geneva)", focus: ["Youth", "Inclusion", "Africa", "Latin America"], sports: "Sport as a vehicle (general international-solidarity fund)", geography: "Developing countries, via Geneva-based organisations with local partners", amounts: "Subsidy ≤40% of project budget; DGVS pre-advises requests under CHF 100k, a consultative commission above", orgTypes: "Non-profit legal entities — 2026 rule: Geneva-based associations only; also City services & Geneva training institutions", gender: "All", audience: "Communities in the Global South via Geneva NGO + local partner pairs", particularities: "Municipal international-solidarity fund (Délégation Genève Ville Solidaire). Two annual deadlines: 30 June & 30 November. 2026 tightening: Geneva-based orgs only, secured 20% co-financing, one supported project per org, no standalone infrastructure or equipment shipping. Portal registration takes ~20–25 days — start a month before the deadline. Route: apply through a Geneva-based association partnered with a local canoe club or NGO." },
  { name: "CARE International", website: "https://www.care-international.org", linkedin: "https://www.linkedin.com/company/care-international", country: "Switzerland (Geneva secretariat)", focus: ["Women & girls", "Refugees", "Youth", "Inclusion", "Africa", "Latin America"], sports: "Sport as a vehicle (not a sport funder)", geography: "121 countries; 1,467 programmes", amounts: "Implements donor-funded programmes; sub-grants flow via country offices & consortia rather than open calls", orgTypes: "Local partner organisations, consortium members, institutional donors", gender: "Mixed with gender component", audience: "Women & girls at the centre; crisis-affected and poor communities (58.7M people reached in FY2025)", particularities: "80-year humanitarian & development confederation, locally-led and evidence-based. Not a grant-maker for sport — route: consortium partner embedding paddle-based psychosocial, life-skills and girls' empowerment activities into CARE country programmes (e.g. refugee or climate-affected river & coastal communities)." },
  { name: "Global Sport Impact Fund (GSIF) — Coalition for Sustainable Development through Sport", website: "https://gsif.coalition-sport.org", linkedin: "", country: "Global", focus: ["Social inclusion", "Education & employability", "Health & physical activity"], regions: ["Global"], sports: "Any sport used for development", geography: "Global", amounts: "EUR 500,000–5 million per project (investment, not a grant)", orgTypes: "Public authorities, NGOs, sport federations and Olympic committees, sport organisations, social enterprises", gender: "All", audience: "Sport-for-development projects that combine social impact with financial sustainability", particularities: "Impact investment fund (repayable or blended finance). First call for expressions of interest closed 30 Sep 2025; watch for the next pipeline call. Suits revenue-generating paddle infrastructure such as community paddle centres." },
  { name: "EOCA — European Outdoor Conservation Association", website: "https://www.outdoorconservation.eu", linkedin: "", country: "Europe", focus: ["Climate & environment", "Health & physical activity"], regions: ["Global"], sports: "Outdoor activities incl. paddling", geography: "Worldwide except the US and Canada", amounts: "Up to EUR 30,000 over up to two years", orgTypes: "Non-profits worldwide, except organisations based in the US or Canada", gender: "All", audience: "Habitats and communities used by outdoor enthusiasts", particularities: "One funding round a year, each March (2026 round closed 31 Mar 2026). Projects must protect a threatened species or habitat and link to outdoor users; shortlisted projects go to a public vote. Strong fit for river and lake conservation led by paddlers." },
  { name: "Japan — Grant Assistance for Cultural Grassroots Projects (MOFA)", website: "https://www.mofa.go.jp/policy/oda/category/cultural/index.html", linkedin: "", country: "Japan (via embassies)", focus: ["Social inclusion", "Health & physical activity"], regions: ["Africa", "Asia", "Latin America", "Oceania"], sports: "Any sport (equipment and facilities)", geography: "Developing countries with a Japanese embassy", amounts: "Set by each embassy; not published centrally", orgTypes: "Non-profit organisations in eligible developing countries", gender: "All", audience: "Sports organisations and communities in developing countries", particularities: "Funds equipment and facilities for culture, sport and higher education, explicitly including sports equipment for sports organisations. Apply to the Japanese embassy in your country; many accept applications all year. Good route for boats, paddles and safety equipment." },
  { name: "Australia DFAT — Team Up / Pacific-Australia Sport for Development (PS4D)", website: "https://teamup.gov.au", linkedin: "", country: "Australia", focus: ["Women & girls", "Gender equality", "Para sport & disability", "Social inclusion", "Youth"], regions: ["Oceania"], sports: "Multi-sport incl. Olympic and Paralympic sports", geography: "Pacific (Fiji, Nauru, PNG, Samoa, Tonga, Solomon Islands, Vanuatu)", amounts: "Team Up about AUD 6M a year; Play for Equity Fund small grants (co-funded by the IOC)", orgTypes: "Australian national sport organisations with Pacific partners; community initiatives for Play for Equity", gender: "Mixed with gender component", audience: "Women, young people and people with disability in the Pacific", particularities: "Team Up is being succeeded by PS4D, a new 10-year programme; DFAT planned to go to market in early 2026 (AusTender). Route: Paddle Australia as the Australian partner; outrigger (va'a) paddling is central in the Pacific." },
  { name: "International Olympafrica Foundation (ANOCA)", website: "https://sportencommun.org/en/?p=12166", linkedin: "", country: "Africa (under ANOCA)", focus: ["Youth", "Social inclusion", "Gender equality", "Education & employability"], regions: ["Africa"], sports: "Multi-sport (football, basketball, volleyball, athletics, baseball5)", geography: "40+ centres in about 35 African countries", amounts: "In-kind and programme support", orgTypes: "African NOCs; international federations through partnership agreements (FIBA, FIVB, World Athletics, WBSC)", gender: "Mixed with gender component", audience: "Young people around Olympafrica community sport centres", particularities: "⚠ Not a grant-maker: network of community sport centres running the IOC-backed O!YES youth programme (about 100,000 young people a year). Route: a Paddle Worldwide / Paddle Africa agreement to add paddling at centres near water." },
  { name: "Fondation Lausanne Capitale Olympique (City of Lausanne & Canton of Vaud)", website: "https://www.vd.ch/actualites/communiques-de-presse-de-letat-de-vaud/detail/communique/une-nouvelle-structure-pour-promouvoir-lausanne-capitale-olympique-1656054593", linkedin: "", country: "Switzerland (Lausanne)", focus: ["Health & physical activity"], regions: ["Europe"], sports: "All (international federations)", geography: "Canton of Vaud", amounts: "Case by case", orgTypes: "International federations and event organisers based in Vaud", gender: "All", audience: "International sports federations and events", particularities: "Host-region support for international federations, plus cantonal support for international sports events and congresses under Vaud's 2026 events strategy. Relevant to Paddle Worldwide HQ events, not to national federations." },
  { name: "Commonwealth Sport Foundation — Game Changers", website: "https://www.commonwealthsport.com/community/game-changers", linkedin: "", country: "United Kingdom", focus: ["Social inclusion", "Youth", "Gender equality"], regions: ["Africa", "Asia", "Europe", "Latin America", "Oceania"], sports: "All", geography: "Commonwealth countries and territories", amounts: "Not published", orgTypes: "Commonwealth Games Associations only", gender: "All", audience: "Communities across the Commonwealth", particularities: "Game Changers grants support CGA projects with a social-impact component. Federations in Commonwealth countries work through their national CGA. The Foundation is Glasgow 2026's official charity partner." },
  { name: "GlobalGiving", website: "https://www.globalgiving.org", linkedin: "https://www.linkedin.com/company/globalgiving", country: "USA (Washington DC)", focus: ["Social inclusion"], regions: ["Global"], sports: "All", geography: "175+ countries", amounts: "Crowdfunding: platform keeps 5–12% plus 3% processing", orgTypes: "Registered non-profits anywhere (about half of partners are outside the US)", gender: "All", audience: "Online and diaspora supporters of grassroots projects", particularities: "⚠ Fundraising platform, not a funder: vetted crowdfunding with matching campaigns and corporate donor introductions. Entry through the Accelerator (raise USD 5,000 from 40 donors), which is being redesigned." },
  { name: "Japan — Sport for Tomorrow (SFT Action Plus)", website: "https://www.sport4tomorrow.jpnsport.go.jp", linkedin: "", country: "Japan", focus: ["Youth", "Education & employability", "Para sport & disability"], regions: ["Global"], sports: "All", geography: "Global, focus on developing countries", amounts: "Up to JPY 3 million (type B, 2025 call)", orgTypes: "Members of the Sport for Tomorrow Consortium (Japanese organisations), applying together", gender: "All", audience: "International sport exchange and cooperation projects", particularities: "Japan's international sport cooperation programme (MOFA, Japan Sports Agency, JSC, JICA). Annual SFT Action Plus call. Route: the Japan Canoe Federation or Japanese university partners." },
  { name: "Bloomberg Philanthropies — Initiative to Prevent Drowning", website: "https://www.bloomberg.org", linkedin: "", country: "USA (New York)", focus: ["Water safety", "Youth", "Health & physical activity"], regions: ["Africa", "Asia", "Other"], sports: "Survival swimming and water safety", geography: "Bangladesh, Ghana, India, Uganda, Viet Nam, USA", amounts: "USD 104M committed since 2012, awarded through chosen partners", orgTypes: "Invited partners and governments (no open call)", gender: "All", audience: "Children in high-drowning-risk communities", particularities: "Works with WHO, RNLI, Johns Hopkins and the Global Health Advocacy Incubator on survival swimming, water safety education and community childcare. Paddle angle: water and paddle safety where communities live and fish on water." },
  { name: "RNLI International", website: "https://rnli.org/what-we-do/international", linkedin: "", country: "United Kingdom", focus: ["Water safety", "Youth"], regions: ["Africa", "Asia"], sports: "Water safety and survival swimming", geography: "e.g. Bangladesh, Tanzania (Zanzibar), Ghana", amounts: "Partnership funding, not open grants", orgTypes: "Local partner organisations in high-drowning countries", gender: "All", audience: "Children and communities at risk of drowning", particularities: "Delivers drowning prevention with local partners; supporters of its international work include the Princess Charlene of Monaco Foundation. Route: offer paddle-safety expertise as a technical partner." },
  { name: "Norwegian Olympic and Paralympic Committee (NIF) — International development", website: "https://www.idrettsforbundet.no", linkedin: "", country: "Norway (Oslo)", focus: ["Youth", "Social inclusion", "Gender equality"], regions: ["Africa"], sports: "Multi-sport", geography: "Southern Africa (e.g. Zambia, Malawi)", amounts: "Not published", orgTypes: "Partner organisations selected by NIF", gender: "All", audience: "Sport organisations and young sport leaders", particularities: "Development cooperation funded by Norad and Norec, with long-running partners and youth sport exchanges. Current scope to confirm. Route: the Norwegian Canoe Association." },
  { name: "Postcode Lottery Group", website: "https://www.postcodeloterij.nl", linkedin: "", country: "Netherlands (Amsterdam)", focus: ["Social inclusion", "Youth"], regions: ["Global"], sports: "Any (charity beneficiaries)", geography: "Lotteries in the Netherlands, Norway, Sweden, UK, Germany and others", amounts: "Large, unrestricted multi-year funding", orgTypes: "Invited beneficiary charities (no open call)", gender: "All", audience: "Charities working for a healthier, fairer, greener world", particularities: "Right To Play joined Norway's Postcode Lottery in March 2026; Klabu (refugee sport) is supported in the Netherlands. Route: through a partner charity the lottery already funds." },
  { name: "Patagonia — Environmental grants", website: "https://www.patagonia.com/how-we-fund/", linkedin: "", country: "USA (Ventura)", focus: ["Climate & environment"], regions: ["Global"], sports: "None (environmental campaigns)", geography: "Countries where Patagonia operates", amounts: "Typically USD 5,000–20,000; varies by country programme", orgTypes: "Small grassroots environmental activist groups", gender: "All", audience: "Environmental campaigns, incl. rivers and freshwater", particularities: "Not for sport federations: useful for partner river-protection groups. Country programmes have their own cycles (New Zealand FY26 closed)." },
  { name: "UNICEF — Country partnership calls (sport and child protection)", website: "https://www.unicef.org", linkedin: "https://www.linkedin.com/company/unicef", country: "USA (New York) / country offices", focus: ["Youth", "Women & girls", "Mental health & wellbeing", "Social inclusion", "Refugees & displacement"], regions: ["Global"], sports: "Sport as a tool for child protection and inclusion", geography: "Country by country", amounts: "Varies by call; e.g. USD 150,000 for a 2026–27 Tunisia child-protection project including sport activities", orgTypes: "Registered NGOs and civil society organisations in the programme country (UN Partner Portal profile required)", gender: "All", audience: "Children and adolescents", particularities: "Country offices publish calls for expressions of interest on the UN Partner Portal, including sport-based child protection (Tunisia 2026; Dakar 2026 Youth Olympic Games safeguarding). Register your federation or a partner NGO on the portal to see and answer calls." },
  { name: "UNHCR — Sport for Protection", website: "https://www.unhcr.org", linkedin: "https://www.linkedin.com/company/unhcr", country: "Switzerland (Geneva)", focus: ["Refugees & displacement", "Youth", "Mental health & wellbeing", "Social inclusion"], regions: ["Global"], sports: "Any sport", geography: "Country by country", amounts: "Country grants, e.g. up to USD 40,000 (South Africa) or IDR 120M a year (Indonesia)", orgTypes: "Refugee-led organisations and sports NGOs, via the UN Partner Portal", gender: "All", audience: "Forcibly displaced and host-community young people", particularities: "Sport for Protection grants fund regular sports activities run by refugee-led organisations. More than 150 entities, including sport federations, have joined the Sport for Inclusion and Protection pledge. Route: partner a national federation with a refugee-led organisation." },
  { name: "UNESCO — Fit for Life", website: "https://en.unesco.org/themes/sport-and-anti-doping/fitforlife", linkedin: "", country: "France (Paris)", focus: ["Health & physical activity", "Mental health & wellbeing", "Gender equality", "Youth", "Education & employability"], regions: ["Global"], sports: "Sport, physical education and physical activity", geography: "Global", amounts: "No open grants: partnership model", orgTypes: "Knowledge, implementation and core partners; champion countries", gender: "All", audience: "Young people; policymakers", particularities: "⚠ Partnership programme, not a grant-maker: UNESCO's sport flagship on inactivity, mental health and inequality, with a youth Sport Leadership Programme and work on impact investment in sport. Route: Paddle Worldwide as an implementation partner." },
  { name: "UNODC — Youth Crime Prevention through Sport", website: "https://www.unodc.org/sports", linkedin: "", country: "Austria (Vienna)", focus: ["Youth", "Peace & social cohesion", "Mental health & wellbeing"], regions: ["Global"], sports: "Any sport (Line Up Live Up curriculum)", geography: "12+ countries incl. Algeria, Ecuador, Mexico, Nigeria, Senegal, Uganda", amounts: "Past CSO small grants USD 25,000–50,000 for up to one year", orgTypes: "Civil society organisations in programme countries, when a grant scheme runs", gender: "All", audience: "Young people aged 13–18 at risk of crime, violence and drug use", particularities: "Line Up Live Up is a sport-based life-skills curriculum. CSO grant schemes have run in Brazil, South Africa and Kyrgyzstan, subject to funding. Also runs SC:ORE with the IOC." },
  { name: "UNDP — GEF Small Grants Programme", website: "https://sgp.undp.org", linkedin: "", country: "USA (New York) / country programmes", focus: ["Climate & environment", "Social inclusion"], regions: ["Global"], sports: "None directly (community environmental projects)", geography: "Country programmes worldwide", amounts: "Up to USD 75,000 (e.g. Zimbabwe), USD 30,000 (Ghana); set per country", orgTypes: "Local NGOs and community-based organisations in programme countries", gender: "All", audience: "Communities managing natural resources", particularities: "Country calls run through the year; several 2026 calls named freshwater and river-basin management. Fit for paddle clubs doing river clean-ups and water stewardship with communities. Watch UNDP country office sites." },
  { name: "UN Partner Portal (radar source)", website: "https://www.unpartnerportal.org", linkedin: "", country: "Global (online)", focus: ["Refugees & displacement", "Youth", "Social inclusion"], regions: ["Global"], sports: "All", geography: "Global", amounts: "No funding: where UN agencies publish partnership calls", orgTypes: "NGOs, civil society and academic institutions (free registration and profile verification)", gender: "All", audience: "Organisations seeking UN partnerships", particularities: "⚠ Not a funder: UNICEF, UNHCR and other agencies publish calls for expressions of interest here. Organisations must register and complete a profile before applying. Worth registering national federations or partner NGOs and checking weekly." },
  { name: "Roger Federer Foundation", website: "https://www.rogerfedererfoundation.org", linkedin: "", country: "Switzerland (Zurich)", focus: ["Youth", "Education & employability"], regions: ["Africa", "Europe"], sports: "Youth sport and play", geography: "6 African countries and Switzerland", amounts: "Not published; programme funding to selected partners", orgTypes: "Local partner organisations chosen by the foundation (no open call)", gender: "All", audience: "Underprivileged children", particularities: "Registered purpose: youth sport through targeted projects for underprivileged children. In practice known for early-learning and school-readiness programmes in southern Africa, with partners it selects itself, so treat as a relationship to build. Source: Fundraiso profile (Nov 2026)." },
  { name: "Fondation Soli", website: "https://www.fundraiso.ch/en/organisations/fondation-soli", linkedin: "", country: "Switzerland (Givisiez, Fribourg)", focus: ["Social inclusion", "Youth", "Health & physical activity"], regions: ["Latin America"], sports: "Sport as a vehicle; sporting resources", geography: "Peru, Ecuador, Bolivia, Colombia, Venezuela", amounts: "Not published", orgTypes: "Not published; contact the foundation", gender: "All", audience: "Vulnerable young people, sick and elderly people", particularities: "Social inclusion through education, health, culture and sport, including making sporting resources available: a route for Latin American federations needing equipment. No website on its profile; same address as Fondation Eleni (Peru). Source: Fundraiso profile (Nov 2026)." },
  { name: "Ons Jabeur Foundation", website: "https://www.fundraiso.ch/en/organisations/ons-jabeur-foundation", linkedin: "", country: "Switzerland (Geneva)", focus: ["Social inclusion", "Para sport & disability", "Education & employability", "Health & physical activity"], regions: ["Africa"], sports: "Sport infrastructure and projects", geography: "Africa (whole continent) and Switzerland", amounts: "Project and individual funding; amounts not published", orgTypes: "Not published; contact the foundation", gender: "All", audience: "People of all backgrounds, incl. people with disabilities", particularities: "Founded by the Tunisian tennis player. Purpose includes financing sports, educational and hospital infrastructure and projects, and scholarships, particularly in Africa. No website on its profile. Source: Fundraiso profile (Nov 2026)." },
  { name: "Sports for Water Foundation", website: "https://www.fundraiso.com/en/organisations/sports-for-water-foundation", linkedin: "", country: "Switzerland (Egg, Zurich)", focus: ["Climate & environment", "Education & employability"], regions: ["Global"], sports: "Sport as an awareness and fundraising vehicle", geography: "Worldwide", amounts: "Project and individual funding; amounts not published", orgTypes: "Not published; contact the foundation", gender: "All", audience: "Communities facing water-supply problems", particularities: "Uses the popularity of sport to raise awareness of water-supply problems and fight them through projects, training and infrastructure linked to water: a natural angle for paddle sport and water stewardship. Small, no website on its profile, so contact first. Source: Fundraiso profile." },
  { name: "More than Sport Alliance (Switzerland)", website: "https://www.fundraiso.ch/en/organisations/more-than-sport-alliance-international-platform-on-sport-development", linkedin: "", country: "Switzerland", focus: ["Peace & social cohesion", "Social inclusion", "Climate & environment"], regions: ["Europe", "Global"], sports: "All — network", geography: "Switzerland and worldwide", amounts: "No funding: membership network", orgTypes: "Swiss-based sport for development and peace organisations", gender: "All", audience: "Sport-for-development organisations", particularities: "⚠ Not a funder: alliance of Swiss-based sport for development and peace organisations, founded 2016, sharing practice and advocating for sport in development and peacebuilding. Worth joining as a Swiss-based international federation. Linked to sportanddev. Source: Fundraiso profile." },
  { name: "Fondation Sport-Up", website: "https://www.fundraiso.com/en/organisations/fondation-sport-up", linkedin: "", country: "Switzerland (Le Mont-sur-Lausanne, Vaud)", focus: ["Para sport & disability", "Social inclusion", "Health & physical activity", "Youth"], regions: ["Europe"], sports: "Inclusive and mixed sport", geography: "Switzerland (Vaud)", amounts: "Grants to organisations; amounts not published", orgTypes: "Organisations pursuing inclusive sport, schools, sports associations", gender: "All", audience: "Children, young people and adults with and without disabilities", particularities: "Inclusion and health through mixed sport bringing together athletes with and without disabilities; supports organisations with the same goals. Next door to Paddle Worldwide: possible partner for para-canoe and inclusive paddling events around Lausanne. Source: Fundraiso profile." },
  { name: "German Federal Foreign Office — International Sports Promotion (ISF)", website: "https://www.auswaertiges-amt.de", linkedin: "", country: "Germany (Berlin)", focus: ["Health & physical activity", "Gender equality", "Para sport & disability", "Youth"], regions: ["Africa", "Asia", "Latin America", "Oceania"], sports: "All sports", geography: "Developing countries (OECD DAC list); 140+ countries since 1961", amounts: "Short- and long-term projects; amounts not published", orgTypes: "Partner-country sport organisations; application route to confirm", gender: "All", audience: "Grassroots sport structures and local coaches", particularities: "Develops grassroots sport in developing countries by training local coaches and building lasting sport structures; all sports eligible; 1,800+ projects since 1961 and 4,000+ coaching-course alumni. Separate from the BMZ/GIZ sport-for-development programmes. Source: Federal Foreign Office paper to the Bundestag (Oct 2023), so confirm the current set-up and how projects are commissioned." },
  { name: "Foundation for Global Sports Development", website: "https://globalsportsdevelopment.org", linkedin: "", country: "USA (California)", focus: ["Youth", "Social inclusion", "Education & employability"], regions: ["Global"], sports: "Any sport", geography: "USA and worldwide", amounts: "Mostly USD 5,000–25,000 (up to about USD 150,000); about USD 1.2M a year", orgTypes: "US 501(c)(3) youth sport organisations; international organisations using sport against social injustice; international federations", gender: "All", audience: "Vulnerable young people", particularities: "Two application rounds a year (eligible applicants are emailed a portal link before each round); accepts unsolicited proposals; rarely funds general operating costs. Has funded the International Surfing Association and partners with the Agitos Foundation. Sources: grantable.co and impala.digital profiles (2024 data)." },
  { name: "Sport Ability Foundation", website: "https://www.sportabilityfoundation.org", linkedin: "", country: "Not stated", focus: ["Para sport & disability"], regions: ["Global"], sports: "Adaptive sport, every discipline", geography: "Worldwide, focus on emerging countries", amounts: "Small targeted grants (2026 fundraising target USD 10,000)", orgTypes: "Athletes, coaches and clubs in adaptive sport", gender: "All", audience: "Athletes with physical impairments", particularities: "Grants for equipment, coach certification and travel to a first international competition. Annual round: 2026 applications ran 9–30 November, awards 11 December. Direct fit for para-canoe development: flag the next round to federations." },
  { name: "Play for Nature (Biodiv'Sport)", website: "https://www.playfornature.org", linkedin: "", country: "France (Auvergne)", focus: ["Climate & environment"], regions: ["Global"], sports: "Any sport linked to conservation", geography: "Five continents", amounts: "Up to EUR 5,000 for a first application; renewable or multi-year for strong projects", orgTypes: "Conservation organisations (3+ years old), alone or with a sport organisation", gender: "All", audience: "Threatened species and local communities", particularities: "Biodiv'Sport funds projects combining a sporting activity with conservation of at least one IUCN Red List species. One application per organisation a year; annual call each July–August (2026 closed 16 Aug). Partnered with AFD in 2025. Route: a federation or club with a river or wetland conservation NGO as lead." },
  { name: "Royal Life Saving Society Commonwealth", website: "https://www.rlsscommonwealth.org", linkedin: "", country: "United Kingdom", focus: ["Water safety", "Youth"], regions: ["Africa", "Asia", "Europe", "Latin America", "Oceania"], sports: "Lifesaving, water safety, survival swimming", geography: "29 countries incl. 10 in Africa", amounts: "Programme partner, not a grant-maker", orgTypes: "Member lifesaving organisations and partners", gender: "All", audience: "Communities at risk of drowning", particularities: "The Commonwealth's largest drowning-prevention and water-safety organisation (education, lifesaving, lifeguard and resuscitation training). Natural partner for paddle safety in federations' water-safety work; complements RNLI and Bloomberg. Source: Fundraiso profile (UK Charity Register data)." },
  { name: "Société Générale Foundation — C'est vous l'avenir", website: "https://fondation.societegenerale.com/en/solidarity/project-submission", linkedin: "", country: "France (Paris)", focus: ["Youth", "Education & employability", "Social inclusion"], regions: ["Africa", "Europe"], sports: "Sport as a vehicle for education and employment", geography: "France and African countries where Société Générale operates", amounts: "First-time projects up to EUR 50,000 for one year; no more than 30% of project budget", orgTypes: "Public-interest organisations at least one year old (in accounting terms)", gender: "All", audience: "Young people facing economic or socio-cultural hardship", particularities: "Corporate foundation; 'education through sport' is one of its education categories. Several calls a year for France and Africa; one-off events are excluded and co-funding is required; previously supported projects can get three years. Eligibility is checked by an online questionnaire first." },
  { name: "Rothschild & Co Foundation (R&Co4Generations)", website: "https://www.rothschildandco.com/en/about-us/randcofoundation/transforming-lives-through-sport/", linkedin: "", country: "France / United Kingdom", focus: ["Education & employability", "Social inclusion", "Mental health & wellbeing", "Women & girls", "Refugees & displacement"], regions: ["Global"], sports: "Multi-sport (cricket, surf, football, others)", geography: "24 partner non-profits in 13 countries (2024)", amounts: "Not published", orgTypes: "Partner non-profits selected by the foundation (no open call found)", gender: "All", audience: "Young people", particularities: "Rothschild & Co's foundation uses sport for education, personal development, social inclusion, wellbeing and empowerment of women and girls. Partners include Magic Bus (India), Sport 4 Life (UK), Sportegration (Switzerland, refugees), Waves for Change (South Africa), PowerPlay (North America) and Graines de Footballeuses (France). No application process published: relationship route." },
];

/* ---------- Constants ---------- */
const STATUSES = ["New", "Reviewing", "Preparing", "Submitted", "Won", "Lost"];
const REGIONS = ["Global", "Africa", "Asia", "Europe", "Latin America", "Oceania", "Other"];

/* ---------- Pre-loaded opportunities: calls with open/rolling annual windows ---------- */
const SEED_OPPS = [
  { orgName: "FIFA Global Citizen Education Fund", title: "Football-based education fund", summary: "Uses football to expand educational access through sports-based methodologies and infrastructure, Global South focus.", criteria: "Non-profits using football-based methodologies; USD 50k–250k.", deadline: "Rolling (open all year)", amount: "USD 50k–250k", link: "https://www.globalcitizen.org/en/projects/fifa-global-citizen-education-fund/", audience: "Children & youth", region: "Global", notes: "Annual-cycle window currently open — verify current round on the page." },
  { orgName: "Draper Richards Kaplan Foundation", title: "DRK venture philanthropy grant", summary: "USD 300k over three years for early-stage, high-potential social organisations, including sport-for-development models.", criteria: "3+ years of operations, full-time leadership; rolling applications.", deadline: "Rolling (open all year)", amount: "USD 300k / 3 years", link: "https://www.drkfoundation.org/apply-for-funding/", audience: "Early-stage non-profits & social enterprises", region: "Global", notes: "" },
  { orgName: "W.K. Kellogg Foundation", title: "Youth & community development grants", summary: "Supports the wellbeing of children, families and communities; sport-based youth programmes fit within priority places.", criteria: "Non-profits working in Mexico, Haiti or the US; amount by request.", deadline: "Rolling (open all year)", amount: "By request", link: "https://www.wkkf.org/grantseekers/", audience: "Children, families, communities", region: "Latin America", notes: "Mexico & Haiti are the Latin America priority geographies." },
  { orgName: "Peace of Mind Foundation", title: "Psychosocial support for children", summary: "Funds psychosocial support projects for children affected by violence or natural disasters — strong fit for sport & mental health programming.", criteria: "Non-profits; annual calls, USD 50k–150k.", deadline: "Annual call — check current round", amount: "USD 50k–150k", link: "https://peaceofmind-foundation.org/", audience: "Children affected by violence/disasters", region: "Latin America", notes: "" },
  { orgName: "MIT Solve — StepForward Challenge", title: "Essential Innovation Challenge", summary: "Funds digital literacy and labour inclusion for youth aged 18–24; sport-based employability projects can compete.", criteria: "Non-profits & social enterprises; annual challenge, up to USD 200k.", deadline: "Annual cycle — check current round", amount: "Up to USD 200k", link: "https://solve.mit.edu", audience: "Youth 18–24", region: "Global", notes: "" },
  { orgName: "Sport England", title: "Small Grants Programme", summary: "Rolling small grants helping community organisations get inactive and underrepresented people active in England.", criteria: "England-based clubs, charities and community groups; £300–£15,000.", deadline: "Rolling (open all year)", amount: "£300–15,000", link: "https://www.sportengland.org", audience: "Inactive & underrepresented groups", region: "Europe", notes: "" },
  { orgName: "Stavros Niarchos Foundation", title: "Sports programme — rolling inquiries", summary: "Accepts funding inquiries year-round; sports is a named programme area covering access, infrastructure and community sport.", criteria: "Non-profits and institutions; wide grant range.", deadline: "Rolling (open all year)", amount: "Varies (incl. large grants)", link: "https://www.snf.org", audience: "Varies by project", region: "Global", notes: "" },
  { orgName: "Décathlon Foundation", title: "Inclusion through sport projects", summary: "Funds projects using sport to support people in vulnerable situations, in periodic cycles.", criteria: "Non-profits; each project must be championed by a Decathlon teammate; ~€5k–50k.", deadline: "Periodic cycles — check current window", amount: "€5k–50k", link: "https://foundation.decathlon.com", audience: "People in vulnerable situations", region: "Global", notes: "Find a Decathlon employee sponsor early — it's an eligibility condition." },
  { orgName: "Common Goal", title: "Network membership & allocations", summary: "Football-for-good organisations join the vetted network to receive allocations from 1% player/coach pledges and themed initiatives.", criteria: "Football-based NGOs; rolling admission to the network.", deadline: "Rolling (open all year)", amount: "Varies by allocation", link: "https://www.common-goal.org", audience: "Youth via football", region: "Global", notes: "" },
  { orgName: "New Africa Fund", title: "AFI Program — 2026 open call", summary: "Grants and technical support for Africa-based civil society organisations and social enterprises with a clear mission and established results; sport-based projects can apply.", criteria: "Africa-based CSOs & social enterprises; window opens 14 July 2026, info webinar 13 July.", deadline: "2026-08-14", amount: "Grant + technical support", link: "https://www.newafricafund.org/aifgrants", audience: "African CSOs & social enterprises", region: "Africa", notes: "Window: 14 July – 14 Aug 2026. Register for the 13 July webinar." },
  { orgName: "lululemon Centre for Social Impact", title: "Community Wellbeing Grant 2027", summary: "Up to USD 50k in flexible support for community-led organisations advancing physical, mental and social wellbeing through movement; Switzerland is among the eligible countries.", criteria: "Registered non-profit or fiscally sponsored; community-led; requested amount ≤40% of last completed fiscal year's operating budget; register on the portal (by 24 July) to unlock the application.", deadline: "2026-07-31", amount: "Up to USD 50,000", link: "https://grants.lululemon.com/s/?language=en_US", audience: "Communities facing barriers to wellbeing", region: "Global", notes: "Application window 6–31 July 2026; eligibility notice ~72h after registration; funding decisions expected Feb 2027. Verify dates on the portal." },
  { orgName: "Cisco Foundation", title: "Cisco Global Impact Cash Grants 2026", summary: "Up to USD 75k for NGOs worldwide with innovative, tech-enabled solutions for social change — sport-based education, inclusion or employability projects with a digital angle can fit.", criteria: "Registered NGOs aligned with Cisco's impact areas; see programme page for the current cycle.", deadline: "Check current window", amount: "Up to USD 75,000", link: "https://opportunitiesforyouth.org/2026/04/14/cisco-global-impact-cash-grant-program-empowering-innovative-solutions-for-social-change/", audience: "NGOs worldwide", region: "Global", notes: "Found via the Opportunities for Youth radar — verify details on Cisco's own site." },
  { orgName: "Grocers' Charity", title: "Grocers' Charity Grant 2026", summary: "Funding for small UK charities supporting communities, health and social impact — community sport and wellbeing projects can qualify.", criteria: "UK registered charities, typically smaller organisations; see the current guidance.", deadline: "Check current round", amount: "Small grants", link: "https://opportunitiesforyouth.org/2026/04/14/grocers-charity-grant-2026-funding-opportunity-for-uk-charities-supporting-communities-health-and-social-impact/", audience: "UK communities — health & social impact", region: "Europe", notes: "Found via the Opportunities for Youth radar." },
  { orgName: "MMD Grant Facility (ICMPD / EU)", title: "MMD Grant Facility — 2nd call for proposals", summary: "Supports migration, mobility and policy innovation across Africa and Europe — sport-for-integration projects with refugees and migrants may fit the facility's themes.", criteria: "Organisations working on Africa–Europe migration & mobility; consult the call documents for eligibility.", deadline: "Check call documents", amount: "Varies by lot", link: "https://opportunitiesforyouth.org/2026/04/14/mmd-grant-facility-2026-call-for-proposals-supporting-migration-mobility-and-policy-innovation-across-africa-and-europe/", audience: "Migration & mobility actors (refugee inclusion)", region: "Africa", notes: "Found via the Opportunities for Youth radar — relevant to the refugee focus area." },
  { orgName: "Fonds de solidarité — Ville de Genève (DGVS)", title: "International solidarity subsidies — November 2026 round", summary: "Municipal fund subsidising development projects run by Geneva-based non-profits with local partners in the Global South; sport-for-development projects can qualify within the City's solidarity priorities.", criteria: "Geneva-based non-profits only (2026 rule); secured 20% co-financing; City covers ≤40% of total budget; local partner organisation required; no standalone infrastructure or equipment shipping.", deadline: "2026-11-30", amount: "≤40% of project budget (requests under CHF 100k reviewed by DGVS)", link: "https://www.geneve.ch/demarches/demande-subvention-fonds-solidarite-ville-geneve", audience: "Communities in developing countries", region: "Global", notes: "Portal registration takes ~20–25 days — begin by end October. Processing ~2 months; no retroactive funding. Route: via a Geneva-based partner association." },
  { orgName: "UNICEF — Country partnership calls (sport and child protection)", title: "Promote safe and inclusive sports for children (Tunisia)", summary: "UNICEF Tunisia invites expressions of interest from NGOs for initiatives that use sport to protect children from violence and promote inclusion.", criteria: "NGOs and non-profits in Tunisia; call in French; apply through the UN Partner Portal.", deadline: "Open: see UN Partner Portal (posted 23 Oct 2026)", amount: "Not published", link: "https://www.unpartnerportal.org", audience: "Children in Tunisia", region: "Africa", focus: ["Youth", "Social inclusion"], notes: "Seen on DevelopmentAid; closing date not visible publicly. Check the portal before publishing." },
  { orgName: "UNHCR — Sport for Protection", title: "Sport for Protection grants for refugee-led organisations", summary: "Country-by-country grants for regular sports activities with displaced and host-community young people, with training in the Sport for Protection curriculum.", criteria: "Refugee-led organisations (some calls also open to sports NGOs); apply through the UN Partner Portal.", deadline: "Rolling: country calls", amount: "e.g. up to USD 40,000 (South Africa)", link: "https://www.unpartnerportal.org", audience: "Forcibly displaced and host-community youth", region: "Global", focus: ["Refugees & displacement", "Youth", "Mental health & wellbeing"], notes: "Recurring; 2025 calls ran in South Africa and Indonesia." },
  { orgName: "UNDP — GEF Small Grants Programme", title: "GEF Small Grants Programme country calls (environment and freshwater)", summary: "Community-led environmental projects; several 2026 country calls prioritised freshwater and river-basin management.", criteria: "Local NGOs and community-based organisations registered in the programme country; co-financing often expected.", deadline: "Rolling: country calls", amount: "Up to USD 75,000 (varies by country)", link: "https://sgp.undp.org", audience: "Communities in programme countries", region: "Global", focus: ["Climate & environment"], notes: "2026 calls: Ghana, Mozambique, Zimbabwe, Cambodia, Thailand, Malawi (closed 30 Oct 2026)." },
  { orgName: "UNODC — Youth Crime Prevention through Sport", title: "Youth crime prevention through sport: CSO small grants", summary: "Grants for civil society organisations using sport to prevent youth crime, violence and drug use, linked to the Line Up Live Up curriculum.", criteria: "CSOs in countries where UNODC runs a grant scheme (past: Brazil, South Africa, Kyrgyzstan).", deadline: "Watch: subject to funding", amount: "USD 25,000–50,000 (past schemes)", link: "https://www.unodc.org/sports", audience: "Young people aged 13–18 in at-risk communities", region: "Global", focus: ["Youth", "Peace & social cohesion"], notes: "No open call confirmed; keep on watch." },
  { orgName: "EOCA — European Outdoor Conservation Association", title: "Conservation project funding, 2027 round", summary: "Grants for conservation and restoration projects with a clear link to outdoor users, including rivers, lakes and wetlands.", criteria: "Non-profits worldwide except US/Canada-based; up to two-year projects; public and member vote stage.", deadline: "Expected March 2027", amount: "Up to EUR 30,000", link: "https://www.outdoorconservation.eu", audience: "Habitats used by outdoor enthusiasts", region: "Global", focus: ["Climate & environment"], notes: "One round a year each March; confirm dates when announced." },
  { orgName: "Japan — Grant Assistance for Cultural Grassroots Projects (MOFA)", title: "Sports equipment grants via Japanese embassies", summary: "Japanese embassies fund equipment and facilities for culture and sport in developing countries, including sports equipment for sports organisations.", criteria: "Non-profit organisations in eligible developing countries; apply to the local Japanese embassy.", deadline: "Rolling: many embassies accept applications all year", amount: "Set by each embassy", link: "https://www.mofa.go.jp/policy/oda/category/cultural/index.html", audience: "Sports organisations in developing countries", region: "Global", focus: ["Social inclusion", "Health & physical activity"], notes: "Good route for boats, paddles and safety equipment." },
];

/* Research extension: 11 December 2026. Legacy records are not presented as newly verified. */
const RESEARCH_DATE = "2026-12-11";
const LEGACY_DONORS = ["Adidas Foundation", "Laureus Sport for Good Foundation", "Laureus Foundation Switzerland", "FIFA Foundation", "UEFA Foundation for Children", "Olympic Refuge Foundation", "ITTF Foundation", "Johan Cruyff Foundation", "Z Zurich Foundation", "Fondation Botnar", "Comic Relief", "Sport England", "AFD — Sport & Development (France)", "Décathlon Foundation", "Stavros Niarchos Foundation", "W.K. Kellogg Foundation", "Draper Richards Kaplan Foundation", "New Africa Fund", "Fondation Wavestone", "Lacoste Foundation", "Fundación ACS", "Fundación Mustakis", "New Balance Foundation", "ASICS Foundation", "Power of Sports Foundation", "Qatar Fund for Development (QFFD)", "Postcode Lottery Group", "Roger Federer Foundation", "Foundation for Global Sports Development", "Sport Ability Foundation", "Société Générale Foundation — C'est vous l'avenir", "Rothschild & Co Foundation (R&Co4Generations)"];
const LEGACY_ROUTE_HINTS = {"Olympic Solidarity (IOC)": "NOC route", "Panam Sports — Pan American Solidarity": "NOC route", "GLL Sport Foundation": "Individuals only", "Fundación Pincharrata Universitaria del Deporte (FPU)": "Individuals only", "Commonwealth Sport Foundation — Game Changers": "National federation route"};
const LEGACY_PROGRAMMES = ["Olympic Solidarity (IOC)", "Erasmus+ Sport (EU)", "Impact 2024 / Paris 2024 legacy (ANS)", "Fondation de France — Allez les filles !", "Nike — Community Impact / Made to Play", "Panam Sports — Pan American Solidarity", "FIFA Global Citizen Education Fund", "MIT Solve — StepForward Challenge", "UNESCO — Fund for the Elimination of Doping in Sport", "GLL Sport Foundation", "lululemon Centre for Social Impact", "BMZ — German Federal Ministry for Economic Cooperation (Sport for Development)", "Fonds de solidarité — Ville de Genève (DGVS)", "EOCA — European Outdoor Conservation Association", "Japan — Grant Assistance for Cultural Grassroots Projects (MOFA)", "Australia DFAT — Team Up / Pacific-Australia Sport for Development (PS4D)", "Commonwealth Sport Foundation — Game Changers", "Japan — Sport for Tomorrow (SFT Action Plus)", "Bloomberg Philanthropies — Initiative to Prevent Drowning", "Patagonia — Environmental grants", "UNICEF — Country partnership calls (sport and child protection)", "UNHCR — Sport for Protection", "UNODC — Youth Crime Prevention through Sport", "UNDP — GEF Small Grants Programme", "German Federal Foreign Office — International Sports Promotion (ISF)", "Play for Nature (Biodiv'Sport)"];
const RESEARCH_FIELDS = [["fundingRole", "Funding role"], ["federationAccess", "Federation access"], ["fundingEvidence", "Funding evidence"], ["applicationMechanism", "Application mechanism"], ["fundingStatus", "Funding status"], ["evidenceDate", "Evidence checked"], ["underlyingDonor", "Underlying donor"], ["federationLink", "Federation relationship"], ["sourceUrl", "Primary source URL"], ["sourceNotes", "Additional sources / evidence limits"], ["priority", "Priority"], ["verificationStatus", "Verification status"]];
const FUNDING_ROLES = ["Direct donor", "Regranting intermediary", "Funding programme", "Implementer", "Network", "Platform / resource", "Investor", "Funding prospect (unverified)"];
const FUNDING_STATUSES = ["Open", "Announced / upcoming", "Rolling enquiry", "Relationship-led", "Watchlist", "Closed", "Historical", "Needs verification"];
const FEDERATION_ROUTES = ["IF eligible (scheme-specific)", "National federation route", "NOC route", "IPC / NPC route", "Local nonprofit required", "Local club required", "Intermediary partner required", "Research consortium route", "Individuals only", "Nomination / aquatics partner route", "Eligibility unverified", "Not a funding route"];
const RESOURCE_NAMES = ["Agenda del Mar", "CARE International", "ENAS — European Network of Academic Sports Services", "FDI — Fundación para el Desarrollo y la Innovación", "Fundación Bahía", "Fundación Lealtad", "Global Sustainable Sport", "GlobalGiving", "International Olympafrica Foundation (ANOCA)", "More than Sport Alliance (Switzerland)", "Opportunities for Youth (radar site)", "Pro Sport Development", "S4D Resource Toolkit (Sport for Development Network Germany)", "Sport Impact (Africa)", "Sport and Citizenship (Sport et Citoyenneté)", "Sport en Commun", "UN Partner Portal (radar source)", "UNESCO — Fit for Life", "sportanddev (Int. Platform on Sport & Development)"];
const IMPLEMENTER_NAMES = ["Right To Play", "CARE International", "PLAY International", "TIBU Africa", "Win Win Afrique", "Africa Foundation", "Fundación Xcalibur", "Asociación Deporte, Cultura y Desarrollo", "Fundación Rafa Nadal", "Fundación Prosegur", "Fundación Bahía", "ACJ Montevideo — YMCA Uruguay", "Best Buddies Colombia", "United Through Sport", "FundLife International", "Cross Cultures (Open Fun Football Schools)", "Altus Sport", "Pro Sport Development", "Barça Foundation", "Homeless World Cup Foundation", "Yunus Sports Hub", "RNLI International", "International Olympafrica Foundation (ANOCA)", "Royal Life Saving Society Commonwealth", "GIZ Sport for Development (S4D)"];
const NETWORK_NAMES = ["Peace and Sport", "Sport for Development Coalition (UK)", "Sport for Refugees Coalition (UNHCR)", "Finance in Common (FiCS)", "Coalition for Sustainable Development through Sport", "ENAS — European Network of Academic Sports Services", "ISCA — Int. Sport and Culture Association", "More than Sport Alliance (Switzerland)"];
const INVESTOR_NAMES = ["Global Sport Impact Fund (GSIF) — Coalition for Sustainable Development through Sport"];
const RESEARCH_ADDITIONS = [{"name": "Toyota Mobility Foundation", "country": "Japan", "geography": "Global", "focus": ["Para sport & disability", "Social inclusion"], "sports": "Multi-sport", "amounts": "Four-year IPC agreement announced 2024; awards vary by IPC scheme", "orgTypes": "IPC and eligible member organisations through Sport for Mobility", "gender": "All", "audience": "Funds IPC Sport for Mobility", "particularities": "Funds IPC Sport for Mobility. Route para-canoe proposals through the IPC; no general open sport-grant application to Toyota was verified.", "website": "https://www.paralympic.org/news/ipc-increase-sport-development-investment-courtesy-toyota-mobility-foundation", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "IPC / NPC route", "applicationMechanism": "Partnership / intermediary", "fundingStatus": "Relationship-led", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "Grant agreement with IPC explicitly benefits international federations", "sourceUrl": "https://www.paralympic.org/news/ipc-increase-sport-development-investment-courtesy-toyota-mobility-foundation", "sourceNotes": "", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Princess Charlene of Monaco Foundation", "country": "Monaco", "geography": "International projects", "focus": ["Water safety", "Youth", "Education & employability"], "sports": "Swimming, water safety, multi-sport", "amounts": "Not published in reviewed submission material", "orgTypes": "Project partners; confirm legal and geographic eligibility", "gender": "All", "audience": "Water safety, swimming and sport-based education", "particularities": "Water safety, swimming and sport-based education. Strong paddlesport fit when safe access to water is central. Monaco project-submission page exists; current intake needs confirmation. US affiliate has a separate process.", "website": "https://www.fondationprincessecharlene.mc/en/soumettre-un-projet", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Initial enquiry", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "Monegasque Rugby Federation project partner; not evidence of unrestricted IF eligibility", "sourceUrl": "https://www.fondationprincessecharlene.mc/en/soumettre-un-projet", "sourceNotes": "https://www.fondationprincessecharlene.mc/en/actualites/2025-sainte-devote-tournament | https://www.fondationprincessecharlene.mc/en", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Oak Foundation", "country": "Switzerland", "geography": "Global; programme-specific", "focus": ["Youth", "Social inclusion", "Safeguarding & integrity"], "sports": "Multi-sport", "amounts": "No standard sport-specific amount verified", "orgTypes": "Registered not-for-profit organisations", "gender": "All", "audience": "Safe Sport priority supports prevention of child sexual abuse, including Centre for Sport and Human Rights", "particularities": "Safe Sport priority supports prevention of child sexual abuse, including Centre for Sport and Human Rights. Suitable for safeguarding systems, not ordinary sport equipment or travel. Full proposals by invitation; aligned Letters of Enquiry may be submitted.", "website": "https://oakfnd.org/faq-applying-for-funding-what-we-fund/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Eligibility unverified", "applicationMechanism": "Letter of Enquiry / invitation", "fundingStatus": "Relationship-led", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "Sport-and-human-rights funding verified; direct IF grant not verified", "sourceUrl": "https://oakfnd.org/faq-applying-for-funding-what-we-fund/", "sourceNotes": "https://oakfnd.org/strengthening-youth-agency-and-safety-in-sports/", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "LA84 Foundation", "country": "USA", "geography": "Southern California, USA", "focus": ["Youth", "Para sport & disability", "Water safety"], "sports": "Multi-sport", "amounts": "Check current grant guidelines", "orgTypes": "Eligible local youth-sport nonprofits", "gender": "All", "audience": "Youth sport access, adaptive sport and learn-to-swim", "particularities": "Youth sport access, adaptive sport and learn-to-swim. Olympic legacy foundation; not a worldwide IF fund. Small-grant cycle advertised year-round; large-grant LOIs December 1–18 on page reviewed. Check county and legal eligibility.", "website": "https://www.la84.org/grants", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Call-specific", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://www.la84.org/grants", "sourceNotes": "https://www.la84.org/about | https://www.la84.org/", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Peter Harrison Foundation", "country": "United Kingdom", "geography": "United Kingdom", "focus": ["Para sport & disability", "Social inclusion", "Youth"], "sports": "Multi-sport", "amounts": "GBP 180,000 over 3 years; at least 50% regranted", "orgTypes": "Invited capacity-building organisations", "gender": "All", "audience": "Current model funds intermediaries serving disability and deprived communities through grassroots sport", "particularities": "Current model funds intermediaries serving disability and deprived communities through grassroots sport. Does not accept unsolicited applications, EOIs or funding requests. Route through existing awardees, not a cold application.", "website": "https://peterharrisonfoundation.org/active-lives-positive-futures/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Intermediary partner required", "applicationMechanism": "Invitation only", "fundingStatus": "Relationship-led", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://peterharrisonfoundation.org/active-lives-positive-futures/", "sourceNotes": "", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Ocean Family Foundation", "country": "United Kingdom", "geography": "International marine-conservation projects", "focus": ["Climate & environment"], "sports": "Marine conservation; sport only as a vehicle", "amounts": "No standard award size verified on primary page", "orgTypes": "Conservation projects; confirm legal eligibility", "gender": "All", "audience": "Funds marine conservation and welcomes funding proposals", "particularities": "Funds marine conservation and welcomes funding proposals. Conditional fit for coastal paddling with measurable conservation outcomes; not general sport development.", "website": "https://oceanfamilyfoundation.org/what/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Funding proposal / enquiry", "fundingStatus": "Rolling enquiry", "fundingEvidence": "Thematic fit only", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://oceanfamilyfoundation.org/what/", "sourceNotes": "", "priority": "Conditional", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "The Nippon Foundation", "country": "Japan", "geography": "Worldwide oceans; disability focus in Central and Southeast Asia", "focus": ["Climate & environment", "Para sport & disability"], "sports": "Ocean / disability outcomes; no general sport programme verified", "amounts": "No standard sport award verified", "orgTypes": "Organisations aligned with published priorities", "gender": "All", "audience": "Ocean affairs and disability are published priorities, not a general sport programme", "particularities": "Ocean affairs and disability are published priorities, not a general sport programme. Enquiries accepted in English or Japanese. Sport-only proposals have no verified fit.", "website": "https://en.nippon-foundation.or.jp/involved/grant", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Eligibility unverified", "applicationMechanism": "Grant enquiry", "fundingStatus": "Rolling enquiry", "fundingEvidence": "Thematic fit only", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://en.nippon-foundation.or.jp/involved/grant", "sourceNotes": "", "priority": "Conditional", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Prince Albert II of Monaco Foundation", "country": "Monaco", "geography": "Mediterranean; polar regions; UN Least Developed Countries", "focus": ["Climate & environment"], "sports": "Environmental projects, not general sport funding", "amounts": "Not published in reviewed call", "orgTypes": "Environmental project organisations; confirm full criteria", "gender": "All", "audience": "Conservation, climate and water resources", "particularities": "Conservation, climate and water resources. 2026 call ran 1–30 June; shortlisted projects considered from 2028 onwards. Paddlesport is a possible delivery partner, not the funded outcome.", "website": "https://www.fpa2.org/en/submit-a-project", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Periodic open call", "fundingStatus": "Closed", "fundingEvidence": "Thematic fit only", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://www.fpa2.org/en/submit-a-project", "sourceNotes": "", "priority": "Conditional", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Canadian Tire Jumpstart Charities", "country": "Canada", "geography": "Canada", "focus": ["Youth", "Social inclusion", "Para sport & disability"], "sports": "Multi-sport", "amounts": "Access up to CAD 25,000; Youth Development up to CAD 75,000", "orgTypes": "Eligible Canadian entities incl. charities, nonprofits, RCAAAs, municipalities, Indigenous organisations and schools", "gender": "All", "audience": "Community Development Grants support sustained sport and play", "particularities": "Community Development Grants support sustained sport and play. October 2026 intake is closed. Next published intake opens 10 March 2027 and closes 7 April 2027; use an eligible Canadian partner.", "website": "https://jumpstart.canadiantire.ca/pages/community-development-grants", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Periodic open call", "fundingStatus": "Announced / upcoming", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "Canadian amateur athletic associations explicitly listed; no direct overseas IF route", "sourceUrl": "https://jumpstart.canadiantire.ca/pages/community-development-grants", "sourceNotes": "", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Australian Sports Foundation — Active Kids", "country": "Australia", "geography": "Australia", "focus": ["Youth", "Social inclusion"], "sports": "Multi-sport", "amounts": "Equipment / kit in kind; not unrestricted cash", "orgTypes": "Volunteer-run Australian community sport clubs with ASF member account", "gender": "All", "audience": "Active Kids is funded by The Dickinson Foundation and delivered by ASF", "particularities": "Active Kids is funded by The Dickinson Foundation and delivered by ASF. Grants are restricted to equipment from HART Sport and kit from ISC Sport. Check current sport exclusions and supplier catalogue before assuming boats or paddles are covered.", "website": "https://asf.org.au/resources/blog/active-kids-grant-opens-to-support-grassroots-sport", "linkedin": "", "fundingRole": "Regranting intermediary", "federationAccess": "Local club required", "applicationMechanism": "Periodic open call", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "The Dickinson Foundation", "federationLink": "No direct IF grant verified", "sourceUrl": "https://asf.org.au/resources/blog/active-kids-grant-opens-to-support-grassroots-sport", "sourceNotes": "https://asf.smartygrants.com.au/d/files/dlm/af489d396a7db2c9950dc1a3c5d4294fc71f4b", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "The Dickinson Foundation — sport funding via ASF", "country": "Australia", "geography": "Australia", "focus": ["Youth", "Health & physical activity"], "sports": "Multi-sport", "amounts": "2025 Active Kids distributed over AUD 600,000 in equipment and uniforms across 179 clubs; not a per-project ceiling", "orgTypes": "Eligible clubs through ASF Active Kids", "gender": "All", "audience": "Underlying donor for ASF Active Kids", "particularities": "Underlying donor for ASF Active Kids. Track separately for donor mapping but apply through the ASF programme; no direct open grant process to Dickinson was verified. Do not double-count this as a second independent opportunity.", "website": "https://asf.org.au/resources/blog/2025-active-kids-grant", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Intermediary partner required", "applicationMechanism": "Partnership / intermediary", "fundingStatus": "Relationship-led", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "Funds Australian grassroots sport via ASF; IF grant link not verified", "sourceUrl": "https://asf.org.au/resources/blog/2025-active-kids-grant", "sourceNotes": "", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "The DICK'S Sporting Goods Foundation — Sports Matter", "country": "USA", "geography": "United States", "focus": ["Youth", "Social inclusion"], "sports": "Multi-sport", "amounts": "Varies; selected multi-year partnerships are not standard open-call award sizes", "orgTypes": "Under-resourced US youth-sport nonprofits and schools; verify route", "gender": "All", "audience": "Sports Matter funds youth-sport access across the US", "particularities": "Sports Matter funds youth-sport access across the US. Selective multi-year partnerships and employee-nominated grants exist. No currently open general application round confirmed in reviewed primary material.", "website": "https://www.sportsmatter.org/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Programme-specific / nomination", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://www.sportsmatter.org/", "sourceNotes": "", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Women's Sports Foundation", "country": "USA", "geography": "United States", "focus": ["Women & girls", "Youth", "Para sport & disability"], "sports": "Multi-sport; programme-specific", "amounts": "Varies by fund; historical 2024 Sports 4 Life awards USD 10,000 each", "orgTypes": "Sports 4 Life: eligible community organisations; other funds support US athletes and teams", "gender": "All", "audience": "Sports 4 Life supports structured sport for underserved girls aged 11–18", "particularities": "Sports 4 Life supports structured sport for underserved girls aged 11–18. Programme page says applications closed. Keep athlete Travel & Training and Scout Bassett grants separate from organisational funding; US eligibility applies.", "website": "https://www.womenssportsfoundation.org/wsf_programs/sports-4-life-community/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Local nonprofit required", "applicationMechanism": "Periodic open call", "fundingStatus": "Closed", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No direct IF grant verified", "sourceUrl": "https://www.womenssportsfoundation.org/wsf_programs/sports-4-life-community/", "sourceNotes": "https://www.womenssportsfoundation.org/wsf_programs/travel-training/", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Challenged Athletes Foundation", "country": "USA", "geography": "Worldwide individual applicants", "focus": ["Para sport & disability"], "sports": "Adaptive sport", "amounts": "Equipment or sport-expense grants; check current cycle", "orgTypes": "Individuals with qualifying permanent physical disabilities; teams and organisations excluded", "gender": "All", "audience": "Athlete referral opportunity, not a federation or club project grant", "particularities": "Athlete referral opportunity, not a federation or club project grant. Retrieved Annual Grant page contains historical 2024 dates; do not reuse them for current applications. Confirm the latest round and disability criteria.", "website": "https://www.challengedathletes.org/programs/grants/", "linkedin": "", "fundingRole": "Direct donor", "federationAccess": "Individuals only", "applicationMechanism": "Periodic open call", "fundingStatus": "Historical", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "", "federationLink": "No organisation eligibility; federations can refer eligible individual athletes", "sourceUrl": "https://www.challengedathletes.org/programs/grants/", "sourceNotes": "", "priority": "Referral only", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "IPC — Sport for Mobility", "country": "Germany", "geography": "Global", "focus": ["Para sport & disability", "Education & employability", "Safeguarding & integrity"], "sports": "Multi-sport", "amounts": "Scheme-specific; 2026 classification research EUR 65,000–250,000", "orgTypes": "Eligible IPC members and IFs; research in collaboration with scientific community", "gender": "All", "audience": "Equipment, workforce, classification research and competition-access streams", "particularities": "Streams include equipment grants (for NPCs), classification research and technical-official training grants (for international federations, 2025–2028) and competition support. Classification research grants of EUR 65,000–250,000 are open to IFs working with researchers: relevant to para-canoe. Contact IPC before treating any stream as open.", "website": "https://www.paralympic.org/news/ipc-para-sport-equipment-grants", "linkedin": "", "fundingRole": "Funding programme", "federationAccess": "IF eligible (scheme-specific)", "applicationMechanism": "Member programme / call-specific", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "Toyota Mobility Foundation", "federationLink": "International federations explicitly targeted", "sourceUrl": "https://www.paralympic.org/news/ipc-para-sport-equipment-grants", "sourceNotes": "https://www.paralympic.org/news/ipc-grants-six-classification-research-projects | https://www.paralympic.org/impact/para-sport-development/participation | https://www.paralympic.org/impact/para-sport-development/athletes (checked 11 Dec 2026: equipment grants are for NPCs)", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "Olympism365 Innovation Hub", "country": "Switzerland / international partners", "geography": "Global", "focus": ["Social inclusion", "Education & employability", "Youth"], "sports": "Multi-sport", "amounts": "Historical Grassroots365 up to USD 15,000; Enterprise365 up to USD 60,000", "orgTypes": "Call-specific grassroots groups, social enterprises and other organisations", "gender": "All", "audience": "IOC, Beyond Sport and Women Win collaboration", "particularities": "IOC, Beyond Sport and Women Win collaboration. Prior calls are not evidence of an open round. Good monitoring target for innovative sport-for-development and sustainable-finance models.", "website": "https://www.olympics.com/ioc/olympism365/innovation-hub", "linkedin": "", "fundingRole": "Funding programme", "federationAccess": "Eligibility unverified", "applicationMechanism": "Periodic open call", "fundingStatus": "Watchlist", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "IOC; delivered with Beyond Sport and Women Win", "federationLink": "Sport ecosystem programme; specific IF applicant eligibility must be checked", "sourceUrl": "https://www.olympics.com/ioc/olympism365/innovation-hub", "sourceNotes": "", "priority": "High", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "World Aquatics Foundation — Drowning Prevention Award", "country": "Switzerland", "geography": "Global", "focus": ["Water safety", "Youth"], "sports": "Water safety, swimming", "amounts": "Two USD 25,000 awards announced for 2026", "orgTypes": "Nominees; verify full criteria and current nomination status", "gender": "All", "audience": "Nomination-based recognition of drowning-prevention work", "particularities": "Nomination-based recognition of drowning-prevention work. Member federations, continental bodies and partners can nominate. Not unrestricted canoe-development funding; seek aquatics / water-safety partnership.", "website": "https://www.worldaquatics.com/news/4544956/world-aquatics-foundation-launches-drowning-prevention-award", "linkedin": "", "fundingRole": "Funding programme", "federationAccess": "Nomination / aquatics partner route", "applicationMechanism": "Nomination", "fundingStatus": "Needs verification", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "World Aquatics Foundation", "federationLink": "Directly linked to international federation World Aquatics", "sourceUrl": "https://www.worldaquatics.com/news/4544956/world-aquatics-foundation-launches-drowning-prevention-award", "sourceNotes": "", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}, {"name": "WADA — Social Science Research Grant Program", "country": "Canada", "geography": "Global", "focus": ["Safeguarding & integrity", "Education & employability"], "sports": "Clean-sport research", "amounts": "2025 portfolio USD 464,765 across 9 projects; not a per-project ceiling", "orgTypes": "Research organisations of various legal forms; federation–academic collaborations", "gender": "All", "audience": "Funds anti-doping behavioural research and prevention, not general sport participation", "particularities": "Funds anti-doping behavioural research and prevention, not general sport participation. Current open cycle unconfirmed; verify next official call.", "website": "https://www.wada-ama.org/en/data-research/social-science-research", "linkedin": "", "fundingRole": "Funding programme", "federationAccess": "Research consortium route", "applicationMechanism": "Periodic open call", "fundingStatus": "Watchlist", "fundingEvidence": "Verified programme", "evidenceDate": "2026-12-11", "underlyingDonor": "WADA", "federationLink": "Relevant to federation clean-sport research; project eligibility depends on call", "sourceUrl": "https://www.wada-ama.org/en/data-research/social-science-research", "sourceNotes": "", "priority": "Medium", "verificationStatus": "Primary source reviewed", "researchRevision": "2026-12-11"}];
const RESEARCH_PATCHES = {"Agitos Foundation / IPC": {"particularities": "Paralympic development funding: see the dedicated IPC — Sport for Mobility programme and Toyota Mobility Foundation records. Current funding includes scheme-specific support for equipment, workforce development, classification research and competition access. Do not rely on historical generic grant ranges.", "amounts": "Current awards are scheme-specific; see Sport for Mobility.", "orgTypes": "IPC member organisations; eligibility differs by scheme.", "fundingRole": "Regranting intermediary", "federationAccess": "IF eligible (scheme-specific)", "fundingEvidence": "Verified programme", "applicationMechanism": "Member programme / call-specific", "fundingStatus": "Needs verification", "evidenceDate": "2026-12-11", "sourceUrl": "https://www.paralympic.org/news/ipc-para-sport-equipment-grants", "underlyingDonor": "Toyota Mobility Foundation", "federationLink": "Sport for Mobility includes IFs and NPCs", "verificationStatus": "Primary source reviewed"}, "Beyond Sport": {"underlyingDonor": "Programme-specific; IOC for Olympism365 Innovation Hub", "fundingRole": "Regranting intermediary"}, "Women Win": {"underlyingDonor": "Programme-specific; IOC for Olympism365 Innovation Hub", "fundingRole": "Regranting intermediary"}};
const ORIGINAL_RESEARCH_VALUES = {"Agitos Foundation / IPC": {"particularities": "Development arm of the Paralympic Movement.", "amounts": "Grant Support Programme (historically ~€10k–50k)", "orgTypes": "NPCs, para sport federations, NGOs", "fundingRole": null, "federationAccess": null, "fundingEvidence": null, "applicationMechanism": null, "fundingStatus": null, "evidenceDate": null, "sourceUrl": null, "underlyingDonor": null, "federationLink": null, "verificationStatus": null}, "Beyond Sport": {"underlyingDonor": null, "fundingRole": null}, "Women Win": {"underlyingDonor": null, "fundingRole": null}};
function fundingDefaults(o) {
  const name = o.name || "";
  const role = RESOURCE_NAMES.includes(name) ? "Platform / resource" : IMPLEMENTER_NAMES.includes(name) ? "Implementer" : NETWORK_NAMES.includes(name) ? "Network" : INVESTOR_NAMES.includes(name) ? "Investor" : LEGACY_DONORS.includes(name) ? "Direct donor" : LEGACY_PROGRAMMES.includes(name) ? "Funding programme" : ["Beyond Sport", "Women Win", "Common Goal", "Sported (UK)", "Agitos Foundation / IPC"].includes(name) ? "Regranting intermediary" : "Funding prospect (unverified)";
  return { fundingRole: role, federationAccess: LEGACY_ROUTE_HINTS[name] || (["Platform / resource", "Network"].includes(role) ? "Not a funding route" : "Eligibility unverified"), fundingEvidence: "Inherited directory entry; not independently reverified", applicationMechanism: "Needs verification", fundingStatus: "Needs verification", evidenceDate: "", underlyingDonor: "", federationLink: "Not independently verified", sourceUrl: "", sourceNotes: "Legacy information retained; check original claims before outreach.", priority: "Unrated", verificationStatus: "Legacy / not reverified", ...o };
}
function migrateResearchOrg(o) {
  const seed = SEED_ORGS.find((x) => x.name.toLowerCase() === String(o.name || "").toLowerCase());
  const merged = fundingDefaults(o);
  if (seed) RESEARCH_FIELDS.forEach(([k]) => { if (!merged[k] || merged[k] === fundingDefaults({name:o.name})[k]) merged[k] = seed[k] || merged[k]; });
  const patch = RESEARCH_PATCHES[o.name];
  if (patch && o.researchRevision !== RESEARCH_DATE) {
    Object.entries(patch).forEach(([k,v]) => {
      if (o[k] == null || o[k] === ORIGINAL_RESEARCH_VALUES[o.name][k]) merged[k] = v;
    });
  }
  return { ...merged, researchRevision: seed?.researchRevision || o.researchRevision || "" };
}
Object.entries(RESEARCH_PATCHES).forEach(([name, patch]) => {
  const i = SEED_ORGS.findIndex((o) => o.name === name);
  if (i >= 0) SEED_ORGS[i] = { ...SEED_ORGS[i], ...patch, researchRevision: RESEARCH_DATE };
});
RESEARCH_ADDITIONS.forEach((o) => { if (!SEED_ORGS.some((x) => x.name.toLowerCase() === o.name.toLowerCase())) SEED_ORGS.push(o); });
SEED_ORGS.forEach((o,i) => { SEED_ORGS[i] = fundingDefaults(o); });
const RESEARCH_OPPORTUNITIES = [{"orgName": "Canadian Tire Jumpstart Charities", "title": "Community Development Grants — 2027 Intake 2", "summary": "Canada only. Access and Youth Development streams. Opens 10 March 2027; not open as of research date.", "criteria": "See linked official criteria and organisation record; verify current eligibility.", "deadline": "2027-04-07", "amount": "Access up to CAD 25,000; Youth Development up to CAD 75,000", "link": "https://jumpstart.canadiantire.ca/pages/community-development-grants", "audience": "Programme-specific", "region": "Global", "notes": "Research checked 11 December 2026. Not an open call unless explicitly marked Open and manually verified.", "fundingStatus": "Announced / upcoming", "evidenceDate": "2026-12-11", "sourceUrl": "https://jumpstart.canadiantire.ca/pages/community-development-grants", "openingDate": "2027-03-10", "needsCheck": true, "public": false}, {"orgName": "IPC — Sport for Mobility", "title": "Sport for Mobility — equipment and federation development", "summary": "Streams include equipment grants (for NPCs), classification research and technical-official training grants (for international federations, 2025–2028) and competition support. Classification research grants of EUR 65,000–250,000 are open to IFs working with researchers: relevant to para-canoe. Contact IPC before treating any stream as open.", "criteria": "See linked official criteria and organisation record; verify current eligibility.", "deadline": "", "amount": "Scheme-specific; 2026 classification research EUR 65,000–250,000", "link": "https://www.paralympic.org/news/ipc-para-sport-equipment-grants", "audience": "Programme-specific", "region": "Global", "notes": "Research checked 11 December 2026. Not an open call unless explicitly marked Open and manually verified.", "fundingStatus": "Watchlist", "evidenceDate": "2026-12-11", "sourceUrl": "https://www.paralympic.org/news/ipc-para-sport-equipment-grants", "openingDate": "", "needsCheck": true, "public": false}, {"orgName": "Olympism365 Innovation Hub", "title": "Innovation Hub — monitor future funding rounds", "summary": "IOC, Beyond Sport and Women Win collaboration. Prior calls are not evidence of an open round. Good monitoring target for innovative sport-for-development and sustainable-finance models.", "criteria": "See linked official criteria and organisation record; verify current eligibility.", "deadline": "", "amount": "Historical Grassroots365 up to USD 15,000; Enterprise365 up to USD 60,000", "link": "https://www.olympics.com/ioc/olympism365/innovation-hub", "audience": "Programme-specific", "region": "Global", "notes": "Research checked 11 December 2026. Not an open call unless explicitly marked Open and manually verified.", "fundingStatus": "Watchlist", "evidenceDate": "2026-12-11", "sourceUrl": "https://www.olympics.com/ioc/olympism365/innovation-hub", "openingDate": "", "needsCheck": true, "public": false}, {"orgName": "World Aquatics Foundation — Drowning Prevention Award", "title": "Drowning Prevention Award — verify nomination round", "summary": "Nomination-based recognition of drowning-prevention work. Member federations, continental bodies and partners can nominate. Not unrestricted canoe-development funding; seek aquatics / water-safety partnership.", "criteria": "See linked official criteria and organisation record; verify current eligibility.", "deadline": "", "amount": "Two USD 25,000 awards announced for 2026", "link": "https://www.worldaquatics.com/news/4544956/world-aquatics-foundation-launches-drowning-prevention-award", "audience": "Programme-specific", "region": "Global", "notes": "Research checked 11 December 2026. Not an open call unless explicitly marked Open and manually verified.", "fundingStatus": "Watchlist", "evidenceDate": "2026-12-11", "sourceUrl": "https://www.worldaquatics.com/news/4544956/world-aquatics-foundation-launches-drowning-prevention-award", "openingDate": "", "needsCheck": true, "public": false}, {"orgName": "WADA — Social Science Research Grant Program", "title": "Social Science Research — verify next official call", "summary": "Funds anti-doping behavioural research and prevention, not general sport participation. Current open cycle unconfirmed; verify next official call.", "criteria": "See linked official criteria and organisation record; verify current eligibility.", "deadline": "", "amount": "2025 portfolio USD 464,765 across 9 projects; not a per-project ceiling", "link": "https://www.wada-ama.org/en/data-research/social-science-research", "audience": "Programme-specific", "region": "Global", "notes": "Research checked 11 December 2026. Not an open call unless explicitly marked Open and manually verified.", "fundingStatus": "Watchlist", "evidenceDate": "2026-12-11", "sourceUrl": "https://www.wada-ama.org/en/data-research/social-science-research", "openingDate": "", "needsCheck": true, "public": false}];
SEED_OPPS.push(...RESEARCH_OPPORTUNITIES);
/* Calls verified on the funders' own pages on 8 December 2026 and published on the federation site. */
const VERIFIED_CALLS_DEC_2026 = [{"orgName": "European Commission (EACEA)", "title": "Sport Supports – emergency sport actions for youth", "summary": "EU preparatory action supporting sport projects that help children and young people affected by humanitarian crisis and mass migration in the context of war to integrate into their communities.", "criteria": "Legal entities in EU Member States and overseas countries and territories; international organisations are also eligible. Check the call document for consortium rules.", "deadline": "2027-01-07", "amount": "Total budget about EUR 400,000 (verify in the call document)", "link": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/PPPA-SPORT-2026-EMERGENCY-YOUTH", "audience": "Children and young people affected by war-related displacement", "region": "Europe", "focus": ["Refugees & displacement", "Youth", "Social inclusion", "Mental health & wellbeing"], "notes": "Verified on the funder's page on 8 Dec 2026 (Claude scan). Published on the federation site.", "fundingStatus": "Open", "openingDate": "", "evidenceDate": "2026-12-08", "sourceUrl": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/PPPA-SPORT-2026-EMERGENCY-YOUTH", "needsCheck": false, "public": true}, {"orgName": "Erasmus+ Sport (EU)", "title": "Not-for-profit European sport events (2027 call)", "summary": "Lump-sum grants for sport events with a European dimension that promote volunteering, social inclusion, equal opportunities, gender equality and healthy lifestyles. A separate large-scale event strand has the same deadline.", "criteria": "Consortia of organisations from Erasmus+ programme countries (local events need organisations from at least three countries). Check whether your country takes part in Erasmus+.", "deadline": "2027-01-19", "amount": "EUR 200,000 / 300,000 / 450,000 depending on event type (verify in the call)", "link": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SNCESE", "audience": "Event organisers, federations and clubs", "region": "Europe", "focus": ["Social inclusion", "Gender equality", "Health & physical activity"], "notes": "Verified on the funder's page on 8 Dec 2026 (Claude scan). Published on the federation site.", "fundingStatus": "Open", "openingDate": "", "evidenceDate": "2026-12-08", "sourceUrl": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SNCESE", "needsCheck": false, "public": true}, {"orgName": "Erasmus+ Sport (EU)", "title": "Small-scale partnerships in the field of sport (2027 call, opens 17 December 2026)", "summary": "Entry-level Erasmus+ partnerships for grassroots sport organisations, smaller clubs and newcomers to the programme. Projects run 6 to 24 months.", "criteria": "At least two organisations from two different Erasmus+ programme countries. Submissions open on 17 December 2026.", "deadline": "2027-03-09", "amount": "Lump sum (EUR 30,000 or 60,000 in recent calls; check the 2027 Programme Guide)", "link": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SSCP", "audience": "Grassroots clubs and newcomers to Erasmus+", "region": "Europe", "focus": ["Social inclusion", "Health & physical activity", "Youth"], "notes": "Verified on the funder's page on 8 Dec 2026 (Claude scan). Published on the federation site.", "fundingStatus": "Open", "openingDate": "2026-12-17", "evidenceDate": "2026-12-08", "sourceUrl": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SSCP", "needsCheck": false, "public": true}, {"orgName": "Erasmus+ Sport (EU)", "title": "Cooperation partnerships in the field of sport (2027 call, opens 17 December 2026)", "summary": "Transnational partnerships that strengthen sport organisations, good governance, integrity, inclusion and participation in sport and physical activity.", "criteria": "At least three organisations from three different Erasmus+ programme countries. Submissions open on 17 December 2026.", "deadline": "2027-03-09", "amount": "Lump sum (EUR 120,000, 250,000 or 400,000 in recent calls; check the 2027 Programme Guide)", "link": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SCP", "audience": "Federations, clubs, universities and NGOs working in sport", "region": "Europe", "focus": ["Social inclusion", "Gender equality", "Health & physical activity"], "notes": "Verified on the funder's page on 8 Dec 2026 (Claude scan). Published on the federation site.", "fundingStatus": "Open", "openingDate": "2026-12-17", "evidenceDate": "2026-12-08", "sourceUrl": "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/ERASMUS-SPORT-2027-SCP", "needsCheck": false, "public": true}, {"orgName": "Sported (UK)", "title": "Cash4Clubs 2027 small grants (UK and Ireland)", "summary": "Grants to help grassroots clubs keep going or grow sport and physical activity for adults, prioritising areas of high deprivation and under-represented groups. Funded by Flutter UK & Ireland, a betting company.", "criteria": "Not-for-profit clubs, charities and community groups in the UK or Ireland that work only with adults aged 18 and over. One application per club.", "deadline": "2027-01-01", "amount": "GBP 2,000 (EUR 2,000 in Ireland)", "link": "https://sported.org.uk/cash4clubs/", "audience": "Adult community sport clubs", "region": "Europe", "focus": ["Social inclusion", "Health & physical activity"], "notes": "Verified on the funder's page on 8 Dec 2026 (Claude scan). Published on the federation site.", "fundingStatus": "Open", "openingDate": "", "evidenceDate": "2026-12-08", "sourceUrl": "https://sported.org.uk/cash4clubs/", "needsCheck": false, "public": true}];
SEED_OPPS.push(...VERIFIED_CALLS_DEC_2026);
function migrateResearchOpp(o) {
  const matching = SEED_OPPS.find((x) => x.orgName === o.orgName && x.title === o.title);
  return { fundingStatus: matching?.fundingStatus || "Needs verification", needsCheck: true, ...o };
}
/* Same call recorded twice? Same funder, and the same link, the same title, or the same deadline with a similar title. */
const STOP_WORDS = new Set(["the", "and", "for", "of", "in", "a", "an", "to", "call", "grant", "grants", "2026", "2027", "programme", "program", "fund", "sport", "sports", "field", "foundation", "open"]);
const titleWords = (t) => String(t || "").toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9à-ÿ ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP_WORDS.has(w));
const normLink = (u) => String(u || "").trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
const GENERIC_LINKS = new Set(["unpartnerportal.org", "sgp.undp.org"]);
function sameCall(a, b) {
  const orgA = String(a.orgName || a.organisation || "").trim().toLowerCase(), orgB = String(b.orgName || b.organisation || "").trim().toLowerCase();
  if (!orgA || orgA !== orgB) return false;
  const la = normLink(a.link), lb = normLink(b.link);
  if (la && la === lb && !GENERIC_LINKS.has(la) && la.includes("/")) return true;
  const wa = titleWords(a.title), wb = titleWords(b.title);
  if (wa.join(" ") === wb.join(" ") && wa.length) return true;
  const shared = wa.filter((w) => wb.includes(w)).length;
  const overlap = shared / Math.max(1, Math.min(wa.length, wb.length));
  return /^\d{4}-\d{2}-\d{2}$/.test(a.deadline || "") && a.deadline === b.deadline && overlap >= 0.8;
}

const safeWebUrl = (u) => /^https?:\/\//i.test(String(u || ""));
function isConfirmedOpen(o) {
  const days = daysUntil(o.deadline);
  const opening = daysUntil(o.openingDate);
  return o.fundingStatus === "Open" && !o.needsCheck && (days === null || days >= 0) && (opening === null || opening <= 0);
}
const radarStorage = {
  async get(key) { if (window.storage?.get) return window.storage.get(key); const value = window.localStorage.getItem(key); return value ? {value} : null; },
  async set(key, value) { if (window.storage?.set) return window.storage.set(key, value); window.localStorage.setItem(key,value); }
};

/* Official Paddle Worldwide primary logo (master artwork supplied by the user, scaled proportionally, unaltered) */
const PW_LOGO = "data:image/png;base64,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";
const STATUS_COLORS = { New: "#FF5A00", Reviewing: "#BFF6FF", Preparing: "#00DCFF", Submitted: "#00145A", Won: "#000000", Lost: "#E2E2DE" };
const STATUS_TEXT = { New: "#000000", Reviewing: "#00145A", Preparing: "#00145A", Submitted: "#FFFFFF", Won: "#FFFFFF", Lost: "#595959" };
const FOCUS_TAGS = ["Refugees & displacement", "Mental health & wellbeing", "Women & girls", "Gender equality", "Youth", "Para sport & disability", "Social inclusion", "Education & employability", "Health & physical activity", "Peace & social cohesion", "Climate & environment", "Water safety", "Safeguarding & integrity"];
const SCHEMA = 3;
// Old tags → new sport-for-development focus areas. Regions move to their own field.
const LEGACY_FOCUS = {
  "Refugees": "Refugees & displacement", "Mental health": "Mental health & wellbeing", "Women & girls": "Women & girls",
  "Youth": "Youth", "Inclusion": "Social inclusion", "Para sport": "Para sport & disability", "Peace building": "Peace & social cohesion",
  "Recreational sport": "Health & physical activity",
};
const LEGACY_REGION = { "Africa": "Africa", "Latin America": "Latin America" };
const FOCUS_KEYWORDS = [
  ["Refugees & displacement", /refugee|displace|migra|asylum/i],
  ["Mental health & wellbeing", /mental|psychosocial|wellbeing|well-being/i],
  ["Women & girls", /women|girls|female/i],
  ["Gender equality", /gender|equalit/i],
  ["Youth", /youth|young people|children|adolescent|juvenile/i],
  ["Para sport & disability", /disabilit|para[- ]?sport|paralympic|impairment/i],
  ["Social inclusion", /inclusi|marginali|vulnerable|disadvantaged/i],
  ["Education & employability", /educat|school|employab|livelihood|career|skills/i],
  ["Health & physical activity", /physical activity|inactiv|healthy|\bhealth\b/i],
  ["Peace & social cohesion", /peace|conflict|cohesion|reconcil|violence/i],
  ["Climate & environment", /climat|environment|conservation|biodiversity|ecosystem|freshwater|\brivers?\b/i],
  ["Water safety", /drown|water safety|survival swim/i],
  ["Safeguarding & integrity", /safeguard|anti-doping|clean sport|sexual abuse|classification research/i],
];
const REGION_KEYWORDS = [
  ["Africa", /africa|kenya|uganda|nigeria|ghana|senegal|zambia|malawi|rwanda|tanzania|ethiopia|tunisia|morocco|egypt|sahel|cameroon|mozambique|zimbabwe/i],
  ["Asia", /asia|india|japan|china|indonesia|philippines|cambodia|viet ?nam|bangladesh|nepal|pakistan|thailand|middle east|jordan|iraq|qatar|mena|korea|arab/i],
  ["Europe", /europe|\buk\b|united kingdom|england|france|germany|switzerland|spain|ireland|netherlands|norway|denmark|sweden|italy|belgium|balkan|\beu\b/i],
  ["Latin America", /latin america|south america|caribbean|colombia|brazil|argentina|mexico|chile|peru|uruguay|ecuador|bolivia|paraguay|central america|latam/i],
  ["Oceania", /oceania|pacific|australia|fiji|samoa|tonga|papua|vanuatu|new zealand|solomon/i],
  ["Global", /global|worldwide|international|\d+ countries/i],
];
// Seed descriptions that have since been rewritten: a saved entry still showing one gets the new text.
const SUPERSEDED_TEXT = { particularities: ["Focus on access to sport and inclusion; partnership-driven."], orgTypes: ["Non-profits, NGOs"], geography: ["Global"] };
const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
function normalizeOrg(o) {
  const old = Array.isArray(o.focus) ? o.focus : [];
  const text = [o.audience, o.particularities].join(" ");
  const focus = uniq([
    ...old.map((t) => (FOCUS_TAGS.includes(t) ? t : LEGACY_FOCUS[t])),
    ...FOCUS_KEYWORDS.filter(([, re]) => re.test(text)).map(([t]) => t),
  ]);
  let regions = Array.isArray(o.regions) && o.regions.length ? o.regions.filter((r) => REGIONS.includes(r)) : [];
  if (!regions.length) {
    // Where they fund, not where they are based; HQ country only when geography is unknown.
    const where = (o.geography || "").trim() || o.country || "";
    regions = uniq([...old.map((t) => LEGACY_REGION[t]), ...REGION_KEYWORDS.filter(([, re]) => re.test(where)).map(([r]) => r)]);
    if (!regions.length) regions = /usa|united states|canada|north america/i.test(where) ? ["Other"] : ["Global"];
  }
  return { ...fundingDefaults(o), focus, regions };
}
function deriveOppFocus(opp, orgs) {
  const org = orgs.find((x) => x.name.toLowerCase() === String(opp.orgName || "").toLowerCase());
  const text = [opp.title, opp.summary, opp.criteria, opp.audience].join(" ");
  const own = FOCUS_KEYWORDS.filter(([, re]) => re.test(text)).map(([t]) => t);
  return uniq(own.length ? own : (org ? org.focus || [] : []));
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/* ----- Backup / import helpers ----- */
function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  text = String(text || "").replace(/^\ufeff/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

/* ---------- Claude API helpers ---------- */
const SCAN_BATCH_SIZE = 2;      // funders per scan request
const SCAN_MAX_TOKENS = 4000;   // room for web searches plus the JSON answer
async function callClaudeRaw(content, { search = false, maxTokens = 1000 } = {}) {
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: maxTokens,
        messages: [{ role: "user", content }],
        ...(search ? { tools: [{ type: "web_search_20250305", name: "web_search" }] } : {}),
      }),
    });
    const data = await response.json();
    if (!response.ok || data.type === "error" || data.error) return { text: "", stopReason: null, error: (data.error && data.error.message) || `HTTP ${response.status}` };
    const text = (data.content || []).filter((i) => i.type === "text").map((i) => i.text).join("\n");
    return { text, stopReason: data.stop_reason || null, error: null };
  } catch (e) {
    return { text: "", stopReason: null, error: String((e && e.message) || e) };
  }
}
async function callClaude(content, opts) { return (await callClaudeRaw(content, opts)).text; }
function parseScanAnswer(res) {
  if (res.error) return { reason: `The request failed (${res.error}).` };
  const arr = extractJson(res.text, "[", "]");
  if (Array.isArray(arr)) return { items: arr };
  if (res.stopReason === "max_tokens") return { reason: "The answer was cut off before it finished." };
  return { reason: "The answer couldn't be read." };
}
function batchScanPrompt(batch, today) {
  const names = batch.map((o) => `${o.name} [role: ${o.fundingRole || "unclassified"}; route: ${o.federationAccess || "verify"}; status: ${o.fundingStatus || "verify"}] (${o.website}${o.linkedin ? `, LinkedIn: ${o.linkedin}` : ""}${o.linkedinFirst ? "; ANNOUNCES CALLS MAINLY ON LINKEDIN, often in posts by its staff" : ""}${(o.callsWhere || "").trim() ? `; WHERE ITS CALLS ARE PUBLISHED: ${o.callsWhere.trim()}` : ""})`).join("; ");
  return `Today is ${today}. Search the web for currently OPEN calls for proposals, grant applications, or calls for projects from these sport funding organisations: ${names}. For organisations with "WHERE ITS CALLS ARE PUBLISHED", start there and use the search terms given: such portals often list each call under a code rather than a descriptive title. Some funders have several calls open at the same time: list each one separately. IMPORTANT: also check their LinkedIn company pages and recent LinkedIn posts, as funders often announce calls there before or instead of their websites. Search e.g. site:linkedin.com "<organisation name>" "call for proposals" OR "applications open" OR "expression of interest", and include posts by the organisation\'s staff that announce its calls. For organisations marked as announcing calls mainly on LinkedIn, always run these LinkedIn searches. If a call is only on LinkedIn, use the post or its apply link as the link. Only include calls that are open now or announced as opening soon (include the opening date in the summary if so). Ignore closed calls. Require an original official source for the opening date and deadline. Do not equate grants awarded, a historical annual scheme, a sponsor relationship or an invitation-only donor with an open application. Do not invent amounts or eligibility.\n\nRespond with ONLY a valid JSON array, no markdown fences, no commentary. Each item must be: {"organisation":"","title":"","summary":"1-2 sentences on what it funds","criteria":"key eligibility criteria, very concise","deadline":"YYYY-MM-DD if known, otherwise short text like 'rolling'","amount":"grant size if known","link":"URL","audience":"target audience","region":"one of Global|Africa|Asia|Europe|Latin America|Oceania|Other"}. If nothing is open for an organisation, omit it. Maximum 3 items per organisation. Be extremely concise so the JSON is complete.`;
}
function linkedinScanPrompt(o, today) {
  const people = (o.linkedinPeople || "").split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
  return `Today is ${today}. Find calls for proposals, grant rounds, expressions of interest or applications that "${o.name}" has announced on LinkedIn and that are open now or opening soon. Its LinkedIn page: ${o.linkedin}.${people.length ? ` People who usually post its calls: ${people.join("; ")}.` : ""}\n\nRun several searches, for example:\n- site:linkedin.com/posts "${o.name}" "call for proposals" OR "applications open" OR "apply now" OR "expression of interest"\n- site:linkedin.com/feed/update "${o.name}" call OR grant OR fund\n${people.map((p) => `- site:linkedin.com "${p}" "${o.name}" call OR applications`).join("\n")}\n\nOnly use posts from the last 90 days. Ignore job vacancies and consultancy or research tenders: only calls that fund organisations or projects. Ignore calls whose deadline has passed.\n\nRespond with ONLY a valid JSON array, no markdown fences, no commentary. Each item: {"organisation":"${o.name}","title":"","summary":"1-2 sentences","criteria":"key eligibility, concise","deadline":"YYYY-MM-DD if known, otherwise short text","amount":"","link":"the apply link given in the post, otherwise the post URL","postUrl":"the LinkedIn post URL","postDate":"YYYY-MM-DD if known","audience":"","region":"one of Global|Africa|Asia|Europe|Latin America|Oceania|Other"}. If nothing is open, return []. Maximum 3 items.`;
}
function extractJson(text, open, close) {
  const start = text.indexOf(open); const end = text.lastIndexOf(close);
  if (start === -1 || end <= start) return null;
  try { return JSON.parse(text.slice(start, end + 1)); } catch (e) { return null; }
}
const isLinkedInUrl = (u) => /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(u || "");

function parseBackupText(text) {
  const t = String(text || "").trim();
  if (!t) throw new Error("Nothing to restore.");
  if (t.startsWith("{")) {
    let d;
    try { d = JSON.parse(t); } catch (e) { throw new Error("That backup file is damaged or incomplete."); }
    if (!Array.isArray(d.orgs) || !Array.isArray(d.opps)) throw new Error("That file isn't a Funding Radar backup.");
    const orgs = d.orgs.filter((o) => o && typeof o.name === "string" && o.name.trim()).map((o) => ({ ...o, id: o.id || uid(), focus: Array.isArray(o.focus) ? o.focus : [] }));
    const opps = d.opps.filter((o) => o && typeof o.title === "string").map((o) => ({ ...o, id: o.id || uid() }));
    if (!orgs.length) throw new Error("That backup has no organisations in it.");
    return { kind: "full", orgs, opps, lastScan: d.lastScan || null, summary: `${orgs.length} organisation${orgs.length === 1 ? "" : "s"} and ${opps.length} pipeline call${opps.length === 1 ? "" : "s"}` };
  }
  const rows = parseCSV(t);
  if (rows.length < 2) throw new Error("That CSV has no data rows.");
  const head = rows[0].map((h) => h.trim());
  const col = (row, name) => { const i = head.indexOf(name); return i === -1 ? "" : String(row[i] ?? "").trim(); };
  if (head.includes("Call title") && head.includes("Organisation")) {
    const opps = rows.slice(1).filter((r) => col(r, "Call title") || col(r, "Organisation")).map((r) => ({
      id: uid(), orgName: col(r, "Organisation") || "Unknown", title: col(r, "Call title") || "Untitled call",
      summary: col(r, "Summary"), criteria: col(r, "Criteria"), deadline: col(r, "Deadline"), amount: col(r, "Amount"),
      audience: col(r, "Audience"), region: REGIONS.includes(col(r, "Region")) ? col(r, "Region") : "Other",
      status: STATUSES.includes(col(r, "Status")) ? col(r, "Status") : "New", link: col(r, "Link"), notes: col(r, "Notes"),
      fundingStatus: col(r, "Funding availability") || "Needs verification", openingDate: col(r, "Opening date"), evidenceDate: col(r, "Evidence checked"), sourceUrl: col(r, "Primary source URL"), needsCheck: col(r, "Needs check") !== "No", public: col(r, "Public") === "Yes",
      addedAt: new Date().toISOString(),
    }));
    return { kind: "pipeline", opps, summary: `${opps.length} pipeline call${opps.length === 1 ? "" : "s"} (the funder directory stays as it is)` };
  }
  if (head.includes("Name") && head.includes("Website")) {
    const orgs = rows.slice(1).filter((r) => col(r, "Name")).map((r) => ({
      id: uid(), name: col(r, "Name"), website: col(r, "Website"), linkedin: col(r, "LinkedIn"), country: col(r, "Country (HQ)"),
      focus: col(r, "Focus areas").split(/;\s*/).map((x) => x.trim()).filter(Boolean), regions: col(r, "Regions").split(/;\s*/).map((x) => x.trim()).filter((x) => REGIONS.includes(x)), sports: col(r, "Sports"),
      geography: col(r, "Geography"), amounts: col(r, "Amounts"), orgTypes: col(r, "Eligible org types"),
      gender: col(r, "Gender") || "All", audience: col(r, "Audience"), particularities: col(r, "Particularities"),
      tracked: col(r, "Included in scans") !== "No", callsWhere: col(r, "Where calls are published"),
      ...Object.fromEntries(RESEARCH_FIELDS.filter(([,label]) => head.includes(label)).map(([key,label]) => [key, col(r,label)])),
    }));
    return { kind: "directory", orgs, summary: `${orgs.length} organisation${orgs.length === 1 ? "" : "s"} (the pipeline stays as it is)` };
  }
  throw new Error("Not recognised: use a Funding Radar backup, or the CSV exported from the Pipeline or Organisations page.");
}

/* Where some funders publish their calls (filled in at load if the field is empty) */
const CALLS_WHERE = {
  "erasmus+ sport (eu)": "EU Funding & Tenders Portal (https://ec.europa.eu/info/funding-tenders/opportunities/portal). Calls are listed by code: search for ERASMUS-SPORT followed by the current and next year (e.g. ERASMUS-SPORT-2027-SSCP, -SCP, -SNCESE), and for EU sport pilot projects and preparatory actions (PPPA-SPORT).",
  "unhcr — sport for protection": "UN Partner Portal (https://www.unpartnerportal.org): calls for expression of interest by UNHCR country offices. Search UN Partner Portal UNHCR sport call for expression of interest.",
  "unicef — country partnership calls (sport and child protection)": "UN Partner Portal (https://www.unpartnerportal.org): calls for expression of interest by UNICEF country offices. Search UN Partner Portal UNICEF sport call for expression of interest.",
};

/* HQ countries for previously seeded organisations (applied at load if missing) */
const HQ_COUNTRIES = {
  "adidas foundation": "Germany", "laureus sport for good foundation": "United Kingdom", "laureus foundation switzerland": "Switzerland",
  "yunus sports hub": "France", "fifa foundation": "Switzerland", "uefa foundation for children": "Switzerland",
  "olympic refuge foundation": "Switzerland", "olympic solidarity (ioc)": "Switzerland", "agitos foundation / ipc": "Germany",
  "ittf foundation": "Germany", "beyond sport": "United Kingdom", "common goal": "Germany", "johan cruyff foundation": "Netherlands",
  "barça foundation": "Spain", "women win": "Netherlands", "peace and sport": "Monaco", "z zurich foundation": "Switzerland",
  "fondation botnar": "Switzerland", "comic relief": "United Kingdom", "sported (uk)": "United Kingdom", "sport england": "United Kingdom",
  "erasmus+ sport (eu)": "Belgium (EU)", "giz sport for development (s4d)": "Germany", "afd — sport & development (france)": "France",
  "impact 2024 / paris 2024 legacy (ans)": "France", "fondation de france — allez les filles !": "France", "décathlon foundation": "France",
  "nike — community impact / made to play": "USA", "stavros niarchos foundation": "USA / Greece", "sport for development coalition (uk)": "United Kingdom",
  "homeless world cup foundation": "United Kingdom", "tibu africa": "Morocco", "sport for refugees coalition (unhcr)": "Switzerland",
  "panam sports — pan american solidarity": "USA (Miami)", "caf — development bank of latin america": "Venezuela (Caracas)",
  "fifa global citizen education fund": "USA / Switzerland", "w.k. kellogg foundation": "USA", "draper richards kaplan foundation": "USA",
  "mit solve — stepforward challenge": "USA", "unesco — fund for the elimination of doping in sport": "France",
  "new africa fund": "USA", "fondation wavestone": "France", "play international": "France", "win win afrique": "Côte d'Ivoire",
  "africa foundation": "South Africa", "gll sport foundation": "United Kingdom", "coalition for sustainable development through sport": "France",
  "finance in common (fics)": "France", "sport impact (africa)": "Pan-African", "sport en commun": "France", "lacoste foundation": "France",
};

const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
};

const fmtDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/* ---------- Deadline countdown chip (signature element) ---------- */
function Countdown({ deadline }) {
  const days = daysUntil(deadline);
  if (days === null) return <span className="tl-chip tl-chip-grey">{deadline ? deadline : "No deadline"}</span>;
  if (days < 0) return <span className="tl-chip tl-chip-grey">Closed {fmtDate(deadline)}</span>;
  const tone = days <= 7 ? "red" : days <= 21 ? "amber" : "green";
  return (
    <span className={`tl-count tl-count-${tone}`} title={fmtDate(deadline)}>
      <span className="tl-count-num">{days}</span>
      <span className="tl-count-label">{days === 1 ? "day" : "days"}</span>
    </span>
  );
}

/* ---------- Main App ---------- */
export default function SportFundingRadar() {
  const [orgs, setOrgs] = useState([]);
  const [opps, setOpps] = useState([]);
  const [lastScan, setLastScan] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [csvFallback, setCsvFallback] = useState(null); // { filename, csv, auto }
  const [restorePending, setRestorePending] = useState(null);
  const [restoreText, setRestoreText] = useState("");

  // Scan state
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState("");
  const [findings, setFindings] = useState([]);
  const [scanFailures, setScanFailures] = useState([]);
  const [retrying, setRetrying] = useState(null);
  const [scanSelection, setScanSelection] = useState({});

  // Org editing
  const [editingOrg, setEditingOrg] = useState(null);
  const [orgSearch, setOrgSearch] = useState("");
  const [orgFocusFilter, setOrgFocusFilter] = useState("");
  const [orgRegionFilter, setOrgRegionFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [accessFilter, setAccessFilter] = useState("");
  const [fundingFilter, setFundingFilter] = useState("");

  // Pipeline
  const [pipeFilter, setPipeFilter] = useState("Active");
  const [regionFilter, setRegionFilter] = useState("");
  const [expandedOpp, setExpandedOpp] = useState(null);
  const [addingOpp, setAddingOpp] = useState(false);
  const [addingFromPost, setAddingFromPost] = useState(false);

  /* ----- Load / save ----- */
  useEffect(() => {
    (async () => {
      let data = null;
      try {
        const res = await radarStorage.get(STORAGE_KEY);
        if (res && res.value) data = JSON.parse(res.value);
      } catch (e) { /* first run — key doesn't exist yet */ }
      const SEEDS = SEED_ORGS.map(normalizeOrg);
      if (data) {
        const stored = (data.schema || 1) < SCHEMA ? (data.orgs || []).map(normalizeOrg) : (data.orgs || []);
        const names = new Set(stored.map((o) => o.name.toLowerCase()));
        const newSeeds = SEEDS.filter((s) => !names.has(s.name.toLowerCase())).map((s) => ({ ...s, id: uid(), tracked: true, country: s.country || HQ_COUNTRIES[s.name.toLowerCase()] || "", callsWhere: CALLS_WHERE[s.name.toLowerCase()] || "" }));
        // Union focus tags from seeds into already-stored organisations (e.g. new Africa / Latin America tags)
        const seedByName = Object.fromEntries(SEEDS.map((s) => [s.name.toLowerCase(), s]));
        const updatedStored = stored.map((o) => {
          const seed = seedByName[o.name.toLowerCase()];
          let country = o.country || (seed && seed.country) || HQ_COUNTRIES[o.name.toLowerCase()] || "";
          // One-off migration: Olympic Refuge Foundation moved to a new page on olympics.com
          let website = o.website;
          if (o.name.toLowerCase() === "olympic refuge foundation" && (!website || website === "https://olympics.com/orf")) {
            website = "https://www.olympics.com/en/olympic-refuge-foundation/";
          }
          if (!seed) return { ...o, country, website };
          const focus = Array.from(new Set([...(o.focus || []), ...(seed.focus || [])]));
          const regions = o.regions && o.regions.length ? o.regions : seed.regions;
          const linkedin = o.linkedin || seed.linkedin || "";
          const linkedinFirst = o.linkedinFirst ?? seed.linkedinFirst ?? false;
          const refreshed = Object.fromEntries(Object.entries(SUPERSEDED_TEXT).map(([k, olds]) => [k, olds.includes(o[k]) && seed[k] ? seed[k] : o[k]]));
          const callsWhere = o.callsWhere || CALLS_WHERE[o.name.toLowerCase()] || "";
          return { ...o, focus, regions, country, website, linkedin, linkedinFirst, callsWhere, ...refreshed };
        });
        setOrgs([...updatedStored, ...newSeeds].map(migrateResearchOrg));
        // Merge seed opportunities (rolling/annual open windows) not already present
        const storedOpps = data.opps || [];
        const oppKeys = new Set(storedOpps.map((o) => `${o.orgName}|${o.title}`.toLowerCase()));
        const newOpps = SEED_OPPS.filter((s) => !oppKeys.has(`${s.orgName}|${s.title}`.toLowerCase()) && !storedOpps.some((o) => sameCall(o, s)))
          .map((s) => ({ ...s, id: uid(), status: "New", addedAt: new Date().toISOString() }));
        setOpps([...storedOpps, ...newOpps].map(migrateResearchOpp));
        setLastScan(data.lastScan || null);
      } else {
        const seeded = SEEDS.map((o) => ({ ...o, id: uid(), tracked: true, country: o.country || HQ_COUNTRIES[o.name.toLowerCase()] || "", callsWhere: CALLS_WHERE[o.name.toLowerCase()] || "" }));
        setOrgs(seeded.map(migrateResearchOrg));
        setOpps(SEED_OPPS.map((s) => migrateResearchOpp({ ...s, id: uid(), status: "New", addedAt: new Date().toISOString() })));
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await radarStorage.set(STORAGE_KEY, JSON.stringify({ schema: SCHEMA, orgs, opps, lastScan }));
      } catch (e) { console.error("Save failed", e); }
    })();
  }, [orgs, opps, lastScan, loaded]);

  useEffect(() => {
    if (!loaded) return;
    if (opps.some((o) => !Array.isArray(o.focus))) setOpps((p) => p.map((o) => (Array.isArray(o.focus) ? o : { ...o, focus: deriveOppFocus(o, orgs) })));
    if (orgs.some((o) => !Array.isArray(o.regions))) setOrgs((p) => p.map((o) => (Array.isArray(o.regions) ? o : normalizeOrg(o))));
  }, [opps, orgs, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  /* ----- Derived ----- */
  const activeOpps = useMemo(() => opps.filter((o) => !["Won", "Lost"].includes(o.status) && isConfirmedOpen(o)), [opps]);
  const upcoming = useMemo(() => {
    return activeOpps
      .map((o) => ({ ...o, days: daysUntil(o.deadline) }))
      .filter((o) => o.days !== null && o.days >= 0)
      .sort((a, b) => a.days - b.days);
  }, [activeOpps]);

  /* ----- AI scan ----- */
  const mergeFindings = (prev, items) => {
    const seen = new Set(prev.map((f) => `${f.organisation}|${f.title}`.toLowerCase()));
    const add = [];
    items.forEach((f) => {
      if (!f || typeof f !== "object" || !f.title) return;
      const key = `${f.organisation}|${f.title}`.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      add.push({ ...f, viaLinkedIn: !!f.viaLinkedIn || isLinkedInUrl(f.link), _id: uid() });
    });
    return [...prev, ...add];
  };

  // One scan step: a batch of funders, or a LinkedIn check for one funder. Returns { items } or { reason }.
  const runScanJob = async (job, today) => {
    const jobOrgs = job.orgIds.map((id) => orgs.find((o) => o.id === id)).filter(Boolean);
    if (jobOrgs.length === 0) return { items: [] };
    const prompt = job.kind === "linkedin" ? linkedinScanPrompt(jobOrgs[0], today) : batchScanPrompt(jobOrgs, today);
    const out = parseScanAnswer(await callClaudeRaw(prompt, { search: true, maxTokens: SCAN_MAX_TOKENS }));
    if (out.items && job.kind === "linkedin") out.items = out.items.map((f) => ({ ...f, viaLinkedIn: true }));
    return out;
  };

  const runScan = async () => {
    const targets = orgs.filter((o) => scanSelection[o.id]);
    if (targets.length === 0) { setToast("Select at least one organisation to scan."); return; }
    setScanning(true);
    setFindings([]);
    setScanFailures([]);
    const today = new Date().toISOString().slice(0, 10);
    const jobs = [];
    for (let i = 0; i < targets.length; i += SCAN_BATCH_SIZE) {
      const slice = targets.slice(i, i + SCAN_BATCH_SIZE);
      jobs.push({ id: uid(), kind: "batch", orgIds: slice.map((o) => o.id), label: slice.map((o) => o.name).join(", ") });
    }
    // LinkedIn pass: one focused search per funder that posts its calls on LinkedIn or has named posters.
    targets.filter((o) => o.linkedin && (o.linkedinFirst || (o.linkedinPeople || "").trim()))
      .forEach((o) => jobs.push({ id: uid(), kind: "linkedin", orgIds: [o.id], label: `LinkedIn check: ${o.name}` }));

    let found = [];
    const failures = [];
    for (let j = 0; j < jobs.length; j++) {
      const job = jobs[j];
      setScanProgress(`Step ${j + 1} of ${jobs.length}: ${job.kind === "linkedin" ? job.label : `searching ${job.label}`}`);
      const out = await runScanJob(job, today);
      if (out.items) { found = mergeFindings(found, out.items); setFindings(found); }
      else { failures.push({ ...job, reason: out.reason }); setScanFailures([...failures]); }
    }
    setScanProgress("");
    setScanning(false);
    setLastScan(new Date().toISOString());
    const failNote = failures.length ? ` ${failures.length} step${failures.length > 1 ? "s" : ""} couldn't be completed: retry below.` : "";
    if (found.length === 0) setToast(`Scan complete — no open calls found.${failNote}`);
    else setToast(`Scan complete — ${found.length} call${found.length > 1 ? "s" : ""} found.${failNote}`);
  };

  const retryScanJob = async (job) => {
    setRetrying(job.id);
    const out = await runScanJob(job, new Date().toISOString().slice(0, 10));
    setRetrying(null);
    if (out.items) {
      setFindings((prev) => mergeFindings(prev, out.items));
      setScanFailures((prev) => prev.filter((f) => f.id !== job.id));
      setToast(out.items.length ? `Retry worked: ${out.items.length} call${out.items.length > 1 ? "s" : ""} found.` : "Retry worked: nothing open for these funders.");
    } else {
      setScanFailures((prev) => prev.map((f) => (f.id === job.id ? { ...f, reason: out.reason } : f)));
      setToast("Still couldn't complete this step. Try again later, or scan these funders one at a time.");
    }
  };

  const saveFinding = (f) => {
    const exists = opps.some((o) => (o.orgName === f.organisation && o.title === f.title) || sameCall(o, f));
    if (exists) { setToast("Already in your pipeline."); return; }
    const isoDeadline = /^\d{4}-\d{2}-\d{2}$/.test(f.deadline || "") ? f.deadline : (f.deadline || "");
    setOpps((p) => [...p, {
      id: uid(), orgName: f.organisation || "Unknown", title: f.title || "Untitled call",
      summary: f.summary || "", criteria: f.criteria || "", deadline: isoDeadline,
      amount: f.amount || "", link: f.link || "", audience: f.audience || "",
      region: REGIONS.includes(f.region) ? f.region : "Other",
      status: "New", notes: "", fundingStatus: "Needs verification", needsCheck: true, sourceUrl: f.link || "", addedAt: new Date().toISOString(),
      ...(f.viaLinkedIn ? { source: "linkedin", needsCheck: true, postUrl: f.postUrl || (isLinkedInUrl(f.link) ? f.link : ""), postDate: f.postDate || "" } : {}),
    }]);
    setFindings((p) => p.filter((x) => x._id !== f._id));
    setToast("Added to pipeline.");
  };

  /* ----- Org CRUD ----- */
  const blankOrg = { name: "", website: "", linkedin: "", linkedinPeople: "", callsWhere: "", country: "", focus: [], regions: [], sports: "", geography: "", amounts: "", orgTypes: "", gender: "All", audience: "", particularities: "", tracked: true };
  const saveOrg = (org) => {
    if (!org.name.trim()) { setToast("Organisation needs a name."); return; }
    org = fundingDefaults(org);
    if (org.id) setOrgs((p) => p.map((o) => (o.id === org.id ? org : o)));
    else setOrgs((p) => [...p, { ...org, id: uid() }]);
    setEditingOrg(null);
    setToast("Organisation saved.");
  };
  const deleteOrg = (id) => { setOrgs((p) => p.filter((o) => o.id !== id)); setEditingOrg(null); setToast("Organisation removed."); };

  /* ----- Opportunity CRUD ----- */
  const updateOpp = (id, patch) => setOpps((p) => p.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const deleteOpp = (id) => { setOpps((p) => p.filter((o) => o.id !== id)); setExpandedOpp(null); };

  /* ----- CSV exports (Excel-friendly: UTF-8 BOM + CRLF) ----- */
  const downloadText = (filename, text, type) => {
    try {
      const blob = new Blob([text], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename;
      a.target = "_blank"; a.rel = "noopener"; // never navigate the app frame away
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // Revoke later — revoking immediately kills the download before the browser starts it
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setToast(`Download started: ${filename}`);
      // Keep a fallback path one tap away in case the environment blocks downloads silently
      setCsvFallback({ filename, csv: text, auto: false });
      setTimeout(() => setCsvFallback((p) => (p && p.auto === false ? null : p)), 6000);
    } catch (e) {
      console.error("Download failed", e);
      setCsvFallback({ filename, csv: text, auto: true });
    }
  };
  const downloadCSV = (filename, header, rows) => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = "\ufeff" + [header.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\r\n");
    downloadText(filename, csv, "text/csv;charset=utf-8;");
  };
  const exportBackup = () => downloadText(
    `funding-radar-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify({ app: "paddle-worldwide-funding-radar", version: 2, schema: SCHEMA, exportedAt: new Date().toISOString(), orgs, opps, lastScan }, null, 2),
    "application/json");
  const prepareRestore = (text, name) => {
    try { setRestorePending({ ...parseBackupText(text), name }); }
    catch (e) { setRestorePending(null); setToast(e.message); }
  };
  const onRestoreFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => prepareRestore(String(reader.result || ""), file.name);
    reader.onerror = () => setToast("Couldn't read that file.");
    reader.readAsText(file);
  };
  const applyRestore = () => {
    const r = restorePending;
    if (!r) return;
    if (r.orgs) setOrgs(r.orgs.map((o) => migrateResearchOrg(normalizeOrg(o))));
    if (r.opps) setOpps(r.opps.map(migrateResearchOpp));
    if (r.kind === "full") setLastScan(r.lastScan || null);
    setRestorePending(null); setRestoreText(""); setExpandedOpp(null);
    setToast("Data restored.");
  };
  const exportFederationList = () => {
    const ISO = /^\d{4}-\d{2}-\d{2}$/;
    const today = new Date().toISOString().slice(0, 10);
    const calls = opps
      .filter((o) => o.public === true && isConfirmedOpen(o))
      .filter((o, i, arr) => !arr.slice(0, i).some((x) => sameCall(x, o))) // never publish the same call twice
      .filter((o) => !ISO.test(o.deadline || "") || o.deadline >= today)
      .map((o) => ({
        id: String(o.id || ""), organisation: o.orgName || "", title: o.title || "", summary: o.summary || "",
        criteria: o.criteria || "", deadline: o.deadline || "", amount: o.amount || "", audience: o.audience || "",
        region: o.region || "", focus: o.focus || [], link: /^https?:\/\//i.test(o.link || "") ? o.link : "",
      }));
    // Directory for federations: public fields only. Internal notes ("particularities") are never exported.
    const funders = orgs.slice().sort((a, b) => a.name.localeCompare(b.name)).map((o) => ({
      // kind keeps the public site's two groups (funders / platforms and partners); role carries the detailed classification.
      name: o.name, kind: ["Implementer", "Network", "Platform / resource"].includes(o.fundingRole) ? "Resource" : "Funder", role: o.fundingRole || "Funding prospect (unverified)",
      ...Object.fromEntries(RESEARCH_FIELDS.filter(([k]) => !["sourceNotes", "priority"].includes(k)).map(([k]) => [k, o[k] || ""])),
      website: /^https?:\/\//i.test(o.website || "") ? o.website : "", linkedin: /^https?:\/\//i.test(o.linkedin || "") ? o.linkedin : "", linkedinFirst: !!o.linkedinFirst && /^https?:\/\//i.test(o.linkedin || ""),
      country: o.country || "", regions: o.regions || [], focus: o.focus || [], sports: o.sports || "", geography: o.geography || "",
      amounts: o.amounts || "", orgTypes: o.orgTypes || "", gender: o.gender || "", audience: o.audience || "",
    }));
    downloadText("radar.json", JSON.stringify({ updated: new Date().toISOString(), calls, funders }, null, 2), "application/json");
    if (!calls.length) setToast("Exported the funder directory. No calls are published yet: switch on “Federation page” on a call first.");
  };
  const exportPipelineCSV = () => downloadCSV("funding-pipeline.csv",
    ["Organisation", "Call title", "Summary", "Criteria", "Deadline", "Amount", "Audience", "Region", "Status", "Link", "Notes", "Funding availability", "Opening date", "Evidence checked", "Primary source URL", "Needs check", "Public"],
    opps.map((o) => [o.orgName, o.title, o.summary, o.criteria, o.deadline, o.amount, o.audience, o.region, o.status, o.link, o.notes, o.fundingStatus, o.openingDate, o.evidenceDate, o.sourceUrl, o.needsCheck ? "Yes" : "No", o.public ? "Yes" : "No"]));
  const exportOrgsCSV = () => downloadCSV("funder-directory.csv",
    ["Name", "Website", "LinkedIn", "Country (HQ)", "Regions", "Focus areas", "Sports", "Geography", "Amounts", "Eligible org types", "Gender", "Audience", "Particularities", "Included in scans", "Where calls are published", ...RESEARCH_FIELDS.map(([,label]) => label)],
    filteredOrgs.map((o) => [o.name, o.website, o.linkedin, o.country, (o.regions || []).join("; "), (o.focus || []).join("; "), o.sports, o.geography, o.amounts, o.orgTypes, o.gender, o.audience, o.particularities, o.tracked ? "Yes" : "No", o.callsWhere || "", ...RESEARCH_FIELDS.map(([key]) => o[key] || "")]));
  const exportFindingsCSV = () => downloadCSV("scan-findings.csv",
    ["Organisation", "Call title", "Summary", "Criteria", "Deadline", "Amount", "Audience", "Region", "Link"],
    findings.map((f) => [f.organisation, f.title, f.summary, f.criteria, f.deadline, f.amount, f.audience, f.region, f.link]));

  const filteredOrgs = useMemo(() => {
    const q = orgSearch.toLowerCase();
    return orgs.filter((o) =>
      (!q || o.name.toLowerCase().includes(q) || (o.geography || "").toLowerCase().includes(q) || (o.country || "").toLowerCase().includes(q) || (o.particularities || "").toLowerCase().includes(q) || (o.sports || "").toLowerCase().includes(q)) &&
      (!orgFocusFilter || (o.focus || []).includes(orgFocusFilter)) &&
      (!orgRegionFilter || (o.regions || []).includes(orgRegionFilter)) &&
      (!roleFilter || o.fundingRole === roleFilter) && (!accessFilter || o.federationAccess === accessFilter) && (!fundingFilter || o.fundingStatus === fundingFilter)
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [orgs, orgSearch, orgFocusFilter, orgRegionFilter, roleFilter, accessFilter, fundingFilter]);

  // Calls that repeat an earlier entry in the pipeline (shown with a "Possible duplicate" tag).
  const duplicateIds = useMemo(() => new Set(opps.filter((o, i) => opps.slice(0, i).some((x) => sameCall(x, o))).map((o) => o.id)), [opps]);
  const pipelineList = useMemo(() => {
    let list = opps;
    if (pipeFilter === "Active") list = activeOpps;
    else if (pipeFilter === "Watchlist") list = opps.filter((o) => !isConfirmedOpen(o) && !["Won", "Lost"].includes(o.status));
    else if (pipeFilter !== "All") list = opps.filter((o) => o.status === pipeFilter);
    if (regionFilter) list = list.filter((o) => (o.region || "Other") === regionFilter);
    return [...list].sort((a, b) => {
      const da = daysUntil(a.deadline), db = daysUntil(b.deadline);
      if (da === null && db === null) return 0;
      if (da === null) return 1; if (db === null) return -1;
      return da - db;
    });
  }, [opps, pipeFilter, activeOpps, regionFilter]);

  if (!loaded) return <div style={{ padding: 40, fontFamily: "Arial, sans-serif", color: "#595959" }}>Loading your radar…</div>;

  return (
    <div className="tl-app">
      <style>{CSS}</style>

      {/* ---- Side rail ---- */}
      <nav className="tl-rail">
        <div className="tl-brand">
          <div className="tl-brand-logo"><img src={PW_LOGO} alt="Paddle Worldwide" /></div>
          <div className="tl-brand-name">Funding Radar</div>
        </div>
        {[
          ["dashboard", "Dashboard"],
          ["scan", "Scan for calls"],
          ["pipeline", `Pipeline${activeOpps.length ? ` (${activeOpps.length})` : ""}`],
          ["orgs", `Organisations (${orgs.length})`],
        ].map(([key, label]) => (
          <button key={key} className={`tl-nav ${view === key ? "tl-nav-on" : ""}`} onClick={() => setView(key)}>{label}</button>
        ))}
        <div className="tl-rail-foot">
          {lastScan ? <>Last scan<br />{new Date(lastScan).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</> : "No scan run yet"}
        </div>
      </nav>

      {/* ---- Main ---- */}
      <main className="tl-main">

        {/* ======== DASHBOARD ======== */}
        {view === "dashboard" && (
          <>
            <div className="tl-hero">
              <h1 className="tl-h1">Global view</h1>
              <p className="tl-lede">Your funding landscape at a glance. Run a scan twice a week to keep it fresh.</p>
            </div>
            <p className="tl-hint">{orgs.filter((o) => o.fundingRole === "Direct donor").length} donor records · {orgs.filter((o) => o.fundingRole === "Funding programme").length} programme records · {opps.filter((o) => !isConfirmedOpen(o)).length} calls require review or are not open. Counts distinguish records, not independent pools of money.</p>
            <div className="tl-stats">
              <div className="tl-stat"><div className="tl-stat-n">{orgs.filter((o) => o.tracked).length}</div><div className="tl-stat-l">Organisations tracked</div></div>
              <div className="tl-stat"><div className="tl-stat-n">{activeOpps.length}</div><div className="tl-stat-l">Confirmed open calls</div></div>
              <div className="tl-stat tl-stat-hot"><div className="tl-stat-n">{upcoming.filter((o) => o.days <= 14).length}</div><div className="tl-stat-l">Deadlines ≤ 14 days</div></div>
              <div className="tl-stat"><div className="tl-stat-n">{opps.filter((o) => o.status === "Submitted").length}</div><div className="tl-stat-l">Submitted</div></div>
            </div>

            <h2 className="tl-h2">Deadline board</h2>
            {upcoming.length === 0 ? (
              <div className="tl-empty">No confirmed-open dated deadlines in your pipeline yet. Run a <button className="tl-linkbtn" onClick={() => setView("scan")}>scan</button> or add a call manually in the pipeline.</div>
            ) : (
              <div className="tl-deadlines">
                {upcoming.slice(0, 8).map((o) => (
                  <button key={o.id} className="tl-deadline-row" onClick={() => { setView("pipeline"); setExpandedOpp(o.id); }}>
                    <Countdown deadline={o.deadline} />
                    <div className="tl-deadline-info">
                      <div className="tl-deadline-title">{o.title}</div>
                      <div className="tl-deadline-org">{o.orgName} · due {fmtDate(o.deadline)}</div>
                    </div>
                    <span className="tl-status" style={{ background: STATUS_COLORS[o.status], color: STATUS_TEXT[o.status] }}>{o.status}</span>
                  </button>
                ))}
              </div>
            )}

            <h2 className="tl-h2">Coverage by focus area</h2>
            <div className="tl-focusbars">
              {FOCUS_TAGS.map((tag) => {
                const n = orgs.filter((o) => (o.focus || []).includes(tag)).length;
                if (n === 0) return null;
                return (
                  <div key={tag} className="tl-focusbar">
                    <span className="tl-focusbar-label">{tag}</span>
                    <span className="tl-focusbar-track"><span className="tl-focusbar-fill" style={{ width: `${Math.min(100, (n / orgs.length) * 100 * 2)}%` }} /></span>
                    <span className="tl-focusbar-n">{n}</span>
                  </div>
                );
              })}
            </div>

            <h2 className="tl-h2">Backup and restore</h2>
            <p className="tl-lede">Download a full backup from time to time. To bring data in, restore a backup file, or the CSV exported from the Pipeline or Organisations page.</p>
            <div className="tl-card-actions">
              <button className="tl-btn" onClick={exportBackup}>Download backup</button>
              <label className="tl-btn">Restore from file<input type="file" accept=".json,.csv,application/json,text/csv" style={{ display: "none" }} onChange={onRestoreFile} /></label>
            </div>
            <div className="tl-field">
              <label className="tl-label">Or paste backup or CSV text</label>
              <textarea className="tl-input tl-modal-text" rows={3} value={restoreText} placeholder="Paste here…" onChange={(e) => setRestoreText(e.target.value)} />
              <div className="tl-card-actions">
                <button className="tl-btn tl-btn-small" disabled={!restoreText.trim()} onClick={() => prepareRestore(restoreText, "pasted text")}>Check pasted text</button>
              </div>
            </div>
            {restorePending && (
              <div className="tl-card tl-form">
                <div className="tl-card-title">Replace data from {restorePending.name}?</div>
                <p className="tl-card-text">This loads {restorePending.summary}, replacing what is there now.</p>
                <div className="tl-card-actions">
                  <button className="tl-btn tl-btn-primary" onClick={applyRestore}>Replace data</button>
                  <button className="tl-btn" onClick={() => setRestorePending(null)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ======== SCAN ======== */}
        {view === "scan" && (
          <>
            <h1 className="tl-h1">Scan for open calls</h1>
            <p className="tl-lede">Claude searches the web for currently open calls for proposals from your selected funders and summarises what it finds — purpose, criteria, deadline, amounts. It checks 2 organisations at a time, so a full scan takes a while, so a full scan is a good moment for a coffee.</p>

            <div className="tl-scan-controls">
              <button className="tl-btn tl-btn-primary" disabled={scanning} onClick={runScan}>
                {scanning ? "Scanning…" : `Scan ${Object.values(scanSelection).filter(Boolean).length} selected`}
              </button>
              <button className="tl-btn" disabled={scanning} onClick={() => setScanSelection(Object.fromEntries(orgs.filter((o) => o.tracked).map((o) => [o.id, true])))}>Select all tracked</button>
              <button className="tl-btn" disabled={scanning} onClick={() => setScanSelection(Object.fromEntries(orgs.filter((o) => o.tracked && ["Direct donor", "Regranting intermediary", "Funding programme"].includes(o.fundingRole)).map((o) => [o.id,true])))}>Select funding routes</button>
              <button className="tl-btn" disabled={scanning} onClick={() => setScanSelection(Object.fromEntries(orgs.filter((o) => o.tracked && ["IF eligible (scheme-specific)", "National federation route", "NOC route", "IPC / NPC route"].includes(o.federationAccess)).map((o) => [o.id,true])))}>Select federation routes</button>
              <button className="tl-btn" disabled={scanning} onClick={() => setScanSelection({})}>Clear selection</button>
            </div>
            {scanning && <div className="tl-progress">{scanProgress}</div>}
            {scanFailures.length > 0 && (
              <div className="tl-scan-failures">
                <div className="tl-card-title">Steps that couldn't be completed ({scanFailures.length})</div>
                <p className="tl-hint" style={{ marginTop: 4 }}>These funders were not checked. Retry them; if a step keeps failing, scan those funders one at a time.</p>
                {scanFailures.map((f) => (
                  <div key={f.id} className="tl-fail-row">
                    <div><b>{f.label}</b><div className="tl-fail-reason">{f.reason}</div></div>
                    <button className="tl-btn tl-btn-small" disabled={scanning || !!retrying} onClick={() => retryScanJob(f)}>{retrying === f.id ? "Retrying…" : "Retry"}</button>
                  </div>
                ))}
              </div>
            )}

            {findings.length > 0 && (
              <>
                <div className="tl-h1-row">
                  <h2 className="tl-h2">Findings ({findings.length})</h2>
                  <button className="tl-btn tl-btn-small" onClick={exportFindingsCSV}>Export findings CSV</button>
                </div>
                <div className="tl-findings">
                  {findings.map((f) => (
                    <div key={f._id} className="tl-card">
                      <div className="tl-card-top">
                        <div>
                          <div className="tl-card-org">{f.organisation}</div>
                          <div className="tl-card-title">{f.title}</div>
                        </div>
                        <Countdown deadline={f.deadline} />
                      </div>
                      {f.viaLinkedIn && <div className="tl-li-flag">Found via LinkedIn – check before publishing{f.postDate ? ` · posted ${fmtDate(f.postDate)}` : ""}{f.postUrl && f.postUrl !== f.link ? <> · <a href={f.postUrl} target="_blank" rel="noreferrer">LinkedIn post ↗</a></> : null}</div>}
                      <p className="tl-card-text">{f.summary}</p>
                      {f.criteria && <p className="tl-card-text"><strong>Criteria:</strong> {f.criteria}</p>}
                      <div className="tl-card-meta">
                        {f.amount && <span>💰 {f.amount}</span>}
                        {f.audience && <span>🎯 {f.audience}</span>}
                        {f.link && <a href={f.link} target="_blank" rel="noreferrer">Open call page ↗</a>}
                      </div>
                      <div className="tl-card-actions">
                        <button className="tl-btn tl-btn-primary" onClick={() => saveFinding(f)}>Add to pipeline</button>
                        <button className="tl-btn" onClick={() => setFindings((p) => p.filter((x) => x._id !== f._id))}>Dismiss</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h2 className="tl-h2">Choose organisations to scan</h2>
            <div className="tl-scan-grid">
              {orgs.filter((o) => o.tracked).sort((a, b) => a.name.localeCompare(b.name)).map((o) => (
                <label key={o.id} className={`tl-scan-item ${scanSelection[o.id] ? "tl-scan-item-on" : ""}`}>
                  <input type="checkbox" checked={!!scanSelection[o.id]} disabled={scanning}
                    onChange={(e) => setScanSelection((p) => ({ ...p, [o.id]: e.target.checked }))} />
                  <span>{o.name}</span>
                </label>
              ))}
            </div>
            <p className="tl-hint">Tip: scan a handful of priority funders on Mondays and the rest on Thursdays. AI findings can occasionally be imperfect — always verify deadlines on the funder's page before committing. Funders marked "Announces calls mainly on LinkedIn", or with people listed who post their calls, also get a separate LinkedIn check. Search engines only pick up some LinkedIn posts, so for those funders also use "+ From LinkedIn post" on the Pipeline page when you see a call.</p>
          </>
        )}

        {/* ======== PIPELINE ======== */}
        {view === "pipeline" && (
          <>
            <div className="tl-h1-row">
              <h1 className="tl-h1">Opportunity pipeline</h1>
              <div className="tl-h1-actions">
                <button className="tl-btn" onClick={exportFederationList}>Export site data ({opps.filter((o) => o.public).length} calls)</button>
                <button className="tl-btn" onClick={exportPipelineCSV}>Export CSV</button>
                <button className="tl-btn" onClick={() => { setAddingOpp(false); setAddingFromPost(true); }}>+ From LinkedIn post</button>
                <button className="tl-btn tl-btn-primary" onClick={() => { setAddingFromPost(false); setAddingOpp(true); }}>+ Add call manually</button>
              </div>
            </div>
            <div className="tl-tabs">
              {["Active", "Watchlist", "All", ...STATUSES].map((s) => (
                <button key={s} className={`tl-tab ${pipeFilter === s ? "tl-tab-on" : ""}`} onClick={() => setPipeFilter(s)}>{s}</button>
              ))}
            </div>
            <div className="tl-tabs tl-tabs-region">
              <button className={`tl-tab ${!regionFilter ? "tl-tab-on" : ""}`} onClick={() => setRegionFilter("")}>All regions</button>
              {REGIONS.map((r) => (
                <button key={r} className={`tl-tab ${regionFilter === r ? "tl-tab-on" : ""}`} onClick={() => setRegionFilter(regionFilter === r ? "" : r)}>{r}</button>
              ))}
            </div>

            {addingOpp && <OppForm onSave={(o) => { setOpps((p) => [...p, { ...o, id: uid(), status: "New", addedAt: new Date().toISOString() }]); setAddingOpp(false); setToast("Call added."); }} onCancel={() => setAddingOpp(false)} />}
            {addingFromPost && <LinkedInPostForm orgNames={orgs.map((o) => o.name)}
              onSave={(o) => {
                if (opps.some((x) => (x.orgName.toLowerCase() === o.orgName.toLowerCase() && x.title.toLowerCase() === o.title.toLowerCase()) || sameCall(x, o))) { setToast("Already in your pipeline."); return; }
                setOpps((p) => [...p, { ...o, id: uid(), status: "New", source: "linkedin", addedAt: new Date().toISOString() }]);
                setAddingFromPost(false); setToast("Call added from LinkedIn post.");
              }}
              onCancel={() => setAddingFromPost(false)} />}

            {pipelineList.length === 0 ? (
              <div className="tl-empty">Nothing here yet. Run a <button className="tl-linkbtn" onClick={() => setView("scan")}>scan</button> to discover open calls, or add one manually.</div>
            ) : pipelineList.map((o) => (
              <div key={o.id} className="tl-card">
                <button className="tl-card-top tl-card-clickable" onClick={() => setExpandedOpp(expandedOpp === o.id ? null : o.id)}>
                  <div>
                    <div className="tl-card-org">{o.orgName}</div>
                    <div className="tl-card-title">{o.title}</div>
                  </div>
                  <div className="tl-card-top-right">
                    {o.needsCheck ? <span className="tl-tag tl-tag-li">Needs verification</span> : o.source === "linkedin" && <span className="tl-tag tl-tag-li">Via LinkedIn</span>}
                    <span className="tl-tag">{o.fundingStatus || "Needs verification"}</span>
                    {duplicateIds.has(o.id) && <span className="tl-tag tl-tag-li" title="Same funder and same call as another entry: keep one and delete the other">Possible duplicate</span>}
                    {o.public && <span className="tl-tag" style={{ background: "#000", color: "#fff" }}>Public</span>}
                    {o.region && <span className="tl-tag">{o.region}</span>}
                    <Countdown deadline={o.deadline} />
                    <span className="tl-status" style={{ background: STATUS_COLORS[o.status], color: STATUS_TEXT[o.status] }}>{o.status}</span>
                  </div>
                </button>
                {expandedOpp === o.id && (
                  <div className="tl-card-detail">
                    {o.summary && <p className="tl-card-text">{o.summary}</p>}
                    {o.criteria && <p className="tl-card-text"><strong>Criteria:</strong> {o.criteria}</p>}
                    <div className="tl-card-meta">
                      <span>📅 {fmtDate(o.deadline)}</span>
                      {o.amount && <span>💰 {o.amount}</span>}
                      {o.audience && <span>🎯 {o.audience}</span>}
                      {o.link && <a href={o.link} target="_blank" rel="noreferrer">Call page ↗</a>}
                      {o.postUrl && o.postUrl !== o.link && <a href={o.postUrl} target="_blank" rel="noreferrer">LinkedIn post ↗</a>}
                      {o.postDate && <span>Posted {fmtDate(o.postDate)}</span>}
                    </div>

                    <div className="tl-form-grid">
                      <div className="tl-field"><label className="tl-label">Funding availability (separate from workflow)</label><select className="tl-input" value={o.fundingStatus || "Needs verification"} onChange={(e) => updateOpp(o.id, {fundingStatus:e.target.value, needsCheck:true})}>{FUNDING_STATUSES.map((v) => <option key={v}>{v}</option>)}</select></div>
                      <div className="tl-field"><label className="tl-label">Opening date</label><input className="tl-input" type="date" value={o.openingDate || ""} onChange={(e) => updateOpp(o.id,{openingDate:e.target.value, needsCheck:true})} /></div>
                      <div className="tl-field"><label className="tl-label">Primary source URL</label><input className="tl-input" value={o.sourceUrl || o.link || ""} onChange={(e) => updateOpp(o.id,{sourceUrl:e.target.value, needsCheck:true})} /></div>
                      <div className="tl-field"><label className="tl-label">Evidence checked</label><span>{o.evidenceDate || "Not yet checked"}</span></div>
                    </div>
                    {o.needsCheck && (
                      <div className="tl-li-flag">
                        Verification required. Check the original source, eligibility, opening date and deadline. Set funding availability separately; checking details alone does not mark a call as open.
                        <button className="tl-btn tl-btn-small" style={{ marginLeft: 10 }} onClick={() => updateOpp(o.id, { needsCheck: false, evidenceDate: new Date().toISOString().slice(0,10) })}>I've checked the details</button>
                      </div>
                    )}
                    <div className="tl-field">
                      <label className="tl-label">Status</label>
                      <div className="tl-status-row">
                        {STATUSES.map((s) => (
                          <button key={s} className={`tl-status-pick ${o.status === s ? "tl-status-pick-on" : ""}`}
                            style={o.status === s ? { background: STATUS_COLORS[s], color: STATUS_TEXT[s], borderColor: STATUS_COLORS[s] } : {}}
                            onClick={() => updateOpp(o.id, { status: s })}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div className="tl-field">
                      <label className="tl-label">Region</label>
                      <div className="tl-status-row">
                        {REGIONS.map((r) => (
                          <button key={r} className={`tl-status-pick ${o.region === r ? "tl-status-pick-on" : ""}`}
                            style={o.region === r ? { background: "var(--brand)", color: "#fff", borderColor: "var(--brand)" } : {}}
                            onClick={() => updateOpp(o.id, { region: r })}>{r}</button>
                        ))}
                      </div>
                    </div>
                    <div className="tl-field">
                      <label className="tl-label">Focus areas</label>
                      <div className="tl-org-tags">
                        {FOCUS_TAGS.map((t) => (
                          <button key={t} className={`tl-tag tl-tag-pick ${(o.focus || []).includes(t) ? "tl-tag-on" : ""}`}
                            onClick={() => updateOpp(o.id, { focus: (o.focus || []).includes(t) ? o.focus.filter((x) => x !== t) : [...(o.focus || []), t] })}>{t}</button>
                        ))}
                      </div>
                    </div>
                    <div className="tl-field">
                      <label className="tl-label">Federation page</label>
                      <div className="tl-status-row">
                        <button className="tl-status-pick" style={o.public ? { background: "#000", color: "#fff", borderColor: "#000" } : {}}
                          disabled={!isConfirmedOpen(o) && !o.public}
                          onClick={() => updateOpp(o.id, { public: !o.public })}>{o.public ? "In federation list ✓" : o.needsCheck ? "Check the details first (see above)" : !isConfirmedOpen(o) ? "Set funding availability to Open first (it must have opened and not closed)" : "Not in federation list: click to add"}</button>
                      </div>
                      <p className="tl-hint" style={{ marginTop: 6 }}>Switched-on calls go into “Export site data” on the Pipeline page. Only manually checked, confirmed-open calls are exported; future openings, expired calls and watchlist records are excluded. Internal workflow and notes remain private.</p>
                    </div>
                    <div className="tl-field">
                      <label className="tl-label">Deadline (YYYY-MM-DD)</label>
                      <input className="tl-input" value={o.deadline || ""} placeholder="2026-09-30" onChange={(e) => updateOpp(o.id, { deadline: e.target.value })} />
                    </div>
                    <div className="tl-field">
                      <label className="tl-label">Your notes</label>
                      <textarea className="tl-input" rows={3} value={o.notes || ""} placeholder="Co-funding needed, contact person, partner ideas…" onChange={(e) => updateOpp(o.id, { notes: e.target.value })} />
                    </div>
                    <button className="tl-btn tl-btn-danger" onClick={() => deleteOpp(o.id)}>Delete this call</button>
                  </div>
                )}
              </div>
            ))}
          </>
        )}

        {/* ======== ORGANISATIONS ======== */}
        {view === "orgs" && (
          <>
            <div className="tl-h1-row">
              <h1 className="tl-h1">Funding and partner directory</h1>
              <div className="tl-h1-actions">
                <button className="tl-btn" onClick={exportOrgsCSV}>Export CSV</button>
                <button className="tl-btn tl-btn-primary" onClick={() => setEditingOrg({ ...blankOrg })}>+ Add organisation</button>
              </div>
            </div>
            <div className="tl-org-filters">
              <input className="tl-input tl-input-search" placeholder="Search name, geography, sport, keyword…" value={orgSearch} onChange={(e) => setOrgSearch(e.target.value)} />
              <select className="tl-input tl-input-select" value={orgFocusFilter} onChange={(e) => setOrgFocusFilter(e.target.value)}>
                <option value="">All focus areas</option>
                {FOCUS_TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select className="tl-input tl-input-select" value={orgRegionFilter} onChange={(e) => setOrgRegionFilter(e.target.value)}>
                <option value="">All regions</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>

              <select aria-label="Funding role" className="tl-input tl-input-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}><option value="">All funding roles</option>{FUNDING_ROLES.map((v) => <option key={v}>{v}</option>)}</select>
              <select aria-label="Federation access" className="tl-input tl-input-select" value={accessFilter} onChange={(e) => setAccessFilter(e.target.value)}><option value="">All access routes</option>{FEDERATION_ROUTES.map((v) => <option key={v}>{v}</option>)}</select>
              <select aria-label="Funding availability" className="tl-input tl-input-select" value={fundingFilter} onChange={(e) => setFundingFilter(e.target.value)}><option value="">All funding statuses</option>{FUNDING_STATUSES.map((v) => <option key={v}>{v}</option>)}</select>
            </div>

            {editingOrg && <OrgForm org={editingOrg} onSave={saveOrg} onCancel={() => setEditingOrg(null)} onDelete={editingOrg.id ? () => deleteOrg(editingOrg.id) : null} />}

            <p className="tl-hint">{filteredOrgs.length} of {orgs.length} records. Donors, programmes and delivery partners are distinct. Legacy entries are not newly verified; conditional prospects are not confirmed sport funders.</p>
            {filteredOrgs.map((o) => (
              <div key={o.id} className={`tl-card ${!o.tracked ? "tl-card-dim" : ""}`}>
                <div className="tl-card-top">
                  <div>
                    <div className="tl-card-title">{o.name}</div>
                    <div className="tl-org-tags">{(o.regions || []).map((r) => <span key={r} className="tl-tag" style={{ background: "#00145A", color: "#fff" }}>{r}</span>)}{(o.focus || []).map((f) => <span key={f} className="tl-tag">{f}</span>)}</div>
                  </div>
                  <div className="tl-card-top-right">
                    <button className="tl-btn tl-btn-small" onClick={() => setEditingOrg({ ...o })}>Edit</button>
                  </div>
                </div>
                <div className="tl-org-grid">
                  <div><span className="tl-k">Country (HQ)</span>{o.country || "—"}</div>
                  <div><span className="tl-k">Sports</span>{o.sports || "—"}</div>
                  <div><span className="tl-k">Geography</span>{o.geography || "—"}</div>
                  <div><span className="tl-k">Amounts</span>{o.amounts || "—"}</div>
                  <div><span className="tl-k">Eligible org. types</span>{o.orgTypes || "—"}</div>
                  <div><span className="tl-k">Gender</span>{o.gender || "All"}</div>
                  <div><span className="tl-k">Audience</span>{o.audience || "—"}</div>
                </div>

                <details className="tl-evidence"><summary>Funding route and evidence — {o.fundingRole || "Unclassified"} · {o.fundingStatus || "Needs verification"}</summary>
                  <div className="tl-org-grid">{RESEARCH_FIELDS.map(([key,label]) => <div key={key}><span className="tl-k">{label}</span>{key === "sourceUrl" && safeWebUrl(o[key]) ? <a href={o[key]} target="_blank" rel="noreferrer">Official source</a> : (o[key] || "Not recorded")}</div>)}</div>
                </details>
                {o.particularities && <p className="tl-card-text tl-particular">◆ {o.particularities}</p>}
                <div className="tl-card-meta">
                  {o.website && <a href={o.website} target="_blank" rel="noreferrer">{o.website.replace(/^https?:\/\/(www\.)?/, "")} ↗</a>}
                  {o.linkedin && <a href={o.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
                  <label className="tl-track-toggle">
                    <input type="checkbox" checked={!!o.tracked} onChange={(e) => setOrgs((p) => p.map((x) => x.id === o.id ? { ...x, tracked: e.target.checked } : x))} />
                    Include in scans
                  </label>
                </div>
              </div>
            ))}
            {filteredOrgs.length === 0 && <div className="tl-empty">No organisations match. Adjust the filters or add a new funder.</div>}
          </>
        )}
      </main>

      {csvFallback && !csvFallback.auto && (
        <div className="tl-dlbar">
          Download started: <strong>{csvFallback.filename}</strong> — didn't arrive?
          <button className="tl-linkbtn" onClick={() => setCsvFallback((p) => ({ ...p, auto: true }))}>Copy the CSV instead</button>
        </div>
      )}

      {csvFallback && csvFallback.auto && (
        <div className="tl-modal-wrap" onClick={() => setCsvFallback(null)}>
          <div className="tl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tl-card-title">Copy your file — {csvFallback.filename}</div>
            <p className="tl-card-text">{csvFallback.filename === "radar.json" ? "If the automatic download was blocked, copy the text below, save it in a text editor as radar.json and upload it to the website repository." : csvFallback.filename.endsWith(".json") ? "If the automatic download was blocked, copy the text below and save it in a text editor as a .json file. You can also paste it straight into Restore." : "If the automatic download was blocked, copy the data below and paste it into Excel (Data → Text to Columns if needed) or save it as a .csv file."}</p>
            <textarea className="tl-input tl-modal-text" rows={10} readOnly value={csvFallback.csv} onFocus={(e) => e.target.select()} />
            <div className="tl-card-actions">
              <button className="tl-btn tl-btn-primary" onClick={async () => {
                try { await navigator.clipboard.writeText(csvFallback.csv); setToast("Copied to clipboard."); }
                catch { setToast("Clipboard blocked — select the text and press Ctrl/Cmd+C."); }
              }}>Copy to clipboard</button>
              <button className="tl-btn" onClick={() => setCsvFallback(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="tl-toast">{toast}</div>}
    </div>
  );
}

/* ---------- Organisation form ---------- */
function OrgForm({ org, onSave, onCancel, onDelete }) {
  const [d, setD] = useState(org);
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target.value }));
  const toggleFocus = (tag) => setD((p) => ({ ...p, focus: (p.focus || []).includes(tag) ? p.focus.filter((f) => f !== tag) : [...(p.focus || []), tag] }));
  return (
    <div className="tl-card tl-form">
      <div className="tl-card-title">{org.id ? `Edit ${org.name}` : "New organisation"}</div>
      <div className="tl-form-grid">
        <div className="tl-field"><label className="tl-label">Name *</label><input className="tl-input" value={d.name} onChange={set("name")} /></div>
        <div className="tl-field"><label className="tl-label">Website</label><input className="tl-input" value={d.website} placeholder="https://…" onChange={set("website")} /></div>
        <div className="tl-field"><label className="tl-label">LinkedIn page</label><input className="tl-input" value={d.linkedin || ""} placeholder="https://www.linkedin.com/company/…" onChange={set("linkedin")} />
          <label className="tl-track-toggle" style={{ marginLeft: 0, marginTop: 8 }}><input type="checkbox" checked={!!d.linkedinFirst} onChange={(e) => setD((p) => ({ ...p, linkedinFirst: e.target.checked }))} /> Announces calls mainly on LinkedIn (the scan always searches its LinkedIn posts)</label></div>
        <div className="tl-field"><label className="tl-label">People who post its calls on LinkedIn</label><textarea className="tl-input" rows={2} value={d.linkedinPeople || ""} placeholder="Names or profile links, one per line or separated by commas" onChange={set("linkedinPeople")} />
          <p className="tl-hint" style={{ marginTop: 4 }}>Optional. The scan's LinkedIn check also searches posts by these people. Kept in this app only, never exported to the website.</p></div>
        <div className="tl-field"><label className="tl-label">Where calls are published</label><textarea className="tl-input" rows={2} value={d.callsWhere || ""} placeholder="Optional: portal link and search terms, e.g. EU Funding & Tenders Portal, search ERASMUS-SPORT-2027" onChange={set("callsWhere")} />
          <p className="tl-hint" style={{ marginTop: 4 }}>Use this when a funder lists its calls somewhere other than its own website. The scan searches there first. Kept in this app only.</p></div>
        <div className="tl-field"><label className="tl-label">Country (HQ)</label><input className="tl-input" value={d.country || ""} placeholder="Switzerland, Spain, Colombia…" onChange={set("country")} /></div>
        <div className="tl-field"><label className="tl-label">Type of sports</label><input className="tl-input" value={d.sports} placeholder="Multi-sport, football, para sports…" onChange={set("sports")} /></div>
        <div className="tl-field"><label className="tl-label">Geography</label><input className="tl-input" value={d.geography} placeholder="Global, Europe, Switzerland…" onChange={set("geography")} /></div>
        <div className="tl-field"><label className="tl-label">Amounts</label><input className="tl-input" value={d.amounts} placeholder="e.g. €10k–50k per project" onChange={set("amounts")} /></div>
        <div className="tl-field"><label className="tl-label">Eligible organisation types</label><input className="tl-input" value={d.orgTypes} placeholder="Clubs, NGOs, public bodies…" onChange={set("orgTypes")} /></div>
        <div className="tl-field"><label className="tl-label">Gender focus</label>
          <select className="tl-input" value={d.gender} onChange={set("gender")}>
            {["All", "Women & girls", "Men & boys", "Mixed with gender component"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="tl-field"><label className="tl-label">Targeted audience</label><input className="tl-input" value={d.audience} placeholder="Youth, refugees, schools…" onChange={set("audience")} /></div>
      </div>

      <h2 className="tl-h2">Funding route and evidence</h2>
      <p className="tl-hint">A source review confirms only the claims described, not that applications are open or that your organisation is eligible.</p>
      <div className="tl-form-grid">
        {RESEARCH_FIELDS.map(([key,label]) => {
          const options = key === "fundingRole" ? FUNDING_ROLES : key === "fundingStatus" ? FUNDING_STATUSES : key === "federationAccess" ? FEDERATION_ROUTES : null;
          return <div key={key} className="tl-field"><label className="tl-label">{label}</label>
            {options ? <select className="tl-input" value={d[key] || ""} onChange={set(key)}><option value="">Not recorded</option>{options.map((v) => <option key={v}>{v}</option>)}</select>
              : <input className="tl-input" type={key === "evidenceDate" ? "date" : "text"} value={d[key] || ""} onChange={set(key)} />}
          </div>;
        })}
      </div>
      <div className="tl-field"><label className="tl-label">Focus areas</label>
        <div className="tl-org-tags">
          {FOCUS_TAGS.map((t) => (
            <button key={t} className={`tl-tag tl-tag-pick ${(d.focus || []).includes(t) ? "tl-tag-on" : ""}`} onClick={() => toggleFocus(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="tl-field"><label className="tl-label">Regions</label>
        <div className="tl-org-tags">
          {REGIONS.map((r) => (
            <button key={r} className={`tl-tag tl-tag-pick ${(d.regions || []).includes(r) ? "tl-tag-on" : ""}`}
              onClick={() => setD((p) => ({ ...p, regions: (p.regions || []).includes(r) ? p.regions.filter((x) => x !== r) : [...(p.regions || []), r] }))}>{r}</button>
          ))}
        </div>
      </div>
      <div className="tl-field"><label className="tl-label">Other particularities</label><textarea className="tl-input" rows={2} value={d.particularities} placeholder="Refugee focus, schools only, employee sponsorship required…" onChange={set("particularities")} /></div>
      <div className="tl-card-actions">
        <button className="tl-btn tl-btn-primary" onClick={() => onSave(d)}>Save organisation</button>
        <button className="tl-btn" onClick={onCancel}>Cancel</button>
        {onDelete && <button className="tl-btn tl-btn-danger" onClick={onDelete}>Delete</button>}
      </div>
    </div>
  );
}

/* ---------- Manual opportunity form ---------- */
function OppForm({ onSave, onCancel, initial, heading }) {
  const [d, setD] = useState({ fundingStatus: "Needs verification", needsCheck: true, public: false, orgName: "", title: "", summary: "", criteria: "", deadline: "", amount: "", link: "", audience: "", region: "Global", notes: "", ...(initial || {}) });
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: e.target.value }));
  return (
    <div className="tl-card tl-form">
      <div className="tl-card-title">{heading || "Add a call manually"}</div>
      <div className="tl-form-grid">
        <div className="tl-field"><label className="tl-label">Organisation *</label><input className="tl-input" value={d.orgName} onChange={set("orgName")} /></div>
        <div className="tl-field"><label className="tl-label">Call title *</label><input className="tl-input" value={d.title} onChange={set("title")} /></div>
        <div className="tl-field"><label className="tl-label">Deadline (YYYY-MM-DD)</label><input className="tl-input" value={d.deadline} placeholder="2026-09-30" onChange={set("deadline")} /></div>
        <div className="tl-field"><label className="tl-label">Amount</label><input className="tl-input" value={d.amount} onChange={set("amount")} /></div>
        <div className="tl-field"><label className="tl-label">Audience</label><input className="tl-input" value={d.audience} onChange={set("audience")} /></div>
        <div className="tl-field"><label className="tl-label">Region</label>
          <select className="tl-input" value={d.region} onChange={set("region")}>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="tl-field"><label className="tl-label">Link</label><input className="tl-input" value={d.link} placeholder="https://…" onChange={set("link")} /></div>
      </div>
      <div className="tl-field"><label className="tl-label">Funding availability</label><select className="tl-input" value={d.fundingStatus || "Needs verification"} onChange={set("fundingStatus")}>{FUNDING_STATUSES.map((v) => <option key={v}>{v}</option>)}</select></div>
      <div className="tl-field"><label className="tl-label">Summary</label><textarea className="tl-input" rows={2} value={d.summary} onChange={set("summary")} /></div>
      <div className="tl-field"><label className="tl-label">Criteria / conditions</label><textarea className="tl-input" rows={2} value={d.criteria} onChange={set("criteria")} /></div>
      {initial && (
        <div className="tl-field"><label className="tl-label">Focus areas</label>
          <div className="tl-org-tags">
            {FOCUS_TAGS.map((t) => (
              <button key={t} className={`tl-tag tl-tag-pick ${(d.focus || []).includes(t) ? "tl-tag-on" : ""}`}
                onClick={() => setD((p) => ({ ...p, focus: (p.focus || []).includes(t) ? p.focus.filter((x) => x !== t) : [...(p.focus || []), t] }))}>{t}</button>
            ))}
          </div>
        </div>
      )}
      <div className="tl-card-actions">
        <button className="tl-btn tl-btn-primary" disabled={!d.orgName.trim() || !d.title.trim()} onClick={() => onSave(d)}>Add to pipeline</button>
        <button className="tl-btn" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/* ---------- Add a call from a LinkedIn post ---------- */
function LinkedInPostForm({ orgNames, onSave, onCancel }) {
  const [postText, setPostText] = useState("");
  const [postUrl, setPostUrl] = useState("");
  const [reading, setReading] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");

  const read = async () => {
    setReading(true); setError("");
    const url = postUrl.trim();
    const fallback = { link: url, summary: postText.trim().slice(0, 300), postUrl: url };
    try {
      const today = new Date().toISOString().slice(0, 10);
      const text = await callClaude(`Today is ${today}. Below is the text of a LinkedIn post that may announce a funding call (call for proposals, grant round, expression of interest).\n\nExtract the call's details. Use only what the post says; leave a field empty if the post doesn't say it. Do not guess deadlines or amounts. If the post gives a relative date such as "in two weeks", leave the deadline empty and mention it in the summary. If the funder matches one of these known organisations, use that exact name: ${orgNames.join(" | ")}.\n\nRespond with ONLY a valid JSON object, no markdown fences: {"isCall":true or false,"organisation":"","title":"","summary":"1-2 sentences","criteria":"key eligibility, concise","deadline":"YYYY-MM-DD or empty","amount":"","link":"the apply link in the post, or empty","audience":"","region":"one of Global|Africa|Asia|Europe|Latin America|Oceania|Other","focus":["any of: ${FOCUS_TAGS.join(", ")}"]}\n\nPost URL: ${url || "(not given)"}\nPost text:\n"""\n${postText.trim().slice(0, 8000)}\n"""`, { maxTokens: 800 });
      const r = extractJson(text, "{", "}");
      if (!r) throw new Error("no JSON");
      if (r.isCall === false) setError("This post doesn't look like a funding call. You can still fill the form in yourself.");
      setDraft({
        orgName: r.organisation || "", title: r.title || "", summary: r.summary || fallback.summary, criteria: r.criteria || "",
        deadline: /^\d{4}-\d{2}-\d{2}$/.test(r.deadline || "") ? r.deadline : "", amount: r.amount || "",
        link: /^https?:\/\//i.test(r.link || "") ? r.link : url, audience: r.audience || "",
        region: REGIONS.includes(r.region) ? r.region : "Global",
        focus: Array.isArray(r.focus) ? r.focus.filter((f) => FOCUS_TAGS.includes(f)) : [], postUrl: url,
      });
    } catch (e) {
      console.error("Reading post failed", e);
      setError("Couldn't read the post automatically. Fill in the form below yourself.");
      setDraft({ ...fallback, focus: [] });
    }
    setReading(false);
  };

  if (draft) return (
    <>
      {error && <div className="tl-li-flag">{error}</div>}
      <OppForm initial={draft} heading="Check the call from the LinkedIn post" onSave={(d) => onSave({ ...d, postUrl: draft.postUrl })} onCancel={onCancel} />
    </>
  );
  return (
    <div className="tl-card tl-form">
      <div className="tl-card-title">Add a call from a LinkedIn post</div>
      <p className="tl-hint">Copy the post's text from LinkedIn and paste it here. Claude fills in the call for you to check before it goes into the pipeline.</p>
      <div className="tl-field"><label className="tl-label">Post text *</label><textarea className="tl-input" rows={6} value={postText} placeholder="Paste the full text of the LinkedIn post" onChange={(e) => setPostText(e.target.value)} /></div>
      <div className="tl-field"><label className="tl-label">Post link</label><input className="tl-input" value={postUrl} placeholder="https://www.linkedin.com/posts/…" onChange={(e) => setPostUrl(e.target.value)} /></div>
      <div className="tl-card-actions">
        <button className="tl-btn tl-btn-primary" disabled={reading || postText.trim().length < 20} onClick={read}>{reading ? "Reading the post…" : "Fill in the call"}</button>
        <button className="tl-btn" disabled={reading} onClick={() => setDraft({ link: postUrl.trim(), postUrl: postUrl.trim(), focus: [] })}>Fill in myself</button>
        <button className="tl-btn" disabled={reading} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

/* ---------- Styles ---------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&family=DM+Mono:wght@400;500&display=swap');

/* Paddle Worldwide brand system
   Primary: Orange #FF5A00, Black #000000
   Secondary (one dark, one light): Dark Blue #00145A, Bright Blue #00DCFF, plus tints
   Type: Inter Tight (sentence case, zero tracking); DM Mono for numerals, statistics and calls to action */
.tl-app { --brand:#FF5A00; --ink:#000000; --pitch:#00145A; --pitch-deep:#000C38; --aqua:#00DCFF;
  --aqua-25:#BFF6FF; --aqua-10:#E5FBFF; --brand-10:#FFEFE5; --field:#F5F5F3; --card:#FFFFFF; --muted:#595959; --line:#DEDEDA; --red:#C0361F;
  display:flex; min-height:100vh; background:var(--field); color:var(--ink);
  font-family:'Inter Tight', Arial, sans-serif; font-size:14.5px; line-height:1.45; }
.tl-app * { box-sizing:border-box; }
.tl-app button { font-family:inherit; cursor:pointer; }

/* Rail: flow graphic (three colours, no black) */
.tl-rail { width:216px; flex-shrink:0;
  background:
    radial-gradient(90% 55% at 115% -10%, rgba(255,90,0,0.55), transparent 62%),
    radial-gradient(85% 50% at -30% 115%, rgba(0,220,255,0.35), transparent 62%),
    linear-gradient(180deg,var(--pitch),var(--pitch-deep));
  color:#fff; padding:22px 14px; display:flex; flex-direction:column; gap:4px; position:sticky; top:0; height:100vh; }
.tl-brand { margin-bottom:20px; }
.tl-brand-logo { background:#fff; border-radius:10px; padding:20px; }
.tl-brand-logo img { display:block; width:100%; height:auto; }
.tl-brand-name { font-weight:600; font-size:16px; line-height:1.05; margin:14px 6px 0; }
.tl-nav { text-align:left; background:transparent; border:none; color:rgba(255,255,255,0.78); padding:10px 12px; border-radius:6px; font-size:14px; font-weight:400; border-left:3px solid transparent; }
.tl-nav:hover { background:rgba(255,255,255,0.08); color:#fff; }
.tl-nav-on { background:rgba(255,255,255,0.12); color:#fff; border-left:3px solid var(--brand); font-weight:600; }
.tl-rail-foot { margin-top:auto; font-size:11.5px; opacity:0.7; padding:0 8px; }

/* Main */
.tl-main { flex:1; padding:34px 40px 80px; max-width:1060px; }
.tl-h1 { font-weight:700; font-size:30px; line-height:1.05; margin:0 0 8px; }
.tl-h1-row { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:6px; }
.tl-h1-actions { display:flex; gap:8px; }
.tl-h2 { font-weight:600; font-size:17px; line-height:1.05; margin:32px 0 14px; border-top:1px solid var(--ink); padding-top:10px; }
.tl-lede { color:var(--muted); margin:0 0 20px; max-width:640px; }
.tl-hint { color:var(--muted); font-size:13px; margin-top:18px; max-width:640px; }

/* Hero: flow graphic behind the Global view title */
.tl-hero { border-radius:12px; padding:28px 30px 26px; margin-bottom:8px; color:#fff;
  background:
    radial-gradient(75% 150% at 105% -10%, #FF5A00 0%, rgba(255,90,0,0) 62%),
    radial-gradient(45% 120% at 78% 135%, rgba(0,220,255,0.6), transparent 62%),
    var(--pitch); }
.tl-hero .tl-h1 { font-size:38px; color:#fff; max-width:60%; }
.tl-hero .tl-lede { color:#fff; margin:0; max-width:58%; }

/* Stats: orange rule and numeral, as on the brand's presentation slides */
.tl-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin:18px 0 8px; }
.tl-stat { background:var(--card); border-top:2px solid var(--brand); padding:14px 16px 16px; }
.tl-stat-n { font-family:'DM Mono', monospace; font-weight:400; font-size:32px; line-height:1; color:var(--brand); font-variant-numeric:tabular-nums; }
.tl-stat-l { color:var(--ink); font-size:12.5px; margin-top:8px; }
.tl-stat-hot { background:var(--ink); }
.tl-stat-hot .tl-stat-l { color:#fff; }

/* Countdown chip */
.tl-count { display:inline-flex; flex-direction:column; align-items:center; justify-content:center; min-width:58px; padding:6px 9px; border-radius:6px; color:#fff; flex-shrink:0; }
.tl-count-num { font-family:'DM Mono', monospace; font-weight:500; font-size:18px; line-height:1; font-variant-numeric:tabular-nums; }
.tl-count-label { font-family:'DM Mono', monospace; font-size:10px; margin-top:3px; }
.tl-count-red { background:var(--brand); color:var(--ink); }
.tl-count-amber { background:var(--pitch); }
.tl-count-green { background:var(--aqua-25); color:var(--pitch); }
.tl-chip { display:inline-block; padding:5px 10px; border-radius:6px; font-size:12px; flex-shrink:0; }
.tl-chip-grey { background:#E8E8E4; color:var(--muted); }

/* Deadline board */
.tl-deadlines { display:flex; flex-direction:column; gap:8px; }
.tl-deadline-row { display:flex; align-items:center; gap:14px; background:var(--card); border:1px solid var(--line); border-radius:10px; padding:11px 14px; text-align:left; width:100%; color:var(--ink); }
.tl-deadline-row:hover { border-color:var(--brand); }
.tl-deadline-info { flex:1; min-width:0; }
.tl-deadline-title { font-weight:600; }
.tl-deadline-org { color:var(--muted); font-size:12.5px; }

/* Focus bars */
.tl-focusbars { display:flex; flex-direction:column; gap:7px; max-width:560px; }
.tl-focusbar { display:flex; align-items:center; gap:10px; font-size:13px; }
.tl-focusbar-label { width:170px; flex-shrink:0; }
.tl-focusbar-track { flex:1; height:8px; background:#E4E4E0; border-radius:99px; overflow:hidden; }
.tl-focusbar-fill { display:block; height:100%; background:var(--brand); border-radius:99px; }
.tl-focusbar-n { width:26px; text-align:right; font-family:'DM Mono', monospace; font-size:12px; color:var(--muted); }

/* Cards */
.tl-evidence { margin-top:14px; padding:10px 12px; background:var(--aqua-10); border-radius:8px; overflow-wrap:anywhere; }
.tl-evidence summary { cursor:pointer; font-weight:600; }
.tl-card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 18px; margin-bottom:12px; }
.tl-card-dim { opacity:0.6; }
.tl-card-top { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; width:100%; background:none; border:none; padding:0; text-align:left; color:var(--ink); }
.tl-card-clickable:hover .tl-card-title { color:var(--brand); }
.tl-card-top-right { display:flex; gap:8px; align-items:center; flex-shrink:0; }
.tl-card-org { font-size:12.5px; color:var(--muted); font-weight:600; }
.tl-card-org::before { content:""; display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--brand); margin-right:7px; vertical-align:1px; }
.tl-card-title { font-weight:700; font-size:17.5px; line-height:1.1; margin-top:3px; }
.tl-card-text { margin:10px 0 0; }
.tl-particular { color:var(--muted); font-size:13px; }
.tl-card-meta { display:flex; flex-wrap:wrap; gap:14px; margin-top:12px; font-size:13px; color:var(--muted); align-items:center; }
.tl-card-meta a { color:var(--ink); font-weight:600; text-decoration:underline; text-decoration-color:var(--brand); text-decoration-thickness:2px; text-underline-offset:3px; }
.tl-card-meta a:hover { color:var(--brand); }
.tl-card-actions { display:flex; gap:8px; margin-top:14px; flex-wrap:wrap; }
.tl-card-detail { border-top:1px solid var(--line); margin-top:14px; padding-top:4px; }

/* Calls to action: DM Mono pills, outline and solid black */
.tl-btn { background:transparent; border:1px solid var(--ink); border-radius:99px; padding:8px 16px; font-family:'DM Mono', monospace; font-size:12px; font-weight:500; text-transform:uppercase; color:var(--ink); }
.tl-btn:hover:not(:disabled) { background:var(--ink); color:#fff; }
.tl-btn:disabled { opacity:0.4; cursor:default; }
.tl-btn-primary { background:var(--ink); color:#fff; }
.tl-btn-primary:hover:not(:disabled) { background:var(--brand); border-color:var(--brand); color:var(--ink); }
.tl-btn-danger { color:var(--red); border-color:var(--red); }
.tl-btn-danger:hover:not(:disabled) { background:var(--red); color:#fff; }
.tl-btn-small { padding:5px 12px; font-size:11px; }
.tl-linkbtn { background:none; border:none; padding:0; color:var(--ink); font-weight:600; text-decoration:underline; text-decoration-color:var(--brand); text-decoration-thickness:2px; text-underline-offset:3px; font-size:inherit; }
.tl-input { width:100%; border:1px solid var(--line); border-radius:7px; padding:8px 11px; font-size:14px; font-family:inherit; background:#fff; color:var(--ink); }
.tl-input:focus { outline:2px solid var(--brand); outline-offset:1px; border-color:var(--brand); }
.tl-field { margin-top:12px; }
.tl-label { display:block; font-size:12.5px; color:var(--muted); font-weight:600; margin-bottom:5px; }
.tl-form-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); gap:0 16px; }
.tl-form { border-top:2px solid var(--brand); }

/* Tabs, tags, status */
.tl-tabs { display:flex; gap:6px; flex-wrap:wrap; margin:14px 0 18px; }
.tl-tabs-region { margin-top:-10px; }
.tl-tabs-region .tl-tab { font-size:12px; padding:5px 12px; }
.tl-tab { background:#fff; border:1px solid var(--line); border-radius:99px; padding:6px 14px; font-size:13px; color:var(--muted); }
.tl-tab:hover { border-color:var(--ink); color:var(--ink); }
.tl-tab-on { background:var(--ink); border-color:var(--ink); color:#fff; font-weight:600; }
.tl-status { font-size:11.5px; font-weight:700; padding:4px 10px; border-radius:99px; flex-shrink:0; }
.tl-status-row { display:flex; gap:6px; flex-wrap:wrap; }
.tl-status-pick { background:#fff; border:1px solid var(--line); border-radius:99px; padding:5px 12px; font-size:12.5px; font-weight:600; color:var(--muted); }
.tl-tag { display:inline-block; background:var(--aqua-10); color:var(--pitch); font-size:11.5px; font-weight:600; padding:3px 9px; border-radius:99px; margin:4px 4px 0 0; border:1px solid transparent; }
.tl-tag-pick { cursor:pointer; background:#fff; border-color:var(--line); color:var(--muted); }
.tl-tag-on { background:var(--ink); color:#fff; border-color:var(--ink); }
.tl-org-tags { margin-top:2px; }
.tl-org-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px 18px; margin-top:12px; font-size:13.5px; }
.tl-k { display:block; font-size:11.5px; color:var(--muted); font-weight:600; margin-bottom:1px; }
.tl-org-filters { display:flex; gap:10px; margin:14px 0 18px; flex-wrap:wrap; }
.tl-input-search { max-width:360px; }
.tl-input-select { max-width:220px; }
.tl-track-toggle { display:flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer; margin-left:auto; }
.tl-app input[type="checkbox"] { accent-color:var(--brand); }

/* Scan */
.tl-scan-controls { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
.tl-scan-failures { background:#FFF4F1; border:1px solid #F3C2B6; border-radius:10px; padding:14px 16px; margin:10px 0 16px; }
.tl-fail-row { display:flex; justify-content:space-between; align-items:center; gap:12px; padding:8px 0; border-top:1px solid #F3D6CE; font-size:13.5px; }
.tl-fail-reason { color:var(--muted); font-size:12.5px; margin-top:2px; }
.tl-tag-li { background:var(--brand-10); color:#000; border-color:#FFD2B8; }
.tl-li-flag { background:var(--brand-10); border:1px solid #FFD2B8; border-radius:8px; padding:8px 12px; font-size:13px; margin:8px 0; display:flex; flex-wrap:wrap; align-items:center; gap:4px; }
.tl-progress { background:var(--aqua-10); border:1px solid var(--aqua); border-radius:8px; padding:10px 14px; font-size:13.5px; color:var(--pitch); margin:10px 0; }
.tl-scan-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:8px; }
.tl-scan-item { display:flex; align-items:center; gap:9px; background:#fff; border:1px solid var(--line); border-radius:8px; padding:9px 12px; font-size:13.5px; cursor:pointer; }
.tl-scan-item-on { border-color:var(--brand); background:var(--brand-10); font-weight:600; }
.tl-findings { margin-bottom:10px; }

/* Misc */
.tl-empty { background:#fff; border:1px dashed var(--line); border-radius:10px; padding:26px; text-align:center; color:var(--muted); }
.tl-toast { position:fixed; bottom:22px; left:50%; transform:translateX(-50%); background:var(--ink); color:#fff; padding:11px 20px; border-radius:99px; font-size:13.5px; font-weight:600; box-shadow:0 6px 20px rgba(0,20,90,0.3); z-index:50; }
.tl-dlbar { position:fixed; bottom:64px; left:50%; transform:translateX(-50%); background:#fff; border:1px solid var(--line); color:var(--ink); padding:10px 16px; border-radius:10px; font-size:13px; box-shadow:0 6px 20px rgba(0,20,90,0.16); z-index:49; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
.tl-modal-wrap { position:fixed; inset:0; background:rgba(0,20,90,0.55); display:flex; align-items:center; justify-content:center; z-index:60; padding:20px; }
.tl-modal { background:#fff; border-radius:12px; max-width:680px; width:100%; padding:20px 22px; box-shadow:0 12px 44px rgba(0,12,56,0.35); }
.tl-modal-text { font-family:'DM Mono', monospace; font-size:12px; margin-top:10px; white-space:pre; }

@media (max-width: 760px) {
  .tl-app { flex-direction:column; }
  .tl-rail { width:100%; height:auto; position:static; flex-direction:row; flex-wrap:wrap; align-items:center; padding:14px; }
  .tl-brand { margin:0 12px 0 0; display:flex; align-items:center; gap:12px; }
  .tl-brand-logo { width:160px; padding:15px; }
  .tl-brand-name { margin:0; }
  .tl-rail-foot { display:none; }
  .tl-nav { border-left:none; border-bottom:3px solid transparent; padding:8px 10px; }
  .tl-nav-on { border-left:none; border-bottom:3px solid var(--brand); }
  .tl-main { padding:20px 16px 60px; }
  .tl-hero { padding:22px 20px; }
  .tl-hero .tl-h1 { font-size:30px; max-width:100%; }
  .tl-hero .tl-lede { max-width:100%; }
}
@media (prefers-reduced-motion: reduce) { .tl-app * { transition:none !important; } }
`;
