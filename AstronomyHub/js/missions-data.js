window.MISSION_CATEGORY_LABELS = {
  earth: "Earth orbit",
  human: "Human spaceflight",
  moon: "Moon",
  mars: "Mars",
  outer: "Outer Solar System",
  small: "Small bodies",
  solar: "Sun",
  mercury: "Mercury",
  deep: "Space telescopes"
};

window.MISSION_CATEGORY_ORDER = [
  "moon",
  "mars",
  "outer",
  "small",
  "solar",
  "mercury",
  "deep",
  "human",
  "earth"
];

window.MISSION_LIBRARY_DATA = [
  {
    slug: "sputnik-1",
    name: "Sputnik 1",
    category: "earth",
    year: "1957",
    agency: "Soviet Union",
    launch: "4 October 1957",
    status: "Completed",
    destination: "Low Earth orbit",
    summary: "The first artificial satellite, a polished sphere whose radio beeps opened the Space Age and ignited the space race.",
    overview: [
      "Sputnik 1 was launched by the Soviet Union on 4 October 1957 from the Baikonur Cosmodrome. The 83.6-kilogram satellite was a pressurised metal sphere just 58 centimetres across, carrying four whiplash antennas and two radio transmitters. It circled Earth once every 96 minutes, passing over the planet at about 29,000 kilometres per hour.",
      "Its simple radio pulses were picked up by amateurs and tracking stations around the world. The signals lasted for three weeks before the batteries ran down, and Sputnik re-entered the atmosphere on 4 January 1958. The mission was short, but its political and technological impact was enormous."
    ],
    highlights: [
      "First artificial satellite placed in Earth orbit.",
      "First human-made radio signals transmitted from space.",
      "Demonstrated the Soviet R-7 rocket and the ability to reach orbit.",
      "Prompted the creation of NASA and a massive expansion of science education.",
      "Turned spaceflight from theory into a visible global competition."
    ],
    legacy: "Sputnik 1 began the Space Age and set off the race that would soon carry humans into orbit and to the Moon. Its name became shorthand for unexpected technological disruption.",
    fact: "Sputnik means \"fellow traveller\" in Russian. Its beeps were so influential that early satellite tracking became a civilian hobby almost overnight.",
    related: ["vostok-1", "apollo-11", "iss"]
  },
  {
    slug: "vostok-1",
    name: "Vostok 1",
    category: "human",
    year: "1961",
    agency: "Soviet Union",
    launch: "12 April 1961",
    status: "Completed",
    destination: "Low Earth orbit",
    summary: "Yuri Gagarin's single orbit made him the first human in space and proved that people could survive launch, weightlessness and re-entry.",
    overview: [
      "Vostok 1 lifted off on 12 April 1961 with Yuri Gagarin aboard. The flight lasted 108 minutes and completed one orbit of Earth. Gagarin reported that the view was beautiful and that Earth looked blue and fragile, a message that resonated around the world.",
      "The spacecraft was largely automatic because doctors were unsure how a human would respond to weightlessness. Gagarin ejected from the descent module and landed by parachute, a detail the Soviet Union concealed for years because it did not fit the official record for a piloted landing."
    ],
    highlights: [
      "First human being to travel into space.",
      "First crewed orbital flight, completing one circuit of Earth.",
      "Proved that humans could survive launch, orbit and re-entry.",
      "Made Gagarin an international symbol of exploration.",
      "Pushed the United States to accelerate its own crewed space programme."
    ],
    legacy: "Vostok 1 opened the era of human spaceflight. Gagarin's flight remains the benchmark for firsts, and 12 April is celebrated as the International Day of Human Space Flight.",
    fact: "Gagarin reportedly shouted \"Poyekhali!\" — \"Let's go!\" — as the rocket lifted off.",
    related: ["sputnik-1", "apollo-11", "iss"]
  },
  {
    slug: "iss",
    name: "International Space Station",
    category: "human",
    year: "1998",
    agency: "NASA / Roscosmos / ESA / JAXA / CSA",
    launch: "20 November 1998",
    status: "Active",
    destination: "Low Earth orbit",
    summary: "The largest international space station has hosted a continuous human presence since 2000 and remains a laboratory for science, technology and diplomacy.",
    overview: [
      "The International Space Station is a modular research complex assembled in orbit by the United States, Russia, Europe, Japan and Canada. The first element, Zarya, launched in November 1998; construction continued through more than 40 assembly flights, and the station has been continuously crewed since 2 November 2000.",
      "ISS crews conduct research in biology, materials science, Earth observation, physics and human health. The station also tests life-support systems, robotics and operations needed for longer journeys to the Moon and Mars. Commercial crew vehicles now routinely carry astronauts to and from the outpost."
    ],
    highlights: [
      "Largest human-made structure in orbit, spanning about the length of a football field.",
      "Continuous human presence in space for more than two decades.",
      "International laboratory for microgravity and life-science research.",
      "Testbed for commercial crew and cargo operations.",
      "Platform for Earth observation and education outreach."
    ],
    legacy: "The ISS demonstrated that long-duration spaceflight and large international partnerships can work. Its retirement is planned for around 2030, with commercial stations expected to follow.",
    fact: "The station orbits Earth about every 90 minutes, so its crew sees roughly 16 sunrises and sunsets each day.",
    related: ["vostok-1", "artemis-1", "sputnik-1"]
  },
  {
    slug: "apollo-8",
    name: "Apollo 8",
    category: "moon",
    year: "1968",
    agency: "NASA",
    launch: "21 December 1968",
    status: "Completed",
    destination: "Lunar orbit",
    summary: "The first crewed mission to leave Earth orbit and orbit the Moon returned the iconic Earthrise photograph and paved the way for Apollo 11.",
    overview: [
      "Apollo 8 carried Frank Borman, James Lovell and William Anders on a six-day mission to the Moon. Launched on 21 December 1968, the crew became the first humans to leave Earth orbit, travel to another world and see its far side with their own eyes.",
      "The spacecraft entered lunar orbit on Christmas Eve and made ten circuits. During the flight Anders photographed Earth rising above the lunar horizon, an image that became a symbol of planetary fragility. The crew closed the mission with a televised reading from Genesis and splashed down on 27 December."
    ],
    highlights: [
      "First crewed flight beyond Earth orbit.",
      "First humans to orbit the Moon.",
      "Produced the Earthrise photograph.",
      "Tested the command and service module on a lunar trajectory.",
      "Prepared the way for the first crewed Moon landing."
    ],
    legacy: "Apollo 8 proved that the Moon was reachable and that the Apollo hardware could operate there. Earthrise changed how many people thought about the planet's place in space.",
    fact: "The Earthrise photograph was taken during a roll of the spacecraft and was not part of the original photo plan.",
    related: ["apollo-11", "apollo-13", "artemis-1"]
  },
  {
    slug: "apollo-11",
    name: "Apollo 11",
    category: "moon",
    year: "1969",
    agency: "NASA",
    launch: "16 July 1969",
    status: "Completed",
    destination: "Moon — Sea of Tranquility",
    summary: "Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon while Michael Collins orbited above.",
    overview: [
      "Apollo 11 launched on 16 July 1969 with Neil Armstrong, Edwin \"Buzz\" Aldrin and Michael Collins. Four days later Armstrong and Aldrin flew the Lunar Module Eagle down to the Sea of Tranquility while Collins remained in lunar orbit aboard Columbia.",
      "Armstrong stepped onto the surface on 20 July 1969, followed by Aldrin. Their single moonwalk lasted about two and a half hours; they collected 21.55 kilograms of rock and soil, deployed experiments and planted the American flag. The crew returned to Earth on 24 July after an eight-day mission."
    ],
    highlights: [
      "First crewed landing on the Moon.",
      "First humans to walk on another world.",
      "Collected 21.55 kilograms of lunar samples.",
      "Deployed scientific instruments and a laser retroreflector.",
      "Fulfilled President Kennedy's goal within the decade."
    ],
    legacy: "Apollo 11 remains the defining achievement of the Space Age. Its samples continue to be studied, and the mission inspired generations of scientists and engineers.",
    fact: "The lunar module's guidance computer repeatedly raised 1202 alarms during descent; Armstrong took manual control and landed with very little fuel remaining.",
    related: ["apollo-8", "apollo-13", "apollo-17"]
  },
  {
    slug: "apollo-13",
    name: "Apollo 13",
    category: "moon",
    year: "1970",
    agency: "NASA",
    launch: "11 April 1970",
    status: "Completed",
    destination: "Moon — planned Fra Mauro landing",
    summary: "An oxygen tank explosion crippled the spacecraft, turning a lunar landing into a dramatic rescue that brought all three astronauts home.",
    overview: [
      "Apollo 13 launched on 11 April 1970 with James Lovell, John Swigert and Fred Haise. Two days later, an oxygen tank in the service module exploded and damaged the spacecraft's power and life-support systems. The planned lunar landing was abandoned.",
      "The crew used the lunar module as a lifeboat, relying on its engines, oxygen and batteries while Mission Control worked out a free-return path around the Moon. They built improvised carbon-dioxide scrubbers and endured a cold, rationed journey before splashing down safely on 17 April."
    ],
    highlights: [
      "Turned a failed lunar landing into a successful rescue.",
      "Used the lunar module as a lifeboat.",
      "Demonstrated extraordinary mission-control improvisation.",
      "Traveled farther from Earth than any Apollo crew.",
      "Brought all three astronauts home safely."
    ],
    legacy: "Apollo 13 is remembered as a \"successful failure\". The mission led to changes in spacecraft design and mission operations, and it became a case study in engineering under pressure.",
    fact: "The crew traveled about 400,000 kilometres from Earth, a distance record for a crewed mission at the time.",
    related: ["apollo-11", "apollo-8", "apollo-17"]
  },
  {
    slug: "apollo-17",
    name: "Apollo 17",
    category: "moon",
    year: "1972",
    agency: "NASA",
    launch: "7 December 1972",
    status: "Completed",
    destination: "Moon — Taurus-Littrow",
    summary: "The final Apollo landing put a geologist on the Moon and returned the largest lunar sample collection of the programme.",
    overview: [
      "Apollo 17 launched on 7 December 1972 with Eugene Cernan, Ronald Evans and geologist Harrison Schmitt. Cernan and Schmitt landed in the Taurus-Littrow valley on 11 December and spent about 75 hours on the surface.",
      "Across three moonwalks they drove the lunar rover roughly 36 kilometres and collected 110.5 kilograms of samples, including orange volcanic soil. Apollo 17 was the last crewed lunar landing of the 20th century, and Cernan remains the last person to stand on the Moon."
    ],
    highlights: [
      "Last crewed Moon landing of the Apollo programme.",
      "First professional geologist on the Moon.",
      "Longest Apollo surface stay and longest rover traverses.",
      "Returned 110.5 kilograms of lunar material.",
      "Discovered orange volcanic glass in the valley."
    ],
    legacy: "Apollo 17 closed the first era of lunar exploration with its most scientifically productive landing. Its samples are still used to understand the Moon's volcanic and impact history.",
    fact: "Harrison Schmitt is the only geologist to have walked on the Moon.",
    related: ["apollo-11", "apollo-13", "artemis-1"]
  },
  {
    slug: "luna-9",
    name: "Luna 9",
    category: "moon",
    year: "1966",
    agency: "Soviet Union",
    launch: "31 January 1966",
    status: "Completed",
    destination: "Moon — Oceanus Procellarum",
    summary: "The first spacecraft to make a soft landing on the Moon and return pictures from its surface.",
    overview: [
      "Luna 9 launched on 31 January 1966 and reached the Moon three days later. Its landing capsule was enclosed in protective airbags, which absorbed the impact before the station opened its petals and raised a small camera above the surface.",
      "The lander transmitted panoramic images and radiation data, proving that a spacecraft could survive a controlled lunar landing and that the surface was solid enough to support one. It was a major Soviet first in the race to the Moon."
    ],
    highlights: [
      "First soft landing on the Moon.",
      "First photographs transmitted from the lunar surface.",
      "Demonstrated airbag landing technology.",
      "Showed that the lunar dust would support a lander.",
      "Paved the way for later robotic and crewed landings."
    ],
    legacy: "Luna 9 proved that the Moon could be reached gently and studied from the ground. It opened the era of lunar surface exploration.",
    fact: "Its images were transmitted as a facsimile signal and were published around the world.",
    related: ["apollo-11", "chandrayaan-3", "sputnik-1"]
  },
  {
    slug: "chandrayaan-1",
    name: "Chandrayaan-1",
    category: "moon",
    year: "2008",
    agency: "ISRO",
    launch: "22 October 2008",
    status: "Completed",
    destination: "Lunar orbit",
    summary: "India's first lunar mission helped confirm the presence of water molecules on the Moon and launched the Chandrayaan programme.",
    overview: [
      "Chandrayaan-1 launched on 22 October 2008 and entered lunar orbit in November. The spacecraft carried eleven instruments, including the Moon Impact Probe and the Moon Mineralogy Mapper, and mapped the surface from about 100 kilometres.",
      "The Moon Impact Probe struck the lunar surface near the south pole, while the Moon Mineralogy Mapper detected signatures of water and hydroxyl-bearing minerals. The mission ended in 2009 after a highly productive year."
    ],
    highlights: [
      "India's first mission to the Moon.",
      "Helped confirm water molecules and hydroxyl on the lunar surface.",
      "Released the Moon Impact Probe to the surface.",
      "Carried instruments from several international partners.",
      "Produced high-resolution mineral and topographic maps."
    ],
    legacy: "Chandrayaan-1 put India on the map as a lunar explorer and laid the groundwork for Chandrayaan-2 and Chandrayaan-3. Its water discovery reshaped plans for future lunar exploration.",
    fact: "The Moon Impact Probe carried the Indian tricolour to the lunar surface.",
    related: ["chandrayaan-2", "chandrayaan-3", "apollo-11"]
  },
  {
    slug: "chandrayaan-2",
    name: "Chandrayaan-2",
    category: "moon",
    year: "2019",
    agency: "ISRO",
    launch: "22 July 2019",
    status: "Orbiter active",
    destination: "Lunar orbit / planned south-polar landing",
    summary: "A successful lunar orbiter and a lander that crashed during descent, teaching India lessons that fed directly into Chandrayaan-3.",
    overview: [
      "Chandrayaan-2 launched on 22 July 2019 carrying an orbiter, the Vikram lander and the Pragyan rover. The orbiter entered lunar orbit and began mapping the surface in high resolution, while the landing team prepared for a descent near the south pole.",
      "On 6 September 2019 Vikram lost contact during its powered descent and crashed. The orbiter survived and continued its science mission, carrying a terrain-mapping camera, a synthetic-aperture radar and a mineralogy spectrometer. It later served as a communications relay for Chandrayaan-3."
    ],
    highlights: [
      "India's first attempted lunar soft landing.",
      "Orbiter continued a long-duration science mission.",
      "Returned high-resolution images and radar data.",
      "Vikram crash provided lessons for the next landing attempt.",
      "Orbiter supported Chandrayaan-3 communications."
    ],
    legacy: "Chandrayaan-2 was a partial success that kept India's lunar programme moving. Its orbiter remains a valuable asset and its landing failure directly informed the success of Chandrayaan-3.",
    fact: "The Chandrayaan-2 orbiter was designed to operate for one year but far outlived that goal.",
    related: ["chandrayaan-1", "chandrayaan-3", "chang-e-4"]
  },
  {
    slug: "chandrayaan-3",
    name: "Chandrayaan-3",
    category: "moon",
    year: "2023",
    agency: "ISRO",
    launch: "14 July 2023",
    status: "Completed",
    destination: "Moon — near south pole",
    summary: "India became the fourth country to land on the Moon and the first to touch down near the lunar south pole.",
    overview: [
      "Chandrayaan-3 launched on 14 July 2023 and entered lunar orbit in August. The Vikram lander touched down on 23 August near the south pole, at about 69.37 degrees south latitude, while the Pragyan rover rolled out to explore the surrounding terrain.",
      "The lander carried a thermal probe that measured temperature variations in the upper lunar soil, and the rover used spectrometers to study the surface. The mission operated for about one lunar day, with the Chandrayaan-2 orbiter relaying data to Earth."
    ],
    highlights: [
      "First soft landing near the lunar south pole.",
      "India became the fourth country to land on the Moon.",
      "Pragyan rover studied the nearby surface.",
      "Measured temperature profiles in lunar soil.",
      "Detected sulphur and other elements near the landing site."
    ],
    legacy: "Chandrayaan-3 made India a lunar landing power and focused attention on the south pole's water-ice resources. Its success helped set the stage for future Indian sample-return missions.",
    fact: "The landing site was named Shiv Shakti Point, and the touchdown date is now celebrated in India as National Space Day.",
    related: ["chandrayaan-2", "chandrayaan-1", "chang-e-4"]
  },
  {
    slug: "chang-e-4",
    name: "Chang'e 4",
    category: "moon",
    year: "2018",
    agency: "CNSA",
    launch: "7 December 2018",
    status: "Landed; rover long-lived",
    destination: "Moon — far side, Von Kármán crater",
    summary: "The first mission to make a soft landing on the lunar far side, using a relay satellite to communicate with Earth.",
    overview: [
      "Chang'e 4 launched on 7 December 2018 and landed in the Von Kármán crater on 3 January 2019. Because the far side never faces Earth directly, the mission relied on the Queqiao relay satellite to send commands and data.",
      "The Yutu-2 rover explored the surrounding terrain, including the South Pole-Aitken basin, and studied the composition and structure of the far-side crust. The mission has operated far longer than its original design life."
    ],
    highlights: [
      "First soft landing on the lunar far side.",
      "First rover deployed on the far side.",
      "Queqiao relay enabled communications.",
      "Studied the South Pole-Aitken basin.",
      "Returned evidence about the far-side mantle and crust."
    ],
    legacy: "Chang'e 4 opened a new chapter in lunar exploration and demonstrated the value of relay communications for far-side missions. It also prepared China for far-side sample return.",
    fact: "The far side of the Moon is not permanently dark; it simply never faces Earth, so it experiences the same day-night cycle as the near side.",
    related: ["chang-e-5", "chang-e-6", "chandrayaan-3"]
  },
  {
    slug: "chang-e-5",
    name: "Chang'e 5",
    category: "moon",
    year: "2020",
    agency: "CNSA",
    launch: "23 November 2020",
    status: "Completed",
    destination: "Moon — Oceanus Procellarum",
    summary: "China returned 1,731 grams of lunar samples, the first lunar material brought back since the 1970s.",
    overview: [
      "Chang'e 5 launched on 23 November 2020 with a lander, ascender, orbiter and return capsule. The lander touched down in Oceanus Procellarum on 1 December, drilled and scooped samples, then launched them from the lunar surface.",
      "The sample container returned to Earth on 16 December 2020, carrying 1,731 grams of material. The basalts are much younger than the Apollo and Luna samples, around two billion years old, and helped refine the chronology of lunar volcanism."
    ],
    highlights: [
      "First lunar sample return since Luna 24 in 1976.",
      "Returned 1,731 grams of lunar material.",
      "Sample included young basaltic lava.",
      "Demonstrated lunar ascent and rendezvous.",
      "Enabled a new generation of lunar laboratory studies."
    ],
    legacy: "Chang'e 5 re-established lunar sample return and gave scientists a fresh window into the Moon's thermal history. Its success led directly to the Chang'e 6 far-side sample mission.",
    fact: "The samples are around two billion years old, much younger than the three-to-four-billion-year-old rocks returned by Apollo.",
    related: ["chang-e-6", "chang-e-4", "apollo-17"]
  },
  {
    slug: "chang-e-6",
    name: "Chang'e 6",
    category: "moon",
    year: "2024",
    agency: "CNSA",
    launch: "3 May 2024",
    status: "Completed",
    destination: "Moon — far side, South Pole-Aitken basin",
    summary: "The first mission to return samples from the lunar far side, bringing back 1,935.3 grams of material from the South Pole-Aitken basin.",
    overview: [
      "Chang'e 6 launched on 3 May 2024 and landed in the South Pole-Aitken basin on the lunar far side in early June. The mission used the Queqiao-2 relay satellite to maintain contact with Earth during the landing and ascent.",
      "Its ascent vehicle lifted off with 1,935.3 grams of samples and returned them to Earth on 25 June 2024. The material includes material from the Moon's deep crust and perhaps its mantle, making it a unique record of early lunar history."
    ],
    highlights: [
      "First sample return from the lunar far side.",
      "Landed in the ancient South Pole-Aitken basin.",
      "Returned 1,935.3 grams of material.",
      "Used Queqiao-2 for far-side communications.",
      "Carried international scientific payloads."
    ],
    legacy: "Chang'e 6 gave scientists their first direct samples of far-side material and opened a new phase in lunar sample science.",
    fact: "The South Pole-Aitken basin is one of the largest and oldest impact structures in the Solar System.",
    related: ["chang-e-4", "chang-e-5", "chandrayaan-3"]
  },
  {
    slug: "artemis-1",
    name: "Artemis I",
    category: "moon",
    year: "2022",
    agency: "NASA",
    launch: "16 November 2022",
    status: "Completed",
    destination: "Lunar orbit",
    summary: "The first uncrewed test flight of NASA's Space Launch System and Orion spacecraft around the Moon.",
    overview: [
      "Artemis I launched on 16 November 2022, sending an uncrewed Orion spacecraft around the Moon on a 25.5-day mission. It was the first flight of the Space Launch System and the first integrated test of Orion's heat shield, life-support systems and navigation.",
      "Orion entered a distant retrograde orbit around the Moon, traveled about 2.25 million kilometres and splashed down in the Pacific Ocean on 11 December 2022. Mannequins instrumented with sensors measured radiation and acceleration for future crews."
    ],
    highlights: [
      "First launch of NASA's Space Launch System.",
      "First integrated flight of the Orion spacecraft.",
      "Traveled about 2.25 million kilometres.",
      "Tested the heat shield at lunar-return speeds.",
      "Paved the way for the crewed Artemis II mission."
    ],
    legacy: "Artemis I was a hardware and operations test for NASA's plan to return humans to the Moon. Its data are shaping the crewed Artemis flights and the Gateway station.",
    fact: "Orion's heat shield endured temperatures near 2,800 degrees Celsius during re-entry.",
    related: ["apollo-11", "apollo-17", "iss"]
  },
  {
    slug: "viking-1",
    name: "Viking 1",
    category: "mars",
    year: "1975",
    agency: "NASA",
    launch: "20 August 1975",
    status: "Completed",
    destination: "Mars — Chryse Planitia",
    summary: "The first long-lived successful Mars lander, Viking 1 sent back the first pictures from the Martian surface and searched for signs of life.",
    overview: [
      "Viking 1 launched on 20 August 1975 and arrived at Mars in 1976. Its orbiter mapped the planet while the lander separated and touched down in Chryse Planitia on 20 July 1976, becoming the first successful American Mars lander.",
      "The lander returned the first colour images from the surface, measured weather and composition, and carried three biology experiments designed to detect metabolism. The results were tantalising but inconclusive, and the search for life on Mars continued."
    ],
    highlights: [
      "First successful long-duration Mars landing by the United States.",
      "First colour images from the Martian surface.",
      "Three biology experiments searched for microbial life.",
      "Orbiter mapped much of Mars at high resolution.",
      "Lander operated for more than six years."
    ],
    legacy: "Viking 1 established the template for Mars surface missions and framed the modern debate about life on Mars. Its images and data are still used by researchers.",
    fact: "Viking 1 landed on the seventh anniversary of Apollo 11's Moon landing.",
    related: ["mars-pathfinder", "curiosity", "perseverance"]
  },
  {
    slug: "mars-pathfinder",
    name: "Mars Pathfinder",
    category: "mars",
    year: "1996",
    agency: "NASA",
    launch: "4 December 1996",
    status: "Completed",
    destination: "Mars — Ares Vallis",
    summary: "A low-cost lander that used airbags to bounce onto Mars and deployed Sojourner, the first wheeled rover on another planet.",
    overview: [
      "Mars Pathfinder launched on 4 December 1996 and landed in Ares Vallis on 4 July 1997. Instead of rockets, it used a combination of parachute, retrorockets and airbags to survive the impact and roll to a stop.",
      "The stationary lander studied the atmosphere and rocks while the 11-kilogram Sojourner rover drove around the landing site. The mission was designed for about a month but operated for nearly three, returning weather data and images of ancient flood deposits."
    ],
    highlights: [
      "First successful airbag landing on Mars.",
      "Sojourner became the first wheeled rover on another planet.",
      "Studied rocks and soil in Ares Vallis.",
      "Returned daily weather measurements.",
      "Demonstrated a faster, cheaper approach to Mars exploration."
    ],
    legacy: "Pathfinder proved that small, low-cost landers and rovers could do serious science, opening the way for Spirit, Opportunity, Curiosity and Perseverance.",
    fact: "Sojourner was named after Sojourner Truth and was about the size of a microwave oven.",
    related: ["spirit-opportunity", "curiosity", "perseverance"]
  },
  {
    slug: "spirit-opportunity",
    name: "Spirit & Opportunity",
    category: "mars",
    year: "2003–04",
    agency: "NASA",
    launch: "June and July 2003",
    status: "Completed",
    destination: "Mars — Gusev Crater and Meridiani Planum",
    summary: "Twin rovers designed for 90 days that lasted years and found strong evidence that ancient Mars had liquid water.",
    overview: [
      "Spirit landed in Gusev Crater on 4 January 2004 and Opportunity landed in Meridiani Planum on 25 January. Both were solar-powered rovers built for a 90-sol prime mission, but they far exceeded their design lives.",
      "Spirit explored volcanic terrain and evidence of ancient hot springs before becoming stuck and ending communications in 2010. Opportunity drove about 45 kilometres, discovered hematite and clay minerals that formed in water, and survived until a global dust storm silenced it in 2018."
    ],
    highlights: [
      "Found mineral evidence of ancient liquid water.",
      "Opportunity set a distance record for off-world driving.",
      "Spirit discovered evidence of past hydrothermal activity.",
      "Both rovers vastly outlived their 90-day design life.",
      "Returned hundreds of thousands of images."
    ],
    legacy: "The Mars Exploration Rovers transformed understanding of early Mars and showed how long-lived rovers could explore. Their discoveries shaped the goals of later Mars missions.",
    fact: "Opportunity traveled about 45 kilometres, farther than any other rover on another world at the time.",
    related: ["curiosity", "perseverance", "mars-pathfinder"]
  },
  {
    slug: "curiosity",
    name: "Curiosity",
    category: "mars",
    year: "2011",
    agency: "NASA",
    launch: "26 November 2011",
    status: "Active",
    destination: "Mars — Gale Crater",
    summary: "A car-sized rover studying whether Gale Crater once offered conditions suitable for microbial life.",
    overview: [
      "Curiosity launched on 26 November 2011 and landed in Gale Crater on 6 August 2012 using a rocket-powered sky crane. The rover is about the size of a small car and carries a suite of cameras, spectrometers, a drill and a laboratory for analysing samples.",
      "At Gale Crater, Curiosity found evidence of an ancient lake and stream system, organic molecules and varying levels of methane in the atmosphere. It continues to climb the slopes of Mount Sharp, reading the layered history of Mars's climate."
    ],
    highlights: [
      "Found evidence of ancient lakes and habitable conditions.",
      "Detected organic molecules in Martian rocks.",
      "Measured seasonal methane variations.",
      "Demonstrated the sky-crane landing technique.",
      "Continues to explore Mount Sharp after more than a decade."
    ],
    legacy: "Curiosity established that Gale Crater was once a habitable environment and refined the search for ancient life. Its engineering and science paved the way for Perseverance and Mars sample return.",
    fact: "The sky-crane descent was nicknamed the \"seven minutes of terror\" because the rover had to land autonomously with no real-time control from Earth.",
    related: ["perseverance", "spirit-opportunity", "mangalyaan"]
  },
  {
    slug: "mangalyaan",
    name: "Mangalyaan",
    category: "mars",
    year: "2013",
    agency: "ISRO",
    launch: "5 November 2013",
    status: "Completed",
    destination: "Mars orbit",
    summary: "India's Mars Orbiter Mission reached Mars orbit on its first attempt at remarkably low cost.",
    overview: [
      "Mangalyaan, also called the Mars Orbiter Mission, launched on 5 November 2013 aboard a Polar Satellite Launch Vehicle. After a series of Earth-orbit burns, it departed for Mars and entered orbit on 24 September 2014.",
      "The mission made India the first Asian nation to reach Mars orbit and the first country to do so on its maiden attempt. Its camera, methane sensor and other instruments studied the atmosphere and surface until the spacecraft ran out of propellant and the mission was declared over in 2022."
    ],
    highlights: [
      "India's first mission to Mars.",
      "Reached Mars orbit on the first attempt.",
      "Made India the first Asian nation at Mars.",
      "Cost roughly 74 million US dollars.",
      "Returned images and atmospheric measurements."
    ],
    legacy: "Mangalyaan proved that low-cost planetary exploration can succeed and became a source of national pride in India. It helped build ISRO's deep-space capability.",
    fact: "Mangalyaan's budget was famously lower than the cost of many Hollywood space films.",
    related: ["chandrayaan-1", "chandrayaan-3", "hope"]
  },
  {
    slug: "perseverance",
    name: "Perseverance & Ingenuity",
    category: "mars",
    year: "2020",
    agency: "NASA",
    launch: "30 July 2020",
    status: "Active",
    destination: "Mars — Jezero Crater",
    summary: "A sample-caching rover and the first helicopter to fly on another world, exploring an ancient Martian river delta.",
    overview: [
      "Perseverance launched on 30 July 2020 and landed in Jezero Crater on 18 February 2021. The rover is collecting and caching rock and soil samples for a future Mars Sample Return campaign, while also testing oxygen production and searching for signs of ancient life.",
      "The small Ingenuity helicopter traveled to Mars attached to Perseverance and made the first powered flight on another planet on 19 April 2021. It went on to fly 72 times before a rotor was damaged in January 2024."
    ],
    highlights: [
      "First powered flight on another planet.",
      "Collecting samples for potential return to Earth.",
      "Exploring an ancient river delta in Jezero Crater.",
      "Produced oxygen from the Martian atmosphere with MOXIE.",
      "Found organic molecules and evidence of past water."
    ],
    legacy: "Perseverance is the cornerstone of the Mars Sample Return effort, and Ingenuity opened the era of aerial exploration on other worlds.",
    fact: "Ingenuity was planned for five flights but completed 72, far exceeding every expectation.",
    related: ["curiosity", "spirit-opportunity", "tianwen-1"]
  },
  {
    slug: "tianwen-1",
    name: "Tianwen-1",
    category: "mars",
    year: "2020",
    agency: "CNSA",
    launch: "23 July 2020",
    status: "Orbiter active",
    destination: "Mars — Utopia Planitia",
    summary: "China's first independent Mars mission delivered an orbiter, lander and rover to the Red Planet in a single campaign.",
    overview: [
      "Tianwen-1 launched on 23 July 2020 and entered Mars orbit on 10 February 2021. The mission carried an orbiter, a lander and the Zhurong rover, making China the second country to operate a rover on Mars.",
      "Zhurong landed in Utopia Planitia on 15 May 2021 and studied the surface with cameras, radar and spectrometers. The rover went dormant in 2022, while the orbiter continued to observe Mars and relay data."
    ],
    highlights: [
      "China's first independent Mars mission.",
      "First Chinese landing and rover on Mars.",
      "Orbiter, lander and rover launched together.",
      "Used ground-penetrating radar to study subsurface layers.",
      "Orbiter continued after the rover went dormant."
    ],
    legacy: "Tianwen-1 established China as a Mars exploration power and demonstrated ambitious multi-element mission design. It set the stage for future Chinese sample-return plans.",
    fact: "Zhurong is named after a fire god in Chinese mythology.",
    related: ["hope", "perseverance", "mangalyaan"]
  },
  {
    slug: "hope",
    name: "Hope",
    category: "mars",
    year: "2020",
    agency: "United Arab Emirates",
    launch: "19 July 2020",
    status: "Active",
    destination: "Mars orbit",
    summary: "The first Arab interplanetary mission, studying the Martian atmosphere and climate from a high global orbit.",
    overview: [
      "The Emirates Mars Mission, known as Hope, launched on 19 July 2020 and entered Mars orbit on 9 February 2021. It was built by the Mohammed bin Rashid Space Centre with international partners and made the UAE the first Arab country to reach another planet.",
      "Hope carries three instruments that observe the atmosphere, dust storms and escape of hydrogen and oxygen. Its high orbit gives a global view of the planet and its weather over daily and seasonal cycles."
    ],
    highlights: [
      "First Arab interplanetary mission.",
      "First UAE spacecraft at Mars.",
      "Global observations of the Martian atmosphere.",
      "Tracked dust storms and atmospheric escape.",
      "Inspired a new generation of Arab scientists."
    ],
    legacy: "Hope expanded the community of Mars explorers and produced a unique global dataset on the Martian climate. It also became a symbol of the UAE's long-term space ambitions.",
    fact: "Hope's orbit is unusually high, allowing it to see the whole planet and its atmosphere at once.",
    related: ["mangalyaan", "tianwen-1", "curiosity"]
  },
  {
    slug: "insight",
    name: "InSight",
    category: "mars",
    year: "2018",
    agency: "NASA",
    launch: "5 May 2018",
    status: "Completed",
    destination: "Mars — Elysium Planitia",
    summary: "The first mission to study Mars's deep interior with a seismometer, revealing its crust, mantle and core.",
    overview: [
      "InSight launched on 5 May 2018 and landed in Elysium Planitia on 26 November 2018. Unlike rovers that study the surface, it deployed a seismometer and a heat probe to investigate the planet's internal structure.",
      "The seismometer detected more than 1,300 marsquakes and meteorite impacts, allowing scientists to estimate the size of Mars's core and the thickness of its crust. The heat probe failed to dig deep, but the mission operated until December 2022, when dust covered its solar panels."
    ],
    highlights: [
      "First mission dedicated to Mars's deep interior.",
      "Detected more than 1,300 marsquakes.",
      "Measured the size and density of the Martian core.",
      "Recorded meteorite impacts on the surface.",
      "Operated for four years despite dust buildup."
    ],
    legacy: "InSight turned Mars into a seismological laboratory and showed how planetary interiors can be studied remotely. Its data remain important for understanding rocky planet formation.",
    fact: "InSight's seismometer was so sensitive that it could detect tiny ground motions from weather and distant impacts.",
    related: ["curiosity", "perseverance", "viking-1"]
  },
  {
    slug: "pioneer-10-11",
    name: "Pioneer 10 & 11",
    category: "outer",
    year: "1972–73",
    agency: "NASA",
    launch: "March 1972 and April 1973",
    status: "Completed",
    destination: "Jupiter, Saturn and interstellar space",
    summary: "The first spacecraft to cross the asteroid belt, fly past Jupiter and Saturn, and carry a message from humanity into deep space.",
    overview: [
      "Pioneer 10 launched on 2 March 1972 and Pioneer 11 on 5 April 1973. They were the first spacecraft to pass through the asteroid belt and the first to visit Jupiter, returning the initial close-up images of the giant planet and its radiation environment.",
      "Pioneer 11 used a Jupiter gravity assist to reach Saturn in 1979. Both spacecraft carried gold-anodised plaques depicting humans and Earth's location. Pioneer 10's last signal was received in 2003, and Pioneer 11's in 1995."
    ],
    highlights: [
      "First spacecraft to cross the asteroid belt.",
      "First close flyby of Jupiter.",
      "Pioneer 11 became the first spacecraft to visit Saturn.",
      "Carried the Pioneer plaques into interstellar space.",
      "Measured Jupiter's intense radiation belts."
    ],
    legacy: "Pioneer 10 and 11 scouted the outer Solar System for Voyager and proved that spacecraft could survive the asteroid belt and Jupiter's radiation.",
    fact: "The Pioneer plaques were designed by Carl Sagan and Frank Drake as a symbolic message to any future finders.",
    related: ["voyager", "galileo", "cassini-huygens"]
  },
  {
    slug: "voyager",
    name: "Voyager 1 & 2",
    category: "outer",
    year: "1977",
    agency: "NASA",
    launch: "August and September 1977",
    status: "Active",
    destination: "Outer planets and interstellar space",
    summary: "The Grand Tour spacecraft that explored Jupiter, Saturn, Uranus and Neptune and are now the most distant human-made objects.",
    overview: [
      "Voyager 2 launched on 20 August 1977, followed by Voyager 1 on 5 September. Voyager 1 reached Jupiter in 1979 and Saturn in 1980; Voyager 2 went on to become the only spacecraft to visit Uranus and Neptune, in 1986 and 1989.",
      "Both spacecraft carry the Golden Record, a phonograph disc of sounds and images from Earth. Voyager 1 crossed the heliopause into interstellar space in 2012, and Voyager 2 followed in 2018. They continue to return data from beyond the Sun's influence."
    ],
    highlights: [
      "Completed the first Grand Tour of the outer planets.",
      "Voyager 2 remains the only spacecraft to visit Uranus and Neptune.",
      "Discovered volcanoes on Io and details of Saturn's rings.",
      "Carried the Golden Record into interstellar space.",
      "Voyager 1 is more than 25 billion kilometres from Earth."
    ],
    legacy: "Voyager transformed understanding of the outer Solar System and became humanity's first interstellar probes. Their instruments are still returning unique data about the boundary of the heliosphere.",
    fact: "A radio signal from Voyager 1 takes more than 20 hours to reach Earth.",
    related: ["pioneer-10-11", "cassini-huygens", "new-horizons"]
  },
  {
    slug: "galileo",
    name: "Galileo",
    category: "outer",
    year: "1989",
    agency: "NASA",
    launch: "18 October 1989",
    status: "Completed",
    destination: "Jupiter system",
    summary: "The first Jupiter orbiter and atmospheric probe, which revealed Europa's ocean and the complexity of the Galilean moons.",
    overview: [
      "Galileo launched on 18 October 1989 and arrived at Jupiter in December 1995 after gravity assists from Venus and Earth. It released a probe into Jupiter's atmosphere and became the first spacecraft to orbit the giant planet.",
      "Over eight years, Galileo studied Jupiter's clouds, magnetic field and moons. It found evidence for a subsurface ocean on Europa, a magnetic field around Ganymede and intense volcanic activity on Io. The mission ended in 2003 with a deliberate plunge into Jupiter."
    ],
    highlights: [
      "First spacecraft to orbit Jupiter.",
      "Released the first probe into Jupiter's atmosphere.",
      "Found strong evidence for a subsurface ocean on Europa.",
      "Discovered Ganymede's magnetic field.",
      "Studied Io's volcanoes and Jupiter's ring system."
    ],
    legacy: "Galileo established the Galilean moons as ocean worlds and set the scientific questions pursued by Juno, Europa Clipper and JUICE.",
    fact: "Galileo's main antenna failed to open, so engineers compressed data through a lower-rate antenna for most of the mission.",
    related: ["juno", "cassini-huygens", "europa-clipper"]
  },
  {
    slug: "cassini-huygens",
    name: "Cassini–Huygens",
    category: "outer",
    year: "1997",
    agency: "NASA / ESA / ASI",
    launch: "15 October 1997",
    status: "Completed",
    destination: "Saturn system",
    summary: "A 13-year exploration of Saturn that dropped the Huygens probe onto Titan and discovered geysers on Enceladus.",
    overview: [
      "Cassini launched on 15 October 1997 and entered Saturn orbit in 2004. It carried the European Huygens probe, which separated and landed on Titan on 14 January 2005, returning the first images from the surface of another moon.",
      "Cassini spent 13 years studying Saturn's rings, storms and moons. It discovered water-ice geysers erupting from Enceladus, mapped Titan's methane lakes and rivers, and ended with a dramatic Grand Finale plunge into Saturn's atmosphere in September 2017."
    ],
    highlights: [
      "First landing on Titan with the Huygens probe.",
      "Discovered geysers and a subsurface ocean on Enceladus.",
      "Mapped Titan's lakes, rivers and atmosphere.",
      "Revealed the structure and dynamics of Saturn's rings.",
      "Completed 13 years of Saturn system science."
    ],
    legacy: "Cassini–Huygens turned Saturn into a known system of ocean worlds and set the stage for the Dragonfly mission to Titan. It remains one of the most productive planetary missions ever flown.",
    fact: "The Huygens probe made the most distant landing ever achieved, on Titan, nearly 1.3 billion kilometres from Earth.",
    related: ["voyager", "juno", "juice"]
  },
  {
    slug: "new-horizons",
    name: "New Horizons",
    category: "outer",
    year: "2006",
    agency: "NASA",
    launch: "19 January 2006",
    status: "Active",
    destination: "Pluto, Arrokoth and the Kuiper Belt",
    summary: "The first spacecraft to fly past Pluto and explore a Kuiper Belt object, revealing a surprisingly active world.",
    overview: [
      "New Horizons launched on 19 January 2006 and flew past Jupiter in 2007 for a gravity assist. It reached Pluto on 14 July 2015, returning the first close-up images of Pluto and its moon Charon.",
      "Pluto turned out to be geologically active, with nitrogen-ice glaciers, mountains and a heart-shaped plain. On 1 January 2019 New Horizons flew past Arrokoth, a small Kuiper Belt object, giving scientists a glimpse of the building blocks of planets."
    ],
    highlights: [
      "First close flyby of Pluto.",
      "Discovered Pluto's nitrogen glaciers and complex geology.",
      "First close flyby of a Kuiper Belt object, Arrokoth.",
      "Mapped Charon and Pluto's smaller moons.",
      "Continues to study the outer Solar System."
    ],
    legacy: "New Horizons completed the initial reconnaissance of the Solar System's classical planets and opened the Kuiper Belt to close-up study.",
    fact: "New Horizons traveled about five billion kilometres to Pluto in nine and a half years, helped by the fastest launch speed of any planetary mission at the time.",
    related: ["voyager", "pioneer-10-11", "juno"]
  },
  {
    slug: "juno",
    name: "Juno",
    category: "outer",
    year: "2011",
    agency: "NASA",
    launch: "5 August 2011",
    status: "Active",
    destination: "Jupiter orbit",
    summary: "A polar orbiter revealing Jupiter's deep atmosphere, magnetic field and polar cyclones.",
    overview: [
      "Juno launched on 5 August 2011 and entered Jupiter orbit on 4 July 2016. It flies in a highly elliptical polar orbit, skimming close to the cloud tops and then swinging far out to avoid the worst of Jupiter's radiation.",
      "Juno's microwave radiometer peers beneath the clouds, its magnetometer maps the magnetic field, and its cameras have captured giant polar cyclones and detailed views of the Great Red Spot. The mission has been extended to study Jupiter's moons as well."
    ],
    highlights: [
      "First spacecraft to orbit Jupiter's poles.",
      "Revealed clusters of cyclones at the poles.",
      "Measured the depth of Jupiter's atmospheric bands.",
      "Mapped the planet's magnetic field and auroras.",
      "Continues an extended mission."
    ],
    legacy: "Juno changed the picture of Jupiter from a banded disc to a complex, dynamic system and provided key context for the Galileo and Voyager observations.",
    fact: "Juno carries three of the largest solar arrays ever flown on a planetary spacecraft.",
    related: ["galileo", "cassini-huygens", "europa-clipper"]
  },
  {
    slug: "juice",
    name: "JUICE",
    category: "outer",
    year: "2023",
    agency: "ESA",
    launch: "14 April 2023",
    status: "En route",
    destination: "Jupiter and its icy moons",
    summary: "Europe's Jupiter Icy Moons Explorer is on its way to study Ganymede, Callisto and Europa as potential habitats.",
    overview: [
      "JUICE — the Jupiter Icy Moons Explorer — launched on 14 April 2023. It will use gravity assists from Earth, the Moon and Venus to reach Jupiter in 2031, then study Ganymede, Callisto and Europa with cameras, radar, spectrometers and a magnetometer.",
      "The mission is designed to assess whether the buried oceans of these moons could support life. After flybys of Europa and Callisto, JUICE is planned to enter orbit around Ganymede in 2034, becoming the first spacecraft to orbit a moon other than Earth's Moon."
    ],
    highlights: [
      "ESA's first dedicated mission to the Jupiter system.",
      "Will study three potentially habitable icy moons.",
      "Carries radar to probe subsurface oceans.",
      "Planned to orbit Ganymede in the 2030s.",
      "Uses multiple planetary gravity assists."
    ],
    legacy: "JUICE will complement Europa Clipper and provide the most detailed look yet at Ganymede, the largest moon in the Solar System.",
    fact: "JUICE is the first spacecraft designed to orbit a moon other than Earth's Moon.",
    related: ["europa-clipper", "galileo", "cassini-huygens"]
  },
  {
    slug: "europa-clipper",
    name: "Europa Clipper",
    category: "outer",
    year: "2024",
    agency: "NASA",
    launch: "14 October 2024",
    status: "En route",
    destination: "Jupiter — Europa",
    summary: "A dedicated survey of Europa to determine whether its subsurface ocean could support life.",
    overview: [
      "Europa Clipper launched on 14 October 2024 and is on a trajectory to Jupiter, with gravity assists from Mars and Earth. It will arrive in 2030 and make about 50 close flybys of Europa while orbiting Jupiter.",
      "The spacecraft carries radar, cameras, spectrometers and a magnetometer to measure the ice shell, the ocean beneath it and the moon's chemistry. It is not designed to land or orbit Europa, but its repeated passes will build a detailed picture of the moon's habitability."
    ],
    highlights: [
      "NASA's first dedicated Europa mission.",
      "Will make about 50 close flybys.",
      "Studying the ice shell and subsurface ocean.",
      "Searching for chemical ingredients of life.",
      "Working alongside ESA's JUICE mission."
    ],
    legacy: "Europa Clipper is expected to answer whether Europa is a habitable world and to prepare the way for future lander concepts.",
    fact: "Europa Clipper's solar arrays are enormous because sunlight at Jupiter is much weaker than at Earth.",
    related: ["juice", "galileo", "juno"]
  },
  {
    slug: "rosetta",
    name: "Rosetta",
    category: "small",
    year: "2004",
    agency: "ESA",
    launch: "2 March 2004",
    status: "Completed",
    destination: "Comet 67P/Churyumov–Gerasimenko",
    summary: "The first spacecraft to orbit a comet and land a probe on its surface, revealing the chemistry of the early Solar System.",
    overview: [
      "Rosetta launched on 2 March 2004 and spent ten years traveling to comet 67P/Churyumov–Gerasimenko. It entered orbit in August 2014 and released the Philae lander on 12 November 2014.",
      "Philae bounced across the surface before settling in a shaded spot, but it still returned data on the comet's composition. Rosetta watched the comet's activity change as it approached the Sun and found organic molecules and water with a distinctive isotopic signature."
    ],
    highlights: [
      "First spacecraft to orbit a comet.",
      "First soft landing attempt on a comet nucleus.",
      "Detected organic molecules on the surface.",
      "Observed the comet's activity through its closest approach to the Sun.",
      "Ended with a controlled impact in 2016."
    ],
    legacy: "Rosetta showed that comets are complex, evolving worlds and provided key data on the materials delivered to the early Earth. Its mission design inspired later small-body missions.",
    fact: "Philae bounced twice before coming to rest, and its exact location was only identified years later.",
    related: ["hayabusa2", "osiris-rex", "dart"]
  },
  {
    slug: "hayabusa2",
    name: "Hayabusa2",
    category: "small",
    year: "2014",
    agency: "JAXA",
    launch: "3 December 2014",
    status: "Extended mission",
    destination: "Asteroid Ryugu",
    summary: "Japan's sample-return mission brought back pristine material from asteroid Ryugu, including subsurface samples.",
    overview: [
      "Hayabusa2 launched on 3 December 2014 and arrived at asteroid Ryugu in June 2018. It studied the small, diamond-shaped asteroid, deployed small rovers and fired a copper impactor to create an artificial crater.",
      "The spacecraft collected surface and subsurface samples and returned them to Earth in December 2020, bringing back about 5.4 grams of material. The samples contain water-bearing minerals and organic compounds from the early Solar System. Hayabusa2 is now on an extended mission to asteroid 1998 KY26."
    ],
    highlights: [
      "Returned samples from asteroid Ryugu.",
      "Collected material from beneath the surface.",
      "Created an artificial impact crater.",
      "Found water-bearing minerals and organics.",
      "Continues to a second asteroid on an extended mission."
    ],
    legacy: "Hayabusa2 provided some of the most pristine asteroid samples ever studied and demonstrated the value of multiple sampling techniques.",
    fact: "The samples returned by Hayabusa2 were about 5.4 grams, far more than the mission's minimum requirement.",
    related: ["osiris-rex", "rosetta", "dart"]
  },
  {
    slug: "osiris-rex",
    name: "OSIRIS-REx",
    category: "small",
    year: "2016",
    agency: "NASA",
    launch: "8 September 2016",
    status: "Extended mission",
    destination: "Asteroid Bennu",
    summary: "The first US asteroid sample-return mission, delivering carbon-rich material from Bennu to Earth.",
    overview: [
      "OSIRIS-REx launched on 8 September 2016 and arrived at asteroid Bennu in December 2018. It mapped the asteroid, studied its shape and surface, and used a touch-and-go maneuver to collect material in October 2020.",
      "The sample capsule returned to Earth on 24 September 2023 with about 122 grams of Bennu, the largest asteroid sample ever returned. The material contains carbon and water-bearing minerals. The spacecraft, renamed OSIRIS-APEX, is now heading for a 2029 encounter with asteroid Apophis."
    ],
    highlights: [
      "First US mission to return an asteroid sample.",
      "Collected about 122 grams from Bennu.",
      "Found carbon and water-bearing minerals.",
      "Mapped a near-Earth asteroid in detail.",
      "Spacecraft continues to asteroid Apophis."
    ],
    legacy: "OSIRIS-REx is helping scientists understand the origins of organic material and water in the Solar System, and its Apophis extension will study a potentially hazardous asteroid up close.",
    fact: "The sample return capsule landed in the Utah desert, where recovery teams had rehearsed the procedure for years.",
    related: ["hayabusa2", "rosetta", "dart"]
  },
  {
    slug: "dart",
    name: "DART",
    category: "small",
    year: "2021",
    agency: "NASA",
    launch: "24 November 2021",
    status: "Completed",
    destination: "Asteroid Didymos and moonlet Dimorphos",
    summary: "The first planetary-defense test, which deliberately struck an asteroid moon and changed its orbit.",
    overview: [
      "DART — the Double Asteroid Redirection Test — launched on 24 November 2021 and impacted the small asteroid moon Dimorphos on 26 September 2022. It was the first mission to test whether a spacecraft could change an asteroid's path.",
      "The impact shortened Dimorphos's orbit around its larger parent body, Didymos, by about 33 minutes. A small companion spacecraft, LICIACube, photographed the plume, and ESA's Hera mission is now following up with a detailed survey."
    ],
    highlights: [
      "First intentional kinetic impact on an asteroid.",
      "Changed Dimorphos's orbital period by about 33 minutes.",
      "Demonstrated a potential planetary-defense technique.",
      "LICIACube captured the impact plume.",
      "Hera will study the aftermath."
    ],
    legacy: "DART showed that a relatively small spacecraft can measurably alter an asteroid's motion, a key step toward protecting Earth from future threats.",
    fact: "DART struck Dimorphos at about 6.1 kilometres per second, creating a debris plume visible from Earth-based telescopes.",
    related: ["hayabusa2", "osiris-rex", "rosetta"]
  },
  {
    slug: "parker-solar-probe",
    name: "Parker Solar Probe",
    category: "solar",
    year: "2018",
    agency: "NASA",
    launch: "12 August 2018",
    status: "Active",
    destination: "Solar corona",
    summary: "The fastest human-made object, flying closer to the Sun than any spacecraft in history.",
    overview: [
      "Parker Solar Probe launched on 12 August 2018 and uses repeated Venus flybys to gradually tighten its orbit around the Sun. It has flown through the outer corona to study the solar wind, magnetic fields and the processes that heat the corona.",
      "On 24 December 2024 the spacecraft made its closest approach, passing about 6.1 million kilometres from the Sun's surface and reaching roughly 692,000 kilometres per hour. Its heat shield keeps its instruments at near-room temperature."
    ],
    highlights: [
      "Closest spacecraft ever to the Sun.",
      "Fastest human-made object.",
      "Flew through the solar corona.",
      "Measured magnetic switchbacks in the solar wind.",
      "Improved understanding of space weather."
    ],
    legacy: "Parker Solar Probe is transforming solar physics and helping scientists predict the space weather that affects satellites and astronauts.",
    fact: "Parker's heat shield faces temperatures of about 1,000 degrees Celsius while the instruments behind it remain relatively cool.",
    related: ["aditya-l1", "jwst", "voyager"]
  },
  {
    slug: "aditya-l1",
    name: "Aditya-L1",
    category: "solar",
    year: "2023",
    agency: "ISRO",
    launch: "2 September 2023",
    status: "Active",
    destination: "Sun–Earth Lagrange point L1",
    summary: "India's first solar observatory, watching the Sun continuously from the L1 point.",
    overview: [
      "Aditya-L1 launched on 2 September 2023 and entered a halo orbit around the Sun–Earth L1 point on 6 January 2024. L1 lies about 1.5 million kilometres from Earth, giving the spacecraft an uninterrupted view of the Sun.",
      "The mission carries visible, ultraviolet and X-ray instruments, including the Visible Emission Line Coronagraph, to study the corona, solar wind and space weather. It is India's first dedicated solar observatory."
    ],
    highlights: [
      "India's first solar observatory.",
      "Continuous view of the Sun from L1.",
      "Studied the corona and solar wind.",
      "Carried the VELC coronagraph.",
      "Supports space-weather forecasting."
    ],
    legacy: "Aditya-L1 gives India a permanent solar-science platform and adds to a growing international fleet studying the Sun.",
    fact: "The L1 point is a gravitational balance point where a spacecraft can hold station with relatively little fuel.",
    related: ["parker-solar-probe", "chandrayaan-1", "mangalyaan"]
  },
  {
    slug: "messenger",
    name: "MESSENGER",
    category: "mercury",
    year: "2004",
    agency: "NASA",
    launch: "3 August 2004",
    status: "Completed",
    destination: "Mercury orbit",
    summary: "The first spacecraft to orbit Mercury, which discovered water ice in permanently shadowed polar craters.",
    overview: [
      "MESSENGER launched on 3 August 2004 and became the first spacecraft to orbit Mercury on 18 March 2011. It used flybys of Earth, Venus and Mercury to enter orbit, and then mapped the planet's surface, interior and magnetic field.",
      "The mission discovered water ice and organic-rich material in permanently shadowed craters near Mercury's poles, documented widespread volcanic activity and measured a surprising magnetic field. It ended with a planned impact on Mercury in April 2015."
    ],
    highlights: [
      "First spacecraft to orbit Mercury.",
      "Discovered water ice in polar craters.",
      "Mapped the planet's surface and magnetic field.",
      "Found evidence of widespread volcanism.",
      "Completed more than 4,000 orbits."
    ],
    legacy: "MESSENGER rewrote the textbook on Mercury and set the stage for ESA/JAXA's BepiColombo mission.",
    fact: "MESSENGER stands for MErcury Surface, Space ENvironment, GEochemistry, and Ranging.",
    related: ["bepicolombo", "cassini-huygens", "voyager"]
  },
  {
    slug: "bepicolombo",
    name: "BepiColombo",
    category: "mercury",
    year: "2018",
    agency: "ESA / JAXA",
    launch: "20 October 2018",
    status: "Orbiters at Mercury",
    destination: "Mercury orbit",
    summary: "Europe and Japan's two-spacecraft mission is now in orbit around Mercury and will begin full science operations in 2027.",
    overview: [
      "BepiColombo launched on 20 October 2018 and spent eight years traveling to Mercury using solar-electric propulsion and nine planetary flybys. It entered Mercury orbit on 21 November 2026, with the European Mercury Planetary Orbiter and Japan's Mio spacecraft separating on 9–10 December 2026.",
      "The mission will study Mercury's surface, interior, magnetic field and exosphere from two complementary orbits. Science operations are planned to begin in April 2027, after the orbiters settle into their final orbits."
    ],
    highlights: [
      "First mission to orbit Mercury with two spacecraft.",
      "Arrived at Mercury in November 2026.",
      "MPO and Mio separated in December 2026.",
      "Will map the surface, interior and magnetic field.",
      "Uses a fuel-efficient weak-stability capture."
    ],
    legacy: "BepiColombo is the most ambitious Mercury mission yet and will build directly on MESSENGER's discoveries.",
    fact: "BepiColombo entered orbit using a weak-stability capture, a low-speed technique previously used mainly for lunar missions.",
    related: ["messenger", "parker-solar-probe", "aditya-l1"]
  },
  {
    slug: "hubble",
    name: "Hubble Space Telescope",
    category: "deep",
    year: "1990",
    agency: "NASA / ESA",
    launch: "24 April 1990",
    status: "Active",
    destination: "Low Earth orbit",
    summary: "The space telescope that transformed astronomy with deep fields, exoplanet studies and iconic images of the cosmos.",
    overview: [
      "Hubble launched on 24 April 1990 aboard the Space Shuttle Discovery. Its primary mirror had a tiny flaw that blurred early images, but a servicing mission in 1993 installed corrective optics and turned the telescope into one of the most productive observatories ever built.",
      "Hubble has measured the expansion of the universe, helped determine its age, studied exoplanet atmospheres and produced the Deep Field images that revealed thousands of distant galaxies. It remains in orbit and continues to operate."
    ],
    highlights: [
      "Measured the Hubble constant and helped determine the age of the universe.",
      "Produced the Hubble Deep Field images.",
      "Studied exoplanet atmospheres.",
      "Observed star formation and galaxy evolution.",
      "Was repaired and upgraded by astronauts in orbit."
    ],
    legacy: "Hubble changed both astronomy and the public imagination. Its data underpin much of modern astrophysics and prepared the way for JWST.",
    fact: "Hubble's first images were blurry because its main mirror was polished to the wrong shape; spacewalking astronauts fixed it in 1993.",
    related: ["jwst", "cassini-huygens", "parker-solar-probe"]
  },
  {
    slug: "jwst",
    name: "James Webb Space Telescope",
    category: "deep",
    year: "2021",
    agency: "NASA / ESA / CSA",
    launch: "25 December 2021",
    status: "Active",
    destination: "Sun–Earth Lagrange point L2",
    summary: "The largest space telescope ever launched, observing the infrared universe from the first galaxies to exoplanet atmospheres.",
    overview: [
      "The James Webb Space Telescope launched on 25 December 2021 and reached the Sun–Earth L2 point about a month later. Its 6.5-metre segmented mirror and infrared instruments are designed to see through dust and study the earliest galaxies.",
      "JWST released its first images in July 2022 and has since studied exoplanet atmospheres, star-forming regions, distant galaxies and the outer Solar System. Its sunshield is the size of a tennis court and keeps the optics extremely cold."
    ],
    highlights: [
      "Largest space telescope ever launched.",
      "Observes the universe in infrared light.",
      "Studied some of the earliest galaxies.",
      "Detected molecules in exoplanet atmospheres.",
      "Operates from the Sun–Earth L2 point."
    ],
    legacy: "JWST is already reshaping the study of galaxy formation, exoplanets and star birth, and will be the flagship infrared observatory for years to come.",
    fact: "JWST's sunshield has five layers and is about the size of a tennis court.",
    related: ["hubble", "cassini-huygens", "parker-solar-probe"]
  }
];
