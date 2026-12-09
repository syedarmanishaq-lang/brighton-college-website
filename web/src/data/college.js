/* The Brighton College of Razzar Swabi — real college data from the official prospectus.
   Programs, fees, faculty and houses are the college's own published facts. */

/* Real programs (Board: BISE Mardan) — 11th & 12th, boys + girls sections. */
export const PROGRAMS = [
  {
    slug: 'pre-medical',
    name: 'Pre-Medical',
    classes: ['11th', '12th'],
    sections: ['Boys', 'Girls'],
    desc: 'Your path to MBBS, BDS and allied health sciences. Master Biology with weekly tests, monthly results and guidance from experienced teachers.',
    subjects: ['Physics', 'Chemistry', 'Biology', 'English', 'Urdu', 'Islamiat / Pak Studies'],
  },
  {
    slug: 'pre-engineering',
    name: 'Pre-Engineering',
    classes: ['11th', '12th'],
    sections: ['Boys', 'Girls'],
    desc: 'Built for future engineers. A mathematics-heavy track with practical lab work and teachers who track your progress every week.',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'English', 'Urdu', 'Islamiat / Pak Studies'],
  },
  {
    slug: 'general-science',
    name: 'General Science',
    classes: ['11th', '12th'],
    sections: ['Boys', 'Girls'],
    desc: 'The smart combination of physics, computer science and mathematics — ideal if you are aiming for CS, IT, software engineering or any modern tech degree.',
    subjects: ['Physics', 'Computer Science', 'Mathematics', 'English', 'Urdu', 'Islamiat / Pak Studies'],
  },
];

/* Fee payment plan from the prospectus — 5 easy installments (percent of total fee). */
export const INSTALLMENTS = [
  { no: '1st', pct: '30%', when: 'During admission' },
  { no: '2nd', pct: '20%', when: '1st week of October' },
  { no: '3rd', pct: '20%', when: '1st week of December' },
  { no: '4th', pct: '20%', when: '1st week of February' },
  { no: '5th', pct: '10%', when: '1st week of April' },
];

/* Scholarship admission test pattern (50 MCQs) from the prospectus. */
export const SCHOLARSHIP_TEST = [
  { subject: 'Physics', mcqs: 10 },
  { subject: 'Chemistry', mcqs: 10 },
  { subject: 'English', mcqs: 10 },
  { subject: 'Bio / Math', mcqs: 10 },
  { subject: 'Urdu', mcqs: 5 },
  { subject: 'General Knowledge', mcqs: 5 },
];

export const STATS = [
  { value: '2023', label: 'Established' },
  { value: '3', label: 'Study Programs' },
  { value: '24', label: 'Faculty Members' },
  { value: '2', label: 'Campus' },
];

/* House system — every student belongs to one of four houses. Full text from the official prospectus. */
export const HOUSES = [
  { name: 'Khalid House', color: 'Light Blue', motto: 'Sharpening Minds, Igniting Brilliance', logo: '/images/houses/khalid-house.png?v=2', namedAfter: 'Khalid Bin Waleed — "The Sword of Allah", the renowned Arab general.', desc: "Khalid Bin Waleed was a renowned Arab general known for his tactical genius and bravery. He played a crucial role in the expansion of Rashidun Caliphate, conquering territories in Persia, Byzantine, and other regions. For his bravery he earned the title of \"The Sword of Allah\". The students of Khalid House get inspiration from Khalid's bravery and courage to tackle the challenges of life." },
  { name: 'Qasim House', color: 'Red', motto: 'Conquer with Wisdom, Illuminate Tomorrow', logo: '/images/houses/qasim-house.png?v=2', namedAfter: 'Muhammad Bin Qasim — the young commander who led the conquest of Sindh.', desc: "Muhammad Bin Qasim was a renowned Arab military commander who led the Muslim conquest of Sindh in the early 8th century. His military campaigns in India began when he was just 17 years old, and he went on to conquer key cities, including Debal, Nerun and Multan. The students of Qasim House take inspiration from Qasim's extraordinary achievements in his teenage." },
  { name: 'Tipu House', color: 'Yellow', motto: 'Roaring Minds, Sparking Excellence', logo: '/images/houses/tipu-house.png?v=2', namedAfter: 'Tipu Sultan — "The Tiger of Mysore", known for courage and resistance.', desc: "Tipu Sultan was the ruler of the Kingdom of Mysore in southern India from 1782 to 1799. He is known for his military prowess, administrative reforms, and resistance against British Colonial expansion. He was titled as \"The Tiger of Mysore\" for his unwavering courage and resistance against British Rule. The students of Tipu House take inspiration from Tipu's disciplinary genius and unshakable spirit to resist in the face of adversities." },
  { name: 'Iqbal House', color: 'Green', motto: 'Enlightening Minds, Evoking Self Recognition', logo: '/images/houses/iqbal-house.png?v=2', namedAfter: 'Allama Iqbal — the Poet of the East, inspiration of the Pakistan Movement.', desc: "Allama Iqbal was a renowned poet, philosopher and politician from the Sub-continent. He is best known for his influential poetry in Urdu and Persian, which inspired the Pakistan Movement. He is globally titled as \"The Poet of East\". The students of Iqbal House get inspiration from Iqbal's literary and political genius and his spiritual foresight to handle the challenges of life." },
];

/* Campus facilities — from the official prospectus. */
export const FACILITIES = [
  { t: 'Smart Classrooms', d: 'Bright, comfortable and well-equipped learning spaces. Multimedia devices are installed in every classroom to assist visual and swift learning.' },
  { t: 'Computer Lab', d: 'High-speed internet and the latest technology for digital learning. Every Computer Science student gets easy access to a computer system.' },
  { t: 'Science Laboratories', d: 'Modern labs designed to inspire young scientists — richly equipped with the latest apparatus for effective, hands-on experiments.' },
  { t: 'Library', d: 'A rich collection of books and magazines, from the full curriculum to fiction, history and philosophy. Students celebrate Annual Books Day here.' },
  { t: 'Cafeteria', d: 'A spacious sitting area serving healthy and hygienic food options for students. Quality and prices are regularly monitored by the administration.' },
  { t: 'Sports & Games', d: 'A yearly Sports Gala — cricket, football, hockey, badminton, athletics and more. The four houses compete all year for House of the Year.' },
  { t: 'Prayer Area & Counseling', d: 'A dedicated spacious area for prayers, plus academic and emotional counseling services for student wellbeing.' },
  { t: 'Safe & Secure Campus', d: 'Every classroom and every corner of the building is monitored through CCTV, with dedicated guards for a safe learning environment.' },
];

export const NEWS_CATEGORIES = ['Notice', 'Warning', 'Result', 'Event', 'Date Sheet', 'Admissions', 'General'];
export const TEST_TYPES = ['weekly', 'monthly', 'mcqs'];
export const CLASS_LEVELS = ['11th', '12th'];
export const FILE_TYPES = ['video', 'document', 'image'];
