/* AstronomyHub curated concept explanations.
   Used by astro-ai.js to answer "why", "how", "what if", "difference" and
   similar explanatory questions directly, instead of returning a generic
   description of the topic. Plain data only: no dependencies. */
window.ASTRO_EXPLANATIONS = [
  {
    id: "bh-bend-light",
    q: "Why do black holes bend light?",
    type: "why",
    types: ["why", "how", "explain", "yesno", "what"],
    topics: ["black hole", "black holes", "gravity", "gravitational lensing", "spacetime"],
    aspects: ["bend", "bends", "bending", "bent", "light", "deflect", "deflects", "deflection", "lens", "lensing", "curve"],
    direct: "Black holes bend light because mass curves spacetime, and light simply follows the straightest possible path through that curved geometry.",
    detail: [
      "Einstein's general relativity describes gravity not as a pull, but as mass and energy warping spacetime. Near a black hole the curvature is extreme, so a light ray passing by is deflected from its original direction.",
      "When the alignment is right, the bent light forms a gravitational lens: we see distorted arcs, multiple images, or even Einstein rings of objects hidden behind the black hole.",
      "The light itself is not being pulled by a force in the usual sense, and its speed in empty space stays c. Free-falling observers always measure light moving at c locally; what changes is the path light takes through curved spacetime."
    ],
    simple: "Mass warps the space around it, and light always takes the straightest path through that warped space. A black hole warps space so strongly that light passing nearby gets bent onto a new path, like a marble rolling along a dip in a stretched sheet.",
    topicLabel: "Black hole",
    kind: "concept",
    link: "pages/black-holes.html",
    linkLabel: "Open black holes guide",
    suggestions: ["What happens if you fall into a black hole?", "Does time really slow down near a black hole?", "How are black holes formed?"]
  },
  {
    id: "bh-formation",
    q: "How are black holes formed?",
    type: "how",
    types: ["why", "how", "explain", "what", "definition"],
    topics: ["black hole", "black holes"],
    aspects: ["form", "formed", "forming", "formation", "born", "made", "created", "originate", "come from", "birth", "collapse", "formed from", "come into existence"],
    avoid: ["made of", "composed of", "consist of", "what is inside"],
    direct: "Most stellar-mass black holes form when the core of a very massive star collapses at the end of its life; supermassive black holes grow over billions of years by swallowing gas and merging with others.",
    detail: [
      "A star with roughly more than 20 times the Sun's mass runs through its fuel, so its core can no longer be held up by radiation pressure. Gravity wins, the core collapses in less than a second, and if the remnant is above roughly 2 to 3 solar masses (the neutron-star maximum mass, which depends on the unknown equation of state) no known force can stop it from becoming a black hole.",
      "Less massive massive stars tend to leave a neutron star instead, often through a supernova. Black holes can also form when two neutron stars merge and the combined mass exceeds that limit.",
      "Supermassive black holes, like Sagittarius A* at the Milky Way's centre, cannot come from a single star. They probably started as smaller 'seed' black holes and grew by accreting gas and merging with other black holes over billions of years. Intermediate-mass black holes are rare and still an active research area."
    ],
    simple: "A very heavy star burns through its fuel and its centre collapses under its own gravity. If the collapsed core is heavy enough, nothing can stop it shrinking into a black hole.",
    topicLabel: "Black hole",
    kind: "concept",
    link: "pages/black-holes.html",
    linkLabel: "Open black holes guide",
    suggestions: ["Can a neutron star become a black hole?", "Why do black holes bend light?", "What happens if you fall into a black hole?"]
  },
  {
    id: "bh-fall",
    q: "What happens if you fall into a black hole?",
    type: "what_if",
    types: ["what_if", "what", "can", "yesno", "explain"],
    topics: ["black hole", "black holes", "event horizon"],
    aspects: ["fall", "falls", "falling", "into a black hole", "inside a black hole", "enter", "cross", "crossing", "survive", "spaghettification", "tidal"],
    direct: "If you fell into a black hole, from your own point of view you would cross the event horizon in a finite amount of time and be pulled toward the centre; distant observers would see you slow down, redden and fade at the horizon.",
    detail: [
      "For a stellar-mass black hole, gravity changes strongly across your body, so you would be stretched and squeezed into a strand ('spaghettification') before reaching the horizon. For a supermassive black hole the horizon can be far larger than the Solar System, so tidal forces at the horizon can feel gentle.",
      "The event horizon is not a physical surface — it is the point of no return. Once inside, every possible path leads to the centre (the singularity in classical general relativity), and no signal can escape.",
      "To someone watching from far away, your clock appears to run slower as you approach the horizon (gravitational time dilation), and the light you emit becomes increasingly redshifted. You seem to freeze and fade, never quite crossing. You would not feel that slowdown yourself: your own clock always ticks normally."
    ],
    simple: "Your own experience would feel normal until gravity stretched you apart. But once you cross the event horizon, there is no way back out. Far-away viewers would see you appear to freeze and fade at the edge.",
    topicLabel: "Black hole",
    kind: "concept",
    link: "pages/black-holes.html",
    linkLabel: "Open black holes guide",
    suggestions: ["Does time really slow down near a black hole?", "Why do black holes bend light?", "How are black holes formed?"]
  },
  {
    id: "time-near-black-hole",
    q: "Does time really slow down near a black hole?",
    type: "can",
    types: ["can", "yesno", "why", "how", "explain", "what"],
    topics: ["black hole", "black holes", "time", "time dilation", "clock", "gravity"],
    aspects: ["slow", "slows", "slowing", "slower", "slow down", "slowed", "dilat", "dilation", "clock", "clocks", "tick", "ticks", "warp", "warped", "different", "time"],
    direct: "Yes, in a precise relative sense: compared with a clock far from the black hole, a clock deeper in its gravity ticks more slowly. But for you, your own watch always feels normal.",
    detail: [
      "This is gravitational time dilation. General relativity says clocks run slower deeper in a gravitational potential. The effect is tiny near Earth (satellite clocks need corrections), but becomes extreme near a black hole.",
      "If you hovered just outside the event horizon and sent one flash per second back to a distant spacecraft, the flashes would arrive farther and farther apart and increasingly redshifted. A distant observer watching you fall sees your clock approach a standstill at the horizon.",
      "Nothing unusual happens from your own viewpoint: you age and measure time normally. You would only notice the difference by comparing notes with someone far away afterwards — and from inside the horizon, no message can be sent out."
    ],
    simple: "Yes — compared to someone far away, clocks near a black hole run slower. But if you were there, your own clock would feel completely normal; you would only notice when comparing with the distant observer.",
    topicLabel: "Time dilation",
    kind: "concept",
    link: "pages/black-holes.html",
    linkLabel: "Open black holes guide",
    followUps: [
      { match: "other ways|speed|moving fast|special relativity|twins", answer: "Time dilation also happens with speed: the faster you move relative to someone else, the slower your clock appears to them (special relativity). Near a black hole both effects combine — being deep in the gravity well slows your clock relative to the outside, and orbital or falling speed adds the motion effect on top." },
      { match: "live|survive|get out|escape|fall in", answer: "You would not notice your own clock slowing, but falling in is a one-way trip. Outside the horizon you could still escape if you had enough thrust; once inside, every path leads to the centre. A distant observer would see your signals redshift and fade." }
    ],
    suggestions: ["What happens if you fall into a black hole?", "Why do black holes bend light?", "How do gravitational waves travel?"]
  },
  {
    id: "saturn-rings",
    q: "How are Saturn's rings formed?",
    type: "how",
    types: ["how", "why", "explain", "what", "definition"],
    topics: ["saturn"],
    aspects: ["ring", "rings", "formed", "form", "formation", "system", "particles", "ice", "age", "old", "disappear", "disappearing", "exist"],
    avoid: ["saturn made of", "is saturn made", "saturn composed", "how many rings", "number of rings"],
    direct: "Saturn's rings are probably the shredded remains of a moon or an icy body that strayed too close to Saturn, and they persist because their particles orbit inside the Roche limit, where tides prevent them from clumping back into a moon.",
    detail: [
      "The rings are about 99% water ice with a little rocky dust. They span roughly 280,000 km across, yet are mostly only about 10 metres to a kilometre thick.",
      "A leading picture is that a moon-sized icy body — or several — was torn apart by Saturn's tides or shattered by an impact. That requires the rings to be relatively young, perhaps only 100 to 400 million years old, though some models allow an older origin. Their exact age is still debated.",
      "The particles do not merge because they sit inside Saturn's Roche limit, where tidal forces overcome their mutual gravity. Moons act as 'shepherds' and orbital resonances clear gaps such as the Cassini Division. The rings are not permanent: 'ring rain' and material spiralling onto Saturn may remove them within a few hundred million years."
    ],
    simple: "A small icy moon probably got pulled apart or smashed up near Saturn. Its pieces spread into a flat disk and keep orbiting because Saturn's gravity stops them from sticking back together. The rings are mostly chunks of water ice.",
    topicLabel: "Saturn",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    followUps: [
      { match: "how long|last|disappear|gone|vanish|future", answer: "The rings are slowly disappearing. NASA's Cassini mission measured material from the inner rings falling onto Saturn ('ring rain') plus ice grains being dragged in by Saturn's magnetic field. At the current rate, the rings could be gone in roughly 100 to 300 million years — very brief compared with Saturn's 4.5-billion-year age." },
      { match: "galileo|discover|first see|telescope|who", answer: "Galileo Galilei first saw the rings through a telescope in 1610, though he could not resolve them and described Saturn as having 'ears' or being 'triple-bodied'. Christiaan Huygens correctly identified a thin flat ring in 1655, and Giovanni Cassini later spotted the gap now named after him." }
    ],
    suggestions: ["Why does Saturn have rings?", "Compare Jupiter and Saturn.", "How many moons does Saturn have?"]
  },
  {
    id: "sun-disappear",
    q: "What happens if the Sun suddenly disappears?",
    type: "what_if",
    types: ["what_if", "what", "explain", "yesno", "can"],
    topics: ["sun", "solar system"],
    aspects: ["disappear", "disappears", "disappeared", "disappearing", "vanish", "vanishes", "gone", "removed", "suddenly disappear", "no sun", "without the sun"],
    direct: "If the Sun vanished, we would not notice for 8 minutes 20 seconds. Then Earth would stop following its orbit and fly off in a straight line through interstellar space — while sunlight faded over those same 8 minutes and the planet slowly froze.",
    detail: [
      "Both light and changes in gravity travel at the speed of light. In general relativity, the Sun's gravity travels from the Sun's vicinity at c, so for about 8 minutes 20 seconds Earth would continue orbiting as if nothing happened.",
      "After that, there would be nothing holding Earth in orbit, so it would coast along the tangent to its path, unbound from where the Sun was. The Moon would stay bound to Earth and travel with it; the other planets would likewise leave the Solar System.",
      "Sunlight would already be in transit, so the sky would still be lit for the last 8 minutes, then go dark. Earth's surface would cool below freezing within days to weeks; oceans would freeze over within months to years, though internal heat and residual geothermal energy would keep the deep interior warm longer. This is a thought experiment: a star cannot simply disappear, and the Sun has about 5 billion years of normal life left."
    ],
    simple: "Gravity travels at the speed of light, so for 8 minutes everything would look normal. Then Earth would fly off in a straight line, the sky would go dark, and the planet would slowly freeze.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    followUps: [
      { match: "moon|does the moon|what about the moon", answer: "The Moon would stay with Earth. It is bound to Earth's gravity far more strongly than the Sun pulls on it, so the Earth-Moon pair would travel together into interstellar space as a bound system, while both coast away from the other planets." },
      { match: "how long.*dark|light|see|notice|8 minutes|eight minutes", answer: "About 8 minutes 20 seconds. That is how long sunlight takes to cross 1 astronomical unit (149.6 million km). Because changes in gravity also propagate at the speed of light, Earth would keep orbiting normally until then, and the sky would still be bright." }
    ],
    suggestions: ["What will happen when the Sun dies?", "What if Earth stopped rotating?", "Why does the Sun shine?"]
  },
  {
    id: "sun-fate",
    q: "What will happen when the Sun dies?",
    type: "can",
    types: ["can", "yesno", "what", "explain", "why"],
    topics: ["sun", "solar"],
    aspects: ["explode", "explodes", "explosion", "supernova", "die", "dies", "death", "end", "ends", "red giant", "future", "fate", "white dwarf", "run out", "exhaust", "last", "5 billion", "five billion"],
    direct: "The Sun will not explode as a supernova. In about 5 billion years it will swell into a red giant, blow off its outer layers as a planetary nebula, and end up as a cooling white dwarf.",
    detail: [
      "A supernova needs a star roughly eight or more times the Sun's mass. The Sun is too light, so its carbon-oxygen core will never ignite further fusion.",
      "When the Sun runs out of hydrogen in its core, the core contracts and heats while the outer layers expand enormously. It becomes a red giant, bright enough to scorch Earth's surface (and models suggest the outer atmosphere will reach at least Earth's orbit, though Earth's fate is uncertain).",
      "Later, helium fusion in the core becomes unstable, the Sun pulsates and sheds its outer layers into a glowing planetary nebula. What remains is the naked core: a white dwarf about the size of Earth, gradually cooling and fading over many billions of years."
    ],
    simple: "The Sun is not heavy enough to explode. One day it will puff up into a huge red star, gently blow off its outer layers, and leave behind a small, hot, cooling core called a white dwarf.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    followUps: [
      { match: "earth|survive|destroy|burn|swallow|what happens to earth", answer: "Earth's fate is uncertain. As a red giant the Sun will be thousands of times brighter, boiling away the oceans and sterilising the surface. Whether Earth is swallowed depends on how much mass the Sun loses and how far Earth's orbit expands in response — current models put the planet right on the edge, but either way it will be far too hot for life long before then." }
    ],
    suggestions: ["What happens if the Sun suddenly disappears?", "Why does the Sun shine?", "How do stars form?"]
  },
  {
    id: "venus-hotter",
    q: "Why is Venus hotter than Mercury?",
    type: "why",
    types: ["why", "explain", "how"],
    entities: ["venus", "mercury"],
    aspects: [],
    direct: "Venus is hotter than Mercury mainly because of a runaway greenhouse effect: its thick carbon-dioxide atmosphere traps heat, while Mercury has almost no atmosphere and loses its heat to space at night.",
    detail: [
      "Venus orbits at about 0.72 AU from the Sun and Mercury at about 0.39 AU, so Mercury receives roughly six times more sunlight per square metre. Yet Mercury has virtually no atmosphere, so its surface swings from about 430 °C in daylight to around −180 °C at night.",
      "Venus's atmosphere is about 96.5% carbon dioxide, with a surface pressure about 92 times Earth's. Sunlight passes through and warms the surface; the surface radiates infrared, which CO₂ and clouds absorb, so the heat is trapped.",
      "That greenhouse raises Venus's average surface temperature to about 465 °C (737 K), hotter than Mercury even at its hottest and hot enough to melt lead. Sulfuric-acid clouds also reflect about 75% of incoming sunlight, proving the heat comes from trapped radiation rather than direct sunshine."
    ],
    simple: "Mercury is closer to the Sun, but it has almost no air to hold heat, so its nights are freezing. Venus has a super-thick blanket of carbon-dioxide gas that traps the Sun's heat like a greenhouse, so it stays hotter all the time.",
    topicLabel: "Venus",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    followUps: [
      { match: "mercury|closest|distance|orbit", answer: "Mercury is about 57.9 million km from the Sun on average and Venus about 108 million km. Mercury gets roughly 6.5 times more solar energy per square metre. If Mercury had Venus's atmosphere it would be even hotter; without an atmosphere it cannot keep the heat." },
      { match: "runaway|greenhouse|why so hot|hotter in future|ocean|water", answer: "The 'runaway' label means the greenhouse became so strong that any early oceans on Venus boiled away. Water vapour is itself a greenhouse gas, so more evaporation meant more warming until the oceans were gone and the climate settled into its present furnace-like state. Venus may once have been habitable, but that is still debated." }
    ],
    suggestions: ["What is the greenhouse effect?", "Tell me about Venus", "Why is Mars red?"]
  },
  {
    id: "exoplanet-discovery",
    q: "How do scientists discover exoplanets?",
    type: "how",
    types: ["how", "why", "explain", "what"],
    topics: ["exoplanet", "exoplanets", "extrasolar planet", "extrasolar planets", "planet outside"],
    aspects: ["discover", "discovered", "discovery", "detect", "detected", "detection", "find", "found", "search", "methods", "method", "transit", "radial velocity", "wobble", "microlensing", "direct imaging"],
    direct: "Astronomers find exoplanets mostly by looking for the tiny effects a planet has on its star: a transit (a dip in starlight), a radial-velocity wobble, or gravitational microlensing — plus direct imaging of young, wide-orbit planets.",
    detail: [
      "**Transit method:** When a planet's orbit is edge-on to us, it crosses the star's face and blocks a small fraction of the starlight — for Earth around the Sun, about 84 parts per million. Repeated dips reveal the orbital period, and the amount of dimming gives the planet's size. Kepler and TESS found thousands this way.",
      "**Radial velocity:** A planet and star orbit their common centre of mass, so the star wobbles. Spectrographs measure the periodic Doppler shift in the star's spectrum; the size of the wobble gives a minimum mass for the planet. HARPS and ESPRESSO are leading instruments for this.",
      "**Gravitational microlensing:** A foreground star with a planet briefly magnifies and bends the light of a more distant star; the planet's presence shows up as a short anomaly in the light curve. This method can detect planets very far away, even free-floating ones.",
      "**Other methods:** Direct imaging catches the glow of young, massive planets far from their stars; astrometry measures tiny shifts in a star's position on the sky (Gaia); and transit-timing variations reveal planets by their gravitational pull on each other. Most candidates are confirmed by follow-up observations."
    ],
    simple: "They watch stars very carefully. If a star dims on a regular schedule, a planet may be passing in front of it. If the star wobbles back and forth, a planet may be tugging on it. Astronomers also find planets when a star's gravity acts like a magnifying glass.",
    topicLabel: "Exoplanet",
    kind: "exoplanet",
    link: "pages/exoplanets.html",
    linkLabel: "Open exoplanet catalog",
    followUps: [
      { match: "transit method|how does transit|transit work", answer: "In the transit method a telescope watches a star's brightness over time. When a planet passes in front of the star, it blocks a tiny fraction of the light, so the star dims slightly and then brightens again. The depth of the dip tells us the planet's radius; the time between dips tells us its orbital period. Space telescopes like Kepler and TESS stare at thousands of stars at once to catch these dips." },
      { match: "how many|number|found so far|total", answer: "More than 6,000 exoplanets have been confirmed, and several thousand more candidates are waiting for confirmation. This site's catalog currently lists 6,476. The count keeps rising, and most confirmed planets were found by the transit and radial-velocity methods." }
    ],
    suggestions: ["What is a hot Jupiter?", "How do telescopes work?", "Is there life on other planets?"]
  },
  {
    id: "neutron-star-to-bh",
    q: "Can a neutron star become a black hole?",
    type: "can",
    types: ["can", "yesno", "what_if", "why", "how", "explain"],
    topics: ["neutron star", "neutron stars"],
    aspects: ["become", "becomes", "turn into", "collapse", "black hole", "maximum mass", "limit", "too heavy", "exceed", "merge", "accrete"],
    direct: "Yes, in principle. A neutron star is already a collapsed stellar core; if it gains enough mass to push past the maximum mass allowed by nuclear physics (roughly 2 to 3 solar masses), it cannot hold itself up and collapses into a black hole.",
    detail: [
      "A neutron star is supported against gravity by neutron degeneracy pressure plus strong nuclear repulsion. There is a maximum mass, called the Tolman–Oppenheimer–Volkoff (TOV) limit, which is not known exactly — it depends on the equation of state of ultra-dense matter. Observations and theory put it around 2.2 to 2.5 solar masses.",
      "The usual route is accretion: a neutron star in a close binary pulls gas off its companion and spins faster as it gains mass. Alternatively, two neutron stars can merge, as in the 2017 event GW170817. If the merged remnant is above the limit, it collapses promptly or shortly afterwards.",
      "A neutron star that starts with only a little 'headroom' below the limit can therefore collapse into a black hole. One that is too massive could instead form a quark star or another exotic state if such states exist, but no confirmed example is known."
    ],
    simple: "Yes. A neutron star is held up by pressure from its ultra-dense nuclear particles. If it steals enough matter from a companion star — or merges with another neutron star — gravity can beat that pressure and it collapses into a black hole.",
    topicLabel: "Neutron star",
    kind: "concept",
    link: "pages/neutron-stars.html",
    linkLabel: "Open neutron stars guide",
    followUps: [
      { match: "how.*neutron star.*form|how are neutron stars formed|form", answer: "A neutron star forms when the core of a massive star (roughly 8 to 25 solar masses) runs out of fuel and collapses during a core-collapse supernova. Electrons and protons are crushed together into neutrons, leaving an object about 20 km across but more massive than the Sun. If the collapsing core is heavier than the maximum neutron-star mass, it becomes a black hole instead." },
      { match: "how big|how heavy|mass|size|density|heavy", answer: "A typical neutron star packs about 1.4 solar masses into a ball roughly 20 km across — city-sized. A teaspoon of its material would weigh around a billion tonnes. Its density is comparable to an atomic nucleus, and the maximum possible mass is roughly 2 to 3 solar masses." }
    ],
    suggestions: ["How are black holes formed?", "What is a pulsar?", "How do gravitational waves travel?"]
  },
  {
    id: "moon-phases",
    q: "Why does the Moon have phases?",
    type: "why",
    types: ["why", "how", "explain", "yesno", "what"],
    topics: ["moon", "lunar"],
    aspects: ["phase", "phases", "lunar phase", "crescent", "full moon", "new moon", "gibbous", "quarter moon", "half moon", "shape", "shape change"],
    direct: "The Moon has phases because it orbits Earth and we see its sunlit half from a changing angle. Half of the Moon is always lit by the Sun; the phase we see is just how much of that lit half faces Earth.",
    detail: [
      "The Moon is a sphere lit from one side by the Sun. At new moon it sits between Earth and the Sun, so its lit side faces away from us and we see the dark side. At full moon Earth is between the Sun and the Moon, so we see the fully lit face.",
      "As the Moon moves around Earth, the angle between the Sun, Moon and Earth changes. The visible lit fraction grows from new to first quarter to full (waxing) and then shrinks back through third quarter to new (waning).",
      "A full cycle of phases (new moon to new moon) takes about 29.5 days — a synodic month. That is longer than the Moon's 27.3-day orbit around Earth because Earth is also moving around the Sun, so the Moon has to travel a little farther to line up with the Sun again. Phases are not caused by Earth's shadow; that only happens during a lunar eclipse."
    ],
    simple: "The Sun always lights half of the Moon. As the Moon goes around Earth, we see different amounts of that lit half — sometimes none (new moon), sometimes all (full moon), and different slivers in between. Earth's shadow has nothing to do with it.",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    followUps: [
      { match: "month|how long|29|27|orbit|cycle", answer: "One full cycle from new moon to new moon takes about 29.5 days (a synodic month). The Moon actually completes one orbit around Earth in 27.3 days (a sidereal month), but because Earth moves along its orbit around the Sun during that time, the Moon needs about two extra days to reach the same alignment with the Sun again." },
      { match: "other planets|other moons|happen with|also|mars|jupiter", answer: "Yes — any moon or planet in the Solar System shows phases when viewed from elsewhere. From Mars, for example, both Earth and the Moon show phases. From Earth we can't see phases of the outer planets, but we do see phases of the inner planets Mercury and Venus through a telescope, and they follow the same geometry." },
      { match: "eclipse|shadow|red|blood moon|why isn't", answer: "Earth's shadow does not cause the normal phases. During a lunar eclipse, the full Moon moves into Earth's shadow, which only happens when the Sun, Earth and Moon line up almost exactly — that's why eclipses don't occur every month. Earth's atmosphere bends red sunlight into the shadow, giving a total lunar eclipse its copper 'blood moon' colour." }
    ],
    suggestions: ["Why does the Moon always show the same side to Earth?", "What causes tides?", "What if Earth had two moons?"]
  },
  {
    id: "earth-stop-rotating",
    q: "What would happen if Earth stopped rotating?",
    type: "what_if",
    types: ["what_if", "can", "what", "explain", "yesno"],
    topics: ["earth", "planet earth"],
    aspects: ["stop", "stops", "stopped", "stopping", "rotat", "rotation", "rotating", "spin", "spinning", "spins", "stand still"],
    avoid: ["two moons", "second moon", "no moon", "without the moon"],
    direct: "If Earth stopped rotating suddenly, everything loose — air, oceans, and even rock to some extent — would keep moving east at up to about 1,670 km/h at the equator, causing catastrophic winds and flooding. If the spin wound down slowly, the main effects would be a much longer day and wildly extreme temperatures.",
    detail: [
      "At the equator Earth's surface moves east at about 465 m/s (1,670 km/h). A sudden stop would turn the atmosphere into a supersonic eastward gale and send oceans surging across the continents. The crust would also be shaken by the abrupt change in angular momentum.",
      "If instead the planet slowed gradually over months or years, the atmosphere and oceans would adjust. But one full rotation currently takes 24 hours; with no spin at all, a solar day would last a whole year, so one side of Earth would face the Sun for about six months of scorching daylight and the other for six months of freezing night.",
      "Earth would also lose its equatorial bulge and become slightly more spherical, shifting sea level and possibly triggering volcanism and earthquakes. A tiny remaining spin is not stable over geological time, but an exactly non-rotating Earth is an artificial scenario. The Moon's tides would still act on the oceans, though their pattern would change as Earth turned to face the Sun over a year."
    ],
    simple: "Everything on the surface is moving east very fast because Earth spins. If it stopped suddenly, air and water would keep going — gigantic winds and waves. If it slowed gently, days would stretch to months, with scorching light on one side and freezing dark on the other.",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    followUps: [
      { match: "slowly|gradually|over time|slow down", answer: "A gradual slowdown would avoid the supersonic winds, but the length of a day would keep growing. As the day stretched toward months, the day-night temperature contrast would become extreme: oceans might evaporate and freeze onto the night side, and weather patterns would be driven by a huge seasonal cycle instead of daily heating. Earth's shape and sea level would also adjust to the loss of centrifugal flattening." },
      { match: "atmosphere|wind|ocean|water|people|us|survive", answer: "The atmosphere and oceans are not glued to the ground — they only feel friction from it. In a sudden stop, air would blast east at up to 1,670 km/h at the equator and water would pile up on eastern coastlines. Nothing on land would survive the first minutes. In a slow stop, people would survive the transition, but the climate would eventually become extreme." }
    ],
    suggestions: ["What if Earth had two moons?", "Why do we have seasons?", "What causes tides?"]
  },
  {
    id: "galaxy-vs-nebula",
    q: "What is the difference between a galaxy and a nebula?",
    type: "difference",
    types: ["difference", "explain", "yesno", "what"],
    entities: ["galaxy", "nebula", "nebulae"],
    aspects: [],
    direct: "A galaxy is a huge gravitationally bound system of billions of stars, gas, dust and dark matter, like the Milky Way. A nebula is a cloud of gas and dust inside a galaxy, where stars can form or die — many nebulae are star-forming regions or debris from dying stars.",
    detail: [
      "**Size:** Galaxies span tens of thousands to hundreds of thousands of light-years; a typical nebula is a few light-years to a few hundred light-years across.",
      "**Contents:** A galaxy contains stars, star clusters, gas, dust, planets, black holes and dark matter, all bound by gravity. A nebula is made of gas (mostly hydrogen) and dust; it is not a collection of stars, though it can contain a few young stars.",
      "**Location and types:** Nebulae live inside galaxies — the Milky Way has many, such as the Orion Nebula. Galaxies are classified by shape (spiral, elliptical, irregular), while nebulae are classified by how they shine or absorb light: emission, reflection, dark, planetary nebulae and supernova remnants.",
      "Early telescopes could not resolve individual stars in galaxies, so objects like Andromeda were called 'nebulae'. In the 1920s Edwin Hubble showed that Andromeda and similar 'spiral nebulae' are separate galaxies far beyond the Milky Way."
    ],
    simple: "A galaxy is a giant family of billions of stars held together by gravity. A nebula is just a cloud of gas and dust inside a galaxy — the material from which stars are born or the leftovers of stars that died. A nebula is much smaller than a galaxy.",
    topicLabel: "Galaxy",
    kind: "concept",
    link: "pages/galaxies.html",
    linkLabel: "Open galaxies guide",
    followUps: [
      { match: "andromeda|spiral nebula|used to be|history|hubble", answer: "Before the 1920s many fuzzy patches in the sky, including the Andromeda 'nebula', were assumed to be clouds of gas inside the Milky Way. In 1923–1924 Edwin Hubble found Cepheid variable stars in Andromeda and used them to show it lies far beyond the Milky Way — proving it is a separate galaxy. That is why old books sometimes call spiral galaxies 'spiral nebulae'." },
      { match: "how many|number of galaxies|how many nebulae|biggest|largest", answer: "The observable universe contains on the order of hundreds of billions to maybe trillions of galaxies. The largest galaxies are giant ellipticals hundreds of thousands of light-years across. Nebulae are counted per galaxy: this site's catalog already lists 779 named nebulae, and the Milky Way contains thousands." }
    ],
    suggestions: ["What is a nebula?", "What is a galaxy?", "How do stars form?"]
  },
  {
    id: "nebula-definition",
    q: "What is a nebula?",
    type: "definition",
    types: ["what", "definition", "explain"],
    topics: ["nebula", "nebulae"],
    aspects: [],
    direct: "A nebula is an interstellar cloud of gas and dust — mostly hydrogen, with some helium and heavier elements — that glows, reflects starlight, or absorbs light. Nebulae are where stars are born, and some are the shed layers or debris of dying stars.",
    detail: [
      "**Emission nebulae** are heated by nearby young stars and glow in their own light, often pink or red from hydrogen (for example the Orion Nebula). **Reflection nebulae** scatter blue starlight from nearby stars. **Dark nebulae** are dense dust clouds that block background light, like the Horsehead Nebula.",
      "**Planetary nebulae** (for example the Ring Nebula, M57) are glowing shells thrown off by dying Sun-like stars; the name is a historical mistake because some looked like planetary disks. **Supernova remnants**, like the Crab Nebula, are expanding debris from exploded stars.",
      "A nebula is not a galaxy: it is a cloud inside a galaxy. A teaspoon of typical nebula gas would be a near-vacuum by earthly standards — nebulae are huge but extremely diffuse."
    ],
    simple: "A nebula is a giant cloud of gas and dust in space. Some glow because nearby stars light them up, some reflect starlight, and dark ones block light behind them. Stars are born inside many nebulae.",
    topicLabel: "Nebula",
    kind: "concept",
    link: "pages/nebulae.html",
    linkLabel: "Open nebula catalog",
    suggestions: ["What is the difference between a galaxy and a nebula?", "How do stars form?", "What is a supernova?"]
  },
  {
    id: "gw-travel",
    q: "How do gravitational waves travel?",
    type: "how",
    types: ["how", "why", "explain", "yesno", "what"],
    topics: ["gravitational wave", "gravitational waves", "gravity wave", "gravity waves", "gravitational radiation", "ligo"],
    aspects: ["travel", "travels", "traveling", "travelling", "speed", "fast", "propagate", "propagates", "move", "moves", "through space", "stretch", "stretches", "reach", "arrive", "detect", "detected", "ligo", "direction"],
    direct: "Gravitational waves are ripples in spacetime that travel at the speed of light. They pass through space rather than through a medium, stretching an object one way while squeezing it at right angles, and their amplitude falls off with distance.",
    detail: [
      "They are produced by accelerating masses whose shape changes non-symmetrically — for example two black holes or neutron stars spiralling together, a spinning neutron star with a bump, or a supernova. A perfectly spherical pulsation produces no waves.",
      "In general relativity the waves are distortions of the geometry of spacetime itself, so they need no medium. They travel at c, the same speed as light and gravitational influence. A passing wave has two polarizations and acts transversely: lengths stretch in one direction and shrink in the perpendicular direction while the volume stays about the same.",
      "The effect is absurdly small. The first direct detection, GW150914 from merging black holes, stretched LIGO's 4-km arms by about a thousandth of the diameter of a proton. Waves lose strength as they spread out, so distant events need more sensitive detectors, such as LIGO, Virgo, KAGRA and the planned LISA space mission."
    ],
    simple: "Gravitational waves are wrinkles in space itself, made when heavy objects like black holes speed up or collide. They travel at light speed, and when one passes, space gets squeezed in one direction and stretched in the other by a tiny amount.",
    topicLabel: "Gravitational wave",
    kind: "concept",
    link: "pages/gravitational-waves.html",
    linkLabel: "Open gravitational waves guide",
    followUps: [
      { match: "how fast|speed|light speed|speed of light", answer: "Gravitational waves travel at the speed of light, c — about 299,792 km/s in vacuum. The first direct detection (GW150914) and the neutron-star merger GW170817 confirmed this to remarkable precision: the gravitational-wave signal and the light from the same event arrived essentially together after travelling for over 100 million years." },
      { match: "through what|medium|ether|space|vacuum", answer: "They need no medium. Gravitational waves are oscillations of spacetime geometry itself, so they travel through vacuum. Unlike sound, which is a pressure wave in a material, a gravitational wave stretches and squeezes distances between freely falling objects as it passes." },
      { match: "who discovered|first|detected|ligo|2015", answer: "The first direct detection was made by LIGO on 14 September 2015 (announced February 2016) and named GW150914. It came from two black holes of about 36 and 29 solar masses merging about 1.3 billion light-years away. Indirect evidence had come earlier from the Hulse–Taylor binary pulsar, whose orbit was shrinking exactly as gravitational-wave emission predicts." }
    ],
    suggestions: ["How are black holes formed?", "What is a neutron star?", "Does time really slow down near a black hole?"]
  },
  {
    id: "dark-matter-simple",
    q: "Explain dark matter in simple language.",
    type: "explain",
    types: ["explain", "what", "definition", "why"],
    topics: ["dark matter"],
    aspects: [],
    direct: "Dark matter is invisible material that we cannot see directly, but whose gravity holds galaxies and galaxy clusters together and shapes the structure of the universe. It is not ordinary matter that is merely dim — whatever it is, it does not appear to absorb, emit or reflect light.",
    detail: [
      "Think of it as an invisible scaffold: galaxies rotate far too fast for the gravity of their visible stars and gas alone, so something extra must be supplying the pull.",
      "The evidence comes from several independent directions: galaxy rotation curves (Vera Rubin and others), the motions of galaxies in clusters (Fritz Zwicky in 1933), gravitational lensing by clusters, the pattern of temperature ripples in the cosmic microwave background, and the way galaxies form in computer simulations.",
      "Measurements of the cosmic microwave background and expansion history suggest about 27% of the universe's energy content is dark matter, roughly 5% is ordinary matter (atoms), and about 68% is dark energy. Dark matter's true nature is still unknown: candidates include weakly interacting particles (WIMPs), axions, sterile neutrinos, and primordial black holes."
    ],
    simple: "Dark matter is stuff we cannot see, but its gravity pulls on stars and galaxies. Without it, galaxies would spin apart and wouldn't have formed the way they did. We don't yet know what it is made of.",
    topicLabel: "Dark matter",
    kind: "concept",
    link: "pages/dark-matter.html",
    linkLabel: "Open dark matter guide",
    followUps: [
      { match: "what is it made of|made of|what is dark matter made of|particle|wimp|axion|candidate", answer: "Nobody knows yet. Dark matter cannot be made of ordinary atoms in ordinary forms — that option is ruled out by Big Bang nucleosynthesis and the cosmic microwave background. Leading candidates are new particles that interact only weakly (or not at all) with light: WIMPs, axions, sterile neutrinos, or hidden-sector particles. Primordial black holes are another possibility. Experiments underground, in space and at colliders keep searching." },
      { match: "how do we know|evidence|prove|exists|discovered|exist", answer: "Several lines of evidence agree: spiral galaxies rotate too fast in their outer parts (rotation curves stay flat instead of falling off); galaxies in clusters move too quickly to stay bound; clusters bend light more than their visible mass can explain (gravitational lensing); the cosmic microwave background's ripples match a universe with cold dark matter; and simulations need it to grow galaxies. Vera Rubin's rotation-curve work in the 1970s made the case widely convincing." },
      { match: "dark energy|difference", answer: "Dark matter pulls things together through gravity and makes up about 27% of the cosmic energy budget. Dark energy is different: it is the name for whatever makes the expansion of the universe speed up, and it makes up about 68%. Dark matter clumps around galaxies; dark energy appears smooth and fills all of space." }
    ],
    suggestions: ["How do we know dark matter exists?", "What is dark energy?", "What is the difference between a galaxy and a nebula?"]
  },
  {
    id: "dark-matter-evidence",
    q: "How do we know dark matter exists?",
    type: "how",
    types: ["how", "why", "explain"],
    topics: ["dark matter"],
    aspects: ["know", "evidence", "prove", "proves", "exists", "exist", "detect", "detected", "discovered", "discover", "observe", "found", "mystery", "know it"],
    direct: "We infer dark matter from its gravity: galaxies rotate too fast for their visible mass, galaxies in clusters move and bend light too strongly, and the cosmic microwave background and galaxy formation models all require far more mass than we can see.",
    detail: [
      "**Galaxy rotation curves:** Stars and gas in spiral galaxies orbit nearly flat with radius; the outer parts move far faster than Newtonian gravity from visible matter predicts. Vera Rubin and Kent Ford's measurements in the 1970s helped establish this.",
      "**Galaxy clusters:** Fritz Zwicky noticed in 1933 that galaxies in the Coma Cluster move too fast to remain bound unless there is much more mass than the light shows ('missing mass'). Cluster collisions like the Bullet Cluster show the lensing mass separated from the hot gas, pointing to collisionless dark matter.",
      "**Gravitational lensing:** Clusters bend background light more strongly than visible matter alone can explain, letting astronomers map the unseen mass.",
      "**Cosmology:** The cosmic microwave background's acoustic peaks and the observed large-scale structure only match simulations when cold dark matter is included. About 27% of the universe's energy content is dark matter — far more than the roughly 5% of ordinary matter."
    ],
    simple: "Stars at the edges of galaxies move so fast that the galaxy should fly apart — unless there is extra invisible gravity holding it together. We see the same missing gravity in clusters and in the pattern of the early universe. We call that invisible stuff dark matter.",
    topicLabel: "Dark matter",
    kind: "concept",
    link: "pages/dark-matter.html",
    linkLabel: "Open dark matter guide",
    suggestions: ["Explain dark matter in simple language.", "What is dark energy?", "Why do galaxies rotate?"]
  },
  {
    id: "stars-twinkle",
    q: "Why do stars twinkle?",
    type: "why",
    types: ["why", "how", "explain"],
    topics: ["star", "stars", "starlight"],
    aspects: ["twinkle", "twinkles", "twinkling", "shimmer", "flicker", "scintillation", "scintillate"],
    direct: "Stars twinkle because their light passes through turbulent layers of Earth's atmosphere, which bend the light slightly differently from moment to moment. Planets, by contrast, look steadier because they appear as small disks rather than single points.",
    detail: [
      "A star is so far away that it appears as an unresolved point of light. As its beam passes through moving pockets of air of different temperature and density, refraction makes the beam wander, brighten and dim, and even split into colours — astronomers call this atmospheric scintillation.",
      "Planets reflect sunlight from a tiny but resolvable disk. The distortions from many points on that disk average out, so planets shine with a steadier light; only when a planet is very low on the horizon can it twinkle noticeably.",
      "The effect is strongest near the horizon, because we look through a much thicker slice of atmosphere. It is also why large observatories sit on high mountains and why space telescopes such as Hubble and JWST see perfectly steady stars."
    ],
    simple: "Stars look like tiny points, and moving air in Earth's atmosphere jiggles that point of light, making it flicker. Planets show a tiny disk, so the jiggling averages out and they shine steadily.",
    topicLabel: "Atmospheric scintillation",
    kind: "concept",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    followUps: [
      { match: "planets|why don't planets|steady|mars|jupiter|venus", answer: "Planets don't twinkle much because they are not point sources. Even through a telescope they are small disks made of many points of light; atmospheric turbulence blurs each point slightly, and the average stays fairly steady. Stars are so far away that they remain single points, so they twinkle." },
      { match: "space|telescope|astronaut|moon|mars", answer: "In space there is no atmosphere to jiggle the light, so stars shine steadily for astronauts and space telescopes like Hubble and JWST. That is also why space telescopes can resolve faint or closely spaced objects that ground-based telescopes struggle with." }
    ],
    suggestions: ["How do telescopes work?", "Why is space dark?", "How do stars form?"]
  },
  {
    id: "earth-two-moons",
    q: "What if Earth had two moons?",
    type: "what_if",
    types: ["what_if", "can", "what", "explain"],
    topics: ["earth", "planet earth"],
    aspects: ["two moons", "two natural satellites", "second moon", "another moon", "extra moon", "double moon", "had two moons", "had a second moon"],
    direct: "If Earth had a second natural moon in a stable orbit, the most obvious effects would be stronger, more complex tides and brighter nights. Where such a moon could survive depends on its orbit: too close and tides would drive it into Earth, break it into a ring, or unsettle the existing Moon.",
    detail: [
      "**Possibility:** Most planetary systems have one large moon per planet at most in our Solar System, so a two-moon Earth is not impossible in principle. The second moon would need to stay far enough from the Moon (well beyond the Moon's Hill sphere, which extends roughly 60,000 km) to avoid chaotic gravitational nudges, and avoid the Moon's orbital path.",
      "**Tides:** The Moon raises tides about twice as strong as the Sun's. A second moon of similar mass would add its own tides; two moons aligned would give much larger 'spring' tides, while perpendicular moons could partly cancel each other. The timing and height of tides would become far more complicated for coastal life.",
      "**Long-term stability:** A close second moon inside about 5.8 Earth radii (the synchronous radius) would spiral inward, eventually crashing into Earth or breaking up into a ring inside the Roche limit (~2.4 Earth radii). Outer moons beyond that radius would drift outward like our Moon. The Sun's and Moon's perturbations and resonances could also destabilise some orbits over millions to billions of years.",
      "**Sky and culture:** A second moon would be a spectacular sight — bright enough to cast shadows if it were large — and would make a visible guide for calendars and navigation. It might also alter Earth's axial tilt stability slightly, depending on its mass and orbit."
    ],
    simple: "Two moons would mean complicated tides: sometimes much bigger tides when both line up, sometimes weaker ones. The second moon would have to orbit far enough away to stay stable. If it was too close, it would crash into Earth or turn into a ring.",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What if Earth had no Moon?", "What causes tides?", "Why does the Moon always show the same side to Earth?"]
  },
  {
    id: "jupiter-vs-saturn",
    q: "Compare Jupiter and Saturn.",
    type: "difference",
    types: ["difference", "explain", "yesno", "what"],
    entities: ["jupiter", "saturn"],
    aspects: [],
    direct: "Jupiter is the larger, more massive and denser of the two gas giants, with stronger gravity, a shorter year and more famous storms. Saturn is slightly smaller and much less dense, has a shorter day, far brighter rings and more confirmed moons.",
    detail: [
      "**Size and mass:** Jupiter's diameter is about 142,984 km versus Saturn's 120,536 km. Jupiter is about 318 Earth masses; Saturn about 95. Jupiter is denser than water, Saturn less dense than water.",
      "**Gravity and day:** Surface gravity is about 24.8 m/s² at Jupiter's cloud tops versus 10.4 m/s² at Saturn's. Jupiter spins once in 9 h 56 min, Saturn in about 10 h 33 min, which helps make Saturn the most oblate (flattened) planet.",
      "**Orbit:** Jupiter orbits the Sun in 11.86 years at about 5.2 AU; Saturn takes 29.46 years at about 9.6 AU.",
      "**Weather and features:** Jupiter has the Great Red Spot, a giant storm wider than Earth that has raged for centuries, and powerful belts and zones. Saturn has subtler banding, a hexagonal jet stream at its north pole, and the Solar System's most spectacular ring system, mostly water ice.",
      "**Moons:** As of 2025 Saturn leads with 274 confirmed moons (including Titan and Enceladus), while Jupiter has 95 (including the four Galilean moons Io, Europa, Ganymede and Callisto). Counts keep rising as small moons are confirmed."
    ],
    simple: "Jupiter is the biggest and heaviest planet — about 11 times wider than Earth — with a shorter year and a giant storm. Saturn is a bit smaller and lighter, has gorgeous icy rings, and has more moons.",
    topicLabel: "Jupiter and Saturn",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    followUps: [
      { match: "rings|why does saturn have rings|ring", answer: "Saturn's rings are made mostly of water-ice particles orbiting inside the Roche limit, where Saturn's tides prevent them from clumping into a moon. Jupiter has thin, faint dust rings fed by its small inner moons, but they are far less massive and visible than Saturn's icy rings. Asking 'how are Saturn's rings formed?' will give you the full story." },
      { match: "moons|which has more|how many", answer: "Saturn has more confirmed moons: 274 as of 2025, compared with Jupiter's 95. Saturn's largest is Titan, which has a thick nitrogen atmosphere, and Enceladus sprays water from a subsurface ocean. Jupiter's four Galilean moons — Io, Europa, Ganymede and Callisto — are among the most studied worlds in the Solar System." },
      { match: "bigger|larger|size|diameter|mass", answer: "Jupiter is bigger in every measure. Its diameter is about 142,984 km, roughly 11 times Earth's, versus Saturn's 120,536 km (about 9.4 Earths). Jupiter has about 318 Earth masses, while Saturn has about 95, so Jupiter is more than three times as massive." }
    ],
    suggestions: ["How are Saturn's rings formed?", "Tell me about Jupiter", "Why does Saturn have rings?"]
  },
  {
    id: "why-space-dark",
    q: "Why is space dark?",
    type: "why",
    types: ["why", "how", "explain", "yesno"],
    topics: ["space", "night sky", "sky at night", "night"],
    aspects: ["dark", "darkness", "black", "why is space black", "not bright", "why is the sky dark"],
    direct: "Space looks dark at night because the universe is finite in age and expanding. There has not been enough time for light from the most distant stars to reach us, and the light that does travel is stretched by expansion into infrared and microwaves.",
    detail: [
      "This is Olbers' paradox: if the universe were infinite, eternal and static, every line of sight would eventually hit a star and the night sky would blaze as brightly as the surface of a star. Real observations show a dark sky, which tells us one of those assumptions is wrong.",
      "The universe is about 13.8 billion years old, so we can only see out to a finite distance (about 46 billion light-years in comoving terms). Light from beyond that horizon has not had time to reach us.",
      "Cosmic expansion stretches the wavelength of distant starlight (redshift), dimming its energy and shifting much of the background radiation into infrared and microwaves. That relic glow is the Cosmic Microwave Background, cooled to about 2.725 K.",
      "Interstellar and intergalactic space is also extremely empty: stars are tiny points separated by vast distances, and the sky is mostly vacuum. The Earth's daytime sky is bright only because our atmosphere scatters sunlight."
    ],
    simple: "The universe has a beginning and is not infinitely old, so light from the farthest stars hasn't had time to reach us yet. Also, space is expanding and stretching that light so much it fades to microwaves. And space is mostly empty.",
    topicLabel: "Night sky",
    kind: "concept",
    link: "pages/cosmology.html",
    linkLabel: "Open cosmology guide",
    followUps: [
      { match: "sky blue|daytime|blue|atmosphere|scatter", answer: "The daytime sky is blue because air molecules scatter short-wavelength blue light from the Sun much more efficiently than red light (Rayleigh scattering, roughly proportional to 1/λ⁴). At sunset, sunlight passes through more atmosphere and the blue is scattered away, leaving reds and oranges. Space has no air, so there is no bright daytime sky." }
    ],
    suggestions: ["What is dark energy?", "Why is the sky blue?", "How do galaxies form?"]
  },
  {
    id: "moon-same-side",
    q: "Why does the Moon always show the same side to Earth?",
    type: "why",
    types: ["why", "how", "explain", "yesno"],
    topics: ["moon", "lunar"],
    aspects: ["same side", "same face", "same side to earth", "always show", "always see", "one side", "tidally locked", "tidal locking", "synchronous rotation", "synchronous", "far side", "dark side", "see the other side"],
    direct: "The Moon always shows us the same face because it is tidally locked: it rotates once on its axis in exactly the time it takes to orbit Earth (about 27.3 days), so the same hemisphere points toward us throughout its orbit.",
    detail: [
      "Tidal locking is not a coincidence. Early in its history the Moon spun faster, but Earth's gravity raised bulges in the young Moon's rock. Friction inside the Moon, plus Earth's pull on those bulges, gradually slowed its spin until one rotation matched one orbit — a stable state called synchronous rotation.",
      "From Earth we actually see slightly more than half of the Moon's surface over a month — about 59% — thanks to libration: the Moon's slightly elliptical orbit and tilted axis make it appear to rock gently back and forth. The remaining 41% stayed hidden until spacecraft photographed it in 1959.",
      "The 'dark side' is a misnomer: the far side receives just as much sunlight as the near side, on a different schedule. It is not permanently dark, only permanently turned away from Earth."
    ],
    simple: "The Moon spins once every time it goes around Earth, about 27.3 days. So by the time it has turned a little, it has also moved around us, and the same face keeps pointing our way. Earth's gravity slowly locked it into this rhythm long ago.",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    followUps: [
      { match: "other moons|other planets|other satellites|elsewhere|other bodies|any other moons|happen with", answer: "Yes — tidal locking is very common in the Solar System. Jupiter's four Galilean moons (Io, Europa, Ganymede, Callisto), Saturn's Titan and Enceladus, and Neptune's Triton are all tidally locked. Many close-in exoplanets are probably locked to their stars too. Moons that orbit far from their planet, like Saturn's Phoebe or Jupiter's outer irregular moons, can still rotate freely." },
      { match: "far side|dark side|other side|59|libration|why do we see more", answer: "The far side is not always dark — it gets sunlight just like the near side, only on the opposite schedule. We see about 59% of the Moon's surface over time because of libration: the Moon's elliptical orbit makes it speed up and slow down, and its axis is tilted, so it appears to rock gently and lets us peek around the edges. The Soviet Luna 3 probe returned the first photos of the far side in 1959." },
      { match: "moving away|receding|distance|drift|slowing|spin|day longer", answer: "The Moon is moving away from Earth at about 3.8 cm per year. Tides raised by the Moon brake Earth's rotation (making our day longer by about 1.8 milliseconds per century), and the lost angular momentum is transferred to the Moon's orbit, pushing it outward. This will continue until Earth's day roughly matches the Moon's orbital period — many billions of years from now." }
    ],
    suggestions: ["Why does the Moon have phases?", "What causes tides?", "What if Earth had two moons?"]
  },
  {
    id: "seasons",
    q: "Why do we have seasons?",
    type: "why",
    types: ["why", "how", "explain", "yesno"],
    topics: ["earth", "season", "seasons"],
    aspects: ["season", "seasons", "summer", "winter", "spring", "autumn", "fall", "hotter in summer", "colder in winter"],
    avoid: ["mars", "venus", "jupiter", "saturn", "uranus", "neptune", "pluto", "mercury"],
    direct: "Earth has seasons because its axis is tilted by about 23.4° relative to its orbit. As Earth travels around the Sun, each hemisphere alternately leans toward the Sun (summer) and away from it (winter).",
    detail: [
      "The tilt spreads sunlight over a larger area when a hemisphere leans away and concentrates it when it leans toward the Sun. It also changes how long the Sun stays above the horizon: summer days are longer, giving more time for heating.",
      "A common misconception is that seasons come from Earth's distance from the Sun. In fact Earth is closest to the Sun in early January — northern winter — and farthest in early July. Distance changes total sunlight by only about 7%, while the tilt effect on a hemisphere is far larger.",
      "The tilt itself is remarkably stable over long times because the Moon helps stabilise Earth's obliquity. The tilt varies only slightly, between about 22.1° and 24.5°, over a 41,000-year cycle. Seasons are opposite in the two hemispheres, and planets with a large tilt, like Uranus (98°), have extreme seasons."
    ],
    simple: "Earth is tilted like a spinning top leaning to one side. As we go around the Sun, the northern half sometimes leans toward the Sun (summer there) and sometimes away (winter). It is not about how close Earth is to the Sun.",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What causes tides?", "Why is Mars red?", "What if Earth stopped rotating?"]
  },
  {
    id: "tides",
    q: "What causes tides?",
    type: "why",
    types: ["why", "how", "explain", "what", "definition"],
    topics: ["tide", "tides", "ocean", "oceans"],
    aspects: ["cause", "causes", "tide", "tides", "high", "low", "moon", "sun", "spring tide", "neap tide", "rise", "fall"],
    direct: "Tides are caused mainly by the Moon's gravity pulling harder on the side of Earth nearest the Moon than on the far side. That difference stretches Earth's oceans into two bulges — one facing the Moon and one opposite — and Earth's rotation carries us through them about twice a day.",
    detail: [
      "Gravity weakens with distance. The Moon pulls most strongly on the near side of Earth, less strongly on the planet's centre, and least on the far side. In the frame of Earth as a whole, this difference stretches the oceans along the Earth–Moon line, creating two tidal bulges.",
      "The Sun raises tides too — about 46% as strong as the Moon's, because it is much more massive but much farther away. When the Sun and Moon line up at new and full moon, their effects add to produce larger spring tides; when they are at right angles at quarter moons, the tides are smaller (neap tides).",
      "Coastlines and ocean basins strongly shape real tides: in some places the tide rises and falls within hours, while in others the tidal bulge gets trapped and tides barely move. Earth's rotation also means a typical spot passes through the two bulges about every 24 hours 50 minutes.",
      "Tides also happen on land (the solid Earth flexes by tens of centimetres) and in the atmosphere, and tidal friction is slowly pushing the Moon away from Earth."
    ],
    simple: "The Moon's gravity pulls harder on the ocean nearest it than on the far side, stretching the water into two bulges. As Earth spins through those bulges, coastal places get two high tides and two low tides a day. The Sun adds its own smaller pull.",
    topicLabel: "Tide",
    kind: "concept",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Why does the Moon always show the same side to Earth?", "Why do we have seasons?", "What if Earth had two moons?"]
  },
  {
    id: "aurora",
    q: "What causes the aurora?",
    type: "why",
    types: ["why", "how", "explain", "what"],
    topics: ["aurora", "aurorae", "auroras", "northern lights", "southern lights", "polar lights"],
    aspects: ["cause", "causes", "happen", "happens", "form", "formed", "created", "why", "green", "colours", "colors", "solar wind", "how"],
    direct: "Auroras happen when charged particles from the solar wind, funnelled along Earth's magnetic field toward the poles, collide with oxygen and nitrogen in the upper atmosphere and make them glow.",
    detail: [
      "The Sun constantly blows out a stream of electrons and protons called the solar wind, and sometimes blasts out bigger clouds during solar flares and coronal mass ejections. Earth's magnetic field deflects most of these particles but funnels some down near the magnetic poles.",
      "The incoming particles collide with gas atoms and molecules about 90 to 300 km up, knocking electrons into higher energy levels. When those electrons fall back, the atoms release light at specific colours.",
      "Oxygen at high altitude gives the familiar green glow (about 557.7 nm) and can produce rare red lights higher up. Nitrogen glows blue and purple, and mixes with oxygen to give pink or magenta fringes. That is why auroras look like shimmering curtains: the particles follow magnetic field lines that twist and wave.",
      "Auroras are strongest during periods of high solar activity and near the equinoxes, and can appear farther from the poles during big geomagnetic storms — even at mid-latitudes. Jupiter and Saturn also have auroras, powered by their strong magnetic fields and volcanic or solar particle sources."
    ],
    simple: "The Sun sends charged particles toward Earth. Most bounce off our magnetic shield, but some slide down the field lines near the poles and crash into air molecules. The air glows green, red, purple and blue — that is an aurora.",
    topicLabel: "Aurora",
    kind: "concept",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["Why is space dark?", "Why do stars twinkle?", "What is a solar flare?"]
  },
  {
    id: "stars-shine",
    q: "Why does the Sun shine?",
    type: "why",
    types: ["why", "how", "explain"],
    topics: ["sun", "star", "stars"],
    aspects: ["shine", "shines", "shining", "glow", "bright", "light", "produce light", "produce energy", "fusion", "energy", "burn", "burning", "hot"],
    direct: "The Sun shines because nuclear fusion in its core turns hydrogen into helium and releases energy. The core's heat and pressure push outward, balancing gravity, and the energy slowly works its way to the surface and radiates away as light.",
    detail: [
      "The Sun's core is about 15 million °C and incredibly dense. There, protons fuse through a chain of reactions into helium nuclei, with a small fraction of the mass converted into energy (E = mc²). The Sun converts roughly 4 million tonnes of mass into energy every second.",
      "That energy starts as gamma rays and takes tens of thousands to hundreds of thousands of years to diffuse outward through the dense radiative zone, then travels through the outer convective zone and escapes from the photosphere mainly as visible light.",
      "Fusion is also what keeps the Sun stable: the outward pressure of hot gas and radiation balances the inward pull of gravity, a balance called hydrostatic equilibrium. The Sun has shone like this for about 4.6 billion years and has enough hydrogen to continue for roughly 5 billion more.",
      "All stars shine by fusion, but not all the same way: cooler red dwarfs fuse hydrogen slowly, while massive stars burn hotter, faster and eventually fuse heavier elements. 'Burning' is a loose metaphor — the Sun is not a chemical fire and needs no oxygen."
    ],
    simple: "Deep inside the Sun, hydrogen atoms are squeezed together and fuse into helium. That releases a huge amount of energy, which eventually escapes as sunlight and heat. It is nuclear energy, not a fire.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["How do stars form?", "What will happen when the Sun dies?", "Why do stars twinkle?"]
  },
  {
    id: "stars-formation",
    q: "How do stars form?",
    type: "how",
    types: ["how", "why", "explain"],
    topics: ["star", "stars", "stellar"],
    aspects: ["form", "formed", "forming", "formation", "born", "birth", "created", "made", "come from"],
    avoid: ["how many stars", "how old are stars"],
    direct: "Stars form inside giant molecular clouds of cold gas and dust. When a dense clump becomes massive enough, gravity overwhelms internal pressure, the cloud collapses, heats up, and eventually a protostar ignites hydrogen fusion in its core.",
    detail: [
      "The interstellar medium is full of diffuse hydrogen and dust. A shock wave from a supernova or a collision with another cloud can compress part of a giant molecular cloud, pushing a clump past the point where gravity beats thermal pressure (the Jeans instability).",
      "The clump collapses under gravity, spinning faster and flattening into a disk, with a hot protostar at the centre. Material spirals in through the disk and jets blast outward along the rotation axis. Dust hides the young object, so we observe these 'young stellar objects' in infrared and radio waves.",
      "When the core reaches about 10 million K and a density high enough for quantum tunnelling, hydrogen begins fusing into helium. The resulting outward pressure halts the collapse and the star settles onto the main sequence.",
      "The star's mass — set by how much gas the clump collected — decides everything after that. Massive stars shine hot and blue, burn out in millions of years and explode; low-mass red dwarfs can last trillions of years. Planets form from the leftover disk of gas and dust."
    ],
    simple: "A big, cold cloud of gas and dust in space gets squeezed by gravity and starts to collapse. It spins into a disk with a hot ball in the middle. When the ball gets hot and dense enough, hydrogen starts fusing and a star turns on.",
    topicLabel: "Star formation",
    kind: "concept",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What is a nebula?", "Why does the Sun shine?", "What is a supernova?"]
  },
  {
    id: "mars-red",
    q: "Why is Mars red?",
    type: "why",
    types: ["why", "explain"],
    topics: ["mars"],
    aspects: ["red", "rusty", "orange", "colour", "color"],
    direct: "Mars looks red because its surface is covered in iron-rich dust and rocks that have oxidised — essentially rust. Wind spreads that fine reddish dust over the whole planet, even giving the sky a butterscotch tint.",
    detail: [
      "Early Mars had liquid water and a thicker atmosphere. Water and volcanic gases reacted with iron-bearing minerals in the crust, forming iron oxides such as haematite — the same kind of chemistry that rusts iron on Earth.",
      "The dust is extremely fine and gets lifted by planet-wide dust storms, coating rocks and craters. Different iron minerals give slightly different shades, from rusty orange to dark brown-grey in regions where wind has stripped the dust away.",
      "Mars's thin atmosphere also matters for its appearance: fine dust particles scatter sunlight, giving the daytime sky a pale butterscotch or pinkish hue, and sunsets on Mars are blue."
    ],
    simple: "Mars is covered in rusty dust. Iron in its rocks reacted with water and air long ago, making iron oxide — basically rust — and winds spread that red dust all over the planet.",
    topicLabel: "Mars",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Tell me about Mars", "Why do we have seasons?", "Is there life on Mars?"]
  },
  {
    id: "pluto-dwarf",
    q: "Why is Pluto a dwarf planet?",
    type: "why",
    types: ["why", "explain", "yesno", "what"],
    topics: ["pluto"],
    aspects: ["dwarf planet", "dwarf", "planet", "not a planet", "demoted", "reclassified", "classification", "clears", "clear", "orbit", "kuiper", "why isn't pluto"],
    direct: "Pluto is classified as a dwarf planet because, although it orbits the Sun and is round under its own gravity, it has not cleared its orbital neighbourhood. It shares the Kuiper Belt with many other icy bodies of comparable size.",
    detail: [
      "In 2006 the International Astronomical Union defined a planet as a body that (1) orbits the Sun, (2) is massive enough for its own gravity to make it nearly round, and (3) has cleared the neighbourhood around its orbit. A dwarf planet meets the first two criteria but not the third.",
      "Pluto orbits at about 39.5 AU in the Kuiper Belt, where its mass is tiny compared with the combined mass of other Kuiper Belt objects — its largest moon Charon is half its diameter, and Eris is actually more massive than Pluto. So Pluto has not cleared its zone.",
      "The reclassification followed discoveries of large trans-Neptunian objects beginning with Eris in 2005. It does not mean Pluto is unimportant: NASA's New Horizons flew past it in 2015 and revealed mountains of water ice, nitrogen glaciers, and a surprisingly active world. The debate over the definition continues."
    ],
    simple: "A planet has to orbit the Sun, be round, and clear its orbit of other similar objects. Pluto is round and orbits the Sun, but it shares its region with lots of other icy Kuiper Belt objects — so it counts as a dwarf planet instead.",
    topicLabel: "Pluto",
    kind: "dwarf planet",
    link: "pages/dwarf-planets.html",
    linkLabel: "Open dwarf planets guide",
    suggestions: ["Tell me about Pluto", "What is the Kuiper Belt?", "How many planets are in the Solar System?"]
  },
  {
    id: "meteor-meteorite",
    q: "What is the difference between a meteor and a meteorite?",
    type: "difference",
    types: ["difference", "explain", "what", "definition"],
    topics: ["meteor", "meteorite", "meteoroid", "shooting star"],
    aspects: ["difference", "between", "compare", "vs", "versus", "meteor", "meteorite", "meteoroid"],
    direct: "A meteoroid is a small rock or icy fragment in space. When it enters Earth's atmosphere and burns up as a streak of light, it is called a meteor (a shooting star). If a piece survives and lands on the ground, it is a meteorite.",
    detail: [
      "**Meteoroid:** a rocky or metallic object in space, roughly from dust-grain size up to about a metre across. Smaller particles are often called micrometeoroids.",
      "**Meteor:** the glowing streak of light you see when a meteoroid slams into the atmosphere at tens of kilometres per second. Friction and ram pressure heat the air and vaporise the particle, creating a bright trail we call a shooting star. Bigger, brighter ones are fireballs; an explosion in the air is a bolide.",
      "**Meteorite:** the remnant of a meteoroid that makes it all the way to the surface. Most meteoroids are tiny and burn up completely, so finds are rare. Meteorites are mostly stony, stony-iron or iron, and they preserve material left over from the formation of the Solar System.",
      "The same three words apply beyond Earth, adjusted to the body: a meteoroid hitting Mars burns up as a meteor, and any surviving piece is a Martian meteorite (some of which have been found on Earth)."
    ],
    simple: "A meteoroid is the rock in space. A meteor is the streak of light it makes when it burns up in our air. A meteorite is the piece that actually lands on the ground.",
    topicLabel: "Meteor",
    kind: "concept",
    link: "pages/asteroids-comets.html",
    linkLabel: "Open asteroids & comets guide",
    followUps: [
      { match: "shooting star|wish|same as|really a star", answer: "A shooting star is not a star at all — it is a meteor, a tiny grain of dust or rock vaporising high in the atmosphere about 80 to 120 km up. Real stars are enormous nuclear-powered suns many light-years away." },
      { match: "comet|asteroid|difference", answer: "Asteroids are mostly rocky or metallic bodies, concentrated in the main belt between Mars and Jupiter. Comets are icy bodies from the outer Solar System (the Kuiper Belt and Oort Cloud); when they come near the Sun their ice turns to gas, producing a glowing coma and tail. Meteoroids are fragments from either kind of body." }
    ],
    suggestions: ["What is the difference between an asteroid and a comet?", "What is a meteor shower?", "Why do comets have tails?"]
  },
  {
    id: "comet-vs-asteroid",
    q: "What is the difference between a comet and an asteroid?",
    type: "difference",
    types: ["difference", "explain", "yesno", "what", "definition"],
    topics: ["comet", "asteroid"],
    aspects: ["difference", "between", "compare", "vs", "versus", "comet", "asteroid"],
    direct: "Asteroids are mostly rocky or metallic bodies, concentrated in the main belt between Mars and Jupiter. Comets are icy worlds from the outer Solar System; when they approach the Sun their ice turns to gas, producing a glowing coma and tails.",
    detail: [
      "**Composition:** Asteroids formed closer to the Sun, where it was too warm for ice to survive, so they are mostly rock and metal with some hydrated minerals. Comets formed farther out in the Kuiper Belt or Oort Cloud and are rich in water ice, carbon dioxide, methane and other frozen gases, mixed with dust and rock.",
      "**Location and orbits:** Most asteroids orbit in the main belt at 2.2–3.2 AU, with some near-Earth asteroids. Comets typically have long, elliptical or near-parabolic orbits from the Kuiper Belt (short-period comets, under 200 years) or the distant Oort Cloud (long-period comets).",
      "**Appearance:** An asteroid generally looks like a point or a lumpy rock, even in telescopes. An active comet develops a coma — a fuzzy cloud of sublimated gas and dust — and often a dust tail and an ion tail pointing away from the Sun. Some objects blur the line: 'active asteroids' show comet-like behaviour, and some comets have gone dormant.",
      "**Origin:** Both are leftovers from planet formation about 4.6 billion years ago. Studying them helps us understand the early Solar System, and cometary impacts may have delivered some of Earth's water and organic molecules."
    ],
    simple: "Asteroids are space rocks, mostly orbiting in a belt between Mars and Jupiter. Comets are balls of ice and dust from the outer Solar System. Near the Sun, a comet's ice turns to gas and makes a glowing head and a tail; an asteroid just stays a rock.",
    topicLabel: "Comet and asteroid",
    kind: "concept",
    link: "pages/asteroids-comets.html",
    linkLabel: "Open asteroids & comets guide",
    followUps: [
      { match: "tails|tail|why do comets have tails|point away|glow|coma", answer: "When a comet nears the Sun, its ice sublimates directly into gas, carrying dust with it. That forms a fuzzy cloud (coma) around the nucleus. Solar ultraviolet light ionises some of the gas, and the solar wind sweeps the ion tail straight away from the Sun. Sunlight pushes on the dust grains, creating a curved dust tail that also points generally away from the Sun. Both tails can stretch millions of kilometres." },
      { match: "shooting star|meteor|which one|origin of meteorites", answer: "Comets also produce shooting stars: when Earth crosses the dusty trail a comet leaves behind, the dust grains burn up as a meteor shower (for example the Perseids from comet Swift–Tuttle). Most meteorites that actually reach the ground, however, are chips of asteroids, because cometary material is usually too fragile and icy to survive whole." }
    ],
    suggestions: ["What is a shooting star?", "What is a comet?", "Where do comets come from?"]
  },
  {
    id: "earth-no-moon",
    q: "What if Earth had no Moon?",
    type: "what_if",
    types: ["what_if", "can", "what", "explain"],
    topics: ["earth", "planet earth"],
    aspects: ["no moon", "without the moon", "without a moon", "no moon at all", "moon disappeared", "moon vanish", "never had a moon", "earth lost the moon"],
    direct: "Without the Moon, Earth's tides would be roughly a third as strong (driven by the Sun alone), nights would be much darker, and Earth's axial tilt might slowly wobble much more, causing large, unpredictable climate changes over long timescales.",
    detail: [
      "The Sun alone still raises tides, about 46% as strong as the Moon's, so ocean tides would not disappear — but they would be smaller and on a 12-hour solar rhythm rather than being dominated by the Moon.",
      "The Moon stabilises Earth's axial tilt of about 23.4°. Without it, studies suggest the tilt could wander by tens of degrees over millions to tens of millions of years (though not as wildly as was once thought). Larger tilt swings would mean severe, long-term climate shifts, but not on a human timescale.",
      "Earth would spin faster. Tidal friction from the Moon has been slowing our rotation for billions of years, lengthening the day from perhaps 6–8 hours shortly after the Moon formed to 24 hours today. Without the Moon, a day might be around 8–12 hours long, with thousands of days in a year.",
      "The giant-impact hypothesis says the Moon formed about 4.5 billion years ago when a Mars-sized body called Theia collided with the young Earth. A planet with no Moon at all might be less common for a world like ours — but life could plausibly still have evolved."
    ],
    simple: "Without the Moon, tides would be weaker, nights would be much darker, and days would be shorter. The Moon also helps keep Earth's tilt steady, so our seasons might change a lot more over millions of years.",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What causes tides?", "What if Earth had two moons?", "Why does the Moon always show the same side to Earth?"]
  },
  {
    id: "milkyway-andromeda",
    q: "What happens when the Milky Way and Andromeda collide?",
    type: "what_if",
    types: ["what_if", "what", "can", "explain", "yesno"],
    topics: ["milky way", "andromeda", "andromeda galaxy"],
    aspects: ["collide", "collision", "merge", "merger", "hit", "crash", "milkomeda", "when will", "happen", "future", "4.5 billion"],
    direct: "The Milky Way and Andromeda are falling toward each other and are expected to merge in about 4.5 billion years. The result will be one giant elliptical galaxy, sometimes nicknamed 'Milkomeda'. Stars are so far apart that individual collisions will be extremely rare, and the Sun is not expected to hit anything.",
    detail: [
      "Andromeda is about 2.5 million light-years away and approaching the Milky Way at roughly 110 km/s. Both galaxies are part of the Local Group, gravitationally bound together and to smaller galaxies like the Magellanic Clouds and Triangulum.",
      "Galaxies are mostly empty space. Mergers are violent on a galactic scale — gravity pulls out long tidal tails, compresses gas into bursts of new star formation, and the central black holes will eventually coalesce — but the chance of two stars colliding is negligible.",
      "The first close passage is likely in about 4 billion years, with the final merger a few billion years later. The Sun will be a white dwarf by then (having exhausted its hydrogen about 5 billion years from now). Recent Gaia data suggest the collision might be somewhat less imminent and that the Sun could even be ejected into intergalactic space, so the exact future is still being refined.",
      "Once merged, the galaxy will settle into an elliptical shape dominated by older, redder stars. The gas-rich phase of the merger will trigger a burst of star formation in the new core, and over trillions of years the remnant will fade."
    ],
    simple: "The Milky Way and Andromeda are drifting toward each other and will probably merge in about 4.5 billion years. The galaxies will stretch and swirl into one bigger galaxy, but stars are so tiny and far apart that they almost never crash into each other. The Sun will probably survive it.",
    topicLabel: "Andromeda Galaxy",
    kind: "galaxy",
    link: "pages/galaxies.html",
    linkLabel: "Open galaxies guide",
    suggestions: ["What is the Milky Way?", "Tell me about Andromeda", "Why is space dark?"]
  },
  {
    id: "light-year",
    q: "What is a light-year?",
    type: "definition",
    types: ["what", "definition", "explain", "how"],
    topics: ["light-year", "light year", "light-years", "light years"],
    aspects: ["what is", "how long", "how far", "distance", "measure", "how many", "convert"],
    direct: "A light-year is a unit of distance — the distance light travels in a vacuum in one year, about 9.46 trillion kilometres (5.88 trillion miles). It is not a unit of time.",
    detail: [
      "Light travels at 299,792.458 km/s, which is about 9.46 × 10¹² km in a Julian year. In other units, one light-year is about 63,241 astronomical units or 0.3066 parsecs.",
      "Astronomers use light-years because space is so vast. The nearest star system, Alpha Centauri, is about 4.37 light-years away; the Milky Way is roughly 100,000 light-years across; Andromeda is about 2.5 million light-years away.",
      "Because light takes time to cross that distance, looking far away means looking back in time. A star 100 light-years away appears as it was 100 years ago, and the most distant galaxies are seen as they were billions of years ago.",
      "For comparison, one astronomical unit (AU) — the Earth–Sun distance — is about 149.6 million km, and one parsec is about 3.26 light-years. For distances within the Solar System, AU or kilometres are more convenient."
    ],
    simple: "A light-year is how far light travels in one year: about 9.46 trillion kilometres. It is a measure of distance, not time. Because light takes a whole year to go that far, looking at a star many light-years away shows it as it was many years ago.",
    topicLabel: "Light-year",
    kind: "unit",
    link: "pages/cosmology.html",
    linkLabel: "Open cosmology guide",
    suggestions: ["How far is the nearest star?", "How big is the Milky Way?", "How far is TRAPPIST-1e?"]
  },
  {
    id: "pulsar-definition",
    q: "What is a pulsar?",
    type: "definition",
    types: ["what", "definition", "explain", "how", "why"],
    topics: ["pulsar", "pulsars", "neutron star"],
    aspects: ["what is", "pulsar", "pulsars", "spin", "beam", "lighthouse", "radio", "work", "works", "emit", "pulse", "pulses", "why", "how"],
    direct: "A pulsar is a rapidly spinning, highly magnetised neutron star that sweeps beams of radiation from its magnetic poles. If a beam crosses Earth's line of sight, we see regular pulses of radio waves, like a cosmic lighthouse.",
    detail: [
      "Pulsars form from the collapsed cores of massive stars in supernovae. They pack more than the Sun's mass into a sphere about 20 km across, spin up to hundreds of times per second, and have magnetic fields billions of times stronger than Earth's.",
      "The emission is beamed along the magnetic poles, which are usually tilted relative to the spin axis. The star's rotation sweeps each beam around like a lighthouse lamp; when a beam points at Earth, a telescope records a sharp pulse. The pulse period is simply the rotation period, from milliseconds for 'millisecond pulsars' to seconds for young ones.",
      "The first pulsar was discovered in 1967 by Jocelyn Bell Burnell (with Antony Hewish) as a mysterious radio signal nicknamed 'LGM-1' for 'little green men'. Regular timing makes pulsars precise clocks; they have been used to test general relativity and as a cosmic navigation aid.",
      "A rotating neutron star with an even more extreme magnetic field (10¹⁴–10¹⁵ gauss) is called a magnetar. Some young pulsars also power supernova remnants and nebulae, like the Crab Pulsar at the centre of the Crab Nebula."
    ],
    simple: "A pulsar is a tiny, super-dense dead star that spins very fast and has a strong magnetic field. It shoots out beams of radio energy. Each time a beam sweeps past Earth, we detect a regular 'pulse' — like seeing a lighthouse flash.",
    topicLabel: "Pulsar",
    kind: "pulsar",
    link: "pages/neutron-stars.html",
    linkLabel: "Open neutron stars guide",
    suggestions: ["What is a neutron star?", "What is a magnetar?", "How do stars form?"]
  },
  {
    id: "supernova-definition",
    q: "What is a supernova?",
    type: "definition",
    types: ["what", "definition", "explain", "why", "how"],
    topics: ["supernova", "supernovae", "supernovas", "star explode"],
    aspects: ["what is", "supernova", "supernovae", "explode", "explosion", "types", "happen", "happens", "cause", "causes", "bright", "why"],
    direct: "A supernova is the explosive end of a star's life. There are two main types: the core collapse of a massive star (roughly 8 or more solar masses) and a thermonuclear runaway in a white dwarf that steals too much matter from a companion.",
    detail: [
      "**Core-collapse supernovae (Types Ib, Ic and II):** A massive star burns through its fuel until its core can no longer be supported. The core collapses in under a second, either to a neutron star or a black hole, while the outer layers are blasted away. The 1987 supernova in the Large Magellanic Cloud, SN 1987A, is the most nearby one observed in modern times.",
      "**Thermonuclear supernovae (Type Ia):** A carbon-oxygen white dwarf in a binary system accretes matter from a companion and approaches the Chandrasekhar mass (about 1.4 solar masses). Carbon fusion ignites and the whole white dwarf is destroyed in seconds. Because these explosions are similar, Type Ia supernovae are used as 'standard candles' to measure cosmic distances — the discovery that led to dark energy.",
      "Supernovae are briefly bright enough to outshine an entire galaxy and forge and scatter heavy elements such as oxygen, calcium and iron into space. Much of the material in the Solar System and in our bodies was cycled through such stars.",
      "Supernovae are also sources of cosmic rays, neutron stars, black holes and, along with neutron-star mergers, of elements heavier than iron (rapid neutron-capture, or r-process)."
    ],
    simple: "A supernova is a giant stellar explosion. A very massive star runs out of fuel and its core collapses, blowing the outer layers off. Another type happens when a white dwarf steals too much material and explodes completely. These explosions spread heavy elements through space.",
    topicLabel: "Supernova",
    kind: "concept",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What is a neutron star?", "How do stars form?", "What is a black hole?"]
  },
  {
    id: "dark-energy",
    q: "What is dark energy?",
    type: "definition",
    types: ["what", "definition", "explain", "why", "how"],
    topics: ["dark energy"],
    aspects: ["what is", "dark energy", "accelerat", "expansion", "cosmological constant", "universe expand", "makes up", "why"],
    direct: "Dark energy is the name for whatever is causing the expansion of the universe to speed up. It behaves like a smooth energy spread through space, makes up about 68% of the universe's energy content, and may be Einstein's cosmological constant — but its nature is still unknown.",
    detail: [
      "In 1998 two teams studying distant Type Ia supernovae found that they were dimmer than expected in a decelerating universe: the expansion is accelerating. That discovery won the 2011 Nobel Prize in Physics.",
      "Dark energy is not the same as dark matter. Dark matter (about 27%) clumps around galaxies and pulls things together; dark energy (about 68%) appears uniform, does not clump, and pushes the expansion of space itself. Ordinary matter is only about 5%.",
      "The simplest explanation is a cosmological constant — a fixed energy density inherent in empty space, as in general relativity. Another idea is a dynamic field called quintessence. Both face deep puzzles: why is the energy density so tiny compared with quantum-field estimates, and why did it only come to dominate recently?",
      "Future measurements from telescopes like Euclid, Roman and the Vera C. Rubin Observatory aim to map cosmic expansion more precisely and test whether dark energy stays constant or changes over time."
    ],
    simple: "Dark energy is a mysterious push that fills space and makes the universe's expansion speed up. It is not the same as dark matter, which pulls galaxies together. We can see its effect, but nobody knows exactly what it is.",
    topicLabel: "Dark energy",
    kind: "concept",
    link: "pages/cosmology.html",
    linkLabel: "Open cosmology guide",
    suggestions: ["What is dark matter?", "Why is space dark?", "How old is the universe?"]
  },
  {
    id: "moon-disappear",
    q: "What would happen if the Moon disappeared?",
    type: "what_if",
    types: ["what_if", "what", "can", "explain", "yesno"],
    topics: ["moon", "lunar"],
    aspects: ["disappear", "disappears", "disappeared", "vanish", "vanishes", "gone", "removed", "destroyed", "blown up", "no moon again"],
    direct: "If the Moon vanished, the biggest immediate change would be much weaker tides — down to about a third of today's, driven by the Sun alone. Nights would be darker, and over very long timescales Earth's axial tilt could wobble more, altering the seasons.",
    detail: [
      "The Moon's gravity raises about two-thirds of the tidal stretching we feel, so the Sun alone would leave smaller ocean tides on a solar 12-hour rhythm. Coastal ecosystems adapted to strong lunar tides would be disrupted practically overnight.",
      "The Moon also stabilises Earth's axial tilt. Without it, the tilt could wander by tens of degrees over millions of years, producing bigger, less predictable climate changes — though not on a human timescale, and the effect is probably less extreme than early models suggested.",
      "Earth would keep spinning at its current rate at first. Over geological time the absence of lunar tidal braking would mean the day no longer lengthens as quickly, and the Moon would not be there to keep a bright night light or to create solar eclipses.",
      "The Moon is not going to vanish — this is a thought experiment. Its gradual recession at about 3.8 cm per year is very slow, and the Sun's eventual red-giant phase is a far more distant concern."
    ],
    simple: "If the Moon disappeared, tides would get much weaker because the Sun would be the only thing pulling on the oceans. Nights would be darker, and over millions of years Earth's tilt might wobble more, changing the seasons.",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["What if Earth had no Moon?", "What causes tides?", "Why does the Moon always show the same side to Earth?"]
  },
  {
    id: "why-orbit-sun",
    q: "Why do planets orbit the Sun?",
    type: "why",
    types: ["why", "how", "explain", "yesno"],
    topics: ["planet", "planets", "solar system", "sun", "orbit"],
    aspects: ["orbit", "orbits", "revolve", "around the sun", "go around", "keep orbiting", "fall into", "why don't they fall"],
    avoid: ["how fast", "speed", "velocity", "how long", "period", "how far", "distance", "tilt", "axis"],
    direct: "Planets orbit the Sun because the Sun's gravity pulls them inward while their sideways motion carries them forward. The two combine into a curved path — an orbit — just as the Sun's gravity bends light and holds the entire Solar System together.",
    detail: [
      "The Solar System formed from a spinning cloud of gas and dust. As the cloud collapsed, it flattened into a disk, and the material in that disk already had a shared direction of rotation. That leftover angular momentum is why all the planets orbit in the same direction and roughly the same plane.",
      "A planet is constantly falling toward the Sun under gravity, but it is also moving sideways fast enough that it keeps missing it. Earth moves at about 30 km/s along its orbit; if that sideways speed vanished, Earth would fall straight in (in about 65 days, in a simple estimate).",
      "Newton's law of gravity explains this as a balance of inertia and gravitational attraction. Einstein's general relativity gives a deeper picture: the Sun curves spacetime, and the planets follow the straightest possible paths (geodesics) through that curved geometry. For most orbits, the two descriptions agree almost perfectly; Mercury's orbit shows a tiny extra precession that only general relativity explains.",
      "Orbits are ellipses, not perfect circles. The planets also perturb each other slightly, but the Solar System has been dynamically stable for billions of years."
    ],
    simple: "The Sun's gravity pulls the planets inward, but they are also moving sideways very fast. They keep falling toward the Sun and keep missing it, so they travel around it in a curve. They started moving sideways because they formed from a spinning disk of gas and dust.",
    topicLabel: "Orbit",
    kind: "concept",
    link: "pages/solar-system.html",
    linkLabel: "Open Solar System guide",
    suggestions: ["How did the Solar System form?", "What causes tides?", "Why do we have seasons?"]
  },
  {
    id: "travel-near-light",
    q: "What would happen if you traveled near the speed of light?",
    type: "what_if",
    types: ["what_if", "what", "can", "explain", "yesno"],
    topics: ["light speed", "speed of light", "near light speed", "light-speed"],
    aspects: ["travel", "traveling", "travelling", "go", "going", "fast", "near the speed of light", "close to the speed of light", "speed of light", "relativistic"],
    avoid: ["gravitational waves", "light-year"],
    direct: "If you could somehow travel close to the speed of light, from Earth's viewpoint your clock would run slow, your mass-energy would climb toward infinity, and your length would contract along the direction of motion. You would notice none of those things inside your own ship — and you could never reach exactly c.",
    detail: [
      "Special relativity says the laws of physics are the same for everyone. A spaceship moving at 0.9c relative to Earth would still measure light beams moving at c relative to the ship, and everything inside would feel normal.",
      "To Earth, the ship's clocks tick more slowly by the Lorentz factor γ = 1/√(1 − v²/c²). At 0.9c, γ ≈ 2.29, so one year on the ship corresponds to about 2.3 years on Earth. At 0.99c, γ ≈ 7.09; at 0.999c, about 22.4. A journey to a star 10 light-years away could take just over a year of ship time if you traveled at very close to c, while Earth would measure slightly more than 10 years.",
      "The ship's length is contracted along the motion as seen from Earth, and its relativistic momentum and energy grow without limit as v approaches c. That is why accelerating a massive object to exactly the speed of light would require infinite energy and is impossible.",
      "For passengers, the journey would feel like a short trip to a very compressed, blueshifted universe ahead. Returning to Earth would mean arriving in a future where everyone you knew had aged far more than you — the 'twin paradox' is real, though it requires acceleration to make the asymmetry work."
    ],
    simple: "As you get closer to light speed, your time runs slower compared with Earth. A trip that takes years on Earth could feel like months or less to you. You would not feel strange, but you could never reach exactly the speed of light because it would take infinite energy.",
    topicLabel: "Speed of light",
    kind: "concept",
    link: "pages/quantum-gravity.html",
    linkLabel: "Open relativity guide",
    suggestions: ["Does time really slow down near a black hole?", "How do gravitational waves travel?", "What is a light-year?"]
  },
  {
    id: "planets-round",
    q: "Why are planets round?",
    type: "why",
    types: ["why", "how", "explain"],
    topics: ["planet", "planets", "moon", "moons", "dwarf planet"],
    aspects: ["round", "spherical", "sphere", "shape", "why are planets round", "not round"],
    direct: "Planets are round because their own gravity pulls equally from all directions toward the centre. Once a body is massive enough — roughly above a few hundred kilometres across — gravity overwhelms the strength of rock and ice and squeezes it into a near-sphere.",
    detail: [
      "Small asteroids and small moons are lumpy because their material is strong enough to hold irregular shapes against gravity. As a body grows, self-gravity becomes the dominant force, and the lowest-energy shape is a ball.",
      "Rotation makes real planets slightly flattened at the poles and bulging at the equator. Saturn is the most extreme example, about 10% wider at its equator than pole-to-pole. Rapidly spinning small bodies can also have potato-like or diamond shapes.",
      "The icy moons Enceladus and Mimas and the dwarf planet Ceres are round enough to count as hydrostatic-equilibrium bodies, while the larger asteroid Vesta is almost round but retains a lumpy equatorial bulge. Whether an object is round is one of the three criteria for being a planet or dwarf planet (along with orbiting the Sun and, for planets, clearing its orbit).",
      "Planets also become round more easily while they are still hot and partly molten, early in their formation, when rock flows like putty under gravity. That early heat comes from impacts and radioactive decay."
    ],
    simple: "Gravity pulls everything toward the centre of a big object from all sides, which squeezes it into a ball. Small space rocks are too weak for gravity to do that, so they stay lumpy. A planet spinning fast gets a little flatter at its poles.",
    topicLabel: "Planet",
    kind: "concept",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Why is Pluto a dwarf planet?", "How did the Solar System form?", "Why do planets orbit the Sun?"]
  },
  {
    id: "sky-blue",
    q: "Why is the sky blue?",
    type: "why",
    types: ["why", "how", "explain"],
    topics: ["sky"],
    aspects: ["blue", "colour", "color", "red at sunset", "sunset", "daytime", "scatter", "scattering"],
    avoid: ["space dark", "why is space"],
    direct: "The sky is blue because air molecules scatter the short-wavelength blue part of sunlight much more strongly than red light. That scattered blue light reaches your eyes from every direction. At sunset, sunlight travels through more air, the blue is scattered away, and the reds and oranges remain.",
    detail: [
      "This is Rayleigh scattering: for particles much smaller than the wavelength of light, scattered intensity is proportional to 1/λ⁴. Blue light (about 450 nm) scatters roughly 5 to 6 times more than red light (about 700 nm).",
      "Sunlight contains all visible colours. When it enters the atmosphere, blue and violet are scattered in all directions. Human eyes are more sensitive to blue than violet, and the Sun emits more blue-green light, so the sky appears blue rather than violet.",
      "At sunrise and sunset the Sun is low, so its light passes through a much longer path of atmosphere. Most blue light is scattered out before it reaches you, leaving red and orange. Tiny particles and volcanic ash can enhance red sunsets.",
      "On worlds with different atmospheres the sky can be a different colour: Mars has a butterscotch sky from dust, and Titan has an orange haze. Earth's sky looks dark from space because there is no air to scatter the light."
    ],
    simple: "Tiny air molecules bounce blue light around much more than red light. When sunlight enters the sky, blue light gets scattered everywhere and reaches your eyes from all directions, so the sky looks blue. At sunset the light passes through more air, the blue gets scattered away, and you see reds and oranges.",
    topicLabel: "Sky",
    kind: "concept",
    link: "pages/cosmology.html",
    linkLabel: "Open Earth & sky guide",
    suggestions: ["Why is space dark?", "Why do stars twinkle?", "Tell me about the atmosphere"]
  },
  {
    id: "stars-die",
    q: "How do stars die?",
    type: "how",
    types: ["how", "what", "why", "explain"],
    topics: ["star", "stars", "stellar"],
    aspects: ["die", "dies", "death", "end", "ends", "lifecycle", "life cycle", "run out of fuel", "burn out", "fade", "grow old"],
    avoid: ["the sun", "our sun", "sun die", "sun dies"],
    direct: "How a star dies depends mainly on its mass: Sun-like stars swell into red giants and leave behind cooling white dwarfs, while very massive stars explode as core-collapse supernovae and leave behind neutron stars or black holes.",
    detail: [
      "**Low-mass red dwarfs (under ~0.5 solar masses):** They burn hydrogen very slowly and can shine for hundreds of billions to trillions of years before gradually fading into white dwarfs (the universe is not yet old enough for any to have done so).",
      "**Sun-like and intermediate-mass stars (~0.5 to 8 solar masses):** Once core hydrogen runs out, they expand into red giants, fuse helium into carbon and oxygen, shed their outer layers as a glowing planetary nebula, and expose a dense Earth-sized white dwarf.",
      "**Massive stars (~8 or more solar masses):** They fuse successively heavier elements up to iron. Because iron fusion absorbs energy instead of releasing it, the core collapses in less than a second, rebounding as a supernova. Remnants below roughly 2–3 solar masses become neutron stars; heavier cores collapse into black holes.",
      "Their deaths seed space with heavy elements like oxygen, silicon and iron — the raw material for rocky planets and life."
    ],
    simple: "A star's mass decides how it ends. Small and medium stars like our Sun puff up into red giants, shed their outer gas, and leave a tiny cooling core called a white dwarf. Heavy stars run out of fuel fast, collapse, and explode as supernovae, leaving behind a neutron star or a black hole.",
    topicLabel: "Star death",
    kind: "concept",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What will happen when the Sun dies?", "What is a supernova?", "How are black holes formed?"]
  },
  {
    id: "largest-star",
    q: "What is the biggest star in the universe?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["star", "stars"],
    aspects: ["biggest", "largest", "most massive", "gigantic", "huge", "tallest", "widest", "record", "biggest star", "largest star"],
    avoid: ["closest", "brightest", "smallest", "planet", "galaxy"],
    direct: "By radius, **Stephenson 2-18** and **UY Scuti** are among the largest known stars — red supergiants estimated at roughly 1,700 to 2,150 times the Sun's radius, though exact sizes are uncertain because their distances are hard to measure. By **mass**, the record holder is far heavier: **R136a1** (around 200 solar masses, though estimates vary).",
    detail: [
      "**Radius vs. mass:** Size and weight are very different for stars. Red supergiants like Stephenson 2-18, UY Scuti and VY Canis Majoris are enormously puffed up and tenuous — if placed where the Sun is, Stephenson 2-18 would extend past the orbit of Saturn.",
      "**Most massive known star:** R136a1, a hot blue Wolf-Rayet star in the Tarantula Nebula (Large Magellanic Cloud), is roughly 200 times the Sun's mass and millions of times more luminous, even though its radius is only a few dozen times the Sun's.",
      "Astronomers only know the stars we can measure, so even larger stars may exist hidden behind dust elsewhere in the Milky Way or in distant galaxies."
    ],
    simple: "The biggest known stars by width are bloated red supergiants like Stephenson 2-18 and UY Scuti — over 1,700 times wider than the Sun! By weight, the heaviest known star is R136a1, which packs about 200 times the Sun's mass.",
    topicLabel: "Largest star",
    kind: "star",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What is the brightest star in the night sky?", "What is the closest star to Earth?", "How do stars die?"]
  },
  {
    id: "brightest-star",
    q: "What is the brightest star in the night sky?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["star", "stars"],
    aspects: ["brightest", "shiniest", "most luminous", "brightest star"],
    avoid: ["planet", "galaxy"],
    direct: "In Earth's **night sky**, the brightest star is **Sirius** (apparent magnitude −1.46), in the constellation Canis Major, just 8.6 light-years away. Overall, of course, the **Sun** is by far the brightest star seen from Earth because it is right next door.",
    detail: [
      "Sirius is actually a binary system: a hot blue-white main-sequence star (Sirius A) paired with a tiny, dense white dwarf companion (Sirius B).",
      "After Sirius, the next brightest night-sky stars are **Canopus** (−0.74), **Alpha Centauri** (−0.27 combined), **Arcturus** (−0.05) and **Vega** (0.03).",
      "Apparent brightness depends on both true luminosity and distance. Intrinsically, hypergiants and Wolf-Rayet stars like R136a1 outshine Sirius by hundreds of thousands of times, but lie vastly farther away."
    ],
    simple: "The Sun is the brightest star in the daytime sky. At night, the brightest star is Sirius — only 8.6 light-years away in the constellation Canis Major.",
    topicLabel: "Sirius",
    kind: "star",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What is the closest star to Earth?", "What is the biggest star in the universe?", "Tell me about Sirius"]
  },
  {
    id: "closest-star",
    q: "What is the closest star to Earth?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["star", "stars"],
    aspects: ["closest", "nearest", "closest star", "nearest star", "next to"],
    avoid: ["planet", "galaxy", "moon"],
    direct: "The **Sun** is the closest star to Earth, about 150 million km (93 million miles) away. The closest star **beyond** our Solar System is **Proxima Centauri**, a small red dwarf about **4.24 light-years** away in the Alpha Centauri system.",
    detail: [
      "Light from the Sun reaches Earth in about 8 minutes 20 seconds; light from Proxima Centauri takes over 4.2 years.",
      "Proxima Centauri is gravitationally bound to the brighter pair Alpha Centauri A and B (about 4.37 light-years away), forming a triple-star system.",
      "Proxima Centauri hosts at least one rocky exoplanet, **Proxima b**, orbiting inside its habitable zone — though frequent stellar flares make its habitability uncertain."
    ],
    simple: "Our Sun is the closest star to Earth. After the Sun, the nearest star is Proxima Centauri, a tiny red dwarf about 4.24 light-years away — more than 268,000 times farther than the Sun.",
    topicLabel: "Proxima Centauri",
    kind: "star",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["Tell me about Proxima Centauri", "What is the brightest star in the night sky?", "What is a light-year?"]
  },
  {
    id: "fastest-spacecraft",
    q: "What is the fastest spacecraft ever built?",
    type: "what",
    types: ["what", "explain", "definition", "yesno"],
    topics: ["spacecraft", "probe", "rocket", "mission", "spaceship", "human made", "man made", "object"],
    aspects: ["fastest", "quickest", "top speed", "speed record", "fastest spacecraft", "fastest probe", "fastest object"],
    avoid: ["light", "star", "planet", "wind", "cheetah"],
    direct: "NASA's **Parker Solar Probe** is the fastest human-made object and spacecraft ever built. Using gravity assists from Venus and diving close to the Sun, it reached about **692,000 km/h (430,000 mph, or ~192 km/s)** during its record close solar flybys starting in December 2024.",
    detail: [
      "At that speed — roughly **0.064% of the speed of light** — it could travel from New York to Tokyo in under a minute, or circle Earth's equator in about 3.5 minutes.",
      "The probe's extreme speed comes from falling deep into the Sun's gravity well, assisted by seven Venus flybys that trimmed its orbit closer and closer to the solar corona.",
      "By comparison, **Voyager 1** — the **farthest** human-made object from Earth — cruises outward through interstellar space at about 61,000 km/h (17 km/s), less than a tenth of Parker's peak speed."
    ],
    simple: "NASA's Parker Solar Probe is the fastest spacecraft ever made. As it whips closely around the Sun, gravity pulls it up to about 692,000 km/h (430,000 mph)!",
    topicLabel: "Parker Solar Probe",
    kind: "space mission",
    link: "pages/space-missions.html",
    linkLabel: "Open mission library",
    suggestions: ["Tell me about Voyager 1", "Tell me about the Sun", "How fast is light?"]
  },
  {
    id: "first-on-moon",
    q: "Who walked on the Moon?",
    type: "what",
    types: ["what", "who", "explain", "yesno", "definition"],
    topics: ["moon", "lunar", "apollo"],
    aspects: ["walk", "walked", "walking", "stepped", "first person", "first man", "first human", "landed on the moon", "went to the moon", "astronauts walked", "how many people walked"],
    direct: "**Neil Armstrong** was the first human to walk on the Moon (on 20 July 1969 during NASA's **Apollo 11** mission), followed 19 minutes later by **Buzz Aldrin**. In total, **12 astronauts** walked on the Moon across six Apollo landings between 1969 and 1972.",
    detail: [
      "**Apollo 11 (July 1969):** Neil Armstrong and Buzz Aldrin walked on the Sea of Tranquility while Michael Collins orbited above.",
      "**All six crewed landings:** Apollo 11, 12, 14, 15, 16 and 17 each landed two astronauts on the surface (Apollo 13 aborted its landing after an oxygen-tank explosion and returned safely).",
      "**The other 10 moonwalkers:** Pete Conrad, Alan Bean, Alan Shepard, Edgar Mitchell, David Scott, James Irwin, John Young, Charles Duke, Eugene Cernan (the last person on the Moon, Dec 1972) and Harrison Schmitt (the only scientist-geologist to walk there).",
      "NASA's **Artemis program** aims to return humans to the lunar surface near the Moon's south pole — Artemis II flew astronauts around the Moon in April 2026."
    ],
    simple: "Neil Armstrong was the first person to walk on the Moon in July 1969, joined by Buzz Aldrin on Apollo 11. Altogether, 12 astronauts walked on the Moon between 1969 and 1972.",
    topicLabel: "Apollo 11",
    kind: "space mission",
    link: "pages/missions/apollo-11.html",
    linkLabel: "Open Apollo 11 page",
    suggestions: ["Did Artemis II fly?", "Tell me about the Moon", "How far away is the Moon?"]
  },
  {
    id: "jwst-overview",
    q: "What is the James Webb Space Telescope?",
    type: "what",
    types: ["what", "definition", "explain", "how"],
    topics: ["james webb", "jwst", "webb telescope", "webb space telescope"],
    aspects: ["what is", "what does", "purpose", "do", "discover", "observe", "see", "telescope", "jwst", "james webb", "webb"],
    avoid: ["launch date", "when was", "how far"],
    direct: "The **James Webb Space Telescope (JWST)** is NASA, ESA and CSA's premier **infrared space observatory** — the largest and most powerful telescope ever launched into space. Launched on 25 December 2021, it orbits about 1.5 million km from Earth at the Sun–Earth **L2** point to study the earliest galaxies, star birth and exoplanet atmospheres.",
    detail: [
      "**Why infrared?** Cosmic expansion stretches light from the first galaxies from visible/UV into infrared, and infrared also pierces dense clouds of dust where stars and planets are forming.",
      "**Key hardware:** A 6.5-metre gold-coated beryllium segmented mirror (over twice Hubble's width) kept bitterly cold behind a five-layer tennis-court-sized sunshield.",
      "**Major science:** Imaging the most distant galaxies ever observed, measuring chemical fingerprints in exoplanet atmospheres (such as TRAPPIST-1 and K2-18 b), and capturing ultra-sharp views of nebulae like the Pillars of Creation.",
      "JWST complements **Hubble**, which observes mainly visible and ultraviolet light from low Earth orbit."
    ],
    simple: "JWST is a huge space telescope that sees infrared (heat) light. It sits 1.5 million km from Earth behind a giant sunshield so it stays super cold, letting it spot the oldest galaxies, peer through dust clouds to see baby stars, and sniff out the air around distant exoplanets.",
    topicLabel: "James Webb Space Telescope",
    kind: "space telescope",
    link: "pages/space-telescopes.html",
    linkLabel: "Open telescope catalog",
    suggestions: ["How does a telescope work?", "Tell me about Hubble", "How far is TRAPPIST-1e?"]
  },
  {
    id: "hottest-planet",
    q: "What is the hottest planet in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["planet", "planets", "solar system"],
    aspects: ["hottest", "warmest", "highest temperature", "hottest planet"],
    avoid: ["why is venus", "venus hotter", "mercury", "coldest", "largest", "smallest"],
    direct: "**Venus** is the hottest planet in the Solar System, with an average surface temperature around **464 °C (867 °F)** — hot enough to melt lead — even though Mercury sits closer to the Sun.",
    detail: [
      "Venus's crushing carbon-dioxide atmosphere (about 92 times Earth's surface pressure) and thick sulfuric-acid clouds trigger a **runaway greenhouse effect** that traps heat day and night.",
      "Mercury swings wildly between about −173 °C at night and 427 °C in daytime because it has almost no atmosphere to hold heat.",
      "Among confirmed **exoplanets**, ultra-hot Jupiters like **KELT-9b** reach over 4,000 °C — hotter than many stars."
    ],
    simple: "Venus is the hottest planet — about 464 °C, hotter than an oven! Even though Mercury is closer to the Sun, Venus has a super-thick blanket of carbon dioxide gas that traps heat like a giant greenhouse.",
    topicLabel: "Venus",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Why is Venus hotter than Mercury?", "What is the coldest planet?", "Tell me about Venus"]
  },
  {
    id: "coldest-planet",
    q: "What is the coldest planet in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["planet", "planets", "solar system"],
    aspects: ["coldest", "freezing", "lowest temperature", "coldest planet", "chillest"],
    avoid: ["hottest", "largest", "smallest"],
    direct: "**Uranus** holds the record for the **coldest measured planetary temperature** in the Solar System at about **−224 °C (−371 °F)**, while **Neptune** has the coldest average cloud-top temperature (~−214 °C) because it orbits farthest from the Sun.",
    detail: [
      "Unlike the other giant planets, Uranus radiates almost no extra internal heat into space, likely because of an ancient giant impact or unusual interior layering that also knocked it onto a 98° tilt.",
      "Neptune receives far less sunlight (at ~30 AU vs Uranus's ~19 AU), but emits more than twice the energy it absorbs from the Sun, keeping its upper atmosphere slightly warmer on average than Uranus's record low.",
      "Beyond the eight planets, distant Kuiper Belt dwarf planets like **Pluto** (~−230 °C) and **Eris** get even colder."
    ],
    simple: "Uranus has the coldest recorded temperature in the Solar System at about −224 °C, because it leaks almost no heat from its interior. Neptune is farther from the Sun and very cold too, around −214 °C on average.",
    topicLabel: "Uranus",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What is the hottest planet?", "Tell me about Uranus", "Tell me about Neptune"]
  },
  {
    id: "largest-planet",
    q: "What is the largest planet in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["planet", "planets", "solar system"],
    aspects: ["largest", "biggest", "heaviest", "most massive", "largest planet", "biggest planet"],
    avoid: ["star", "moon", "galaxy", "smallest", "jupiter vs", "saturn"],
    direct: "**Jupiter** is the largest planet in the Solar System — about **139,820 km wide** (11 times Earth's diameter) and **2.5 times as massive as all the other planets combined**.",
    detail: [
      "Over 1,300 Earths could fit inside Jupiter by volume. Because it is a gas giant made mostly of hydrogen and helium, its mass is about 318 Earth masses.",
      "Jupiter also spins faster than any other planet — one day takes just **9.9 hours** — and hosts the Great Red Spot plus 95 confirmed moons (as of 2025).",
      "In second place is **Saturn** (116,460 km across, ~95 Earth masses), followed by ice giants Uranus and Neptune."
    ],
    simple: "Jupiter is by far the biggest planet in our Solar System. It's 11 times wider than Earth and heavier than all the other planets put together!",
    topicLabel: "Jupiter",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Compare Jupiter and Saturn.", "What is the smallest planet?", "How many moons does Jupiter have?"]
  },
  {
    id: "smallest-planet",
    q: "What is the smallest planet in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["planet", "planets", "solar system"],
    aspects: ["smallest", "tiniest", "least massive", "lightest", "smallest planet"],
    avoid: ["largest", "biggest", "star", "moon", "pluto"],
    direct: "**Mercury** is the smallest planet in the Solar System, with a diameter of just **4,879 km** — only about 38% of Earth's width and barely larger than Earth's Moon (3,475 km).",
    detail: [
      "In fact, two moons in the Solar System — Jupiter's **Ganymede** (5,268 km) and Saturn's **Titan** (5,150 km) — are physically wider than Mercury, though Mercury is much denser and more massive.",
      "Mercury became the smallest official planet after **Pluto** (2,377 km) was reclassified as a dwarf planet in 2006."
    ],
    simple: "Mercury is the smallest of the eight planets — just 4,879 km across, not much bigger than Earth's Moon (and actually smaller than the moons Ganymede and Titan!).",
    topicLabel: "Mercury",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What is the largest planet?", "Is Pluto a planet?", "Tell me about Mercury"]
  },
  {
    id: "eclipse-explanation",
    q: "Why do eclipses happen?",
    type: "why",
    types: ["why", "how", "what", "explain", "definition"],
    topics: ["eclipse", "eclipses", "solar eclipse", "lunar eclipse"],
    aspects: ["happen", "happens", "work", "works", "cause", "causes", "solar", "lunar", "why", "how", "what is", "eclipse", "eclipses", "every month"],
    direct: "An eclipse happens when the **Sun, Earth and Moon line up** so that one casts a shadow on another: a **solar eclipse** occurs when the Moon passes between Earth and the Sun, and a **lunar eclipse** occurs when Earth passes between the Sun and the Moon.",
    detail: [
      "**Why not every month?** The Moon's orbit is tilted by about **5°** relative to Earth's orbit around the Sun, so at most new and full moons the shadow passes slightly above or below its target. Eclipses only occur when a new or full moon happens near one of the two crossing points ('nodes').",
      "**Total solar eclipses** are a remarkable coincidence: the Sun is ~400 times wider than the Moon, but also ~400 times farther away, so they look nearly the same size in our sky.",
      "**Total lunar eclipses** turn the Moon coppery red ('blood moon') because sunlight bends through Earth's atmosphere, filtering out blue light and casting red sunset light onto the Moon."
    ],
    simple: "Eclipses happen when the Sun, Earth and Moon line up in a straight row. If the Moon blocks the Sun, we get a solar eclipse. If Earth blocks sunlight from hitting the Moon, we get a lunar eclipse. They don't happen every month because the Moon's path is slightly tilted.",
    topicLabel: "Eclipse",
    kind: "concept",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Why does the Moon have phases?", "Why does the Moon always show the same side to Earth?", "What causes tides?"]
  },
  {
    id: "how-telescope-works",
    q: "How does a telescope work?",
    type: "how",
    types: ["how", "why", "explain", "what", "definition"],
    topics: ["telescope", "telescopes"],
    aspects: ["work", "works", "working", "make things bigger", "zoom", "gather light", "mirror", "lens", "magnify", "refractor", "reflector", "how does"],
    avoid: ["james webb", "hubble", "jwst", "fastest"],
    direct: "A telescope's main job is **collecting as much light as possible** and focusing it to a sharp point. A wider lens or mirror gathers more faint photons from distant objects, revealing dimmer detail — magnification comes second, from the eyepiece or camera sensor.",
    detail: [
      "**Refracting telescopes** use curved glass lenses to bend (refract) light to a focus. **Reflecting telescopes** use curved mirrors instead — almost every large modern observatory uses mirrors because they can be built much larger without sagging or distorting colours.",
      "**Space telescopes** (like Hubble and JWST) fly above Earth's atmosphere to avoid blurry air turbulence and to catch wavelengths the air blocks, such as ultraviolet, X-ray, gamma-ray and much of the infrared spectrum.",
      "**Radio telescopes** use giant metal dishes to focus long radio waves from galaxies, pulsars and cold gas clouds."
    ],
    simple: "A telescope acts like a big bucket for light. Its large mirror or lens gathers lots of faint light from faraway stars and galaxies and focuses it into a sharp image so you can see dim objects clearly and zoom in on them.",
    topicLabel: "Telescope",
    kind: "concept",
    link: "pages/space-telescopes.html",
    linkLabel: "Open telescope catalog",
    suggestions: ["What is the James Webb Space Telescope?", "Why do stars twinkle?", "Tell me about Hubble"]
  },
  {
    id: "big-bang",
    q: "What is the Big Bang?",
    type: "what",
    types: ["what", "definition", "explain", "how", "why"],
    topics: ["big bang", "universe begin", "universe start", "origin of the universe"],
    aspects: ["what is", "begin", "began", "start", "started", "origin", "created", "big bang", "happen", "happened", "explain", "theory"],
    avoid: ["how old", "age of"],
    direct: "The **Big Bang** is the leading scientific model of how the universe began **about 13.8 billion years ago** — not as an explosion into empty space, but as the **rapid expansion of space itself** from an extremely hot, dense early state.",
    detail: [
      "As space expanded and cooled, energy condensed into particles, protons and neutrons formed in the first few minutes (forging hydrogen, helium and trace lithium), and after ~380,000 years atoms formed and the universe turned transparent — releasing the **cosmic microwave background (CMB)** we still detect today.",
      "**Core evidence:** (1) Galaxies are moving apart faster the farther they are (cosmic expansion), (2) the uniform 2.725 K CMB glow matches predictions, and (3) the measured ratios of light elements match Big Bang nucleosynthesis.",
      "The Big Bang model describes how the universe expanded *from* a hot dense state; what came 'before' or triggered it remains unknown and likely needs a theory of quantum gravity."
    ],
    simple: "The Big Bang wasn't a bomb going off in space — it was space itself starting very hot, tiny and dense about 13.8 billion years ago and stretching outward ever since, cooling down into the stars and galaxies we see today.",
    topicLabel: "Big Bang",
    kind: "concept",
    link: "pages/cosmology.html",
    linkLabel: "Open cosmology guide",
    suggestions: ["How old is the universe?", "Why is space dark?", "What is dark energy?"]
  },
  {
    id: "age-of-universe",
    q: "How old is the universe?",
    type: "what",
    types: ["what", "how", "explain", "definition"],
    topics: ["universe", "cosmos"],
    aspects: ["old", "age", "how old", "billion years"],
    avoid: ["earth", "sun", "moon", "biggest", "largest"],
    direct: "The universe is about **13.8 billion years old** (more precisely, 13.79 ± 0.02 billion years in the standard ΛCDM model), measured mainly from the cosmic microwave background (Planck satellite) and the expansion rate of galaxies.",
    detail: [
      "By measuring how fast space is expanding today and mapping tiny temperature ripples in the Big Bang's afterglow (the CMB), cosmologists wind the clock backward to when everything was extremely hot and dense.",
      "The Earth and Solar System are about **4.5–4.6 billion years old** — roughly one-third the age of the universe.",
      "Active research continues on the 'Hubble tension' — a small mismatch between different ways of measuring today's expansion rate — which could nudge details of the model."
    ],
    simple: "Scientists estimate the universe is about 13.8 billion years old, based on measuring how fast galaxies drift apart and studying the faint leftover glow from the Big Bang.",
    topicLabel: "Cosmology",
    kind: "concept",
    link: "pages/cosmology.html",
    linkLabel: "Open cosmology guide",
    suggestions: ["What is the Big Bang?", "How old is Earth?", "Why is space dark?"]
  },
  {
    id: "closest-galaxy",
    q: "What is the closest galaxy to the Milky Way?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["galaxy", "galaxies", "milky way"],
    aspects: ["closest", "nearest", "closest galaxy", "nearest galaxy", "neighbor", "neighbour"],
    avoid: ["star", "planet", "collide", "collision", "merge"],
    direct: "The closest **large spiral galaxy** to the Milky Way is the **Andromeda Galaxy (M31)**, about **2.5 million light-years** away. However, dozens of much smaller **dwarf satellite galaxies** are far closer — including the **Sagittarius Dwarf** (~70,000 ly) and the **Large Magellanic Cloud** (~163,000 ly).",
    detail: [
      "The **Canis Major Overdensity** (~25,000 ly from the Sun) is sometimes cited as the closest dwarf galaxy, though astronomers debate whether it is a separate disrupted galaxy or part of the warped Milky Way disk.",
      "The **Large and Small Magellanic Clouds** are easy naked-eye sights from the Southern Hemisphere and are actively forming stars.",
      "Andromeda is approaching us and will merge with the Milky Way in roughly 4–5 billion years (though recent simulations suggest a ~50/50 chance of a near-miss or delayed merger)."
    ],
    simple: "The nearest big galaxy like ours is Andromeda, about 2.5 million light-years away. Several tiny dwarf galaxies orbit even closer to the Milky Way, like the Large Magellanic Cloud (163,000 light-years away).",
    topicLabel: "Andromeda Galaxy",
    kind: "galaxy",
    link: "pages/galaxies.html",
    linkLabel: "Open galaxies guide",
    suggestions: ["What happens when the Milky Way and Andromeda collide?", "Tell me about Andromeda Galaxy", "What is the difference between a galaxy and a nebula?"]
  },
  {
    id: "gravity-explain",
    q: "What is gravity?",
    type: "what",
    types: ["what", "how", "why", "explain", "definition"],
    topics: ["gravity", "gravitation"],
    aspects: ["what is", "how does", "work", "works", "cause", "causes", "gravity", "pull", "force", "explain"],
    avoid: ["quantum", "wave", "waves", "black hole", "bend light", "orbit the sun", "tide", "mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "sun"],
    direct: "Gravity is the universal attraction between objects with mass and energy. Newton described it as a pulling force proportional to mass and weaker with distance squared; **Einstein's general relativity** explains it more deeply as **mass and energy curving spacetime**, and objects simply following the straightest paths through that curvature.",
    detail: [
      "Gravity holds planets around stars, moons around planets, and stars inside galaxies — and keeps your feet on Earth.",
      "Although it dominates on cosmic scales because it only attracts and never cancels out, gravity is by far the **weakest** of the four fundamental forces (a tiny fridge magnet can lift a paperclip against the pull of the entire Earth!).",
      "Changes in gravity propagate at the **speed of light** as gravitational waves. Reconciling gravity with quantum mechanics remains one of physics' biggest unsolved problems."
    ],
    simple: "Gravity is what pulls anything with mass together — it keeps you on Earth and keeps Earth orbiting the Sun. Einstein showed it happens because heavy objects bend space and time around them, like a bowling ball pressing down on a trampoline.",
    topicLabel: "Gravity",
    kind: "concept",
    link: "pages/quantum-gravity.html",
    linkLabel: "Open gravity guide",
    suggestions: ["Why do planets orbit the Sun?", "Why do black holes bend light?", "How do gravitational waves travel?"]
  },
  {
    id: "speed-of-light",
    q: "How fast is light?",
    type: "what",
    types: ["what", "how", "explain", "definition"],
    topics: ["speed of light", "light"],
    aspects: ["how fast", "speed", "velocity", "km/s", "mph", "travel", "travels", "fast is light", "speed of light"],
    avoid: ["near the speed of light", "traveled near", "traveling near", "bend", "black hole", "gravitational wave", "light-year", "light year", "sky blue"],
    direct: "In a vacuum, light travels at **299,792 km/s** (about **186,282 miles/s**, or **~1.08 billion km/h**) — the cosmic speed limit. Nothing carrying mass or information can travel faster through empty space.",
    detail: [
      "At that speed, light circles Earth's equator about **7.5 times in a single second**, reaches the Moon in **1.3 seconds**, and arrives from the Sun in **8 minutes 20 seconds**.",
      "Light slows slightly when passing through water or glass (which causes refraction and lenses to work), but always travels at *c* in a vacuum.",
      "One **light-year** is the distance light travels in one Julian year: about **9.46 trillion km**."
    ],
    simple: "Light zooms through empty space at almost 300,000 kilometres every second — fast enough to zip around Earth over seven times in one second! It takes 1.3 seconds to reach the Moon and about 8 minutes to reach us from the Sun.",
    topicLabel: "Speed of light",
    kind: "concept",
    link: "pages/quantum-gravity.html",
    linkLabel: "Open relativity guide",
    suggestions: ["What is a light-year?", "What would happen if you traveled near the speed of light?", "How far is TRAPPIST-1e?"]
  },
  {
    id: "alien-life",
    q: "Is there life on other planets?",
    type: "can",
    types: ["can", "yesno", "what", "why", "explain"],
    topics: ["alien", "aliens", "life", "extraterrestrial", "civilization", "civilisation"],
    aspects: ["other planets", "outer space", "space", "universe", "real", "exist", "exists", "alone", "find", "found", "intelligent", "life on", "mars", "europa"],
    direct: "**Not yet confirmed.** Scientists have found zero conclusive proof of life anywhere beyond Earth so far — but the universe contains trillions of planets, including many rocky worlds and icy ocean moons with ingredients friendly to life.",
    detail: [
      "**Best targets nearby:** Ancient Martian lakebeds (sampled by Perseverance), plus subsurface saltwater oceans inside Jupiter's moon **Europa** and Saturn's moon **Enceladus** (which erupts organic-rich plumes).",
      "**Beyond the Solar System:** Telescopes like JWST inspect the air of rocky exoplanets such as the TRAPPIST-1 worlds for potential **biosignatures** (gases like oxygen, methane or combinations out of equilibrium), though non-living chemistry can mimic hints.",
      "**The Fermi paradox:** With so many potentially habitable worlds, why haven't we heard from anyone? Ideas range from life or intelligence being rare, to vast distances and short civilization lifetimes."
    ],
    simple: "Nobody has found proof of alien life yet. Still, space is huge and full of planets and ocean moons with water and chemistry like Earth's, so scientists are actively searching Mars, Europa, Enceladus and distant exoplanets.",
    topicLabel: "Astrobiology",
    kind: "concept",
    link: "pages/astrobiology.html",
    linkLabel: "Open astrobiology guide",
    suggestions: ["Tell me about Europa", "Tell me about Enceladus", "How do scientists discover exoplanets?"]
  },
  {
    id: "comet-tail",
    q: "Why do comets have tails?",
    type: "why",
    types: ["why", "how", "explain", "what"],
    topics: ["comet", "comets"],
    aspects: ["tail", "tails", "glow", "glows", "away from the sun", "point away"],
    direct: "Comets grow tails when sunlight warms their icy nucleus near the Sun, turning frozen gases into a glowing cloud (coma). Sunlight pressure pushes dust into a curved yellowish **dust tail**, while the solar wind sweeps charged gas into a straight blue **ion tail** — so both tails always point **away from the Sun**, even as the comet moves away.",
    detail: [
      "Far from the Sun in the Kuiper Belt or Oort Cloud, a comet is just a dark, quiet chunk of ice, rock and dust with no tail at all.",
      "Because the solar wind streams radially outward from the Sun, when a comet is heading *away* from the Sun its tail actually streams out *in front* of it!"
    ],
    simple: "When a comet gets close to the Sun, heat turns its ice into gas and dust. Sunlight and the solar wind blow that gas and dust away like a cosmic hairdryer, so a comet's tail always points away from the Sun.",
    topicLabel: "Comet",
    kind: "comet",
    link: "pages/asteroids-comets.html",
    linkLabel: "Open asteroids & comets guide",
    suggestions: ["What is the difference between a comet and an asteroid?", "Tell me about Halley's Comet", "What is a meteor?"]
  },
  {
    id: "solar-flare",
    q: "What is a solar flare?",
    type: "what",
    types: ["what", "definition", "explain", "why", "how"],
    topics: ["solar flare", "solar flares", "solar storm", "cme", "coronal mass ejection"],
    aspects: ["what is", "flare", "flares", "storm", "cme", "coronal mass", "earth", "aurora", "happen", "happens", "cause", "causes", "dangerous"],
    direct: "A **solar flare** is a sudden, intense flash of radiation on the Sun caused when twisted magnetic field lines snap and reconnect, releasing huge bursts of X-rays, ultraviolet light and radio waves. Large flares often happen alongside **coronal mass ejections (CMEs)** — giant clouds of plasma hurled into space that can trigger dazzling auroras and disrupt satellites or power grids on Earth.",
    detail: [
      "Flare light arrives at Earth in about **8 minutes** and can briefly disrupt high-frequency radio signals; a fast CME arrives in **1 to 3 days** and triggers geomagnetic storms.",
      "Earth's **magnetic field and atmosphere** shield people on the ground safely, though astronauts, polar flights, GPS accuracy, satellites and long power lines need advance space-weather forecasts."
    ],
    simple: "A solar flare is a giant burst of energy from tangled magnetic fields on the Sun. Sometimes it launches a cloud of charged gas toward Earth, which creates bright northern and southern lights (auroras) and can temporarily glitch satellites or radio signals.",
    topicLabel: "Solar weather",
    kind: "concept",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["What causes the aurora?", "Why does the Sun shine?", "What is the closest star to Earth?"]
  },
  {
    id: "tallest-volcano",
    q: "What is the tallest mountain in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["mountain", "volcano", "solar system", "mars"],
    aspects: ["tallest", "highest", "biggest volcano", "tallest volcano", "tallest mountain", "highest mountain", "olympus mons"],
    avoid: ["earth", "everest", "deepest", "cliff", "canyon", "chasm"],
    direct: "**Olympus Mons** on Mars is the tallest known volcano and mountain in the Solar System, towering roughly **22 km (13.6 miles)** above the surrounding Martian plains — about **2.5 times Mount Everest's height above sea level**.",
    detail: [
      "Its base spans around **600 km across**, roughly the area of Italy or Arizona, and it formed as a giant shield volcano built by repeated fluid lava flows.",
      "Olympus Mons could grow so enormous because Mars has weaker gravity than Earth and no moving tectonic plates, so lava kept piling up in the exact same spot for millions of years.",
      "(On the asteroid **Vesta**, the Rheasilvia central peak rises a comparable ~22 km from its crater floor.)"
    ],
    simple: "The tallest volcano in our Solar System is Olympus Mons on Mars — about 22 km high, more than twice as tall as Mount Everest, and wide enough to cover Italy!",
    topicLabel: "Olympus Mons",
    kind: "feature",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Why is Mars red?", "Tell me about Mars", "Tell me about Valles Marineris"]
  },
  {
    id: "how-old-earth-sun",
    q: "How old is Earth?",
    type: "what",
    types: ["what", "how", "explain", "definition"],
    topics: ["earth", "solar system"],
    aspects: ["old", "age", "how old", "formed", "born", "billion years"],
    avoid: ["universe", "moon", "sun", "mars", "jupiter"],
    direct: "Earth is about **4.54 billion years old** (within ±50 million years), determined by radiometric dating of the oldest meteorites and ancient zircon crystals.",
    detail: [
      "The Sun formed slightly earlier, around **4.6 billion years ago**, from a collapsing cloud of gas and dust; Earth and the other planets assembled from the surrounding protoplanetary disk.",
      "Earth's **Moon** formed soon afterward, roughly **4.5 billion years ago**, probably from debris ejected after a Mars-sized body (Theia) collided with the young Earth."
    ],
    simple: "Earth is about 4.54 billion years old — scientists worked that out by measuring radioactive elements inside ancient rocks and meteorites from the birth of our Solar System.",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["How old is the universe?", "How did the Solar System form?", "What will happen when the Sun dies?"]
  },
  {
    id: "neutron-star-def",
    q: "What is a neutron star?",
    type: "definition",
    types: ["what", "definition", "explain", "how"],
    topics: ["neutron star", "neutron stars"],
    aspects: ["what is", "what are", "neutron star", "neutron stars", "dense", "density", "formed", "made of"],
    avoid: ["black hole", "become a black hole", "turn into", "pulsar"],
    direct: "A **neutron star** is the ultra-dense collapsed core left behind after a massive star explodes as a supernova. It packs roughly **1.4 to 2.2 times the Sun's mass** into a ball only about **20 km (12 miles) wide** — so dense that a teaspoon of its material would weigh billions of tonnes on Earth.",
    detail: [
      "Gravity crushes protons and electrons together into neutrons, halted only by quantum **neutron degeneracy pressure** and the strong nuclear force.",
      "Many spin tens to hundreds of times per second and emit lighthouse-like beams of radio waves or X-rays (**pulsars**); those with extreme magnetic fields are **magnetars**.",
      "If a neutron star gains too much mass (roughly beyond 2–3 solar masses), nothing can hold it up and it collapses into a **black hole**."
    ],
    simple: "A neutron star is the super-squeezed leftover core of a giant star that exploded. It weighs more than the Sun but is only the size of a city, so it's unbelievably heavy and spins super fast.",
    topicLabel: "Neutron star",
    kind: "concept",
    link: "pages/neutron-stars.html",
    linkLabel: "Open neutron stars guide",
    suggestions: ["Can a neutron star become a black hole?", "What is a pulsar?", "What is a supernova?"]
  },
  {
    id: "sun-age",
    q: "How old is the Sun?",
    type: "what",
    types: ["what", "how", "explain", "definition"],
    topics: ["sun", "solar"],
    aspects: ["old", "age", "how old", "born", "formed", "when did"],
    avoid: ["die", "dies", "death", "end", "future", "disappear", "earth", "universe"],
    direct: "The Sun is about **4.6 billion years old** — roughly halfway through its life as a stable main-sequence yellow dwarf star.",
    detail: [
      "It formed when a dense clump in a giant molecular cloud collapsed under gravity and ignited hydrogen fusion in its core.",
      "It has enough core hydrogen to shine steadily for roughly **5 billion more years** before swelling into a red giant and eventually ending as a cooling white dwarf."
    ],
    simple: "Our Sun is about 4.6 billion years old — right around middle age for a star like it! It will keep shining for roughly 5 billion more years.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["What will happen when the Sun dies?", "Why does the Sun shine?", "How old is Earth?"]
  },
  {
    id: "mars-distance-earth",
    q: "How far is Mars from Earth?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["mars"],
    aspects: ["from earth", "to mars", "far is mars", "distance to mars", "closest approach", "away from earth"],
    avoid: ["from the sun", "travel", "how long"],
    direct: "The distance between Earth and Mars constantly changes because both planets orbit the Sun at different speeds. On average it is about **225 million km (140 million miles)**, ranging from roughly **54.6 million km** at the closest possible approach to **401 million km** when on opposite sides of the Sun.",
    detail: [
      "Radio signals take anywhere from about **3 minutes** (closest) to **22 minutes** (farthest) to travel one way between Earth and Mars.",
      "Favorable launch windows for spacecraft happen roughly every **26 months**; a chemical-rocket trip usually takes **6 to 9 months**."
    ],
    simple: "Because Earth and Mars both circle the Sun at different speeds, the gap changes all the time — from about 55 million km when they're closest, up to 401 million km when they're on opposite sides of the Sun (around 225 million km on average).",
    topicLabel: "Mars",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["How long would it take to get to Mars?", "Why is Mars red?", "Tell me about Mars"]
  },
  {
    id: "moon-shine",
    q: "Why does the Moon shine?",
    type: "why",
    types: ["why", "how", "explain", "what", "yesno"],
    topics: ["moon", "lunar", "moonlight"],
    aspects: ["shine", "shines", "shining", "glow", "glows", "glowing", "bright", "light up", "reflect", "reflects", "light from"],
    avoid: ["phase", "phases", "same side", "disappear", "eclipse", "tide", "walk"],
    direct: "The Moon shines because it **reflects sunlight** — it produces no visible light of its own. Sunlight strikes the Moon's dusty rocky surface, bounces off, and reaches Earth about **1.3 seconds** later as moonlight.",
    detail: [
      "The Moon is actually quite dark: its average albedo (reflectivity) is only about **12%**, roughly like worn asphalt. It looks brilliantly white in the night sky only because the sky behind it is dark and the Sun illuminates it fiercely.",
      "Different parts of the Moon's sunlit half face Earth as it orbits us, which creates the **Moon's phases** (new, crescent, quarter, gibbous and full).",
      "During a crescent phase you can also see **earthshine** — faint sunlight bouncing off Earth onto the Moon's dark side and back to us."
    ],
    simple: "The Moon doesn't make its own light — it acts like a giant dusty mirror reflecting sunlight toward Earth. It looks bright against the dark night sky even though its rock is actually as dark as asphalt!",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Why does the Moon have phases?", "Why does the Moon always show the same side to Earth?", "How far away is the Moon?"]
  },
  {
    id: "milky-way-stars",
    q: "How many stars are in the Milky Way?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["milky way", "our galaxy"],
    aspects: ["how many stars", "stars", "number of stars", "count", "stars are in"],
    avoid: ["andromeda", "universe", "closest galaxy"],
    direct: "The Milky Way contains an estimated **100 billion to 400 billion stars**, with most astronomers quoting roughly **200 billion** as a middle figure.",
    detail: [
      "We can't count every star directly because we live inside the disk and thick clouds of dust hide much of the galaxy's far side. Astronomers estimate the total from the galaxy's brightness, mass (including gas and dark matter) and the typical ratio of small dim red dwarfs to bright stars.",
      "Most Milky Way stars are small, faint **red dwarfs** that are far too dim to see with the naked eye — even the nearest one, Proxima Centauri, needs a telescope.",
      "The Milky Way also hosts at least as many **planets** — likely hundreds of billions."
    ],
    simple: "Scientists estimate there are between 100 billion and 400 billion stars in the Milky Way — so many that counting them one per second would take thousands of years!",
    topicLabel: "Milky Way",
    kind: "galaxy",
    link: "pages/galaxies.html",
    linkLabel: "Open galaxies guide",
    suggestions: ["What is the closest galaxy to the Milky Way?", "What is the biggest star in the universe?", "Tell me about the Milky Way"]
  },
  {
    id: "sun-core",
    q: "What is the core of the Sun?",
    type: "what",
    types: ["what", "definition", "explain", "how"],
    topics: ["sun", "solar"],
    aspects: ["core", "center", "centre", "inside the sun", "heart of the sun", "middle of the sun"],
    avoid: ["how far", "distance", "age", "how old", "die", "dies", "disappear"],
    direct: "The **core of the Sun** is its ultra-hot, ultra-dense central region (about the inner **25%** of the Sun's radius), where temperatures reach **~15 million °C (27 million °F)** and **nuclear fusion** turns roughly **600 million tonnes of hydrogen into helium every second**.",
    detail: [
      "Pressure at the core is around **250 billion times Earth's atmospheric pressure**, and its density is about **150 g/cm³** — roughly 13 times denser than lead, yet still a plasma because of the extreme heat.",
      "Energy starts as gamma rays in the core and takes **tens of thousands to hundreds of thousands of years** to diffuse outward through the radiative and convective zones before shining away as sunlight.",
      "The core holds only about 1.6% of the Sun's volume, yet contains roughly a third of its mass and generates virtually all of its energy."
    ],
    simple: "The Sun's core is the super-hot, super-squeezed engine at its center — around 15 million °C — where hydrogen atoms fuse into helium and create all the light and heat the Sun gives off.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["Why does the Sun shine?", "How hot is the Sun?", "How old is the Sun?"]
  },
  {
    id: "sun-distance-earth",
    q: "How far is the Sun from Earth?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["sun", "solar"],
    aspects: ["from earth", "to the sun", "far is the sun", "distance to the sun", "away from earth"],
    avoid: ["disappear", "die", "shine", "core", "age", "old"],
    direct: "The Sun is an average of **149.6 million km (93 million miles)** from Earth — a distance defined as **1 astronomical unit (AU)**. Because Earth's orbit is slightly elliptical, it ranges from **147.1 million km** (perihelion, early January) to **152.1 million km** (aphelion, early July).",
    detail: [
      "Sunlight takes about **8 minutes and 20 seconds** to travel from the Sun to Earth.",
      "At highway speed (100 km/h), driving nonstop to the Sun would take about **170 years**."
    ],
    simple: "The Sun is about 150 million km (93 million miles) away from Earth — scientists call that distance 1 AU. Sunlight takes about 8 minutes and 20 seconds to reach us.",
    topicLabel: "Sun",
    kind: "star",
    link: "pages/sun.html",
    linkLabel: "Open Sun page",
    suggestions: ["What happens if the Sun suddenly disappears?", "How fast is light?", "How far is Mars from Earth?"]
  },
  {
    id: "jupiter-grs",
    q: "Why does Jupiter have a Great Red Spot?",
    type: "why",
    types: ["why", "how", "what", "explain", "definition"],
    topics: ["great red spot", "jupiter"],
    aspects: ["great red spot", "red spot", "giant storm", "big storm"],
    direct: "Jupiter's **Great Red Spot** is a colossal, high-pressure **anticyclonic storm** trapped between two opposing east–west jet streams in Jupiter's southern hemisphere. With **no solid ground** to create friction and slow it down, it has persisted for at least **190 to 350+ years**.",
    detail: [
      "It spans roughly **16,000 km across** — wider than Earth — with outer winds exceeding **400 km/h (250 mph)** spinning counter-clockwise every ~6 Earth days.",
      "Its rusty reddish color likely comes from trace gases like ammonia and acetylene reacting with ultraviolet sunlight high in Jupiter's atmosphere.",
      "The storm has been slowly shrinking over the past century, though astronomers are not sure if it will eventually dissipate or stay stable."
    ],
    simple: "The Great Red Spot is a hurricane wider than Earth stuck between two fast wind bands on Jupiter. Because Jupiter has no solid ground to slow storms down, it has kept spinning for centuries!",
    topicLabel: "Great Red Spot",
    kind: "feature",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["Tell me about Jupiter", "Compare Jupiter and Saturn.", "What is the largest planet?"]
  },
  {
    id: "saturn-rings-count",
    q: "How many rings does Saturn have?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["saturn"],
    aspects: ["how many rings", "number of rings", "rings does saturn", "count of rings"],
    direct: "Saturn has **7 main named rings** (labeled **A, B, C, D, E, F and G** in order of discovery) — though close-up spacecraft views show they break down into **thousands of narrower ringlets** separated by gaps like the Cassini Division.",
    detail: [
      "From closest to farthest from Saturn, the main rings run: **D, C, B, A, F, G, E**.",
      "The bright **A, B and C rings** are the most prominent and easily seen from Earth in a small telescope; the **Cassini Division** is a ~4,800 km gap between the B and A rings cleared by a resonance with the moon Mimas.",
      "Saturn's tiny moon **Enceladus** feeds the wide, faint **E ring** with icy water plumes erupting from its south pole."
    ],
    simple: "Saturn has 7 main rings (named A through G), but up close they are actually made of thousands of tiny icy ringlets circling together!",
    topicLabel: "Saturn",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["How are Saturn's rings formed?", "Compare Jupiter and Saturn.", "How many moons does Saturn have?"]
  },
  {
    id: "moon-size-vs-earth",
    q: "How big is the Moon compared to Earth?",
    type: "what",
    types: ["what", "how", "difference", "explain"],
    topics: ["moon", "lunar"],
    aspects: ["compared to earth", "than earth", "size of the moon", "fit inside earth", "moon vs earth", "earth vs moon", "big is the moon"],
    direct: "The Moon is about **one-quarter (27%) of Earth's diameter** (**3,475 km** vs **12,742 km**), has roughly **1.2% of Earth's mass**, and **about 50 Moons** could fit inside Earth by volume.",
    detail: [
      "Its surface area is about 38 million km² — slightly smaller than Asia — and its **surface gravity is 1.62 m/s² (about 1/6 of Earth's)**.",
      "Compared with other moons in the Solar System, Earth's Moon is unusually large relative to its host planet (only Pluto's Charon is larger proportionally)."
    ],
    simple: "The Moon is about 1/4 as wide as Earth — roughly the width of the United States across — and about 50 Moons would fit inside Earth!",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["How far away is the Moon?", "Why does the Moon shine?", "Why does the Moon always show the same side to Earth?"]
  },
  {
    id: "earth-magnetic-field",
    q: "How does Earth's magnetic field work?",
    type: "how",
    types: ["how", "why", "what", "explain", "definition"],
    topics: ["earth", "magnetic field", "magnetosphere"],
    aspects: ["magnetic field", "magnetosphere", "magnetic", "compass", "shield", "dynamo", "geodynamo"],
    direct: "Earth's magnetic field is generated by a **geodynamo** deep inside the planet: swirling, electrically conducting **liquid iron and nickel** in the **outer core** (driven by heat convection and Earth's rotation) create giant electric currents that act like a bar magnet.",
    detail: [
      "The resulting **magnetosphere** extends tens of thousands of kilometres into space, deflecting most charged particles from the **solar wind** and shielding our atmosphere and satellites.",
      "Some solar wind particles funnel down near the poles, colliding with oxygen and nitrogen to paint glowing **auroras** (Northern and Southern Lights).",
      "The magnetic poles slowly drift and occasionally **flip** (roughly every few hundred thousand years on average), though flips happen gradually over thousands of years."
    ],
    simple: "Deep inside Earth, churning liquid iron in the outer core acts like a giant electricity generator, turning Earth into a huge magnet. That invisible magnetic bubble blocks harmful charged particles from the Sun and creates the Northern and Southern Lights!",
    topicLabel: "Earth",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What causes the aurora?", "What is a solar flare?", "What is the speed of Earth on its own axis?"]
  },
  {
    id: "tallest-cliff",
    q: "What is the tallest cliff in the Solar System?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["cliff", "solar system", "miranda", "verona rupes"],
    aspects: ["tallest", "highest", "biggest", "cliff", "verona rupes"],
    avoid: ["volcano", "mountain", "canyon"],
    direct: "**Verona Rupes** on Uranus's moon **Miranda** is the tallest known cliff in the Solar System, estimated at roughly **20 km (12 miles) high** — about 10 times deeper than the Grand Canyon.",
    detail: [
      "Because Miranda's gravity is so weak (~0.079 m/s², less than 1% of Earth's), falling from the top of Verona Rupes would take **about 12 minutes**.",
      "It was imaged during Voyager 2's 1986 flyby and likely formed from massive tectonic fracturing in Miranda's icy crust."
    ],
    simple: "Verona Rupes on Uranus's moon Miranda is the tallest known cliff in our Solar System — about 20 km high, ten times taller than the Grand Canyon walls! Miranda's gravity is so weak that a drop from the top would take around 12 minutes.",
    topicLabel: "Miranda",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Tell me about Miranda", "What is the tallest mountain in the Solar System?", "Tell me about Uranus"]
  },
  {
    id: "brightest-planet",
    q: "What is the brightest planet in the night sky?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["planet", "planets", "night sky"],
    aspects: ["brightest", "shiniest", "brightest planet"],
    avoid: ["star", "galaxy", "moon"],
    direct: "**Venus** is the brightest planet in Earth's sky — and the brightest natural object after the Sun and Moon — reaching an apparent magnitude of about **−4.9**.",
    detail: [
      "Its dense sulfuric-acid clouds reflect about **75%** of incoming sunlight (high albedo), and it orbits closer to Earth than any giant planet.",
      "It is often called the **Morning Star** or **Evening Star** because it always appears near the Sun around dawn or dusk."
    ],
    simple: "Venus is the brightest planet in our sky! Its thick white clouds bounce back lots of sunlight, making it shine brighter than every star after the Sun and Moon.",
    topicLabel: "Venus",
    kind: "planet",
    link: "pages/planets.html",
    linkLabel: "Open planets guide",
    suggestions: ["What is the brightest star in the night sky?", "What is the hottest planet?", "Tell me about Venus"]
  },
  {
    id: "closest-exoplanet",
    q: "What is the closest exoplanet to Earth?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["exoplanet", "exoplanets", "extrasolar planet"],
    aspects: ["closest", "nearest", "closest exoplanet", "nearest exoplanet"],
    avoid: ["star", "galaxy", "moon"],
    direct: "**Proxima Centauri b** is the closest confirmed exoplanet to Earth, orbiting the red dwarf **Proxima Centauri** about **4.24 light-years** away in the Alpha Centauri system.",
    detail: [
      "It has a minimum mass of about **1.07 Earth masses** and completes an orbit every **11.2 days** inside its star's habitable zone.",
      "Because Proxima Centauri flares violently in X-rays and ultraviolet light, astronomers still debate whether Proxima b keeps an atmosphere or surface water. (The same star also hosts **Proxima d**, a lighter planet orbiting even closer.)"
    ],
    simple: "The closest known planet outside our Solar System is Proxima Centauri b, about 4.24 light-years away. It's roughly Earth-sized, though its tiny star shoots out strong flares.",
    topicLabel: "Proxima Centauri b",
    kind: "exoplanet",
    link: "pages/exoplanets.html",
    linkLabel: "Open exoplanet catalog",
    suggestions: ["What is the closest star to Earth?", "How do scientists discover exoplanets?", "How far is TRAPPIST-1e?"]
  },
  {
    id: "brown-dwarf-def",
    q: "What is a brown dwarf?",
    type: "definition",
    types: ["what", "definition", "explain", "how", "why"],
    topics: ["brown dwarf", "brown dwarfs"],
    aspects: ["what is", "what are", "brown dwarf", "brown dwarfs", "failed star", "define"],
    direct: "A **brown dwarf** is a substellar object often called a **\"failed star\"** — heavier than a giant planet (~**13 to 80 Jupiter masses**), yet too light to ignite steady hydrogen fusion in its core like a true star.",
    detail: [
      "Brown dwarfs briefly fuse **deuterium** (heavy hydrogen) and, above ~65 Jupiter masses, **lithium**, giving them a faint infrared glow as they slowly cool over billions of years.",
      "They bridge the gap between gas-giant planets like Jupiter and the smallest red-dwarf stars."
    ],
    simple: "A brown dwarf is bigger than Jupiter but too small to turn into a real shining star. It glows dimly in infrared light as it cools down — like a giant 'failed star'.",
    topicLabel: "Brown dwarf",
    kind: "concept",
    link: "pages/stars.html",
    linkLabel: "Open stars guide",
    suggestions: ["What is a red dwarf?", "How do stars form?", "What is the biggest star in the universe?"]
  },
  {
    id: "moon-formation",
    q: "How was the Moon formed?",
    type: "how",
    types: ["how", "why", "what", "explain"],
    topics: ["moon", "lunar"],
    aspects: ["form", "formed", "formation", "born", "created", "origin", "theia", "come from"],
    avoid: ["phase", "phases", "shine", "disappear", "same side", "walk"],
    direct: "Most evidence points to the **giant-impact hypothesis**: about **4.5 billion years ago**, a Mars-sized protoplanet nicknamed **Theia** smashed into the young Earth, blasting a vast ring of vaporized rock and debris into orbit that clumped together to form the Moon.",
    detail: [
      "Apollo moon rocks match Earth's oxygen-isotope ratios almost identically and are low in iron — exactly what you expect when lunar material comes mostly from Earth's outer mantle rather than a captured asteroid.",
      "The Moon originally formed much closer to Earth (making tides enormous and Earth's day only hours long) and has been spiraling outward at **~3.8 cm per year** ever since."
    ],
    simple: "About 4.5 billion years ago, a Mars-sized planet slammed into young Earth. A huge cloud of hot rock splashed into orbit around Earth and stuck together to become the Moon!",
    topicLabel: "Moon",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Why does the Moon shine?", "Why does the Moon always show the same side to Earth?", "How big is the Moon compared to Earth?"]
  },
  {
    id: "milky-way-mass",
    q: "What is the mass of the Milky Way?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["milky way", "our galaxy"],
    aspects: ["mass", "heavy", "weight", "weigh", "mass of"],
    avoid: ["stars", "closest", "collide"],
    direct: "Astronomers estimate the Milky Way's total mass — including **dark matter**, stars, gas and dust — at roughly **1 to 1.5 trillion solar masses** (around **2 × 10⁴² kg**), though estimates vary depending on how far out the dark-matter halo is measured.",
    detail: [
      "Most of that mass (~**85–90%**) is invisible **dark matter** holding the galaxy together.",
      "All of the Milky Way's **100–400 billion stars** plus interstellar gas account for only about **60–100 billion solar masses** of ordinary matter."
    ],
    simple: "Our entire Milky Way galaxy weighs around 1 to 1.5 trillion times more than our Sun — and most of that weight is invisible dark matter!",
    topicLabel: "Milky Way",
    kind: "galaxy",
    link: "pages/galaxies.html",
    linkLabel: "Open galaxies guide",
    suggestions: ["How many stars are in the Milky Way?", "What is dark matter?", "What is the closest galaxy to the Milky Way?"]
  },
  {
    id: "europa-ocean",
    q: "How deep is Europa's ocean?",
    type: "what",
    types: ["what", "how", "explain"],
    topics: ["europa"],
    aspects: ["ocean", "deep", "depth", "ice shell", "water", "liquid"],
    avoid: ["temperature", "hot", "cold"],
    direct: "Europa's global subsurface saltwater ocean is estimated to be **60 to 150 km (40 to 100 miles) deep**, hidden beneath an ice shell roughly **15 to 25 km thick** — potentially holding **more than twice as much water** as all of Earth's oceans combined.",
    detail: [
      "Because Europa orbits close to Jupiter, **tidal flexing** stretches its interior and keeps the ocean liquid despite surface temperatures around **−170 °C (102 K)**.",
      "NASA's **Europa Clipper** (launched October 2024) arrives at Jupiter in **April 2030** to measure the ice shell and ocean depth directly."
    ],
    simple: "Under Europa's thick icy crust lies a giant salty ocean estimated at 60 to 150 km deep — way deeper than Earth's oceans, with over twice as much water!",
    topicLabel: "Europa",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Tell me about Europa", "Is there life on other planets?", "Tell me about Enceladus"]
  },
  {
    id: "voyager-interstellar",
    q: "When did Voyager 1 enter interstellar space?",
    type: "what",
    types: ["what", "when", "explain", "yesno"],
    topics: ["voyager 1", "voyager"],
    aspects: ["interstellar", "heliopause", "left the solar system", "leave the solar system", "enter interstellar", "crossed"],
    avoid: ["voyager 2", "speed", "fast"],
    direct: "**Voyager 1** entered **interstellar space** on **25 August 2012** when it crossed the **heliopause** — about **121 AU (~18 billion km)** from the Sun — becoming the first human-made object to leave the Sun's solar-wind bubble.",
    detail: [
      "Its twin, **Voyager 2**, crossed the heliopause six years later on **5 November 2018** at roughly **119 AU**.",
      "Cruising outward at about **17 km/s (~61,500 km/h)**, Voyager 1 is now over **25 billion km (170+ AU)** from Earth, yet still takes roughly **300 years** to reach the inner edge of the Oort Cloud (so it hasn't left the Sun's full gravitational realm!)."
    ],
    simple: "Voyager 1 crossed out of the Sun's solar-wind bubble into interstellar space on 25 August 2012 — the first human-made spacecraft ever to do it! Voyager 2 followed on 5 November 2018.",
    topicLabel: "Voyager 1 & 2",
    kind: "space mission",
    link: "pages/missions/voyager.html",
    linkLabel: "Open Voyager page",
    suggestions: ["What is the speed of Voyager 1?", "Tell me about Voyager 1", "What is the fastest spacecraft?"]
  },
  {
    id: "titan-atmosphere",
    q: "What is Titan's atmosphere made of?",
    type: "what",
    types: ["what", "explain", "definition"],
    topics: ["titan"],
    aspects: ["atmosphere", "air", "made of", "composed", "gas", "gases", "nitrogen", "methane", "pressure"],
    direct: "Titan's thick, hazy atmosphere is about **94–95% nitrogen** and roughly **5% methane** (with traces of hydrogen and complex organic molecules). Its surface pressure is **~1.45 times Earth's** — dense enough that humans would need oxygen masks and heating, not a full pressurized space suit!",
    detail: [
      "Sunlight breaks methane high in the sky into complex carbon–hydrogen–nitrogen haze molecules (**tholins**), giving Titan its iconic orange glow.",
      "At Titan's frigid **−179 °C**, methane plays the role water does on Earth: forming clouds, rain, rivers, lakes and seas."
    ],
    simple: "Titan's thick orange air is mostly nitrogen (about 95%, even more than Earth's 78%!) mixed with about 5% methane — so thick it feels slightly denser than standing on Earth.",
    topicLabel: "Titan",
    kind: "moon",
    link: "pages/moons.html",
    linkLabel: "Open moons guide",
    suggestions: ["Tell me about Titan", "Tell me about Saturn", "Is there life on other planets?"]
  }
];
