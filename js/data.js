/* ============================================================
   BrainQuest Academy — Curriculum Data (Grades 1–12)
   Word banks, science banks, reading passages, fun facts.
   Grade bands: 1-2, 3-4, 5-6, 7-8, 9-10, 11-12
   ============================================================ */

const BQ_DATA = {

  bandOf(grade) {
    if (grade <= 2) return 'b12';
    if (grade <= 4) return 'b34';
    if (grade <= 6) return 'b56';
    if (grade <= 8) return 'b78';
    if (grade <= 10) return 'b910';
    return 'b1112';
  },

  bandLabel: {
    b12: 'Grades 1–2', b34: 'Grades 3–4', b56: 'Grades 5–6',
    b78: 'Grades 7–8', b910: 'Grades 9–10', b1112: 'Grades 11–12'
  },

  /* ---------- English word banks (spelling / scramble) ---------- */
  words: {
    b12: ['cat','dog','sun','hat','run','big','red','box','cup','pen','fish','bird','frog','star','moon','tree','book','ball','cake','milk','jump','play','sing','blue','green'],
    b34: ['planet','garden','yellow','friend','school','animal','window','pencil','rocket','castle','dragon','forest','island','market','puzzle','shadow','silver','spider','tunnel','winter','bridge','camera','desert','engine','flower'],
    b56: ['adventure','character','community','continent','dangerous','education','equipment','favourite','furniture','important','invention','knowledge','landscape','literature','mountain','neighbour','ordinary','paragraph','pollution','sandwich','scientist','telescope','tradition','vegetable','volcano'],
    b78: ['achievement','atmosphere','biodiversity','celebration','circumference','constitution','curiosity','declaration','environment','extraordinary','independence','infrastructure','magnificent','mathematics','opportunity','parliament','perpendicular','photosynthesis','psychology','renaissance','significant','sustainable','temperature','vocabulary','archaeology'],
    b910: ['accommodate','bureaucracy','catastrophe','conscientious','entrepreneur','exaggerate','hypothesis','indispensable','juxtaposition','metamorphosis','miscellaneous','onomatopoeia','perseverance','phenomenon','questionnaire','reconnaissance','rhythm','simultaneous','surveillance','synchronize','ubiquitous','unanimous','vulnerable','anonymous','equilibrium'],
    b1112: ['conscientiousness','disproportionate','existentialism','extraterrestrial','incomprehensible','institutionalize','interdisciplinary','misinterpretation','multiculturalism','notwithstanding','paleontologist','parliamentarian','pharmaceutical','quintessential','sesquipedalian','totalitarianism','uncharacteristic','verisimilitude','idiosyncrasy','epistemology','jurisprudence','magnanimous','perspicacious','serendipitous','antediluvian']
  },

  /* ---------- Synonym sets [word, synonym, wrong1, wrong2, wrong3] ---------- */
  synonyms: {
    b12: [
      ['big','large','small','thin','cold'],
      ['happy','glad','sad','angry','tired'],
      ['fast','quick','slow','tall','wet'],
      ['small','tiny','huge','loud','hot'],
      ['look','see','eat','run','sleep'],
      ['shout','yell','whisper','walk','sit'],
      ['start','begin','end','stop','close'],
      ['nice','kind','mean','rude','loud']
    ],
    b34: [
      ['brave','courageous','scared','weak','shy'],
      ['smart','clever','silly','slow','lazy'],
      ['angry','furious','calm','happy','sleepy'],
      ['beautiful','pretty','ugly','plain','dull'],
      ['difficult','hard','easy','simple','soft'],
      ['strange','odd','normal','usual','plain'],
      ['tired','exhausted','awake','lively','fresh'],
      ['rich','wealthy','poor','broke','needy']
    ],
    b56: [
      ['abundant','plentiful','scarce','rare','empty'],
      ['ancient','old','modern','new','recent'],
      ['courage','bravery','fear','panic','doubt'],
      ['enormous','gigantic','tiny','minute','small'],
      ['fragile','delicate','sturdy','strong','tough'],
      ['generous','giving','selfish','greedy','stingy'],
      ['rapid','swift','slow','sluggish','gradual'],
      ['vacant','empty','full','occupied','crowded']
    ],
    b78: [
      ['benevolent','kind','cruel','hostile','bitter'],
      ['candid','honest','deceptive','sly','vague'],
      ['diligent','hardworking','lazy','careless','idle'],
      ['eloquent','articulate','mumbling','unclear','silent'],
      ['frugal','thrifty','wasteful','lavish','reckless'],
      ['hostile','unfriendly','warm','kind','gentle'],
      ['obsolete','outdated','current','modern','fresh'],
      ['tranquil','peaceful','chaotic','noisy','wild']
    ],
    b910: [
      ['ambiguous','unclear','obvious','definite','plain'],
      ['ephemeral','fleeting','permanent','lasting','eternal'],
      ['gregarious','sociable','shy','withdrawn','aloof'],
      ['meticulous','careful','sloppy','careless','hasty'],
      ['pragmatic','practical','idealistic','dreamy','naive'],
      ['tenacious','persistent','yielding','weak','faltering'],
      ['ubiquitous','everywhere','rare','scarce','absent'],
      ['zealous','enthusiastic','apathetic','bored','listless']
    ],
    b1112: [
      ['abstruse','obscure','clear','obvious','simple'],
      ['ebullient','exuberant','gloomy','subdued','morose'],
      ['intransigent','stubborn','flexible','yielding','agreeable'],
      ['laconic','concise','verbose','rambling','wordy'],
      ['obsequious','servile','defiant','assertive','proud'],
      ['perfunctory','superficial','thorough','careful','diligent'],
      ['recalcitrant','defiant','obedient','compliant','docile'],
      ['sagacious','wise','foolish','naive','ignorant']
    ]
  },

  /* ---------- Grammar MCQ ---------- */
  grammar: {
    b12: [
      { q: 'Which sentence is correct?', correct: 'The cat is sleeping.', wrong: ['The cat are sleeping.','The cat am sleeping.','The cats is sleeping.'] },
      { q: 'Which sentence is correct?', correct: 'I have two apples.', wrong: ['I has two apples.','I haves two apples.','I having two apples.'] },
      { q: 'Which word is a naming word (noun)?', correct: 'dog', wrong: ['run','blue','quickly'] },
      { q: 'Which word is an action word (verb)?', correct: 'jump', wrong: ['table','red','happy'] },
      { q: 'Which sentence ends correctly?', correct: 'What is your name?', wrong: ['What is your name.','What is your name,','what is your name'] }
    ],
    b34: [
      { q: 'Which sentence is correct?', correct: 'She and I went to the park.', wrong: ['Her and me went to the park.','She and me went to the park.','Her and I goes to the park.'] },
      { q: 'Choose the correct plural of "child".', correct: 'children', wrong: ['childs','childes','childrens'] },
      { q: 'Which word is an adjective?', correct: 'shiny', wrong: ['quickly','swim','because'] },
      { q: 'Which sentence uses commas correctly?', correct: 'I bought apples, bananas, and grapes.', wrong: ['I bought apples bananas and grapes.','I bought, apples bananas and grapes.','I bought apples, bananas and, grapes.'] },
      { q: 'Choose the correct past tense of "go".', correct: 'went', wrong: ['goed','gone did','going'] }
    ],
    b56: [
      { q: 'Which sentence is correct?', correct: "It's going to rain, so bring your umbrella.", wrong: ["Its going to rain, so bring you're umbrella.","It's going to rain so bring you're umbrella.","Its' going to rain, so bring your umbrella."] },
      { q: 'Identify the adverb: "She sang beautifully at the concert."', correct: 'beautifully', wrong: ['sang','concert','she'] },
      { q: 'Choose the correct form: "Neither of the boys ___ finished."', correct: 'has', wrong: ['have','are','were'] },
      { q: 'Which sentence uses the apostrophe correctly?', correct: "The dog's bone was buried.", wrong: ["The dogs bone was buried.","The dog's' bone was buried.","The dogs's bone was buried."] },
      { q: 'What is the subject of: "The tall giraffe ate the leaves"?', correct: 'The tall giraffe', wrong: ['ate','the leaves','tall'] }
    ],
    b78: [
      { q: 'Which sentence is in the passive voice?', correct: 'The window was broken by the storm.', wrong: ['The storm broke the window.','The storm is breaking windows.','Storms break windows.'] },
      { q: 'Choose the correct word: "The team celebrated ___ victory."', correct: 'its', wrong: ["it's",'their','its’'] },
      { q: 'Which sentence contains a metaphor?', correct: 'Her voice was velvet.', wrong: ['Her voice was like velvet.','Her voice was soft.','She spoke softly.'] },
      { q: 'Identify the conjunction: "I wanted to go, but it rained."', correct: 'but', wrong: ['wanted','rained','go'] },
      { q: 'Which is a complex sentence?', correct: 'Although it rained, we played outside.', wrong: ['It rained and we played.','We played outside.','It rained; we played.'] }
    ],
    b910: [
      { q: 'Which sentence is grammatically correct?', correct: 'If I were rich, I would travel the world.', wrong: ['If I was rich, I will travel the world.','If I were rich, I will travel the world.','If I am rich, I would travel the world.'] },
      { q: 'Choose the correctly punctuated sentence.', correct: 'My brother, who lives in Paris, is visiting.', wrong: ['My brother who lives in Paris is visiting, tomorrow.','My brother, who lives in Paris is visiting.','My brother who, lives in Paris, is visiting.'] },
      { q: 'Which literary device is in: "The wind whispered through the trees"?', correct: 'Personification', wrong: ['Simile','Hyperbole','Alliteration'] },
      { q: 'Identify the gerund: "Swimming is my favourite sport."', correct: 'Swimming', wrong: ['is','favourite','sport'] },
      { q: 'Which sentence avoids a dangling modifier?', correct: 'Running to catch the bus, Maria dropped her bag.', wrong: ['Running to catch the bus, the bag was dropped.','Running to catch the bus, it started to rain.','The bag was dropped running to catch the bus.'] }
    ],
    b1112: [
      { q: 'Which sentence uses the subjunctive mood correctly?', correct: 'The committee insisted that he resign immediately.', wrong: ['The committee insisted that he resigns immediately.','The committee insisted that he resigned immediately.','The committee insisted that he is resigning immediately.'] },
      { q: 'Identify the rhetorical device: "Ask not what your country can do for you—ask what you can do for your country."', correct: 'Chiasmus', wrong: ['Onomatopoeia','Simile','Euphemism'] },
      { q: 'Which sentence demonstrates parallel structure?', correct: 'She likes reading, writing, and painting.', wrong: ['She likes reading, to write, and painting.','She likes to read, writing, and paint.','She likes reading, writes, and to paint.'] },
      { q: 'What is the function of "Notwithstanding the delay" in: "Notwithstanding the delay, the project succeeded"?', correct: 'Prepositional phrase acting adverbially', wrong: ['Independent clause','Gerund phrase as subject','Appositive'] },
      { q: 'Which word is closest in meaning to "verisimilitude"?', correct: 'Believability', wrong: ['Falsehood','Ambiguity','Verbosity'] }
    ]
  },

  /* ---------- Science MCQ banks ---------- */
  science: {
    b12: [
      { q: 'Which animal says "moo"?', correct: 'Cow', wrong: ['Cat','Dog','Duck'], img: '🐄' },
      { q: 'What do plants need to grow?', correct: 'Sunlight and water', wrong: ['Candy and juice','Toys and games','Ice and snow'], img: '🌱' },
      { q: 'How many legs does a spider have?', correct: '8', wrong: ['4','6','10'], img: '🕷️' },
      { q: 'What do we use to see?', correct: 'Eyes', wrong: ['Ears','Nose','Hands'], img: '👀' },
      { q: 'Which one is a fruit?', correct: 'Apple', wrong: ['Carrot','Potato','Broccoli'], img: '🍎' },
      { q: 'What season comes after winter?', correct: 'Spring', wrong: ['Summer','Autumn','Another winter'], img: '🌷' },
      { q: 'Where do fish live?', correct: 'In water', wrong: ['In trees','In caves only','In the sky'], img: '🐠' },
      { q: 'What melts in the sun?', correct: 'Ice cream', wrong: ['A rock','A spoon','A brick'], img: '🍦' },
      { q: 'Which animal can fly?', correct: 'Bird', wrong: ['Elephant','Fish','Rabbit'], img: '🐦' },
      { q: 'What do bees make?', correct: 'Honey', wrong: ['Milk','Bread','Juice'], img: '🐝' }
    ],
    b34: [
      { q: 'What gas do plants take in to make food?', correct: 'Carbon dioxide', wrong: ['Oxygen only','Helium','Nitrogen only'], img: '🌿' },
      { q: 'Which planet is closest to the Sun?', correct: 'Mercury', wrong: ['Venus','Earth','Mars'], img: '☀️' },
      { q: 'What are the three states of matter?', correct: 'Solid, liquid, gas', wrong: ['Hot, cold, warm','Big, small, medium','Hard, soft, wet'], img: '🧊' },
      { q: 'Which body part pumps blood?', correct: 'Heart', wrong: ['Brain','Lungs','Stomach'], img: '❤️' },
      { q: 'What is the largest planet in our solar system?', correct: 'Jupiter', wrong: ['Saturn','Earth','Neptune'], img: '🪐' },
      { q: 'What do we call animals that eat only plants?', correct: 'Herbivores', wrong: ['Carnivores','Omnivores','Predators'], img: '🦒' },
      { q: 'What causes day and night?', correct: 'Earth spinning on its axis', wrong: ['The Sun moving around Earth','Clouds covering the Sun','The Moon blocking light'], img: '🌗' },
      { q: 'Which is a mammal?', correct: 'Whale', wrong: ['Shark','Octopus','Jellyfish'], img: '🐋' },
      { q: 'What is water made of?', correct: 'Hydrogen and oxygen', wrong: ['Salt and air','Carbon and gold','Ice and steam'], img: '💧' },
      { q: 'Which sense organ detects smell?', correct: 'Nose', wrong: ['Tongue','Skin','Ears'], img: '👃' }
    ],
    b56: [
      { q: 'What is photosynthesis?', correct: 'Plants making food using sunlight', wrong: ['Plants breathing at night','Animals digesting food','Water evaporating from leaves'], img: '🍃' },
      { q: 'What force pulls objects toward Earth?', correct: 'Gravity', wrong: ['Magnetism','Friction','Electricity'], img: '🍏' },
      { q: 'Which part of the cell contains genetic material?', correct: 'Nucleus', wrong: ['Cell wall','Cytoplasm','Membrane'], img: '🔬' },
      { q: 'What is the boiling point of water at sea level?', correct: '100°C', wrong: ['50°C','212°C','0°C'], img: '♨️' },
      { q: 'Which rock type forms from cooled lava?', correct: 'Igneous', wrong: ['Sedimentary','Metamorphic','Fossil'], img: '🌋' },
      { q: 'What is the main source of energy for Earth?', correct: 'The Sun', wrong: ['The Moon','Wind','Volcanoes'], img: '🌞' },
      { q: 'Which organ removes waste from blood?', correct: 'Kidneys', wrong: ['Liver only','Heart','Lungs'], img: '🫘' },
      { q: 'What do we call the change from liquid to gas?', correct: 'Evaporation', wrong: ['Condensation','Freezing','Melting'], img: '💨' },
      { q: 'Which food chain order is correct?', correct: 'Grass → rabbit → fox', wrong: ['Fox → rabbit → grass','Rabbit → grass → fox','Grass → fox → rabbit'], img: '🦊' },
      { q: 'What is an ecosystem?', correct: 'Living things interacting with their environment', wrong: ['A type of weather','A single animal family','A kind of rock formation'], img: '🌍' }
    ],
    b78: [
      { q: 'What is the chemical symbol for gold?', correct: 'Au', wrong: ['Go','Gd','Ag'], img: '🥇' },
      { q: 'Which subatomic particle has a negative charge?', correct: 'Electron', wrong: ['Proton','Neutron','Photon'], img: '⚛️' },
      { q: 'What is the unit of force?', correct: 'Newton', wrong: ['Joule','Watt','Pascal'], img: '🏋️' },
      { q: 'Which process do cells use to release energy?', correct: 'Respiration', wrong: ['Photosynthesis','Osmosis','Digestion'], img: '🫁' },
      { q: 'What is the pH of a neutral solution?', correct: '7', wrong: ['0','14','1'], img: '🧪' },
      { q: 'Which layer of Earth is liquid?', correct: 'Outer core', wrong: ['Inner core','Crust','Mantle'], img: '🌎' },
      { q: 'What is the approximate speed of light?', correct: '300,000 km/s', wrong: ['300 km/s','3,000 km/s','30,000 km/s'], img: '💡' },
      { q: 'Which blood cells fight infection?', correct: 'White blood cells', wrong: ['Red blood cells','Platelets','Plasma only'], img: '🩸' },
      { q: 'What energy does a stretched spring store?', correct: 'Elastic potential energy', wrong: ['Kinetic energy','Thermal energy','Sound energy'], img: '🌀' },
      { q: "Which gas makes up most of Earth's atmosphere?", correct: 'Nitrogen', wrong: ['Oxygen','Carbon dioxide','Argon'], img: '🌬️' }
    ],
    b910: [
      { q: 'What is the molecular formula of glucose?', correct: 'C6H12O6', wrong: ['CO2','H2O2','C2H6O'], img: '🍬' },
      { q: 'Which law states F = ma?', correct: "Newton's second law", wrong: ["Newton's first law","Newton's third law","Hooke's law"], img: '📐' },
      { q: 'What carries genetic information in cells?', correct: 'DNA', wrong: ['ATP','RNA polymerase','Lipids'], img: '🧬' },
      { q: 'What type of bond shares electron pairs?', correct: 'Covalent bond', wrong: ['Ionic bond','Metallic bond','Hydrogen bond'], img: '🔗' },
      { q: 'What is the SI unit of electric current?', correct: 'Ampere', wrong: ['Volt','Ohm','Coulomb'], img: '⚡' },
      { q: 'Which organelle is the site of protein synthesis?', correct: 'Ribosome', wrong: ['Mitochondrion','Golgi apparatus','Lysosome'], img: '🏭' },
      { q: 'What is the acceleration due to gravity on Earth?', correct: '9.8 m/s²', wrong: ['6.7 m/s²','12.5 m/s²','3.1 m/s²'], img: '🌍' },
      { q: 'Which element has atomic number 6?', correct: 'Carbon', wrong: ['Oxygen','Boron','Nitrogen'], img: '⚫' },
      { q: 'What is oxidation?', correct: 'Loss of electrons', wrong: ['Gain of electrons','Loss of protons','Gain of neutrons'], img: '🦀' },
      { q: 'What is the function of enzymes?', correct: 'Speed up chemical reactions', wrong: ['Store energy','Carry oxygen','Build cell walls'], img: '🔑' }
    ],
    b1112: [
      { q: 'What is the first law of thermodynamics?', correct: 'Energy cannot be created or destroyed', wrong: ['Entropy always decreases','Heat flows from cold to hot','Energy equals mass'], img: '🔥' },
      { q: 'Which quantum number describes electron spin?', correct: 'Spin quantum number (ms)', wrong: ['Principal (n)','Azimuthal (l)','Magnetic (ml)'], img: '🌀' },
      { q: 'What process produces mRNA from DNA?', correct: 'Transcription', wrong: ['Translation','Replication','Transformation'], img: '📝' },
      { q: "What is Le Chatelier's principle about?", correct: 'Equilibrium shifts to counteract change', wrong: ['Gas pressure and volume','Electron configuration','Reaction rate constants'], img: '⚖️' },
      { q: 'What is the derivative of sin(x)?', correct: 'cos(x)', wrong: ['-cos(x)','-sin(x)','tan(x)'], img: '📈' },
      { q: 'Which particle mediates the electromagnetic force?', correct: 'Photon', wrong: ['Gluon','W boson','Graviton'], img: '💫' },
      { q: 'What does the Hardy–Weinberg principle model?', correct: 'Allele frequencies in a stable population', wrong: ['Rate of mutation','Speed of natural selection','Genetic drift only'], img: '🧫' },
      { q: 'What is the integral of 1/x?', correct: 'ln|x| + C', wrong: ['x² + C','1/x² + C','e^x + C'], img: '∫' },
      { q: 'Which orbital fills after 3p?', correct: '4s', wrong: ['3d','4p','4d'], img: '🔵' },
      { q: 'What is entropy a measure of?', correct: 'Disorder of a system', wrong: ['Total energy','Temperature','Pressure'], img: '🎲' }
    ]
  },

  /* ---------- Reading passages with comprehension questions ---------- */
  reading: {
    b12: [{
      title: 'The Little Red Hen', emoji: '🐔',
      text: 'A little red hen found some seeds. She planted them in the ground. Soon, tall wheat grew. The hen made bread from the wheat. It smelled warm and sweet. All her friends wanted to eat it!',
      questions: [
        { q: 'What did the hen find?', correct: 'Seeds', wrong: ['Bread','Toys','Water'] },
        { q: 'What grew from the seeds?', correct: 'Wheat', wrong: ['Flowers','Trees','Grass'] },
        { q: 'What did the hen make?', correct: 'Bread', wrong: ['Cake','Soup','Juice'] }
      ]
    }],
    b34: [{
      title: 'The Curious Fox', emoji: '🦊',
      text: 'Finn the fox loved to explore. One morning he found a shiny key near the old oak tree. He wondered what it might open. He searched all day — under bushes, inside logs, and beside the stream. At last, he found a tiny wooden box hidden in the roots. Inside was a map that led to a meadow full of ripe berries.',
      questions: [
        { q: 'What did Finn find near the oak tree?', correct: 'A shiny key', wrong: ['A wooden box','A map','A berry'] },
        { q: 'Where was the wooden box hidden?', correct: 'In the roots', wrong: ['In the stream','Under a rock','In a log'] },
        { q: 'What did the map lead to?', correct: 'A meadow of berries', wrong: ['A treasure chest','A castle','A river'] }
      ]
    }],
    b56: [{
      title: 'The Lighthouse Keeper', emoji: '🏮',
      text: 'For forty years, Mr. Alvarez tended the lighthouse on Gull Rock. Every night he climbed the spiral stairs to light the great lamp, guiding ships safely past the jagged reef. Sailors said his light never failed, not even during the fiercest storms. When he finally retired, the town gave him a brass compass engraved with the words: "You showed us the way home."',
      questions: [
        { q: 'How long did Mr. Alvarez tend the lighthouse?', correct: 'Forty years', wrong: ['Four years','Fourteen years','Fifty years'] },
        { q: 'What did the lighthouse help ships avoid?', correct: 'The jagged reef', wrong: ['Other ships','A whirlpool','Pirates'] },
        { q: 'What was engraved on the compass?', correct: 'You showed us the way home', wrong: ['Thank you for your service','Light the way','Safe travels'] }
      ]
    }],
    b78: [{
      title: 'The Invention of the Printing Press', emoji: '📜',
      text: 'Around 1440, Johannes Gutenberg developed a printing press with movable metal type in Mainz, Germany. Before this, books were copied by hand, making them rare and expensive. Gutenberg\'s press allowed identical copies to be produced quickly and cheaply. Within decades, millions of books spread across Europe, fueling literacy, scientific exchange, and the Renaissance. Historians consider it one of the most influential inventions in human history.',
      questions: [
        { q: 'Who developed the movable-type printing press?', correct: 'Johannes Gutenberg', wrong: ['Leonardo da Vinci','Isaac Newton','Galileo Galilei'] },
        { q: 'How were books made before the press?', correct: 'Copied by hand', wrong: ['Printed on cloth','Carved in stone','Recorded on tape'] },
        { q: 'What did the press help fuel?', correct: 'Literacy and the Renaissance', wrong: ['The Ice Age','Global trade routes','The steam engine'] }
      ]
    }],
    b910: [{
      title: 'Photosynthesis and the Carbon Cycle', emoji: '🌳',
      text: 'Green plants are the foundation of most food chains because they convert light energy into chemical energy through photosynthesis. In this process, chlorophyll absorbs sunlight, which powers a reaction between carbon dioxide and water to produce glucose and oxygen. The glucose fuels the plant\'s growth, while the oxygen is released into the atmosphere. This continuous exchange forms a key part of the carbon cycle, regulating atmospheric gases and supporting nearly all life on Earth.',
      questions: [
        { q: 'What pigment absorbs sunlight in plants?', correct: 'Chlorophyll', wrong: ['Hemoglobin','Melanin','Keratin'] },
        { q: 'What two products does photosynthesis create?', correct: 'Glucose and oxygen', wrong: ['Water and nitrogen','Carbon and salt','Starch and helium'] },
        { q: 'Photosynthesis is a key part of which cycle?', correct: 'The carbon cycle', wrong: ['The rock cycle','The water cycle only','The nitrogen fixation cycle'] }
      ]
    }],
    b1112: [{
      title: 'The Ethics of Artificial Intelligence', emoji: '🤖',
      text: 'As artificial intelligence systems grow more capable, they raise profound ethical questions. Algorithms trained on historical data can inadvertently perpetuate bias, disadvantaging groups already marginalized. Questions of accountability arise when autonomous systems make consequential decisions: who is responsible when an algorithm errs? Philosophers and engineers increasingly argue that transparency, fairness, and human oversight must be embedded into AI design rather than added as afterthoughts. The challenge is not merely technical but deeply moral, demanding collaboration across disciplines.',
      questions: [
        { q: 'What can algorithms trained on historical data perpetuate?', correct: 'Bias', wrong: ['Transparency','Fairness','Accuracy'] },
        { q: 'According to the passage, what must be embedded into AI design?', correct: 'Transparency, fairness, and human oversight', wrong: ['Faster processors','More data storage','Lower costs'] },
        { q: 'The author argues the challenge is primarily:', correct: 'Both technical and moral', wrong: ['Only technical','Only financial','Only legal'] }
      ]
    }]
  },

  /* ---------- Fun facts by band ---------- */
  funFacts: {
    b12: [
      'A group of flamingos is called a "flamboyance"! 🦩',
      'Honey never goes bad — ever! 🍯',
      'Octopuses have three hearts! 🐙',
      'A snail can sleep for three years! 🐌',
      'Butterflies taste with their feet! 🦋',
      'Cows have best friends and get sad when apart! 🐄',
      'A group of frogs is called an "army"! 🐸',
      'Elephants are the only animals that cannot jump! 🐘'
    ],
    b34: [
      'The Sun is so big that about 1.3 million Earths could fit inside it! ☀️',
      'Sharks existed before trees did! 🦈',
      'Bananas are berries, but strawberries are not! 🍌',
      'A bolt of lightning is five times hotter than the Sun\'s surface! ⚡',
      'Sea otters hold hands while sleeping so they don\'t drift apart! 🦦',
      'Your body has enough blood vessels to circle Earth twice! 🩸',
      'The Eiffel Tower can grow taller by 15 cm in summer heat! 🗼',
      'A day on Venus is longer than its year! 🪐'
    ],
    b56: [
      'Water can boil and freeze at the same time — it\'s called the "triple point"! 🧊',
      'The human brain generates enough electricity to power a small light bulb! 🧠',
      'There are more possible chess games than atoms in the observable universe! ♟️',
      'Wombat poop is cube-shaped! 🧱',
      'Some turtles can breathe through their bottoms! 🐢',
      'The Great Wall of China is not visible from space with the naked eye! 🧱',
      'A teaspoon of neutron star would weigh about 6 billion tons! ⭐',
      'Honeybees can recognize human faces! 🐝'
    ],
    b78: [
      'DNA in your body could stretch from the Sun to Pluto and back — many times! 🧬',
      'Light from the Sun takes about 8 minutes and 20 seconds to reach Earth! ☀️',
      'The tongue is the strongest muscle relative to its size! 👅',
      'Bamboo can grow up to 90 cm in a single day! 🎋',
      'The Pacific Ocean is wider than the Moon\'s diameter — many times over! 🌊',
      'Hot water can freeze faster than cold water (the Mpemba effect)! ❄️',
      'Your stomach gets a new lining every few days so it doesn\'t digest itself! 🫃',
      'There are more stars in the universe than grains of sand on all Earth\'s beaches! ✨'
    ],
    b910: [
      'Quantum entanglement links particles so that measuring one instantly affects the other! ⚛️',
      'The observable universe is about 93 billion light-years across! 🌌',
      'Diamonds and graphite are both made of pure carbon — just arranged differently! 💎',
      'Absolute zero (-273.15°C) is the coldest temperature physically possible! 🥶',
      'Human DNA is about 60% similar to that of a banana! 🍌',
      'A single bolt of lightning contains enough energy to toast 100,000 slices of bread! 🍞',
      'Neutrinos pass through your body by the trillions every second! 🌟',
      'The speed of light in a vacuum is exactly 299,792,458 metres per second! 💡'
    ],
    b1112: [
      'Euler\'s identity, e^(iπ) + 1 = 0, links five fundamental constants in one equation! 📐',
      'Time literally runs slower near massive objects — a prediction of general relativity! ⏳',
      'The Heisenberg uncertainty principle limits how precisely we can know position and momentum! ⚛️',
      'Enzymes can speed up reactions by factors of over a billion! 🧪',
      'Gödel\'s incompleteness theorems show some truths can never be proven within a system! ♾️',
      'The human genome contains roughly 3 billion base pairs! 🧬',
      'Black holes can "evaporate" over time via Hawking radiation! 🕳️',
      'There are infinitely many prime numbers — proven by Euclid over 2,000 years ago! 🔢'
    ]
  },

  /* ---------- Curriculum topic outlines per grade ---------- */
  topics: {
    1: { Math: ['Counting to 100','Addition to 20','Subtraction to 20','Shapes','Comparing numbers'], English: ['Letter sounds','Sight words','Simple sentences','Rhyming words'], Science: ['Living vs non-living','The five senses','Weather','Animals & habitats'] },
    2: { Math: ['Place value','Addition to 100','Subtraction to 100','Skip counting','Time & money'], English: ['Nouns & verbs','Reading sentences','Capital letters','Spelling patterns'], Science: ['Life cycles','States of matter','Plants','Day and night'] },
    3: { Math: ['Multiplication basics','Division basics','Fractions','Area & perimeter'], English: ['Adjectives','Paragraphs','Punctuation','Reading comprehension'], Science: ['Food chains','Forces & motion','The water cycle','Rocks & soil'] },
    4: { Math: ['Multi-digit multiplication','Long division','Decimals','Angles'], English: ['Synonyms & antonyms','Story structure','Verb tenses','Summarizing'], Science: ['Electricity basics','Ecosystems','The solar system','Human body systems'] },
    5: { Math: ['Fraction operations','Decimals & percentages','Volume','Coordinate plane'], English: ['Figurative language','Persuasive writing','Complex sentences','Main idea'], Science: ['Cells','Energy transfer','Weather & climate','Adaptation'] },
    6: { Math: ['Ratios & proportions','Negative numbers','Expressions','Statistics'], English: ['Theme & tone','Argument writing','Clauses','Inference'], Science: ['The cell & organs','Photosynthesis','Simple machines','Earth\'s layers'] },
    7: { Math: ['Proportional relationships','Integers & rationals','Equations','Probability'], English: ['Author\'s purpose','Essay structure','Active/passive voice','Textual evidence'], Science: ['Atoms & elements','Cells & tissues','Forces & energy','Ecosystems'] },
    8: { Math: ['Linear functions','Systems of equations','Pythagorean theorem','Scientific notation'], English: ['Rhetoric','Research writing','Sentence variety','Analysis'], Science: ['Chemical reactions','Genetics basics','Waves','Newton\'s laws'] },
    9: { Math: ['Algebra I','Quadratics','Polynomials','Functions'], English: ['Literary analysis','Argumentation','Syntax','Rhetorical devices'], Science: ['Atomic structure','Biology: cells & DNA','Motion & forces','Chemical bonding'] },
    10: { Math: ['Geometry proofs','Trigonometry basics','Coordinate geometry','Probability'], English: ['Comparative essays','Tone & diction','Advanced grammar','Critical reading'], Science: ['Genetics & evolution','Stoichiometry','Energy & thermodynamics','Ecology'] },
    11: { Math: ['Algebra II','Functions & logarithms','Sequences & series','Pre-calculus'], English: ['Rhetorical analysis','Synthesis essays','Advanced vocabulary','Literary criticism'], Science: ['Organic chemistry basics','Mechanics','Cellular biology','Electromagnetism'] },
    12: { Math: ['Calculus: limits & derivatives','Integrals','Vectors','Statistics & probability'], English: ['Dissertation writing','Literary theory','Discourse analysis','Advanced composition'], Science: ['Calculus-based physics','Biochemistry','Quantum concepts','Genetics & biotechnology'] }
  }
};
