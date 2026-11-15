import type { Edition } from './types';

/**
 * Authentic BCS-Preliminary-style items mapped onto the original subject
 * taxonomy. Content is bilingual (Bangla + English) with aligned options and
 * a worked explanation for each. Mock/local data — no backend required.
 */
export const EDITIONS: Edition[] = [
  {
    id: 'bcs-45',
    ordinal: 45,
    year: 2022,
    label: { en: '45th BCS', bn: '৪৫তম বিসিএস' },
    tagline: {
      en: 'Preliminary · full syllabus sampler',
      bn: 'প্রিলিমিনারি · পূর্ণ সিলেবাস নমুনা',
    },
    held: { en: 'Held 2022', bn: 'অনুষ্ঠিত ২০২২' },
    questions: [
      {
        id: '45-01',
        subject: 'BANGLA-LANGUAGE',
        difficulty: 'medium',
        prompt: {
          en: 'Who compiled the first grammar of the Bengali language?',
          bn: 'বাংলা ভাষার প্রথম ব্যাকরণ কে রচনা করেন?',
        },
        options: {
          en: [
            'Nathaniel Brassey Halhed',
            'William Carey',
            'Raja Rammohan Roy',
            'Ishwar Chandra Vidyasagar',
          ],
          bn: [
            'ন্যাথানিয়েল ব্রাসি হ্যালহেড',
            'উইলিয়াম কেরি',
            'রাজা রামমোহন রায়',
            'ঈশ্বরচন্দ্র বিদ্যাসাগর',
          ],
        },
        answer: 0,
        explanation: {
          en: 'In 1778 Halhed compiled "A Grammar of the Bengal Language" — the first printed grammar of Bengali, printed at Hooghly.',
          bn: '১৭৭৮ সালে হ্যালহেড হুগলিতে মুদ্রিত "A Grammar of the Bengal Language" রচনা করেন — এটিই বাংলা ভাষার প্রথম মুদ্রিত ব্যাকরণ।',
        },
      },
      {
        id: '45-02',
        subject: 'ENGLISH-LANGUAGE',
        difficulty: 'easy',
        prompt: {
          en: 'Choose the correct preposition: "He is senior ___ me."',
          bn: 'সঠিক preposition নির্বাচন করুন: "He is senior ___ me."',
        },
        options: {
          en: ['than', 'to', 'from', 'of'],
          bn: ['than', 'to', 'from', 'of'],
        },
        answer: 1,
        explanation: {
          en: 'Latin comparatives — senior, junior, preferable, superior — take "to", not "than".',
          bn: 'Senior, junior, preferable, superior-এর মতো ল্যাটিন comparative শব্দগুলোর পরে "than" নয়, "to" বসে।',
        },
      },
      {
        id: '45-03',
        subject: 'ENGLISH-LITERATURE',
        difficulty: 'easy',
        prompt: {
          en: 'Who wrote the tragedy "Hamlet"?',
          bn: '"Hamlet" ট্র্যাজেডিটির রচয়িতা কে?',
        },
        options: {
          en: [
            'William Shakespeare',
            'John Milton',
            'William Wordsworth',
            'Charles Dickens',
          ],
          bn: [
            'উইলিয়াম শেকসপিয়র',
            'জন মিল্টন',
            'ওয়ার্ডসওয়ার্থ',
            'চার্লস ডিকেন্স',
          ],
        },
        answer: 0,
        explanation: {
          en: 'Hamlet (c. 1600) is one of Shakespeare\'s four great tragedies, set in Denmark.',
          bn: 'Hamlet (আনু. ১৬০০) শেকসপিয়রের চারটি মহান ট্র্যাজেডির একটি; এর প্রেক্ষাপট ডেনমার্ক।',
        },
      },
      {
        id: '45-04',
        subject: 'BANGLADESH-AFFAIRS',
        difficulty: 'easy',
        prompt: {
          en: 'In which year did Bangladesh gain independence?',
          bn: 'বাংলাদেশ কোন সালে স্বাধীনতা অর্জন করে?',
        },
        options: {
          en: ['1947', '1952', '1969', '1971'],
          bn: ['১৯৪৭', '১৯৫২', '১৯৬৯', '১৯৭১'],
        },
        answer: 3,
        explanation: {
          en: 'Bangladesh became independent on 16 December 1971 after the nine-month Liberation War.',
          bn: 'নয় মাসব্যাপী মুক্তিযুদ্ধের পর ১৯৭১ সালের ১৬ ডিসেম্বর বাংলাদেশ স্বাধীনতা অর্জন করে।',
        },
      },
      {
        id: '45-05',
        subject: 'INTERNATIONAL-AFFAIRS',
        difficulty: 'easy',
        prompt: {
          en: 'Where is the headquarters of the United Nations located?',
          bn: 'জাতিসংঘের সদর দপ্তর কোথায় অবস্থিত?',
        },
        options: {
          en: ['Geneva', 'New York', 'Paris', 'The Hague'],
          bn: ['জেনেভা', 'নিউইয়র্ক', 'প্যারিস', 'হেগ'],
        },
        answer: 1,
        explanation: {
          en: 'The UN headquarters is in New York City, USA; major offices also exist in Geneva, Vienna and Nairobi.',
          bn: 'জাতিসংঘের সদর দপ্তর যুক্তরাষ্ট্রের নিউইয়র্ক সিটিতে; জেনেভা, ভিয়েনা ও নাইরোবিতেও প্রধান কার্যালয় রয়েছে।',
        },
      },
      {
        id: '45-06',
        subject: 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT',
        difficulty: 'medium',
        prompt: {
          en: 'The Sundarbans is the world\'s largest ___ forest.',
          bn: 'সুন্দরবন পৃথিবীর বৃহত্তম ___ বন।',
        },
        options: {
          en: ['Mangrove', 'Coniferous', 'Deciduous', 'Tropical rain'],
          bn: ['ম্যানগ্রোভ', 'সরলবর্গীয়', 'পর্ণমোচী', 'ক্রান্তীয় বৃষ্টি'],
        },
        answer: 0,
        explanation: {
          en: 'The Sundarbans, shared by Bangladesh and India, is the largest mangrove forest and a UNESCO World Heritage Site.',
          bn: 'বাংলাদেশ ও ভারতে বিস্তৃত সুন্দরবন পৃথিবীর বৃহত্তম ম্যানগ্রোভ বন এবং ইউনেস্কো বিশ্ব ঐতিহ্যবাহী স্থান।',
        },
      },
      {
        id: '45-07',
        subject: 'GENERAL-SCIENCE',
        difficulty: 'easy',
        prompt: {
          en: 'Which gas is most abundant in Earth\'s atmosphere?',
          bn: 'পৃথিবীর বায়ুমণ্ডলে কোন গ্যাস সবচেয়ে বেশি রয়েছে?',
        },
        options: {
          en: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
          bn: ['অক্সিজেন', 'নাইট্রোজেন', 'কার্বন ডাই-অক্সাইড', 'হাইড্রোজেন'],
        },
        answer: 1,
        explanation: {
          en: 'Nitrogen makes up about 78% of the atmosphere; oxygen is about 21%.',
          bn: 'বায়ুমণ্ডলের প্রায় ৭৮% নাইট্রোজেন এবং প্রায় ২১% অক্সিজেন।',
        },
      },
      {
        id: '45-08',
        subject: 'COMPUTER-AND-INFORMATION-TECHNOLOGY',
        difficulty: 'easy',
        prompt: {
          en: 'What does "CPU" stand for?',
          bn: '"CPU"-এর পূর্ণরূপ কী?',
        },
        options: {
          en: [
            'Central Processing Unit',
            'Computer Personal Unit',
            'Central Program Utility',
            'Control Processing Unit',
          ],
          bn: [
            'Central Processing Unit',
            'Computer Personal Unit',
            'Central Program Utility',
            'Control Processing Unit',
          ],
        },
        answer: 0,
        explanation: {
          en: 'The CPU (Central Processing Unit) executes instructions and is often called the "brain" of the computer.',
          bn: 'CPU (Central Processing Unit) নির্দেশনা সম্পাদন করে; একে কম্পিউটারের "মস্তিষ্ক" বলা হয়।',
        },
      },
      {
        id: '45-09',
        subject: 'MATHEMATICAL-REASONING',
        difficulty: 'easy',
        prompt: {
          en: 'If 3x + 5 = 20, then x = ?',
          bn: 'যদি 3x + 5 = 20 হয়, তবে x = কত?',
        },
        options: {
          en: ['3', '5', '7', '15'],
          bn: ['৩', '৫', '৭', '১৫'],
        },
        answer: 1,
        explanation: {
          en: '3x + 5 = 20 → 3x = 15 → x = 5.',
          bn: '3x + 5 = 20 → 3x = 15 → x = 5।',
        },
      },
      {
        id: '45-10',
        subject: 'MENTAL-ABILITY',
        difficulty: 'medium',
        prompt: {
          en: 'Find the odd one out.',
          bn: 'বেমানান শব্দটি খুঁজে বের করুন।',
        },
        options: {
          en: ['Mango', 'Jackfruit', 'Potato', 'Litchi'],
          bn: ['আম', 'কাঁঠাল', 'আলু', 'লিচু'],
        },
        answer: 2,
        explanation: {
          en: 'Potato is a stem tuber (vegetable); mango, jackfruit and litchi are all fruits.',
          bn: 'আলু একটি কন্দজ সবজি; আম, কাঁঠাল ও লিচু সবই ফল।',
        },
      },
      {
        id: '45-11',
        subject: 'ETHICS-VALUES-GOOD-GOVERNANCE',
        difficulty: 'medium',
        prompt: {
          en: 'Good governance primarily ensures transparency and ___.',
          bn: 'সুশাসন মূলত স্বচ্ছতা এবং ___ নিশ্চিত করে।',
        },
        options: {
          en: ['Accountability', 'Secrecy', 'Nepotism', 'Delay'],
          bn: ['জবাবদিহি', 'গোপনীয়তা', 'স্বজনপ্রীতি', 'বিলম্ব'],
        },
        answer: 0,
        explanation: {
          en: 'Transparency and accountability are core pillars of good governance, alongside rule of law and participation.',
          bn: 'স্বচ্ছতা ও জবাবদিহি সুশাসনের মূল স্তম্ভ; সঙ্গে রয়েছে আইনের শাসন ও অংশগ্রহণ।',
        },
      },
      {
        id: '45-12',
        subject: 'Bangla',
        difficulty: 'medium',
        prompt: {
          en: 'Which word is a synonym of "অগ্নি" (fire)?',
          bn: '"অগ্নি" শব্দের সমার্থক শব্দ কোনটি?',
        },
        options: {
          en: ['পাবক', 'সলিল', 'মারুত', 'ব্যোম'],
          bn: ['পাবক', 'সলিল', 'মারুত', 'ব্যোম'],
        },
        answer: 0,
        explanation: {
          en: 'পাবক, বহ্নি ও অনল mean fire; সলিল = water, মারুত = wind, ব্যোম = sky.',
          bn: 'পাবক, বহ্নি ও অনল অর্থ আগুন; সলিল = জল, মারুত = বায়ু, ব্যোম = আকাশ।',
        },
      },
    ],
  },
  {
    id: 'bcs-46',
    ordinal: 46,
    year: 2024,
    label: { en: '46th BCS', bn: '৪৬তম বিসিএস' },
    tagline: {
      en: 'Preliminary · mixed-difficulty set',
      bn: 'প্রিলিমিনারি · মিশ্র-কঠিনতার সেট',
    },
    held: { en: 'Held 2024', bn: 'অনুষ্ঠিত ২০২৪' },
    questions: [
      {
        id: '46-01',
        subject: 'BANGLA-LANGUAGE',
        difficulty: 'hard',
        prompt: {
          en: 'Which of the following is a "তৎসম" (unchanged Sanskrit) word?',
          bn: 'নিচের কোনটি তৎসম শব্দ?',
        },
        options: {
          en: ['চন্দ্র', 'চাঁদ', 'হাত', 'মাথা'],
          bn: ['চন্দ্র', 'চাঁদ', 'হাত', 'মাথা'],
        },
        answer: 0,
        explanation: {
          en: '"চন্দ্র" came from Sanskrit unchanged (তৎসম); "চাঁদ" is its তদ্ভব form. হাত/মাথা are also তদ্ভব.',
          bn: '"চন্দ্র" সংস্কৃত থেকে অপরিবর্তিতভাবে এসেছে (তৎসম); "চাঁদ" এর তদ্ভব রূপ। হাত/মাথা-ও তদ্ভব।',
        },
      },
      {
        id: '46-02',
        subject: 'ENGLISH-LANGUAGE',
        difficulty: 'easy',
        prompt: {
          en: 'Choose the synonym of "Abundant".',
          bn: '"Abundant" শব্দের সমার্থক শব্দ নির্বাচন করুন।',
        },
        options: {
          en: ['Scarce', 'Plentiful', 'Rare', 'Meagre'],
          bn: ['Scarce', 'Plentiful', 'Rare', 'Meagre'],
        },
        answer: 1,
        explanation: {
          en: 'Abundant means existing in large quantities — "Plentiful". The others mean the opposite.',
          bn: 'Abundant অর্থ প্রচুর পরিমাণে বিদ্যমান — "Plentiful"। বাকিগুলো বিপরীত অর্থ প্রকাশ করে।',
        },
      },
      {
        id: '46-03',
        subject: 'ENGLISH-LITERATURE',
        difficulty: 'medium',
        prompt: {
          en: 'Who is the author of the epic "Paradise Lost"?',
          bn: '"Paradise Lost" মহাকাব্যের রচয়িতা কে?',
        },
        options: {
          en: ['John Milton', 'William Shakespeare', 'John Keats', 'P. B. Shelley'],
          bn: ['জন মিল্টন', 'উইলিয়াম শেকসপিয়র', 'জন কীটস', 'পি. বি. শেলি'],
        },
        answer: 0,
        explanation: {
          en: 'Paradise Lost (1667) is a blank-verse epic by John Milton on the Fall of Man.',
          bn: 'Paradise Lost (১৬৬৭) জন মিল্টনের রচিত অমিত্রাক্ষর মহাকাব্য; বিষয় মানুষের পতন।',
        },
      },
      {
        id: '46-04',
        subject: 'BANGLADESH-AFFAIRS',
        difficulty: 'easy',
        prompt: {
          en: 'What is the national flower of Bangladesh?',
          bn: 'বাংলাদেশের জাতীয় ফুল কোনটি?',
        },
        options: {
          en: ['Rose', 'White water lily (Shapla)', 'Lotus', 'Sunflower'],
          bn: ['গোলাপ', 'শাপলা', 'পদ্ম', 'সূর্যমুখী'],
        },
        answer: 1,
        explanation: {
          en: 'The white water lily (শাপলা, Nymphaea nouchali) is the national flower of Bangladesh.',
          bn: 'সাদা শাপলা (Nymphaea nouchali) বাংলাদেশের জাতীয় ফুল।',
        },
      },
      {
        id: '46-05',
        subject: 'INTERNATIONAL-AFFAIRS',
        difficulty: 'easy',
        prompt: {
          en: 'Which country is known as the "Land of the Rising Sun"?',
          bn: 'কোন দেশটি "উদীয়মান সূর্যের দেশ" নামে পরিচিত?',
        },
        options: {
          en: ['China', 'Japan', 'South Korea', 'Thailand'],
          bn: ['চীন', 'জাপান', 'দক্ষিণ কোরিয়া', 'থাইল্যান্ড'],
        },
        answer: 1,
        explanation: {
          en: 'Japan is called the Land of the Rising Sun; its name "Nihon" means "origin of the sun".',
          bn: 'জাপানকে উদীয়মান সূর্যের দেশ বলা হয়; "Nihon" নামের অর্থ "সূর্যের উৎস"।',
        },
      },
      {
        id: '46-06',
        subject: 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT',
        difficulty: 'hard',
        prompt: {
          en: 'In which atmospheric layer is the ozone layer found?',
          bn: 'বায়ুমণ্ডলের কোন স্তরে ওজোন স্তর অবস্থিত?',
        },
        options: {
          en: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'],
          bn: ['ট্রপোস্ফিয়ার', 'স্ট্রাটোস্ফিয়ার', 'মেসোস্ফিয়ার', 'এক্সোস্ফিয়ার'],
        },
        answer: 1,
        explanation: {
          en: 'The ozone layer lies in the stratosphere (~15–35 km up) and absorbs most UV radiation.',
          bn: 'ওজোন স্তর স্ট্রাটোস্ফিয়ারে (প্রায় ১৫–৩৫ কিমি উচ্চতায়) অবস্থিত এবং অধিকাংশ অতিবেগুনি রশ্মি শোষণ করে।',
        },
      },
      {
        id: '46-07',
        subject: 'GENERAL-SCIENCE',
        difficulty: 'easy',
        prompt: {
          en: 'Which organelle is called the "powerhouse of the cell"?',
          bn: 'কোন কোষ-অঙ্গাণুকে "কোষের শক্তিঘর" বলা হয়?',
        },
        options: {
          en: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'],
          bn: ['নিউক্লিয়াস', 'মাইটোকন্ড্রিয়া', 'রাইবোসোম', 'গলজি বডি'],
        },
        answer: 1,
        explanation: {
          en: 'Mitochondria produce ATP through cellular respiration, hence the "powerhouse" nickname.',
          bn: 'মাইটোকন্ড্রিয়া কোষীয় শ্বসনের মাধ্যমে ATP তৈরি করে, তাই একে "শক্তিঘর" বলা হয়।',
        },
      },
      {
        id: '46-08',
        subject: 'COMPUTER-AND-INFORMATION-TECHNOLOGY',
        difficulty: 'easy',
        prompt: {
          en: 'Which of the following is an input device?',
          bn: 'নিচের কোনটি ইনপুট ডিভাইস?',
        },
        options: {
          en: ['Monitor', 'Printer', 'Keyboard', 'Speaker'],
          bn: ['মনিটর', 'প্রিন্টার', 'কীবোর্ড', 'স্পিকার'],
        },
        answer: 2,
        explanation: {
          en: 'A keyboard sends data into the computer (input); monitor, printer and speaker are output devices.',
          bn: 'কীবোর্ড কম্পিউটারে তথ্য প্রবেশ করায় (ইনপুট); মনিটর, প্রিন্টার ও স্পিকার আউটপুট ডিভাইস।',
        },
      },
      {
        id: '46-09',
        subject: 'MATHEMATICAL-REASONING',
        difficulty: 'easy',
        prompt: {
          en: 'What is 25% of 200?',
          bn: '২০০-এর ২৫% কত?',
        },
        options: {
          en: ['25', '50', '75', '100'],
          bn: ['২৫', '৫০', '৭৫', '১০০'],
        },
        answer: 1,
        explanation: {
          en: '25% of 200 = (25/100) × 200 = 50.',
          bn: '২০০-এর ২৫% = (২৫/১০০) × ২০০ = ৫০।',
        },
      },
      {
        id: '46-10',
        subject: 'MENTAL-ABILITY',
        difficulty: 'medium',
        prompt: {
          en: 'Complete the series: 1, 4, 9, 16, ___',
          bn: 'ধারাটি সম্পূর্ণ করুন: ১, ৪, ৯, ১৬, ___',
        },
        options: {
          en: ['20', '24', '25', '36'],
          bn: ['২০', '২৪', '২৫', '৩৬'],
        },
        answer: 2,
        explanation: {
          en: 'These are perfect squares: 1², 2², 3², 4², 5² → the next term is 25.',
          bn: 'এগুলো পূর্ণবর্গ সংখ্যা: ১², ২², ৩², ৪², ৫² → পরের পদ ২৫।',
        },
      },
      {
        id: '46-11',
        subject: 'ETHICS-VALUES-GOOD-GOVERNANCE',
        difficulty: 'medium',
        prompt: {
          en: 'Democracy is fundamentally based on the ___.',
          bn: 'গণতন্ত্র মূলত ___-এর উপর ভিত্তি করে গড়ে ওঠে।',
        },
        options: {
          en: ['Rule of law', 'Rule of force', 'Hereditary rule', 'Military rule'],
          bn: ['আইনের শাসন', 'বলপ্রয়োগের শাসন', 'বংশানুক্রমিক শাসন', 'সামরিক শাসন'],
        },
        answer: 0,
        explanation: {
          en: 'Democracy rests on the rule of law — equal application of law to all, including rulers.',
          bn: 'গণতন্ত্র আইনের শাসনের উপর প্রতিষ্ঠিত — শাসকসহ সবার জন্য আইনের সমান প্রয়োগ।',
        },
      },
      {
        id: '46-12',
        subject: 'BANGLA-LITERATURE',
        difficulty: 'easy',
        prompt: {
          en: 'Who wrote "Gitanjali", winning the 1913 Nobel Prize?',
          bn: '১৯১৩ সালে নোবেলজয়ী "গীতাঞ্জলি" কে রচনা করেন?',
        },
        options: {
          en: [
            'Rabindranath Tagore',
            'Kazi Nazrul Islam',
            'Bankim Chandra',
            'Sarat Chandra',
          ],
          bn: [
            'রবীন্দ্রনাথ ঠাকুর',
            'কাজী নজরুল ইসলাম',
            'বঙ্কিমচন্দ্র',
            'শরৎচন্দ্র',
          ],
        },
        answer: 0,
        explanation: {
          en: 'Tagore won the 1913 Nobel Prize in Literature for Gitanjali — the first Asian to win a Nobel.',
          bn: 'গীতাঞ্জলির জন্য রবীন্দ্রনাথ ১৯১৩ সালে সাহিত্যে নোবেল পান — নোবেলজয়ী প্রথম এশীয়।',
        },
      },
    ],
  },
  {
    id: 'bcs-47',
    ordinal: 47,
    year: 2025,
    label: { en: '47th BCS', bn: '৪৭তম বিসিএস' },
    tagline: {
      en: 'Preliminary · latest pattern',
      bn: 'প্রিলিমিনারি · সর্বশেষ ধাঁচ',
    },
    held: { en: 'Held 2025', bn: 'অনুষ্ঠিত ২০২৫' },
    questions: [
      {
        id: '47-01',
        subject: 'Bangla',
        difficulty: 'hard',
        prompt: {
          en: 'What does the idiom "সাক্ষী গোপাল" mean?',
          bn: '"সাক্ষী গোপাল" বাগধারাটির অর্থ কী?',
        },
        options: {
          en: [
            'A passive spectator',
            'A very clever person',
            'A wealthy person',
            'A liar',
          ],
          bn: ['নিষ্ক্রিয় দর্শক', 'অতি চালাক ব্যক্তি', 'ধনী ব্যক্তি', 'মিথ্যাবাদী'],
        },
        answer: 0,
        explanation: {
          en: '"সাক্ষী গোপাল" refers to someone who remains a silent, passive onlooker and does not intervene.',
          bn: '"সাক্ষী গোপাল" অর্থ এমন ব্যক্তি যে নিষ্ক্রিয় দর্শক হয়ে থাকে, হস্তক্ষেপ করে না।',
        },
      },
      {
        id: '47-02',
        subject: 'ENGLISH-LANGUAGE',
        difficulty: 'medium',
        prompt: {
          en: 'Choose the antonym of "Benevolent".',
          bn: '"Benevolent" শব্দের বিপরীত শব্দ নির্বাচন করুন।',
        },
        options: {
          en: ['Kind', 'Malevolent', 'Generous', 'Helpful'],
          bn: ['Kind', 'Malevolent', 'Generous', 'Helpful'],
        },
        answer: 1,
        explanation: {
          en: 'Benevolent means well-meaning/kind; its opposite is Malevolent (wishing harm).',
          bn: 'Benevolent অর্থ হিতৈষী/দয়ালু; এর বিপরীত Malevolent (অনিষ্টকামী)।',
        },
      },
      {
        id: '47-03',
        subject: 'BANGLA-LITERATURE',
        difficulty: 'medium',
        prompt: {
          en: 'Who is the author of "Meghnad Badh Kavya"?',
          bn: '"মেঘনাদবধ কাব্য"-এর রচয়িতা কে?',
        },
        options: {
          en: [
            'Michael Madhusudan Dutt',
            'Rabindranath Tagore',
            'Kazi Nazrul Islam',
            'Bankim Chandra',
          ],
          bn: [
            'মাইকেল মধুসূদন দত্ত',
            'রবীন্দ্রনাথ ঠাকুর',
            'কাজী নজরুল ইসলাম',
            'বঙ্কিমচন্দ্র',
          ],
        },
        answer: 0,
        explanation: {
          en: 'Meghnad Badh Kavya (1861) by Michael Madhusudan Dutt pioneered blank verse (অমিত্রাক্ষর) in Bengali.',
          bn: 'মাইকেল মধুসূদন দত্তের "মেঘনাদবধ কাব্য" (১৮৬১) বাংলায় অমিত্রাক্ষর ছন্দের সূচনা করে।',
        },
      },
      {
        id: '47-04',
        subject: 'BANGLADESH-AFFAIRS',
        difficulty: 'hard',
        prompt: {
          en: 'The Constitution of Bangladesh was adopted on ___.',
          bn: 'বাংলাদেশের সংবিধান কবে গৃহীত হয়?',
        },
        options: {
          en: [
            '26 March 1971',
            '16 December 1971',
            '4 November 1972',
            '16 December 1972',
          ],
          bn: [
            '২৬ মার্চ ১৯৭১',
            '১৬ ডিসেম্বর ১৯৭১',
            '৪ নভেম্বর ১৯৭২',
            '১৬ ডিসেম্বর ১৯৭২',
          ],
        },
        answer: 2,
        explanation: {
          en: 'The Constitution was adopted on 4 November 1972 and came into effect on 16 December 1972.',
          bn: 'সংবিধান ১৯৭২ সালের ৪ নভেম্বর গৃহীত হয় এবং ১৬ ডিসেম্বর ১৯৭২ থেকে কার্যকর হয়।',
        },
      },
      {
        id: '47-05',
        subject: 'INTERNATIONAL-AFFAIRS',
        difficulty: 'easy',
        prompt: {
          en: 'What is the currency of Japan?',
          bn: 'জাপানের মুদ্রার নাম কী?',
        },
        options: {
          en: ['Won', 'Yuan', 'Yen', 'Ringgit'],
          bn: ['ওন', 'ইউয়ান', 'ইয়েন', 'রিঙ্গিত'],
        },
        answer: 2,
        explanation: {
          en: 'Japan\'s currency is the Yen (¥). Won is Korea\'s, Yuan is China\'s, Ringgit is Malaysia\'s.',
          bn: 'জাপানের মুদ্রা ইয়েন (¥)। ওন কোরিয়ার, ইউয়ান চীনের, রিঙ্গিত মালয়েশিয়ার।',
        },
      },
      {
        id: '47-06',
        subject: 'GEOGRAPHY-ENVIRONMENT-AND-DIGESTER-MANAGEMENT',
        difficulty: 'easy',
        prompt: {
          en: 'Which is the largest ocean on Earth?',
          bn: 'পৃথিবীর বৃহত্তম মহাসাগর কোনটি?',
        },
        options: {
          en: ['Atlantic', 'Indian', 'Pacific', 'Arctic'],
          bn: ['আটলান্টিক', 'ভারত', 'প্রশান্ত', 'আর্কটিক'],
        },
        answer: 2,
        explanation: {
          en: 'The Pacific Ocean is the largest and deepest, covering about one-third of Earth\'s surface.',
          bn: 'প্রশান্ত মহাসাগর বৃহত্তম ও গভীরতম; এটি পৃথিবীর পৃষ্ঠের প্রায় এক-তৃতীয়াংশ জুড়ে রয়েছে।',
        },
      },
      {
        id: '47-07',
        subject: 'GENERAL-SCIENCE',
        difficulty: 'medium',
        prompt: {
          en: 'The chemical symbol "Au" represents which element?',
          bn: 'রাসায়নিক প্রতীক "Au" কোন মৌলকে নির্দেশ করে?',
        },
        options: {
          en: ['Silver', 'Gold', 'Copper', 'Aluminium'],
          bn: ['রুপা', 'সোনা', 'তামা', 'অ্যালুমিনিয়াম'],
        },
        answer: 1,
        explanation: {
          en: 'Au (from Latin "aurum") is gold. Silver is Ag, copper is Cu, aluminium is Al.',
          bn: 'Au (ল্যাটিন "aurum" থেকে) হলো সোনা। রুপা Ag, তামা Cu, অ্যালুমিনিয়াম Al।',
        },
      },
      {
        id: '47-08',
        subject: 'COMPUTER-AND-INFORMATION-TECHNOLOGY',
        difficulty: 'easy',
        prompt: {
          en: 'What does "HTML" stand for?',
          bn: '"HTML"-এর পূর্ণরূপ কী?',
        },
        options: {
          en: [
            'Hyper Text Markup Language',
            'High Text Machine Language',
            'Hyperlink Text Marking Language',
            'Home Tool Markup Language',
          ],
          bn: [
            'Hyper Text Markup Language',
            'High Text Machine Language',
            'Hyperlink Text Marking Language',
            'Home Tool Markup Language',
          ],
        },
        answer: 0,
        explanation: {
          en: 'HTML = Hyper Text Markup Language, the standard markup for structuring web pages.',
          bn: 'HTML = Hyper Text Markup Language; ওয়েব পেজের কাঠামো তৈরির মানসম্মত মার্কআপ ভাষা।',
        },
      },
      {
        id: '47-09',
        subject: 'MATHEMATICAL-REASONING',
        difficulty: 'easy',
        prompt: {
          en: 'The sum of the interior angles of a triangle is ___.',
          bn: 'একটি ত্রিভুজের অন্তঃস্থ কোণগুলোর সমষ্টি কত?',
        },
        options: {
          en: ['90°', '180°', '270°', '360°'],
          bn: ['৯০°', '১৮০°', '২৭০°', '৩৬০°'],
        },
        answer: 1,
        explanation: {
          en: 'The three interior angles of any (Euclidean) triangle always sum to 180°.',
          bn: 'যেকোনো (ইউক্লিডীয়) ত্রিভুজের তিনটি অন্তঃস্থ কোণের সমষ্টি সর্বদা ১৮০°।',
        },
      },
      {
        id: '47-10',
        subject: 'MENTAL-ABILITY',
        difficulty: 'medium',
        prompt: {
          en: 'Book is to Reading as Fork is to ___.',
          bn: 'বই : পড়া :: কাঁটাচামচ : ___',
        },
        options: {
          en: ['Drawing', 'Eating', 'Writing', 'Stirring'],
          bn: ['আঁকা', 'খাওয়া', 'লেখা', 'নাড়া'],
        },
        answer: 1,
        explanation: {
          en: 'A book is used for reading; likewise a fork is used for eating (function analogy).',
          bn: 'বই পড়ার জন্য ব্যবহৃত হয়; অনুরূপভাবে কাঁটাচামচ খাওয়ার জন্য ব্যবহৃত হয় (কার্য-সাদৃশ্য)।',
        },
      },
      {
        id: '47-11',
        subject: 'ETHICS-VALUES-GOOD-GOVERNANCE',
        difficulty: 'medium',
        prompt: {
          en: 'Which of the following is a key principle of good governance?',
          bn: 'নিচের কোনটি সুশাসনের একটি মূল নীতি?',
        },
        options: {
          en: ['Accountability', 'Corruption', 'Secrecy', 'Arbitrariness'],
          bn: ['জবাবদিহি', 'দুর্নীতি', 'গোপনীয়তা', 'স্বেচ্ছাচারিতা'],
        },
        answer: 0,
        explanation: {
          en: 'Accountability — being answerable for decisions and actions — is a core principle of good governance.',
          bn: 'জবাবদিহি — সিদ্ধান্ত ও কাজের জন্য দায়বদ্ধ থাকা — সুশাসনের একটি মূল নীতি।',
        },
      },
      {
        id: '47-12',
        subject: 'COMPUTER-AND-INFORMATION-TECHNOLOGY',
        difficulty: 'easy',
        prompt: {
          en: '1 byte is equal to how many bits?',
          bn: '১ বাইট সমান কত বিট?',
        },
        options: {
          en: ['4', '8', '16', '32'],
          bn: ['৪', '৮', '১৬', '৩২'],
        },
        answer: 1,
        explanation: {
          en: '1 byte = 8 bits. A bit is the smallest unit of data (0 or 1).',
          bn: '১ বাইট = ৮ বিট। বিট হলো তথ্যের ক্ষুদ্রতম একক (০ বা ১)।',
        },
      },
    ],
  },
];

export const EDITION_MAP: Record<string, Edition> = Object.fromEntries(
  EDITIONS.map((e) => [e.id, e]),
);

export function getEdition(id: string | null | undefined): Edition | undefined {
  return id ? EDITION_MAP[id] : undefined;
}