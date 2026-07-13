/* ============================================================
   BrainQuest Academy — Extra content
   ICT question banks, Typing tutor sentences, and the AI Tutor
   knowledge base. Augments BQ_DATA in place.
   ============================================================ */

Object.assign(BQ_DATA, {

  /* ---------- ICT / Computing MCQ banks ---------- */
  ict: {
    b12: [
      { q: 'Which one is used to type letters?', correct: 'Keyboard', wrong: ['Mouse', 'Speaker', 'Printer'], img: '⌨️' },
      { q: 'What do we use to point and click?', correct: 'Mouse', wrong: ['Monitor', 'Keyboard', 'CPU'], img: '🖱️' },
      { q: 'Where do you see pictures on a computer?', correct: 'Screen / Monitor', wrong: ['Mouse', 'Keyboard', 'Cable'], img: '🖥️' },
      { q: 'Which is a computer?', correct: 'Laptop', wrong: ['Chair', 'Spoon', 'Ball'], img: '💻' },
      { q: 'What makes sound come out of a computer?', correct: 'Speakers', wrong: ['Mouse', 'Keyboard', 'Screen'], img: '🔊' },
      { q: 'A tablet is controlled by...', correct: 'Touching the screen', wrong: ['Kicking it', 'Blowing on it', 'Shaking it'], img: '📱' },
      { q: 'Which key makes a big (capital) letter?', correct: 'Shift', wrong: ['Space', 'Enter', 'Delete'], img: '⬆️' },
      { q: 'What do we press to make a space?', correct: 'Spacebar', wrong: ['Shift', 'Escape', 'Tab'], img: '␣' },
      { q: 'A printer is used to...', correct: 'Put your work on paper', wrong: ['Play music', 'Take photos', 'Cool the room'], img: '🖨️' },
      { q: 'Which is safe to do online?', correct: 'Ask an adult for help', wrong: ['Share your password', 'Talk to strangers', 'Click every pop-up'], img: '🛡️' }
    ],
    b34: [
      { q: 'What does the CPU do?', correct: 'Processes information (the "brain")', wrong: ['Stores photos only', 'Prints pages', 'Plays sound only'], img: '🧠' },
      { q: 'Which device stores your files?', correct: 'Hard drive', wrong: ['Monitor', 'Mouse', 'Speaker'], img: '💾' },
      { q: 'What is software?', correct: 'Programs and apps', wrong: ['The metal box', 'The cables', 'The screen glass'], img: '📀' },
      { q: 'What does "www" stand for?', correct: 'World Wide Web', wrong: ['Wide Word Window', 'World Wire Web', 'Web World Wide'], img: '🌐' },
      { q: 'Which is an input device?', correct: 'Microphone', wrong: ['Printer', 'Monitor', 'Speaker'], img: '🎤' },
      { q: 'Which is an output device?', correct: 'Printer', wrong: ['Keyboard', 'Mouse', 'Scanner'], img: '🖨️' },
      { q: 'What keeps you safe online?', correct: 'A strong secret password', wrong: ['Your birthday shared publicly', 'Telling everyone your address', 'Using "1234"'], img: '🔐' },
      { q: 'What is a folder used for?', correct: 'Organising files', wrong: ['Cooling the computer', 'Making sound', 'Charging the battery'], img: '📁' },
      { q: 'Which app is for writing documents?', correct: 'Word processor', wrong: ['Calculator', 'Music player', 'Camera'], img: '📝' },
      { q: 'What should you do before closing your work?', correct: 'Save it', wrong: ['Turn off the screen', 'Unplug the mouse', 'Nothing'], img: '💾' }
    ],
    b56: [
      { q: 'What is an algorithm?', correct: 'A step-by-step set of instructions', wrong: ['A type of computer', 'A kind of virus', 'A social network'], img: '🧩' },
      { q: 'What does RAM stand for?', correct: 'Random Access Memory', wrong: ['Read All Memory', 'Rapid Access Motor', 'Run And Move'], img: '🧮' },
      { q: 'A "loop" in coding means...', correct: 'Repeating instructions', wrong: ['Deleting files', 'A broken cable', 'A single click'], img: '🔁' },
      { q: 'Which file type is an image?', correct: '.jpg', wrong: ['.mp3', '.docx', '.exe'], img: '🖼️' },
      { q: 'What is a URL?', correct: 'A web address', wrong: ['A password', 'A printer setting', 'A keyboard key'], img: '🔗' },
      { q: 'What is spam?', correct: 'Unwanted junk messages', wrong: ['A fast computer', 'A safe website', 'A coding language'], img: '📧' },
      { q: 'Which stores data even when powered off?', correct: 'Hard drive / SSD', wrong: ['RAM', 'CPU cache', 'The screen'], img: '💽' },
      { q: 'What does a browser do?', correct: 'Lets you visit websites', wrong: ['Prints paper', 'Cools the CPU', 'Charges the phone'], img: '🧭' },
      { q: 'Binary uses which two digits?', correct: '0 and 1', wrong: ['1 and 2', 'A and B', '0 and 9'], img: '🔢' },
      { q: 'Good password practice is...', correct: 'Mixing letters, numbers & symbols', wrong: ['Using "password"', 'Your pet\'s name only', 'Sharing it with friends'], img: '🔑' }
    ],
    b78: [
      { q: 'What does HTML stand for?', correct: 'HyperText Markup Language', wrong: ['Hot Mail Text Language', 'High Tech Modern Link', 'Home Tool Markup List'], img: '🌐' },
      { q: 'Which language styles web pages?', correct: 'CSS', wrong: ['Python', 'SQL', 'HTTP'], img: '🎨' },
      { q: 'What is a variable in programming?', correct: 'A named store for a value', wrong: ['A type of monitor', 'A network cable', 'A printer'], img: '📦' },
      { q: 'What does a firewall do?', correct: 'Blocks unauthorised network access', wrong: ['Speeds up typing', 'Prints faster', 'Cools the CPU'], img: '🧱' },
      { q: '1 kilobyte is about how many bytes?', correct: '1024', wrong: ['10', '100', '1,000,000'], img: '🔢' },
      { q: 'What is phishing?', correct: 'Tricking people to steal information', wrong: ['A coding loop', 'A file format', 'A fast network'], img: '🎣' },
      { q: 'Which is a programming language?', correct: 'Python', wrong: ['Google', 'Windows', 'Ethernet'], img: '🐍' },
      { q: 'What does "IP" mean in IP address?', correct: 'Internet Protocol', wrong: ['Internal Program', 'Input Point', 'Image Processor'], img: '📡' },
      { q: 'A spreadsheet is best for...', correct: 'Calculations & data in rows/columns', wrong: ['Editing videos', 'Drawing cartoons', 'Sending letters'], img: '📊' },
      { q: 'What is open-source software?', correct: 'Software whose code is public & shareable', wrong: ['Software that is always paid', 'A virus type', 'Hardware'], img: '📖' }
    ],
    b910: [
      { q: 'What does an "if" statement do?', correct: 'Runs code when a condition is true', wrong: ['Repeats forever', 'Stores a file', 'Prints paper'], img: '🔀' },
      { q: 'Which data structure is First-In-First-Out?', correct: 'Queue', wrong: ['Stack', 'Tree', 'Graph'], img: '🚶' },
      { q: 'What is the binary of decimal 5?', correct: '101', wrong: ['110', '011', '111'], img: '🔢' },
      { q: 'What does SQL do?', correct: 'Queries databases', wrong: ['Styles web pages', 'Renders 3D games', 'Cools servers'], img: '🗄️' },
      { q: 'What is encryption?', correct: 'Scrambling data so only authorised users read it', wrong: ['Deleting data', 'Copying files', 'Compressing images only'], img: '🔒' },
      { q: 'A function should ideally...', correct: 'Do one clear task', wrong: ['Do everything at once', 'Never return values', 'Be as long as possible'], img: '🧰' },
      { q: 'What is the "cloud"?', correct: 'Remote servers accessed over the internet', wrong: ['Weather software', 'A type of RAM', 'A monitor'], img: '☁️' },
      { q: 'Which is a boolean value?', correct: 'true', wrong: ['3.14', '"hello"', '[1,2,3]'], img: '✔️' },
      { q: 'What does a compiler do?', correct: 'Turns source code into machine code', wrong: ['Draws graphics', 'Manages passwords', 'Prints documents'], img: '⚙️' },
      { q: 'What is bandwidth?', correct: 'The data transfer rate of a connection', wrong: ['Screen brightness', 'CPU temperature', 'Battery size'], img: '📶' }
    ],
    b1112: [
      { q: 'Big-O of binary search is...', correct: 'O(log n)', wrong: ['O(n)', 'O(n²)', 'O(1)'], img: '📉' },
      { q: 'Which paradigm uses objects & classes?', correct: 'Object-oriented programming', wrong: ['Assembly', 'Procedural only', 'Markup'], img: '🧱' },
      { q: 'What does TCP guarantee?', correct: 'Reliable, ordered delivery of data', wrong: ['Fastest possible speed always', 'No encryption', 'Free internet'], img: '📡' },
      { q: 'A hash function is used to...', correct: 'Map data to a fixed-size value', wrong: ['Sort a list', 'Encrypt reversibly', 'Draw graphics'], img: '#️⃣' },
      { q: 'What is recursion?', correct: 'A function calling itself', wrong: ['A never-ending loop only', 'A network protocol', 'A data type'], img: '🔁' },
      { q: 'Which normal form reduces data redundancy?', correct: 'Database normalization', wrong: ['Compilation', 'Rasterization', 'Tokenization'], img: '🗄️' },
      { q: 'What does HTTPS add over HTTP?', correct: 'Encryption (TLS/SSL security)', wrong: ['Faster images', 'More fonts', 'Bigger files'], img: '🔐' },
      { q: 'What is machine learning?', correct: 'Systems that learn patterns from data', wrong: ['Manual coding of every rule', 'A type of monitor', 'A spreadsheet formula'], img: '🤖' },
      { q: 'Which is a version-control system?', correct: 'Git', wrong: ['Linux', 'HTML', 'JPEG'], img: '🌿' },
      { q: 'What does an API provide?', correct: 'A defined way for programs to talk to each other', wrong: ['A physical cable', 'A password vault', 'A monitor stand'], img: '🔌' }
    ]
  },

  /* ---------- Typing tutor sentences ---------- */
  typing: {
    b12: ['the cat ran fast', 'i can see a dog', 'we like to play', 'the sun is hot', 'my mom is kind', 'a big red ball', 'birds can fly high', 'i see the moon'],
    b34: ['The quick brown fox jumps.', 'She sells sea shells today.', 'My friend has a green bike.', 'We read books every night.', 'The river flows to the sea.', 'Rockets fly up to space.'],
    b56: ['Practice typing every single day to improve.', 'The scientist measured the temperature carefully.', 'Mountains rise above the quiet green valley.', 'Curiosity leads to amazing new discoveries.'],
    b78: ['Consistent practice builds remarkable typing speed and accuracy.', 'The parliament debated the new environmental policy.', 'Photosynthesis converts sunlight into chemical energy.'],
    b910: ['Perseverance and discipline transform ambition into achievement.', 'The entrepreneur pitched an innovative sustainable solution.', 'Encryption protects sensitive data from unauthorized access.'],
    b1112: ['Interdisciplinary collaboration accelerates scientific breakthroughs worldwide.', 'The verisimilitude of the novel captivated discerning critics.', 'Quantum computing promises to revolutionize computational complexity.']
  },

  /* ---------- AI Tutor knowledge base ---------- */
  knowledge: [
    { k: ['photosynthesis'], a: 'Photosynthesis is how green plants make food. Using sunlight captured by chlorophyll, they turn carbon dioxide and water into glucose (sugar) and release oxygen. Word equation: carbon dioxide + water → glucose + oxygen.' },
    { k: ['water cycle', 'rain', 'evaporation'], a: 'The water cycle moves water around Earth: the Sun evaporates water into vapour, it condenses into clouds, falls as precipitation (rain/snow), then collects and flows back to seas — and the cycle repeats.' },
    { k: ['gravity'], a: 'Gravity is a force that pulls objects with mass toward each other. On Earth it pulls things down at about 9.8 m/s². It keeps us on the ground and the Moon orbiting Earth.' },
    { k: ['solar system', 'planets'], a: 'The Solar System has the Sun and eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Jupiter is the largest; Mercury is closest to the Sun.' },
    { k: ['fraction', 'fractions'], a: 'A fraction shows part of a whole, written as numerator/denominator (e.g. 3/4). The bottom number is how many equal parts the whole is split into; the top is how many parts you have. To add fractions with the same denominator, add the numerators.' },
    { k: ['multiplication', 'times table'], a: 'Multiplication is repeated addition. 4 × 3 means 4 added three times (4+4+4 = 12). Learning your times tables makes bigger maths much faster.' },
    { k: ['division', 'divide'], a: 'Division splits a number into equal groups. 12 ÷ 3 = 4 because 12 shared into 3 equal groups gives 4 each. It is the inverse of multiplication.' },
    { k: ['percentage', 'percent'], a: 'A percentage is a fraction out of 100. 25% means 25 per 100 = 1/4. To find 25% of 80: 25/100 × 80 = 20.' },
    { k: ['area'], a: 'Area is the space inside a 2D shape. Rectangle area = length × width. A 5 by 3 rectangle has area 15 square units.' },
    { k: ['perimeter'], a: 'Perimeter is the total distance around the edge of a shape. For a rectangle it is 2 × (length + width).' },
    { k: ['quadratic', 'quadratic equation'], a: 'A quadratic equation looks like ax² + bx + c = 0. You can solve it by factoring, completing the square, or the quadratic formula: x = (−b ± √(b²−4ac)) / (2a).' },
    { k: ['pythagoras', 'pythagorean', 'right triangle'], a: 'Pythagoras\' theorem: in a right-angled triangle, a² + b² = c², where c is the hypotenuse (the longest side, opposite the right angle).' },
    { k: ['derivative', 'differentiate', 'calculus'], a: 'A derivative measures how fast a function changes. Power rule: the derivative of x^n is n·x^(n−1). For example, d/dx(x³) = 3x².' },
    { k: ['noun'], a: 'A noun is a naming word — a person, place, thing or idea (e.g. teacher, city, book, freedom).' },
    { k: ['verb'], a: 'A verb is an action or state-of-being word (e.g. run, think, is). Every complete sentence needs a verb.' },
    { k: ['adjective'], a: 'An adjective describes a noun — it tells us more about it (e.g. the *red* ball, a *brave* knight).' },
    { k: ['adverb'], a: 'An adverb describes a verb, adjective or another adverb, often telling how, when or where (e.g. she ran *quickly*).' },
    { k: ['metaphor'], a: 'A metaphor says one thing *is* another to make a comparison, without "like" or "as" (e.g. "Time is a thief"). A simile uses "like" or "as".' },
    { k: ['simile'], a: 'A simile compares two things using "like" or "as" (e.g. "as brave as a lion", "runs like the wind").' },
    { k: ['synonym'], a: 'A synonym is a word with a similar meaning (e.g. big/large, happy/glad).' },
    { k: ['antonym'], a: 'An antonym is a word with the opposite meaning (e.g. hot/cold, up/down).' },
    { k: ['atom', 'atoms'], a: 'An atom is the basic building block of matter. It has a nucleus of protons (positive) and neutrons (neutral), with electrons (negative) around it.' },
    { k: ['dna'], a: 'DNA (deoxyribonucleic acid) carries the genetic instructions for living things. It is shaped like a twisted ladder called a double helix, made of base pairs A-T and C-G.' },
    { k: ['cell', 'cells'], a: 'Cells are the smallest units of life. Plant and animal cells have a nucleus (control centre), cytoplasm, and a membrane; plant cells also have a cell wall and chloroplasts.' },
    { k: ['algorithm'], a: 'An algorithm is a clear, step-by-step set of instructions to solve a problem — like a recipe. Computers follow algorithms to do tasks.' },
    { k: ['loop', 'loops'], a: 'In coding, a loop repeats a block of instructions. A "for" loop repeats a set number of times; a "while" loop repeats while a condition is true.' },
    { k: ['variable', 'variables'], a: 'A variable is a named container that stores a value in a program, e.g. score = 10. You can change what it holds as the program runs.' },
    { k: ['internet', 'web'], a: 'The internet is a global network of connected computers. The World Wide Web is the collection of websites you visit through a browser using addresses (URLs).' },
    { k: ['password', 'online safety', 'safe online'], a: 'Stay safe online: use strong passwords (mix letters, numbers, symbols), never share personal details with strangers, be careful with links, and tell a trusted adult about anything worrying.' },
    { k: ['study', 'revise', 'exam tips'], a: 'Study smart: revise in short focused sessions, test yourself instead of just re-reading, teach the idea to someone, take breaks, and sleep well before exams.' }
  ]
});
