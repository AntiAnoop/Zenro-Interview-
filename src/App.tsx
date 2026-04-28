/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  ChevronRight, 
  SkipForward, 
  Printer, 
  RotateCcw,
  Brain,
  Globe,
  Calculator,
  Smile,
  Info
} from 'lucide-react';

// --- Types ---

type QuestionType = 'mcq' | 'recall' | 'psy' | 'subjective';

interface LocalizedString {
  en: string;
  hi?: string;
}

interface Question {
  type: QuestionType;
  q: LocalizedString;
  opts?: LocalizedString[];
  correct?: number;
  pts: number;
  note?: LocalizedString;
  hint?: LocalizedString;
  trait?: string;
  direction?: 'high' | 'low';
  sector?: string;
}

interface Section {
  id: string;
  name: LocalizedString;
  short: string;
  desc: LocalizedString;
  color: string;
  bgColor: string;
  maxPts: number;
  qs: Question[];
}

interface Answer {
  selected: number | null;
  correct: boolean;
  skipped: boolean;
  earned: number;
  scaleVal: number | null;
}

// --- Data ---

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
];

const MEMORY_WORDS = [
  { jp: 'はい', rom: 'HAI', eng: 'Yes' },
  { jp: 'ありがとう', rom: 'ARIGATOU', eng: 'Thank you' },
  { jp: 'すみません', rom: 'SUMIMASEN', eng: 'Excuse me / Sorry' },
  { jp: 'わかりました', rom: 'WAKARIMASHITA', eng: 'I understand' },
  { jp: 'おねがいします', rom: 'ONEGAISHIMASU', eng: 'Please' },
];

const MEMORY_NUMBERS = [
  { jp: 'いち', rom: 'ICHI', eng: '1' },
  { jp: 'に', rom: 'NI', eng: '2' },
  { jp: 'さん', rom: 'SAN', eng: '3' },
  { jp: 'よん', rom: 'YON', eng: '4' },
  { jp: 'ご', rom: 'GO', eng: '5' },
];

const SECTIONS: Section[] = [
  {
    id: "japanese",
    name: { en: "Japanese Language & Culture", hi: "जापानी भाषा और संस्कृति" },
    short: "Japanese",
    color: "#D35400",
    bgColor: "#FEF5E7",
    maxPts: 50,
    desc: { en: "Basic workplace vocabulary recall based on the study session.", hi: "अध्ययन सत्र के आधार पर बुनियादी कार्यस्थल शब्दावली याद करना।" },
    qs: [
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means 'Yes'?", hi: "याद करें: किस जापानी शब्द का अर्थ 'हाँ' है?" },
        opts: [
          { en: "Hai", hi: "हाई" },
          { en: "Iie", hi: "ई" },
          { en: "Ohayou", hi: "ओहायो" },
          { en: "Konichiwa", hi: "कोनिचिवा" }
        ],
        correct: 0,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means 'Thank you'?", hi: "याद करें: किस जापानी शब्द का अर्थ 'धन्यवाद' है?" },
        opts: [
          { en: "Gomen", hi: "गोमेन" },
          { en: "Arigatou", hi: "अरिगातो" },
          { en: "Konnichiwa", hi: "कोनिचिवा" },
          { en: "Sayonara", hi: "सायोनारा" }
        ],
        correct: 1,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means 'Excuse me / Sorry'?", hi: "याद करें: किस जापानी शब्द का अर्थ 'क्षमा करें / माफ करें' है?" },
        opts: [
          { en: "Moshi Moshi", hi: "मोशी मोशी" },
          { en: "Sumimasen", hi: "सुमिमासेन" },
          { en: "Oyasumi", hi: "ओयासुमी" },
          { en: "Itadakimasu", hi: "इतादाकिमासु" }
        ],
        correct: 1,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means 'I understand'?", hi: "याद करें: किस जापानी शब्द का अर्थ 'मैं समझ गया' है?" },
        opts: [
          { en: "Wakarimashita", hi: "वकारिमाशिता" },
          { en: "Wakarimasen", hi: "वकारिमासेन" },
          { en: "Shirimasen", hi: "शिरीमासेन" },
          { en: "Naruhodo", hi: "नारुहोदो" }
        ],
        correct: 0,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means 'Please'?", hi: "याद करें: किस जापानी शब्द का अर्थ 'कृपया' है?" },
        opts: [
          { en: "Arigatou", hi: "अरिगातो" },
          { en: "Sumimasen", hi: "सुमिमासेन" },
          { en: "Onegaishimasu", hi: "ओनेगाइशिमासु" },
          { en: "Wakarimashita", hi: "वकारिमाशिता" }
        ],
        correct: 2,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means '1'?", hi: "याद करें: किस जापानी शब्द का अर्थ '1' है?" },
        opts: [
          { en: "Ichi", hi: "इची" },
          { en: "Ni", hi: "नी" },
          { en: "San", hi: "सान" },
          { en: "Yon", hi: "योन" }
        ],
        correct: 0,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means '2'?", hi: "याद करें: किस जापानी शब्द का अर्थ '2' है?" },
        opts: [
          { en: "Ichi", hi: "इची" },
          { en: "Ni", hi: "नी" },
          { en: "San", hi: "सान" },
          { en: "Yon", hi: "योन" }
        ],
        correct: 1,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means '3'?", hi: "याद करें: किस जापानी शब्द का अर्थ '3' है?" },
        opts: [
          { en: "Ichi", hi: "इची" },
          { en: "Ni", hi: "नी" },
          { en: "San", hi: "सान" },
          { en: "Yon", hi: "योन" }
        ],
        correct: 2,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means '4'?", hi: "याद करें: किस जापानी शब्द का अर्थ '4' है?" },
        opts: [
          { en: "San", hi: "सान" },
          { en: "Yon", hi: "योन" },
          { en: "Go", hi: "गो" },
          { en: "Roku", hi: "रोकू" }
        ],
        correct: 1,
        pts: 5,
      },
      {
        type: "recall",
        q: { en: "Recall: Which Japanese word means '5'?", hi: "याद करें: किस जापानी शब्द का अर्थ '5' है?" },
        opts: [
          { en: "San", hi: "सान" },
          { en: "Yon", hi: "योन" },
          { en: "Go", hi: "गो" },
          { en: "Roku", hi: "रोकू" }
        ],
        correct: 2,
        pts: 5,
      }
    ]
  },
  {
    id: "aptitude",
    name: { en: "General Aptitude", hi: "सामान्य योग्यता" },
    short: "Aptitude",
    color: "#1A4A7A",
    bgColor: "#EAF2F8",
    maxPts: 20,
    desc: { en: "Basic logical reasoning and mental ability. No pen or paper required.", hi: "बुनियादी तार्किक तर्क और मानसिक क्षमता। पेन या कागज की आवश्यकता नहीं है।" },
    qs: [
      {
        type: "mcq",
        q: { en: "A complete cycle of a traffic light takes 60 seconds (30s Green, 5s Yellow, 25s Red). If you arrive just as it turns red, how long must you wait for green?", hi: "ट्रैफ़िक लाइट का एक पूरा चक्र 60 सेकंड लेता है (30 सेकंड हरा, 5 सेकंड पीला, 25 सेकंड लाल)। यदि आप लाल होते ही पहुँचते हैं, तो आपको हरे होने के लिए कितनी देर प्रतीक्षा करनी होगी?" },
        opts: [
          { en: "25 seconds", hi: "25 सेकंड" },
          { en: "30 seconds", hi: "30 सेकंड" },
          { en: "60 seconds", hi: "60 सेकंड" },
          { en: "35 seconds", hi: "35 सेकंड" }
        ],
        correct: 0,
        pts: 5,
      },
      {
        type: "mcq",
        q: { en: "If a digital clock shows 03:15, and you look at its reflection in a mirror, what time will it appear to show?", hi: "यदि डिजिटल घड़ी 03:15 दिखाती है, और आप दर्पण में उसका प्रतिबिंब देखते हैं, तो वह कौन सा समय दिखाती हुई प्रतीत होगी?" },
        opts: [
          { en: "03:15", hi: "03:15" },
          { en: "08:45", hi: "08:45" },
          { en: "09:45", hi: "09:45" },
          { en: "03:51", hi: "03:51" }
        ],
        correct: 1,
        pts: 5,
      },
      {
        type: "mcq",
        q: { en: "Which item is the 'Odd One Out' here: Apple, Banana, Carrot, Grapes?", hi: "यहाँ 'विषम' कौन सा है: सेब, केला, गाजर, अंगूर?" },
        opts: [
          { en: "Apple", hi: "सेब" },
          { en: "Banana", hi: "केला" },
          { en: "Carrot (It's a vegetable)", hi: "गाजर (यह एक सब्जी है)" },
          { en: "Grapes", hi: "अंगूर" }
        ],
        correct: 2,
        pts: 5,
      },
      {
        type: "mcq",
        q: { en: "If you are running a race and you pass the person in second place, what place are you in now?", hi: "यदि आप एक दौड़ में भाग ले रहे हैं और आप दूसरे स्थान पर चल रहे व्यक्ति को पीछे छोड़ देते हैं, तो अब आप किस स्थान पर हैं?" },
        opts: [
          { en: "First Place", hi: "पहला स्थान" },
          { en: "Second Place", hi: "दूसरा स्थान" },
          { en: "Third Place", hi: "तीसरा स्थान" },
          { en: "Last Place", hi: "अन्तिम स्थान" }
        ],
        correct: 1,
        pts: 5,
      }
    ]
  },
  {
    id: "sector",
    name: { en: "Sector Specific Knowledge", hi: "क्षेत्र विशिष्ट ज्ञान" },
    short: "Sector",
    color: "#E67E22",
    bgColor: "#FDEDEC",
    maxPts: 40,
    desc: { en: "Technical questions based on your chosen industry.", hi: "आपके चुने हुए उद्योग पर आधारित तकनीकी प्रश्न।" },
    qs: [
      {
        type: "mcq",
        sector: "Automobile",
        q: { en: "What does '5S' stand for in a manufacturing context?", hi: "विनिर्माण संदर्भ में '5S' का क्या अर्थ है?" },
        opts: [
          { en: "Speed, Safety, Strength, Skill, Smile", hi: "गति, सुरक्षा, शक्ति, कौशल, मुस्कान" },
          { en: "Sort, Set in order, Shine, Standardize, Sustain", hi: "छाँटना, क्रम में रखना, चमकाना, मानकीकृत करना, बनाए रखना" },
          { en: "Study, Search, Select, Start, Stop", hi: "अध्ययन, खोज, चयन, प्रारंभ, रोक" },
          { en: "Simple, Small, Safe, Secure, Stable", hi: "सरल, छोटा, सुरक्षित, सुरक्षित, स्थिर" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Automobile",
        q: { en: "If a torque wrench is set to 50Nm, what should you do after the 'click'?", hi: "यदि टॉर्क रेंच 50Nm पर सेट है, तो 'क्लिक' के बाद आपको क्या करना चाहिए?" },
        opts: [
          { en: "Keep pulling for another 2 seconds", hi: "अगले 2 सेकंड तक खींचते रहें" },
          { en: "Stop immediately to avoid over-tightening", hi: "ज्यादा कसने से बचने के लिए तुरंत रुकें" },
          { en: "Turn it backwards once", hi: "इसे एक बार पीछे की ओर घुमाएं" },
          { en: "Hit it with a hammer", hi: "इसे हथौड़े से मारें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Automobile",
        q: { en: "What is the primary purpose of a 'Poka-Yoke' device in an assembly line?", hi: "असेंबली लाइन में 'पोका-योक' डिवाइस का प्राथमिक उद्देश्य क्या है?" },
        opts: [
          { en: "To increase production speed", hi: "उत्पादन की गति बढ़ाने के लिए" },
          { en: "To prevent human errors (error-proofing)", hi: "मानवीय गलतियों को रोकने के लिए (त्रुटि-प्रूफिंग)" },
          { en: "To reduce electricity consumption", hi: "बिजली की खपत कम करने के लिए" },
          { en: "To monitor employee breaks", hi: "कर्मचारी ब्रेक की निगरानी के लिए" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Automobile",
        q: { en: "When working on an Electric Vehicle (EV), which of these is a mandatory safety requirement?", hi: "इलेक्ट्रिक वाहन (EV) पर काम करते समय, इनमें से कौन सी अनिवार्य सुरक्षा आवश्यकता है?" },
        opts: [
          { en: "Wearing a standard cotton shirt", hi: "एक मानक सूती शर्ट पहनना" },
          { en: "Using high-voltage insulated gloves", hi: "हाई-वोल्टेज इंसुलेटेड दस्ताने का उपयोग करना" },
          { en: "Working with bare hands for better grip", hi: "बेहतर पकड़ के लिए नंगे हाथों से काम करना" },
          { en: "Using a metal ladder", hi: "धातु की सीढ़ी का उपयोग करना" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Driving",
        q: { en: "In Japan, a red octagonal sign with the word '止まれ' (Tomare) means:", hi: "जापान में, '止まれ' (तोमारे) शब्द वाले लाल अष्टकोणीय चिन्ह का अर्थ है:" },
        opts: [
          { en: "Slow down", hi: "धीमे चलें" },
          { en: "Stop completely", hi: "पूरी तरह से रुकें" },
          { en: "Yield to pedestrians", hi: "पैदल चलने वालों को रास्ता दें" },
          { en: "No parking", hi: "नो पार्किंग" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Driving",
        q: { en: "On which side of the road do vehicles drive in Japan?", hi: "जापान में वाहन सड़क के किस ओर चलते हैं?" },
        opts: [
          { en: "Right side", hi: "दाईं ओर" },
          { en: "Left side", hi: "बाईं ओर" },
          { en: "Middle of the road", hi: "सड़क के बीच में" },
          { en: "Depends on the city", hi: "शहर पर निर्भर करता है" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Construction",
        q: { en: "What is the main goal of 'Kiken Yochi' (KY) activities at a construction site?", hi: "निर्माण स्थल पर 'किकेन योची' (KY) गतिविधियों का मुख्य लक्ष्य क्या है?" },
        opts: [
          { en: "To finish the work faster", hi: "काम तेजी से खत्म करने के लिए" },
          { en: "To predict and prevent hazards", hi: "खतरों की भविष्यवाणी करना और उन्हें रोकना" },
          { en: "To calculate material costs", hi: "सामग्री की लागत की गणना करने के लिए" },
          { en: "To assign daily tasks", hi: "दैनिक कार्य सौंपने के लिए" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Construction",
        q: { en: "Before using a safety harness, what is the most important check?", hi: "सुरक्षा हार्नेस का उपयोग करने से पहले, सबसे महत्वपूर्ण जांच क्या है?" },
        opts: [
          { en: "Check the color of the harness", hi: "हार्नेस का रंग जांचें" },
          { en: "Check for any wear, tear, or damage", hi: "किसी भी टूट-फूट या क्षति की जांच करें" },
          { en: "Check if it matches your uniform", hi: "जांचें कि क्या यह आपकी वर्दी से मेल खाता है" },
          { en: "Check the brand name", hi: "ब्रांड का नाम जांचें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Caregiving",
        q: { en: "When addressing an elderly resident in a Japanese care facility, you should:", hi: "जापानी देखभाल सुविधा में किसी बुजुर्ग निवासी को संबोधित करते समय, आपको यह करना चाहिए:" },
        opts: [
          { en: "Use their first name only", hi: "केवल उनके पहले नाम का उपयोग करें" },
          { en: "Use their last name followed by '-san' or their title", hi: "उनके उपनाम के बाद '-सान' या उनके पद का उपयोग करें" },
          { en: "Avoid talking to them", hi: "उनसे बात करने से बचें" },
          { en: "Speak very loudly at all times", hi: "हर समय बहुत जोर से बोलें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Caregiving",
        q: { en: "What is the first safety step when assisting a resident from a bed to a wheelchair?", hi: "निवासी को बिस्तर से व्हीलचेयर तक ले जाने में सहायता करते समय पहला सुरक्षा कदम क्या है?" },
        opts: [
          { en: "Adjust the footrests", hi: "फुटरेस्ट को समायोजित करें" },
          { en: "Lock the wheelchair brakes", hi: "व्हीलचेयर ब्रेक लॉक करें" },
          { en: "Turn off the lights", hi: "लाइट बंद करें" },
          { en: "Offer them a drink", hi: "उन्हें पीने के लिए कुछ दें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Hospitality",
        q: { en: "When serving tea to a guest in a professional setting, where should the cup be placed?", hi: "पेशेवर सेटिंग में किसी अतिथि को चाय परोसते समय, कप कहाँ रखा जाना चाहिए?" },
        opts: [
          { en: "Directly in front of them", hi: "उनके ठीक सामने" },
          { en: "To their right side", hi: "उनके दाहिनी ओर" },
          { en: "To their left side", hi: "उनके बाईं ओर" },
          { en: "Wherever there is space", hi: "जहाँ भी जगह हो" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Hospitality",
        q: { en: "What is the standard greeting when a customer enters a Japanese restaurant?", hi: "जब कोई ग्राहक जापानी रेस्तरां में प्रवेश करता है तो मानक अभिवादन क्या होता है?" },
        opts: [
          { en: "Hello", hi: "नमस्ते" },
          { en: "Irasshaimase", hi: "इराशायमासे" },
          { en: "Omatase shimashita", hi: "ओमातासे शिमाशिता" },
          { en: "Arigatou gozaimasu", hi: "अरिगातो गोजाइमासु" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Manufacturing",
        q: { en: "What is the core philosophy of 'Kaizen'?", hi: " 'काइज़ेन' का मूल दर्शन क्या है?" },
        opts: [
          { en: "Mass production at any cost", hi: "किसी भी कीमत पर बड़े पैमाने पर उत्पादन" },
          { en: "Continuous improvement in small steps", hi: "छोटे कदमों में निरंतर सुधार" },
          { en: "Replacing workers with robots", hi: "श्रमिकों को रोबोट से बदलना" },
          { en: "Working as many hours as possible", hi: "जितने संभव हो उतने घंटे काम करना" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Driving",
        q: { en: "What should you do when you see a yellow light at an intersection in Japan?", hi: "जापान में चौराहे पर पीली बत्ती देखने पर आपको क्या करना चाहिए?" },
        opts: [
          { en: "Speed up to cross quickly", hi: "तेजी से पार करने के लिए गति बढ़ाएं" },
          { en: "Stop safely if possible", hi: "यदि संभव हो तो सुरक्षित रूप से रुकें" },
          { en: "Honk and continue", hi: "हॉर्न बजाएं और जारी रखें" },
          { en: "Ignore it", hi: "इसे अनदेखा करें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Driving",
        q: { en: "Is it legal to use a handheld mobile phone while driving in Japan?", hi: "क्या जापान में वाहन चलाते समय हैंडहेल्ड मोबाइल फोन का उपयोग करना कानूनी है?" },
        opts: [
          { en: "Yes, if you are careful", hi: "हाँ, यदि आप सावधान हैं" },
          { en: "No, it is strictly prohibited", hi: "नहीं, यह सख्त वर्जित है" },
          { en: "Only for GPS", hi: "केवल जीपीएस के लिए" },
          { en: "Only at night", hi: "केवल रात में" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Construction",
        q: { en: "What does 'Anzen Daiichi' mean?", hi: "'अन्ज़ेन दाइची' का क्या अर्थ है?" },
        opts: [
          { en: "Quality First", hi: "गुणवत्ता पहले" },
          { en: "Safety First", hi: "सुरक्षा पहले" },
          { en: "Speed First", hi: "गति पहले" },
          { en: "Profit First", hi: "लाभ पहले" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Construction",
        q: { en: "What should you do if you find a tool is broken before starting work?", hi: "काम शुरू करने से पहले यदि आपको पता चले कि कोई उपकरण टूटा हुआ है तो आपको क्या करना चाहिए?" },
        opts: [
          { en: "Use it anyway", hi: "फिर भी इसका उपयोग करें" },
          { en: "Report it and do not use it", hi: "इसकी रिपोर्ट करें और इसका उपयोग न करें" },
          { en: "Try to fix it with tape", hi: "इसे टेप से ठीक करने का प्रयास करें" },
          { en: "Give it to a coworker", hi: "इसे किसी सहकर्मी को दे दें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Caregiving",
        q: { en: "How should you handle a resident's personal information?", hi: "आपको निवासी की व्यक्तिगत जानकारी को कैसे संभालना चाहिए?" },
        opts: [
          { en: "Share it with your friends", hi: "इसे अपने दोस्तों के साथ साझा करें" },
          { en: "Keep it strictly confidential", hi: "इसे पूरी तरह गोपनीय रखें" },
          { en: "Post it on social media", hi: "इसे सोशल मीडिया पर पोस्ट करें" },
          { en: "Leave it on the table", hi: "इसे मेज पर छोड़ दें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Caregiving",
        q: { en: "What is the importance of 'Rei' (bowing/respect) in caregiving?", hi: "देखभाल में 'रेई' (झुकना/सम्मान) का क्या महत्व है?" },
        opts: [
          { en: "It is not important", hi: "यह महत्वपूर्ण नहीं है" },
          { en: "It shows respect and builds trust with residents", hi: "यह सम्मान दर्शाता है और निवासियों के साथ विश्वास बनाता है" },
          { en: "It is only for formal meetings", hi: "यह केवल औपचारिक बैठकों के लिए है" },
          { en: "It is a way to exercise", hi: "यह व्यायाम करने का एक तरीका है" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Hospitality",
        q: { en: "What should you do if a guest complains about the food?", hi: "यदि कोई अतिथि भोजन के बारे में शिकायत करता है तो आपको क्या करना चाहिए?" },
        opts: [
          { en: "Argue with the guest", hi: "अतिथि के साथ बहस करें" },
          { en: "Apologize sincerely and inform the manager", hi: "ईमानदारी से माफी मांगें और प्रबंधक को सूचित करें" },
          { en: "Ignore the complaint", hi: "शिकायत को अनदेखा करें" },
          { en: "Tell them to eat elsewhere", hi: "उन्हें कहीं और खाने के लिए कहें" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Hospitality",
        q: { en: "How do you present a bill to a customer in Japan?", hi: "जापान में आप ग्राहक को बिल कैसे पेश करते हैं?" },
        opts: [
          { en: "Throw it on the table", hi: "इसे मेज पर फेंक दें" },
          { en: "Place it face down on a small tray with both hands", hi: "इसे दोनों हाथों से एक छोटी ट्रे पर नीचे की ओर करके रखें" },
          { en: "Hand it over with one hand", hi: "इसे एक हाथ से सौंपें" },
          { en: "Shout the total amount", hi: "कुल राशि चिल्लाकर बताएं" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Manufacturing",
        q: { en: "What is 'Muda' in Lean manufacturing?", hi: "लीन मैन्युफैक्चरिंग में 'मुडा' क्या है?" },
        opts: [
          { en: "Profit", hi: "लाभ" },
          { en: "Waste", hi: "अपशिष्ट (बेकार)" },
          { en: "Speed", hi: "गति" },
          { en: "Quality", hi: "गुणवत्ता" }
        ],
        correct: 1,
        pts: 10,
      },
      {
        type: "mcq",
        sector: "Manufacturing",
        q: { en: "What is the purpose of a 'Daily Stand-up' meeting?", hi: "'डेली स्टैंड-अप' मीटिंग का उद्देश्य क्या है?" },
        opts: [
          { en: "To have breakfast", hi: "नाश्ता करने के लिए" },
          { en: "To quickly share progress and identify blockers", hi: "प्रगति को जल्दी से साझा करने और बाधाओं की पहचान करने के लिए" },
          { en: "To sit and rest", hi: "बैठने और आराम करने के लिए" },
          { en: "To discuss personal life", hi: "व्यक्तिगत जीवन पर चर्चा करने के लिए" }
        ],
        correct: 1,
        pts: 10,
      }
    ]
  },
  {
    id: "psychometric",
    name: { en: "Psychometric Assessment", hi: "मनोवैज्ञानिक मूल्यांकन" },
    short: "Psycho",
    color: "#5B2C8D",
    bgColor: "#F4EEF9",
    maxPts: 0,
    desc: { en: "Measures discipline, teamwork, and adaptability. Answer honestly.", hi: "अनुशासन, टीम वर्क और अनुकूलन क्षमता को मापता है। ईमानदारी से उत्तर दें।" },
    qs: [
      {
        type: "psy",
        trait: "discipline",
        direction: "high",
        q: { en: "I always follow safety rules, even when no one is watching me.", hi: "मैं हमेशा सुरक्षा नियमों का पालन करता हूं, भले ही कोई मुझे देख न रहा हो।" },
        pts: 0,
      },
      {
        type: "psy",
        trait: "teamwork",
        direction: "high",
        q: { en: "I prefer working in a team rather than working alone.", hi: "मैं अकेले काम करने के बजाय टीम में काम करना पसंद करता हूं।" },
        pts: 0,
      },
      {
        type: "psy",
        trait: "adaptability",
        direction: "high",
        q: { en: "I am comfortable with changing my work routine on short notice.", hi: "मैं कम समय में अपनी कार्य दिनचर्या बदलने में सहज हूं।" },
        pts: 0,
      },
      {
        type: "psy",
        trait: "resilience",
        direction: "high",
        q: { en: "I can stay calm and focused even when under pressure.", hi: "दबाव में होने पर भी मैं शांत और केंद्रित रह सकता हूं।" },
        pts: 0,
      }
    ]
  },
  {
    id: "personal",
    name: { en: "Personal & Subjective Assessment", hi: "व्यक्तिगत और व्यक्तिपरक मूल्यांकन" },
    short: "Personal",
    color: "#2E86C1",
    bgColor: "#EBF5FB",
    maxPts: 0,
    desc: { en: "Subjective questions for the interviewer to gauge candidate background and lifestyle.", hi: "उम्मीदवार की पृष्ठभूमि और जीवनशैली को मापने के लिए साक्षात्कारकर्ता के लिए व्यक्तिपरक प्रश्न।" },
    qs: [
      {
        type: "subjective",
        q: { en: "Tell us about your family in India. How do they feel about you moving to Japan for work?", hi: "भारत में अपने परिवार के बारे में बताएं। काम के लिए आपके जापान जाने के बारे में वे कैसा महसूस करते हैं?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "What is your long-term vision for your life and career in Japan 5-10 years from now?", hi: "अब से 5-10 साल बाद जापान में आपके जीवन और करियर के लिए आपका दीर्घकालिक दृष्टिकोण क्या है?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "How often do you drink or smoke? Honestly share if you think these habits affect others in a workplace or dormitory.", hi: "आप कितनी बार शराब पीते हैं या धूम्रपान करते हैं? ईमानदारी से साझा करें कि क्या आपको लगता है कि ये आदतें कार्यस्थल या छात्रावास में दूसरों को प्रभावित करती हैं।" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "Describe a time you failed at a task. What did you do next?", hi: "उस समय का वर्णन करें जब आप किसी कार्य में असफल रहे। आपने आगे क्या किया?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "If you see a coworker making a mistake that could lead to a safety hazard, how would you react?", hi: "यदि आप किसी सहकर्मी को ऐसी गलती करते हुए देखते हैं जिससे सुरक्षा खतरा हो सकता है, तो आप कैसी प्रतिक्रिया देंगे?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "What are your long-term career goals in Japan?", hi: "जापान में आपके दीर्घकालिक करियर लक्ष्य क्या हैं?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "If you were asked to work overtime every day for a month to meet a deadline, how would you honestly feel and respond?", hi: "यदि आपसे समय सीमा पूरी करने के लिए एक महीने तक हर दिन ओवरटाइम करने के लिए कहा जाए, तो आप ईमानदारी से कैसा महसूस करेंगे और क्या प्रतिक्रिया देंगे?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "Have you ever disagreed with a supervisor's decision? How did you handle it, and what was the outcome?", hi: "क्या आप कभी किसी सुपरवाइजर के फैसले से असहमत हुए हैं? आपने इसे कैसे संभाला और इसका परिणाम क्या रहा?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "What is a personal habit or trait you have that others might find difficult to work with?", hi: "आपकी ऐसी कौन सी व्यक्तिगत आदत या गुण है जिसके साथ दूसरों को काम करना मुश्किल लग सकता है?" },
        pts: 0,
      },
      {
        type: "subjective",
        q: { en: "If you were offered a higher salary in another country after one year in Japan, would you stay or leave? Why?", hi: "यदि आपको जापान में एक वर्ष के बाद किसी अन्य देश में उच्च वेतन की पेशकश की जाती है, तो क्या आप रुकेंगे या चले जाएंगे? क्यों?" },
        pts: 0,
      }
    ]
  }
];

const TRAITS: Record<string, { label: string; color: string }> = {
  discipline: { label: "Discipline", color: "#C0392B" },
  teamwork: { label: "Teamwork", color: "#1A7A40" },
  adaptability: { label: "Adaptability", color: "#1A4A7A" },
  resilience: { label: "Resilience", color: "#5B2C8D" },
};

// --- Main App Component ---

export default function App() {
  const [screen, setScreen] = useState<'setup' | 'memory-study' | 'section-break' | 'question' | 'thank-you' | 'result'>('setup');
  const [candidate, setCandidate] = useState({ name: '', sector: '', interviewer: '', secondaryLanguage: 'hi' });
  
  const allQuestions = SECTIONS.flatMap((sec, sIdx) => 
    sec.qs
      .filter(q => !q.sector || q.sector === candidate.sector)
      .map((q, qIdx) => ({ ...q, sectionIdx: sIdx, qIdxInSec: qIdx }))
  );

  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [currentSecIdx, setCurrentSecIdx] = useState(-1);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [memoryTimer, setMemoryTimer] = useState(60);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const memoryTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (screen === 'setup') {
      setAnswers(allQuestions.map(() => ({ selected: null, correct: false, skipped: false, earned: 0, scaleVal: null })));
    }
  }, [screen, allQuestions.length]);

  // Memory Study Timer
  useEffect(() => {
    if (screen === 'memory-study') {
      memoryTimerRef.current = setInterval(() => {
        setMemoryTimer((prev) => {
          if (prev <= 1) {
            clearInterval(memoryTimerRef.current!);
            startInterviewFlow();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (memoryTimerRef.current) clearInterval(memoryTimerRef.current);
    };
  }, [screen]);

  // Question Timer
  useEffect(() => {
    if (isTimerActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleSkip();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive, timeLeft]);

  const startInterviewFlow = () => {
    setCurrentQIdx(0);
    setCurrentSecIdx(-1);
    goToNext(0);
  };

  const goToNext = (idx: number) => {
    const nextQ = allQuestions[idx];
    if (!nextQ) {
      setScreen('thank-you');
      return;
    }

    if (nextQ.sectionIdx !== currentSecIdx) {
      setCurrentSecIdx(nextQ.sectionIdx);
      setScreen('section-break');
    } else {
      startQuestion(idx);
    }
  };

  const startQuestion = (idx: number) => {
    const q = allQuestions[idx];
    if (!q) return;
    if (q.type === 'subjective') {
      setTimeLeft(0);
      setIsTimerActive(false);
    } else {
      const duration = 60;
      setTimeLeft(duration);
      setIsTimerActive(true);
    }
    setSelectedOpt(null);
    setScreen('question');
  };

  const handleNext = () => {
    const q = allQuestions[currentQIdx];
    if (q.type !== 'subjective' && selectedOpt === null) return;
    setIsTimerActive(false);
    
    const newAnswers = [...answers];
    
    if (q.type === 'psy') {
      const effective = q.direction === 'low' ? (6 - selectedOpt!) : selectedOpt!;
      newAnswers[currentQIdx] = {
        selected: selectedOpt,
        correct: false,
        skipped: false,
        earned: 0,
        scaleVal: effective
      };
    } else if (q.type === 'subjective') {
      newAnswers[currentQIdx] = {
        selected: 1, // Placeholder for subjective
        correct: true,
        skipped: false,
        earned: 0,
        scaleVal: null
      };
    } else {
      const isCorrect = selectedOpt === q.correct;
      newAnswers[currentQIdx] = {
        selected: selectedOpt,
        correct: isCorrect,
        skipped: false,
        earned: isCorrect ? q.pts : 0,
        scaleVal: null
      };
    }
    
    setAnswers(newAnswers);
    
    // Small delay for feedback if MCQ
    if (q.type !== 'psy') {
      setTimeout(() => {
        const nextIdx = currentQIdx + 1;
        setCurrentQIdx(nextIdx);
        goToNext(nextIdx);
      }, 800);
    } else {
      const nextIdx = currentQIdx + 1;
      setCurrentQIdx(nextIdx);
      goToNext(nextIdx);
    }
  };

  const handleSkip = () => {
    setIsTimerActive(false);
    const newAnswers = [...answers];
    newAnswers[currentQIdx] = {
      selected: null,
      correct: false,
      skipped: true,
      earned: 0,
      scaleVal: null
    };
    setAnswers(newAnswers);
    const nextIdx = currentQIdx + 1;
    setCurrentQIdx(nextIdx);
    goToNext(nextIdx);
  };

  const totalScore = answers.reduce((acc, curr) => acc + curr.earned, 0);
  const maxScore = allQuestions.reduce((acc, q) => acc + (q.pts || 0), 0);
  const scorePct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  const getTraitScores = () => {
    const traitMap: Record<string, number[]> = {};
    Object.keys(TRAITS).forEach(t => traitMap[t] = []);
    
    allQuestions.forEach((q, i) => {
      if (q.type === 'psy' && q.trait && answers[i]?.scaleVal !== null) {
        traitMap[q.trait].push(answers[i].scaleVal!);
      }
    });
    
    return Object.entries(traitMap).map(([key, vals]) => {
      const avg = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
      return { key, avg, ...TRAITS[key] };
    });
  };

  // --- Render Helpers ---

  if (screen === 'setup') {
    return (
      <div className="min-h-screen bg-[#1C2833] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-sm p-10 w-full max-w-lg shadow-2xl"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-1.5 h-12 bg-[#C0392B]" />
            <div>
              <h1 className="font-serif text-2xl text-[#1C2833]">Zenro</h1>
              <p className="text-[10px] tracking-[2.5px] uppercase text-gray-500">Japan Career Program</p>
            </div>
          </div>
          
          <h2 className="font-serif text-3xl mb-2">Candidate Interview</h2>
          <p className="text-sm text-gray-500 mb-8">Streamlined assessment for skilled workers.</p>
          
          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Candidate Name</label>
              <input 
                className="w-full p-4 text-xl bg-gray-50 border border-gray-200 rounded-sm focus:border-[#C0392B] outline-none transition-colors"
                placeholder="e.g. Rahul Sharma"
                value={candidate.name}
                onChange={e => setCandidate({...candidate, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Sector</label>
              <select 
                className="w-full p-4 text-xl bg-gray-50 border border-gray-200 rounded-sm focus:border-[#C0392B] outline-none transition-colors appearance-none"
                value={candidate.sector}
                onChange={e => setCandidate({...candidate, sector: e.target.value})}
              >
                <option value="">Select Sector</option>
                <option>Automobile</option>
                <option>Driving</option>
                <option>Construction</option>
                <option>Caregiving</option>
                <option>Hospitality</option>
                <option>Manufacturing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Secondary Language</label>
              <select 
                className="w-full p-4 text-xl bg-gray-50 border border-gray-200 rounded-sm focus:border-[#C0392B] outline-none transition-colors appearance-none"
                value={candidate.secondaryLanguage}
                onChange={e => setCandidate({...candidate, secondaryLanguage: e.target.value})}
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Interviewer</label>
              <input 
                className="w-full p-4 text-xl bg-gray-50 border border-gray-200 rounded-sm focus:border-[#C0392B] outline-none transition-colors"
                placeholder="Your Name"
                value={candidate.interviewer}
                onChange={e => setCandidate({...candidate, interviewer: e.target.value})}
              />
            </div>
          </div>
          
          <button 
            disabled={!candidate.name || !candidate.sector || !candidate.interviewer}
            onClick={() => setScreen('memory-study')}
            className="w-full py-5 text-2xl bg-[#C0392B] text-white font-bold rounded-sm hover:bg-[#96281B] transition-colors disabled:opacity-50"
          >
            Begin Interview Session
          </button>
          
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-100">
            {['5 Sections', `${allQuestions.length} Questions`, 'Auto-scored'].map(tag => (
              <span key={tag} className="px-3 py-1 bg-gray-50 rounded-full text-[11px] font-medium text-gray-400">
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (screen === 'memory-study') {
    return (
      <div className="min-h-screen bg-[#1C2833] flex flex-col items-center justify-center p-8 text-center">
        <div className="px-4 py-1 border border-[#C0392B]/50 rounded-full text-[11px] text-[#C0392B] tracking-widest uppercase font-bold mb-6">
          Memory Test — Study Phase
        </div>
        <h2 className="font-serif text-5xl text-white mb-6">Memorize These 5 Words</h2>
        <p className="text-gray-300 text-xl max-w-2xl mb-12 leading-relaxed">
          Study these Japanese words and their meanings. You will be tested on them at the end of the interview.
        </p>
        
        <div className="relative w-32 h-32 mb-14">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
            <motion.circle 
              cx="50" cy="50" r="45" fill="none" stroke="#C0392B" strokeWidth="5" strokeLinecap="round"
              initial={{ pathLength: 1 }}
              animate={{ pathLength: memoryTimer / 60 }}
              transition={{ duration: 1, ease: "linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center font-mono text-4xl text-white font-bold">
            {memoryTimer}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 w-full max-w-6xl mb-12">
          {MEMORY_WORDS.map(w => (
            <div key={w.rom} className="bg-white/10 border border-white/10 rounded-sm p-10">
              <div className="text-6xl text-white mb-4 tracking-widest">{w.jp}</div>
              <div className="font-mono text-sm text-gray-400 tracking-widest mb-6">{w.rom}</div>
              <div className="h-px w-12 bg-white/20 mx-auto mb-6" />
              <div className="text-2xl text-[#C0392B] font-bold">{w.eng}</div>
            </div>
          ))}
        </div>

        <div className="px-6 py-2 border border-[#C0392B]/50 rounded-full text-sm text-[#C0392B] tracking-widest uppercase font-bold mb-8 mt-4">
          Numbers 1-5
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 w-full max-w-6xl mb-12">
          {MEMORY_NUMBERS.map(n => (
            <div key={n.rom} className="bg-white/10 border border-white/10 rounded-sm p-6">
              <div className="text-4xl text-white mb-2 tracking-widest">{n.jp}</div>
              <div className="font-mono text-xs text-gray-400 tracking-widest mb-4">{n.rom}</div>
              <div className="text-xl text-[#C0392B] font-bold">{n.eng}</div>
            </div>
          ))}
        </div>
        
        <button 
          onClick={() => { clearInterval(memoryTimerRef.current!); startInterviewFlow(); }}
          className="text-white/50 hover:text-white text-xl underline underline-offset-4 mb-20"
        >
          Skip timer and start
        </button>
      </div>
    );
  }

  if (screen === 'section-break') {
    const sec = SECTIONS[currentSecIdx];
    if (!sec) return null;
    return (
      <div className="min-h-screen bg-[#1C2833] flex flex-col items-center justify-center p-8 text-center">
        <div className="font-mono text-[120px] font-bold text-white/5 leading-none mb-[-40px]">
          0{currentSecIdx + 1}
        </div>
        <h2 className="font-serif text-6xl text-white mb-10 leading-tight">
          {sec.name.en}
          {candidate.secondaryLanguage && sec.name[candidate.secondaryLanguage as keyof LocalizedString] && (
            <span className="block text-4xl text-gray-400 mt-6 font-sans">
              {sec.name[candidate.secondaryLanguage as keyof LocalizedString]}
            </span>
          )}
        </h2>
        <p className="text-gray-300 text-2xl max-w-3xl mb-12 leading-relaxed">
          {sec.desc.en}
          {candidate.secondaryLanguage && sec.desc[candidate.secondaryLanguage as keyof LocalizedString] && (
            <span className="block text-xl text-gray-500 mt-4 italic">
              {sec.desc[candidate.secondaryLanguage as keyof LocalizedString]}
            </span>
          )}
        </p>
        <div className="font-mono text-xl text-[#C0392B] tracking-widest mb-14">
          {sec.qs.length} QUESTIONS · {sec.maxPts > 0 ? `${sec.maxPts} POINTS` : 'TRAIT PROFILING'}
        </div>
        <button 
          onClick={() => startQuestion(currentQIdx)}
          className="px-20 py-6 bg-[#C0392B] text-3xl text-white font-bold rounded-sm hover:bg-[#96281B] transition-colors shadow-2xl"
        >
          Begin Section
        </button>
      </div>
    );
  }

  if (screen === 'question') {
    const q = allQuestions[currentQIdx];
    if (!q) return null;
    const sec = SECTIONS[q.sectionIdx];
    const ans = answers[currentQIdx];
    const isLocked = !isTimerActive || ans?.selected !== null;

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Top Bar */}
        <div className="bg-[#1C2833] h-16 px-8 flex items-center justify-between sticky top-0 z-50">
          <div className="text-gray-300 text-sm">Candidate: <span className="text-white font-bold">{candidate.name}</span></div>
          <div className="flex-1 mx-12 flex items-center gap-4">
            <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#C0392B] transition-all duration-500" 
                style={{ width: `${(currentQIdx / allQuestions.length) * 100}%` }}
              />
            </div>
            <div className="font-mono text-[10px] text-gray-500 whitespace-nowrap">
              {currentQIdx + 1} / {allQuestions.length}
            </div>
          </div>
          <div className={`font-mono text-4xl font-bold ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
            {isTimerActive ? `${timeLeft}s` : '--'}
          </div>
        </div>

        {/* Section Strip */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center gap-4">
          <div className="text-xs font-bold tracking-widest uppercase text-[#1C2833]">
            Section {q.sectionIdx + 1}: {sec.name.en} 
            {candidate.secondaryLanguage && sec.name[candidate.secondaryLanguage as keyof LocalizedString] && (
              <span className="ml-2 text-gray-400">/ {sec.name[candidate.secondaryLanguage as keyof LocalizedString]}</span>
            )}
          </div>
          <div 
            className="px-3 py-1 rounded-sm text-[10px] font-bold tracking-widest uppercase"
            style={{ backgroundColor: sec.bgColor, color: sec.color }}
          >
            {sec.short}
          </div>
          <div className="ml-auto font-mono text-sm text-gray-400">
            {q.type === 'psy' ? 'Trait Assessment' : `${q.pts} Points`}
          </div>
        </div>

        {/* Question Body */}
        <div className="flex-1 max-w-4xl mx-auto w-full p-8 py-12">
          {q.note && (
            <div className="bg-[#1C2833] text-gray-200 text-sm p-4 rounded-sm border-l-4 border-[#C0392B] mb-8">
              <span className="font-bold text-white">Interviewer Note:</span> {q.note.en}
              {candidate.secondaryLanguage && q.note[candidate.secondaryLanguage as keyof LocalizedString] && (
                <span className="block mt-2 text-gray-400 italic">
                  {q.note[candidate.secondaryLanguage as keyof LocalizedString]}
                </span>
              )}
            </div>
          )}
          
          <div className="font-mono text-xs text-gray-400 tracking-[3px] uppercase mb-4">
            Question {currentQIdx + 1}
          </div>
          <h3 className="font-serif text-5xl text-[#1C2833] leading-tight mb-12">
            {q.q.en}
            {candidate.secondaryLanguage && q.q[candidate.secondaryLanguage as keyof LocalizedString] && (
              <span className="block text-3xl text-gray-500 mt-6 font-sans font-normal leading-snug">
                {q.q[candidate.secondaryLanguage as keyof LocalizedString]}
              </span>
            )}
          </h3>

          {q.type === 'mcq' || q.type === 'recall' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {q.opts?.map((opt, i) => {
                const isCorrect = i === q.correct;
                const isSelected = selectedOpt === i;
                const showResult = !isTimerActive && selectedOpt !== null;
                
                let btnClass = "p-8 bg-white border-2 border-gray-200 rounded-sm text-left transition-all flex items-start gap-6 ";
                if (isSelected && isTimerActive) btnClass += "border-[#1C2833] bg-[#1C2833] text-white ";
                if (showResult) {
                  if (isCorrect) btnClass += "border-green-500 bg-green-50 text-green-700 ";
                  else if (isSelected) btnClass += "border-red-500 bg-red-50 text-red-700 ";
                } else if (!isLocked) {
                  btnClass += "hover:border-gray-400 hover:shadow-md";
                }

                return (
                  <button 
                    key={i}
                    disabled={isLocked}
                    onClick={() => setSelectedOpt(i)}
                    className={btnClass}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-lg font-bold flex-shrink-0 ${isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <div className="pt-1">
                      <div className="text-xl font-medium">{opt.en}</div>
                      {candidate.secondaryLanguage && opt[candidate.secondaryLanguage as keyof LocalizedString] && (
                        <div className="text-lg opacity-80 mt-2">{opt[candidate.secondaryLanguage as keyof LocalizedString]}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : q.type === 'psy' ? (
            <div className="mb-12">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
                <span>Strongly Disagree</span>
                <span>Strongly Agree</span>
              </div>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map(v => (
                  <button 
                    key={v}
                    onClick={() => setSelectedOpt(v)}
                    className={`flex-1 aspect-square rounded-sm border-2 font-mono text-3xl font-bold transition-all flex items-center justify-center
                      ${selectedOpt === v 
                        ? 'bg-[#5B2C8D] border-[#5B2C8D] text-white' 
                        : 'bg-white border-gray-200 text-gray-300 hover:border-gray-400 hover:text-gray-500'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mb-12 p-12 bg-white border border-dashed border-gray-300 rounded-sm text-center">
              <p className="text-2xl text-gray-500 italic leading-relaxed">This is a subjective question. Candidate should answer verbally to the interviewer.</p>
              <div className="mt-8 flex justify-center">
                <div className="px-6 py-3 bg-blue-50 text-blue-600 rounded-full text-sm font-bold uppercase tracking-widest">
                  Oral Response Required
                </div>
              </div>
            </div>
          )}

          {/* Nav */}
          <div className="flex items-center justify-between pt-10 border-t border-gray-200">
            <button onClick={handleSkip} className="text-gray-400 hover:text-gray-600 text-lg font-medium">
              Skip Question
            </button>
            <div className="flex items-center gap-8">
              <span className="text-sm text-gray-400">
                {q.type === 'subjective' ? 'Subjective Assessment' : (selectedOpt !== null ? 'Answer selected' : 'No selection')}
              </span>
              <button 
                disabled={q.type !== 'subjective' && selectedOpt === null}
                onClick={handleNext}
                className="px-14 py-4 bg-[#1C2833] text-white text-xl font-bold rounded-sm hover:bg-gray-800 transition-colors disabled:opacity-30"
              >
                {q.type === 'subjective' ? 'Mark Answered →' : 'Next →'}
              </button>
            </div>
          </div>
        </div>

        {/* Live Bar */}
        <div className="bg-white border-t border-gray-200 h-16 px-8 flex items-center gap-12">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Score</span>
            <span className="font-mono text-xl font-bold text-[#1C2833]">{totalScore}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Correct</span>
            <span className="font-mono text-xl font-bold text-green-600">{answers.filter(a => a.correct).length}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Skipped</span>
            <span className="font-mono text-xl font-bold text-gray-400">{answers.filter(a => a.skipped).length}</span>
          </div>
          <div className="ml-auto text-[11px] text-gray-400 italic">
            Interviewer selects answers on candidate's behalf
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'thank-you') {
    return (
      <div className="min-h-screen bg-[#1C2833] flex flex-col items-center justify-center p-8 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-sm p-12 max-w-lg shadow-2xl"
        >
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="font-serif text-4xl text-[#1C2833] mb-4">Interview Complete</h2>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Thank you for your time, <span className="font-bold text-[#1C2833]">{candidate.name}</span>. 
            We have recorded your responses and will let you know the results soon.
          </p>
          <button 
            onClick={() => setScreen('result')}
            className="w-full py-4 bg-[#1C2833] text-white font-bold rounded-sm hover:bg-gray-800 transition-colors"
          >
            View Internal Summary
          </button>
        </motion.div>
      </div>
    );
  }

  if (screen === 'result') {
    const traitScores = getTraitScores();
    const verdict = scorePct >= 70 ? { color: 'text-green-600', bg: 'bg-green-50', text: 'Strong Candidate — Proceed', detail: 'Demonstrated strong performance across all core areas. Recommend for immediate enrollment.' } :
                    scorePct >= 50 ? { color: 'text-yellow-700', bg: 'bg-yellow-50', text: 'Borderline — Review Required', detail: 'Shows potential but has gaps. Follow-up discussion recommended before final decision.' } :
                    { color: 'text-red-600', bg: 'bg-red-50', text: 'Not Ready — Re-evaluate', detail: 'Does not meet minimum threshold. Suggest 2 weeks of preparation before re-interview.' };

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Result Hero */}
        <div className="bg-white border-b border-gray-200 p-12 flex flex-col md:flex-row items-start gap-12">
          <div className="relative w-40 h-40 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#F3F4F6" strokeWidth="6" />
              <motion.circle 
                cx="50" cy="50" r="45" fill="none" stroke={scorePct >= 70 ? '#16A34A' : scorePct >= 50 ? '#D97706' : '#DC2626'} strokeWidth="6" strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: scorePct / 100 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="font-serif text-5xl leading-none">{totalScore}</div>
              <div className="font-mono text-[10px] text-gray-400 mt-1">/ {maxScore}</div>
            </div>
          </div>
          
          <div className="flex-1">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Interview Result</div>
            <h2 className="font-serif text-4xl text-[#1C2833] mb-4">{candidate.name}</h2>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm font-bold text-sm mb-4 ${verdict.bg} ${verdict.color}`}>
              <div className="w-2 h-2 rounded-full bg-current" />
              {verdict.text}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xl">{verdict.detail}</p>
            
            <div className="flex flex-wrap gap-6 mt-6 pt-6 border-t border-gray-100">
              <div className="text-xs text-gray-400">Sector: <span className="text-[#1C2833] font-bold">{candidate.sector}</span></div>
              <div className="text-xs text-gray-400">Interviewer: <span className="text-[#1C2833] font-bold">{candidate.interviewer}</span></div>
              <div className="text-xs text-gray-400">Date: <span className="text-[#1C2833] font-bold">{new Date().toLocaleDateString()}</span></div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto p-12">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Section Breakdown</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {SECTIONS.filter(s => s.qs.some(q => !q.sector || q.sector === candidate.sector)).map((sec, i) => {
              const secQs = allQuestions.filter(q => q.sectionIdx === SECTIONS.indexOf(sec));
              const secMaxPts = secQs.reduce((acc, q) => acc + (q.pts || 0), 0);
              const earned = secQs.reduce((acc, q) => acc + (answers[allQuestions.indexOf(q)]?.earned || 0), 0);
              const pct = secMaxPts > 0 ? Math.round((earned / secMaxPts) * 100) : 0;
              
              if (secMaxPts === 0) return null;

              return (
                <div key={sec.id} className="bg-white p-8 border border-gray-200 rounded-sm shadow-sm">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{sec.name.en}</div>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="font-serif text-4xl" style={{ color: sec.color }}>{earned}</span>
                    <span className="font-mono text-sm text-gray-400">/ {secMaxPts}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                    <div className="h-full transition-all duration-1000" style={{ width: `${pct}%`, backgroundColor: sec.color }} />
                  </div>
                  <div className="text-xs font-bold text-gray-400 font-mono">{pct}% Accuracy</div>
                </div>
              );
            })}
          </div>

          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Psychometric Profile</div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {traitScores.map(t => {
              const pct = Math.round((t.avg / 5) * 100);
              const label = t.avg >= 4 ? 'Strong' : t.avg >= 3 ? 'Moderate' : 'Needs Work';
              return (
                <div key={t.key} className="bg-white p-6 border border-gray-200 rounded-sm shadow-sm">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">{t.label}</div>
                  <div className="flex items-center gap-4 mb-3">
                    <span className="font-mono text-2xl font-bold" style={{ color: t.color }}>{t.avg}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full transition-all duration-1000" style={{ width: `${pct}%`, backgroundColor: t.color }} />
                    </div>
                  </div>
                  <div className="text-sm font-bold uppercase tracking-tight" style={{ color: t.color }}>{label}</div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-6 pt-12 border-t border-gray-200">
            <button onClick={() => window.print()} className="px-10 py-4 bg-[#C0392B] text-white font-bold rounded-sm flex items-center gap-3 transition-colors hover:bg-[#96281B]">
              <Printer size={20} /> <span className="text-lg">Print Report</span>
            </button>
            <button onClick={() => setScreen('setup')} className="px-10 py-4 border-2 border-gray-200 text-[#1C2833] font-bold rounded-sm flex items-center gap-3 transition-all hover:bg-gray-50 hover:border-gray-300">
              <RotateCcw size={20} /> <span className="text-lg">New Interview</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
