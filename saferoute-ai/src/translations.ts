export type RegionKey = 'chennai' | 'mumbai' | 'kolkata' | 'delhi' | 'kochi' | 'english';

export interface RegionTranslation {
  regionName: string;
  stateName: string;
  langName: string;
  flag: string;
  banner: string;
  alertTitle: string;
  alertDesc: string;
  imSafeBtn: string;
  imSafeBroadcast: string;
  menus: {
    home: string;
    map: string;
    nav: string;
    log: string;
    sos: string;
    iot: string;
  };
  details: {
    metroRisk: string;
    activeWarnings: string;
    commandCenter: string;
    emergencyRouting: string;
    safestRoute: string;
    bypassesPools: string;
    iotNetwork: string;
    solarTelemetry: string;
  };
}

export const REGION_TRANSLATIONS: Record<RegionKey, RegionTranslation> = {
  chennai: {
    regionName: "Chennai",
    stateName: "Tamil Nadu",
    langName: "Tamil (தமிழ்)",
    flag: "🇮🇳",
    banner: "நேரடி அவசரக்கால ஒளிபரப்பு #1408: மழைப்பொழிவு 50 மிமீக்கு மேல்.",
    alertTitle: "சிவப்பு எச்சரிக்கை: கடுமையான வெள்ளம்",
    alertDesc: "அதிதீவிர மழைப்பொழிவு. ஆபத்தான பகுதிகள் செயல்படுகின்றன. அறிவுறுத்தப்பட்டால் வெளியேறவும்!",
    imSafeBtn: "நான் பாதுகாப்பாக இருக்கிறேன்",
    imSafeBroadcast: "நான் பாதுகாப்பாக இருக்கிறேன் என்ற செய்தி குடும்பத்தினர், சந்தாதாரர்கள் மற்றும் மீட்புக்குழுவினருக்கு அனுப்பப்பட்டது!",
    menus: {
      home: "முகப்பு (Home)",
      map: "வரைபடம் (Map)",
      nav: "பாதுகாப்பான வழி (Nav)",
      log: "ஆபத்து அறிக்கை (Log)",
      sos: "அவசர உதவி (SOS)",
      iot: "சென்சார் (IoT)"
    },
    details: {
      metroRisk: "மெட்ரோ வெள்ள அபாயம்",
      activeWarnings: "செயலில் உள்ள எச்சரிக்கைகள்",
      commandCenter: "கட்டுப்பாட்டு மையம்",
      emergencyRouting: "அவசரகால வழியமைப்பு",
      safestRoute: "பாதுகாப்பான AI-வழி கண்டுபிடிப்பான்",
      bypassesPools: "வெள்ள நீர் தேக்கங்களை தவிர்க்கிறது",
      iotNetwork: "IoT சென்சார் நெட்வொர்க்",
      solarTelemetry: "சூரிய சக்தி கண்காணிப்பு & ஸ்மார்ட் டெலிமெட்ரி"
    }
  },
  mumbai: {
    regionName: "Mumbai",
    stateName: "Maharashtra",
    langName: "Marathi (मराठी)",
    flag: "🇮🇳",
    banner: "थेट आपत्कालीन प्रसारण #1408: ५० मिमी पेक्षा जास्त पाऊस.",
    alertTitle: "लाल सतर्कता: तीव्र पूर",
    alertDesc: "अतिवृष्टी. उच्च जोखीम क्षेत्रे सक्रिय. सल्ला दिल्यास सुरक्षित स्थळी जा!",
    imSafeBtn: "मी सुरक्षित आहे",
    imSafeBroadcast: "माझी सुरक्षितता आणि स्थान कुटुंब, ग्राहक आणि बचाव पथकाला पाठवले गेले आहे!",
    menus: {
      home: "मुख्यपृष्ठ (Home)",
      map: "नकाशा (Map)",
      nav: "सुरक्षित मार्ग (Nav)",
      log: "धोका नोंदवा (Log)",
      sos: "आपत्कालीन मदत (SOS)",
      iot: "सेन्सर (IoT)"
    },
    details: {
      metroRisk: "मेट्रो पूर जोखीम",
      activeWarnings: "सक्रिय इशारे",
      commandCenter: "नियंत्रण केंद्र",
      emergencyRouting: "आपत्कालीन मार्ग",
      safestRoute: "सुरक्षित AI-मार्ग शोधक",
      bypassesPools: "सक्रिय पूर पाणी टाळते",
      iotNetwork: "आयओटी सेन्सर नेटवर्क",
      solarTelemetry: "सौर नियंत्रण आणि स्मार्ट डेटा"
    }
  },
  kolkata: {
    regionName: "Kolkata",
    stateName: "West Bengal",
    langName: "Bengali (বাংলা)",
    flag: "🇮🇳",
    banner: "সরাসরি জরুরি সম্প্রচার #1408: বৃষ্টিপাত ৫০ মিমি-এর বেশি।",
    alertTitle: "লাল সতর্কতা: মারাত্মক বন্যা",
    alertDesc: "চরম বৃষ্টিপাত। উচ্চ ঝুঁকিপূর্ণ অঞ্চল সক্রিয়। নির্দেশ দেওয়া হলে অবিলম্বে সরুন!",
    imSafeBtn: "আমি সুরক্ষিত আছি",
    imSafeBroadcast: "আমার সুরক্ষিত থাকার বার্তা পরিবার, গ্রাহক ও উদ্ধারকারী দলের কাছে পাঠানো হয়েছে!",
    menus: {
      home: "হোম (Home)",
      map: "মানচিত্র (Map)",
      nav: "নিরাপদ রুট (Nav)",
      log: "বিপদ রিপোর্ট (Log)",
      sos: "জরুরি উদ্ধার (SOS)",
      iot: "সেন্সর (IoT)"
    },
    details: {
      metroRisk: "মেট্রো বন্যা ঝুঁকি",
      activeWarnings: "সক্রিয় সতর্কতা",
      commandCenter: "কমান্ড সেন্টার",
      emergencyRouting: "জরুরি রুট খোঁজা",
      safestRoute: "সবচেয়ে নিরাপদ AI রুট খোঁজার যন্ত্র",
      bypassesPools: "বন্যা কবলিত এলাকা এড়িয়ে চলে",
      iotNetwork: "IoT সেন্সর নেটওয়ার্ক",
      solarTelemetry: "সৌর চালিত পর্যবেক্ষণ ও টেলিমেট্রি"
    }
  },
  delhi: {
    regionName: "Delhi NCR",
    stateName: "Northern India",
    langName: "Hindi (हिन्दी)",
    flag: "🇮🇳",
    banner: "लाइव आपातकालीन प्रसारण #1408: वर्षा 50 मिमी से अधिक होने की आशंका।",
    alertTitle: "रेड अलर्ट: भीषण बाढ़",
    alertDesc: "अत्यधिक भारी वर्षा। उच्च जोखिम वाले क्षेत्र सक्रिय। निर्देश मिलने पर सुरक्षित स्थान पर जाएं!",
    imSafeBtn: "मैं सुरक्षित हूँ",
    imSafeBroadcast: "मेरी सुरक्षा और लाइव लोकेशन की जानकारी परिवार, दोस्तों और ऐप सब्सक्राइबर्स को भेज दी गई है!",
    menus: {
      home: "होम (Home)",
      map: "मानचित्र (Map)",
      nav: "सुरक्षित मार्ग (Nav)",
      log: "खतरा रिपोर्ट (Log)",
      sos: "आपातकालीन (SOS)",
      iot: "सेंसर (IoT)"
    },
    details: {
      metroRisk: "मेट्रो बाढ़ जोखिम",
      activeWarnings: "सक्रिय चेतावनियाँ",
      commandCenter: "कमांड सेंटर",
      emergencyRouting: "आपातकालीन रूटिंग",
      safestRoute: "सुरक्षित AI रूट खोजक",
      bypassesPools: "जलभराव वाले क्षेत्रों से बचता है",
      iotNetwork: "IoT सेंसर नेटवर्क",
      solarTelemetry: "सौर ऊर्जा संचालित ट्रैकिंग और टेलीमेट्री"
    }
  },
  kochi: {
    regionName: "Kochi",
    stateName: "Kerala",
    langName: "Malayalam (മലയാളം)",
    flag: "🇮🇳",
    banner: "തത്സമയ അടിയന്തര പ്രക്ഷേപണം #1408: മഴ 50 മില്ലീമീറ്ററിൽ കൂടുതൽ.",
    alertTitle: "റെഡ് അലർട്ട്: അതിശക്തമായ വെള്ളപ്പൊക്കം",
    alertDesc: "അതിശക്തമായ മഴ. അതീവ സുരക്ഷാ മേഖലകൾ സജീവം. നിർദേശിച്ചാൽ ഉടൻ മാറിത്താമസിക്കുക!",
    imSafeBtn: "ഞാൻ സുരക്ഷിതനാണ്",
    imSafeBroadcast: "ഞാൻ സുരക്ഷിതനാണെന്ന വിവരവും ലൊക്കേഷനും കുടുംബാംഗങ്ങൾക്കും സുഹൃത്തുക്കൾക്കും കൈമാറി!",
    menus: {
      home: "ഹോം (Home)",
      map: "മാപ്പ് (Map)",
      nav: "സുരക്ഷിത പാത (Nav)",
      log: "അപകട വിവരങ്ങൾ (Log)",
      sos: "അടിയന്തര സഹായം (SOS)",
      iot: "സെൻസർ (IoT)"
    },
    details: {
      metroRisk: "നഗരത്തിലെ വെള്ളപ്പൊക്ക സാധ്യത",
      activeWarnings: "സജീവ മുന്നറിയിപ്പുകൾ",
      commandCenter: "കമാൻഡ് സെന്റർ",
      emergencyRouting: "അടിയന്തര റൂട്ടിംഗ്",
      safestRoute: "സുരക്ഷിത AI റൂട്ട് ഫൈൻഡർ",
      bypassesPools: "വെള്ളക്കെട്ടുകൾ ഒഴിവാക്കുന്നു",
      iotNetwork: "IoT സെൻസർ ശൃംഖല",
      solarTelemetry: "സോളാർ മോണിറ്ററിംഗും സ്മാർട്ട് ടെലിമെട്രിയും"
    }
  },
  english: {
    regionName: "Global",
    stateName: "Standard Mode",
    langName: "English Only",
    flag: "🌐",
    banner: "Live Emergency Broadcast #1408: Rainfall exceeding 50mm.",
    alertTitle: "Red Alert: Severe Flooding",
    alertDesc: "Extreme rainfall. High-risk zones active. Evacuate immediately if advised!",
    imSafeBtn: "I'm Safe",
    imSafeBroadcast: "My safety status & coordinates successfully broadcast to app team, family & subscribers!",
    menus: {
      home: "Home",
      map: "Map",
      nav: "Safe Route",
      log: "Report Hazard",
      sos: "SOS Emergency",
      iot: "IoT Mesh Nodes"
    },
    details: {
      metroRisk: "Metro Flood Risk",
      activeWarnings: "Active Warnings",
      commandCenter: "Command Center",
      emergencyRouting: "Emergency Routing",
      safestRoute: "Safest AI-Route Finder",
      bypassesPools: "Bypasses floodwater accumulation",
      iotNetwork: "IoT Sensor Network",
      solarTelemetry: "Solar tracking & telemetry"
    }
  }
};
