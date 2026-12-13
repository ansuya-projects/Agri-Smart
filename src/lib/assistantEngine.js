import { CROPS, CROP_SUMMARY, MARKETS, ORIGINS, WEATHER_BELTS, formatINR, rankMarketsForLoad } from '../data/agriData';
import { getCropSnapshotForDate, rankMarketsListForLoad } from './dateData';

export const ASSISTANT_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', bcp47: 'en-IN', greetingShort: 'Namaskara' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', bcp47: 'kn-IN', greetingShort: 'ನಮಸ್ಕಾರ' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', bcp47: 'hi-IN', greetingShort: 'नमस्ते' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', bcp47: 'mr-IN', greetingShort: 'नमस्कार' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', bcp47: 'te-IN', greetingShort: 'నమస్కారం' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', bcp47: 'ta-IN', greetingShort: 'வணக்கம்' },
];

export const ASSISTANT_COPY = {
  en: {
    pageTitle: 'AI Farmer Assistant',
    pageSubtitle: 'Ask in English, ಕನ್ನಡ, हिन्दी, मराठी, తెలుగు, or தமிழ் — by typing, speaking, or using the Voice Simulator.',
    greeting:
      'Namaskara! Ask me where to sell your harvest, next-week price forecasts, weather spoilage risk, or net profit after transport.',
    placeholder: 'Ask about crop prices, best mandi, weather, or profit...',
    askBtn: 'Ask',
    speakBtn: 'Mic',
    listeningBtn: 'Listening...',
    suggestedTitle: 'Suggested Questions',
    suggestedDesc: 'Tap any question below to ask immediately:',
    voiceSimTitle: 'Farmer Voice Simulator',
    voiceSimDesc: 'Test farmer speech-to-text and AI voice replies without needing a microphone.',
    simulateBtn: 'Simulate Farmer Voice',
    customVoiceLabel: 'Custom spoken phrase (or edit before simulating)',
    customVoicePlaceholder: 'e.g. Where should I sell 25 quintals of onion from Dharwad?',
    autoSpeakLabel: 'Auto-speak AI replies',
    listenLabel: 'Listen',
    stopLabel: 'Stop',
    speedLabel: 'Voice Speed',
    originLabel: 'Farm Origin',
    liveStateReady: 'Ready',
    liveStateListening: 'Listening',
    liveStateSimulating: 'Simulating Voice',
    liveStateSpeaking: 'Speaking Reply',
    presets: [
      'Where should I sell my tomatoes?',
      'What will happen to onion prices next week?',
      'How much profit can I make from 20 quintals of tomato?',
      'Which market has the highest net revenue for Byadgi chilli?',
      'What is the weather and spoilage risk in Dharwad belt?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'Tomato Best Mandi', text: 'Where should I sell 40 quintals of tomato from Hubballi today?' },
      { id: 'v_onion', label: 'Onion 7-Day Forecast', text: 'What will happen to red onion prices next week?' },
      { id: 'v_chilli', label: 'Byadgi Chilli Profit', text: 'How much net profit can I earn from 25 quintals of Byadgi chilli?' },
      { id: 'v_weather', label: 'Rain & Spoilage Check', text: 'Is there rain or storage spoilage risk for my harvest today?' },
    ],
  },
  kn: {
    pageTitle: 'AI ರೈತ ಸಹಾಯಕ',
    pageSubtitle: 'ಕನ್ನಡ, English, हिन्दी, मराठी, తెలుగు ಅಥವಾ தமிழ் ಭಾಷೆಯಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿ ಸಿಮ್ಯುಲೇಟರ್ ಬಳಸಿ ಕೇಳಿ.',
    greeting:
      'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕು, ಮುಂದಿನ ವಾರದ ಬೆಲೆ ಭವಿಷ್ಯ, ಹವಾಮಾನ ಅಪಾಯ ಅಥವಾ ಸಾಗಣೆ ನಂತರದ ನಿವ್ವಳ ಲಾಭದ ಬಗ್ಗೆ ಕೇಳಿ.',
    placeholder: 'ಬೆಳೆ ಬೆಲೆ, ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಲಾಭದ ಬಗ್ಗೆ ಕೇಳಿ...',
    askBtn: 'ಕೇಳಿ',
    speakBtn: 'ಮೈಕ್',
    listeningBtn: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
    suggestedTitle: 'ಸೂಚಿಸಿದ ಪ್ರಶ್ನೆಗಳು',
    suggestedDesc: 'ತಕ್ಷಣ ಕೇಳಲು ಕೆಳಗಿನ ಯಾವುದೇ ಪ್ರಶ್ನೆಯನ್ನು ಒತ್ತಿ:',
    voiceSimTitle: 'ರೈತ ಧ್ವನಿ ಸಿಮ್ಯುಲೇಟರ್',
    voiceSimDesc: 'ಮೈಕ್ರೋಫೋನ್ ಇಲ್ಲದೆಯೂ ರೈತರ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಮತ್ತು AI ಧ್ವನಿ ಉತ್ತರವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
    simulateBtn: 'ರೈತ ಧ್ವನಿ ಚಲಾಯಿಸಿ',
    customVoiceLabel: 'ಮಾತನಾಡುವ ವಾಕ್ಯ (ಸಿಮ್ಯುಲೇಟ್ ಮಾಡುವ ಮೊದಲು ಬದಲಾಯಿಸಬಹುದು)',
    customVoicePlaceholder: 'ಉದಾ: ಧಾರವಾಡದಿಂದ 25 ಕ್ವಿಂಟಾಲ್ ಈರುಳ್ಳಿ ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕು?',
    autoSpeakLabel: 'AI ಉತ್ತರವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಓದಿ',
    listenLabel: 'ಕೇಳಿ',
    stopLabel: 'ನಿಲ್ಲಿಸಿ',
    speedLabel: 'ಧ್ವನಿ ವೇಗ',
    originLabel: 'ರೈತ ಮೂಲ ಸ್ಥಳ',
    liveStateReady: 'ಸಿದ್ಧವಾಗಿದೆ',
    liveStateListening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ',
    liveStateSimulating: 'ಧ್ವನಿ ಸಿಮ್ಯುಲೇಶನ್',
    liveStateSpeaking: 'ಉತ್ತರ ಓದುತ್ತಿದೆ',
    presets: [
      'ನನ್ನ ಟೊಮೇಟೊ ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕು?',
      'ಮುಂದಿನ ವಾರ ಈರುಳ್ಳಿ ಬೆಲೆ ಏನಾಗಲಿದೆ?',
      '20 ಕ್ವಿಂಟಾಲ್ ಟೊಮೇಟೊದಿಂದ ಎಷ್ಟು ಲಾಭ ಸಿಗುತ್ತದೆ?',
      'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿಗೆ ಯಾವ ಮಾರುಕಟ್ಟೆ ಉತ್ತಮ?',
      'ಧಾರವಾಡ ಪ್ರದೇಶದಲ್ಲಿ ಮಳೆ ಮತ್ತು ಹಾಳಾಗುವ ಅಪಾಯ ಹೇಗಿದೆ?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'ಟೊಮೇಟೊ ಉತ್ತಮ ಮಂಡಿ', text: 'ಹುಬ್ಬಳ್ಳಿಯಿಂದ 40 ಕ್ವಿಂಟಾಲ್ ಟೊಮೇಟೊ ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕು?' },
      { id: 'v_onion', label: 'ಈರುಳ್ಳಿ 7 ದಿನದ ಭವಿಷ್ಯ', text: 'ಮುಂದಿನ ವಾರ ಕೆಂಪು ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು ಏರಬಹುದು?' },
      { id: 'v_chilli', label: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ ಲಾಭ', text: '25 ಕ್ವಿಂಟಾಲ್ ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿಯ ನಿವ್ವಳ ಲಾಭ ಎಷ್ಟು?' },
      { id: 'v_weather', label: 'ಮಳೆ ಮತ್ತು ಸಂಗ್ರಹ ಅಪಾಯ', text: 'ಇಂದು ಹವಾಮಾನ ಮತ್ತು ಮಳೆ ಬೆಳೆಗೆ ತೊಂದರೆ ಕೊಡುತ್ತದೆಯೇ?' },
    ],
  },
  hi: {
    pageTitle: 'AI किसान सहायक',
    pageSubtitle: 'हिन्दी, ಕನ್ನಡ, English, मराठी, తెలుగు या தமிழ் में लिखकर, बोलकर या वॉइस सिम्युलेटर से पूछें।',
    greeting:
      'नमस्ते! मुझसे पूछें कि आपकी फसल किस मंडी में बेचनी चाहिए, अगले सप्ताह का भाव पूर्वानुमान क्या है, या परिवहन के बाद शुद्ध मुनाफा कितना होगा।',
    placeholder: 'फसल का भाव, सबसे अच्छी मंडी या मुनाफे के बारे में पूछें...',
    askBtn: 'पूछें',
    speakBtn: 'माइक',
    listeningBtn: 'सुन रहा है...',
    suggestedTitle: 'सुझाए गए प्रश्न',
    suggestedDesc: 'तुरंत पूछने के लिए नीचे किसी भी प्रश्न पर टैप करें:',
    voiceSimTitle: 'किसान वॉइस सिम्युलेटर',
    voiceSimDesc: 'माइक्रोफोन के बिना किसान की आवाज़ और AI वॉइस जवाब का परीक्षण करें।',
    simulateBtn: 'किसान आवाज़ सिम्युलेट करें',
    customVoiceLabel: 'बोलने वाला वाक्य (सिम्युलेट से पहले बदल सकते हैं)',
    customVoicePlaceholder: 'उदाहरण: धारवाड़ से 25 क्विंटल प्याज कहाँ बेचना चाहिए?',
    autoSpeakLabel: 'AI जवाब अपने-आप बोलकर सुनाएँ',
    listenLabel: 'सुनें',
    stopLabel: 'रोकें',
    speedLabel: 'आवाज़ की गति',
    originLabel: 'खेत का स्थान',
    liveStateReady: 'तैयार',
    liveStateListening: 'सुन रहा है',
    liveStateSimulating: 'वॉइस सिम्युलेशन',
    liveStateSpeaking: 'बोल रहा है',
    presets: [
      'मुझे अपना टमाटर कहाँ बेचना चाहिए?',
      'अगले हफ्ते प्याज के भाव क्या रहेंगे?',
      '20 क्विंटल टमाटर से कितना शुद्ध मुनाफा होगा?',
      'ब्याडगी मिर्च के लिए कौन-सी मंडी सबसे अच्छी है?',
      'धारवाड़ क्षेत्र में मौसम और फसल खराब होने का जोखिम क्या है?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'टमाटर की श्रेष्ठ मंडी', text: 'हुब्बल्ली से 40 क्विंटल टमाटर कहाँ बेचना चाहिए?' },
      { id: 'v_onion', label: 'प्याज 7-दिन भाव पूर्वानुमान', text: 'अगले हफ्ते लाल प्याज का भाव क्या रहेगा?' },
      { id: 'v_chilli', label: 'ब्याडगी मिर्च मुनाफा', text: '25 क्विंटल ब्याडगी मिर्च से कितना मुनाफा मिलेगा?' },
      { id: 'v_weather', label: 'बारिश व भंडारण जोखिम', text: 'आज मौसम और बारिश से फसल को क्या जोखिम है?' },
    ],
  },
  mr: {
    pageTitle: 'AI शेतकरी सहाय्यक',
    pageSubtitle: 'मराठी, ಕನ್ನಡ, हिन्दी, English, తెలుగు किंवा தமிழ் मध्ये टाइप करून, बोलून किंवा व्हॉइस सिम्युलेटरने विचारा.',
    greeting:
      'नमस्कार! तुमचे पीक कोणत्या बाजारात विकावे, पुढील आठवड्याचा भाव अंदाज काय आहे किंवा वाहतूक खर्च वजा करून निव्वळ नफा किती मिळेल ते विचारा.',
    placeholder: 'पीक दर, सर्वोत्तम बाजार किंवा नफ्याबद्दल विचारा...',
    askBtn: 'विचारा',
    speakBtn: 'माइक',
    listeningBtn: 'ऐकत आहे...',
    suggestedTitle: 'सुचवलेले प्रश्न',
    suggestedDesc: 'लगेच विचारण्यासाठी खालील प्रश्नावर टॅप करा:',
    voiceSimTitle: 'शेतकरी व्हॉइस सिम्युलेटर',
    voiceSimDesc: 'मायक्रोफोनशिवाय शेतकऱ्याचा आवाज आणि AI व्हॉइस उत्तर तपासा.',
    simulateBtn: 'शेतकरी आवाज सिम्युलेट करा',
    customVoiceLabel: 'बोलण्याचे वाक्य (सिम्युलेट करण्यापूर्वी बदलू शकता)',
    customVoicePlaceholder: 'उदा. धारवाडमधून 25 क्विंटल कांदा कुठे विकावा?',
    autoSpeakLabel: 'AI उत्तरे आपोआप ऐकवा',
    listenLabel: 'ऐका',
    stopLabel: 'थांबवा',
    speedLabel: 'आवाजाचा वेग',
    originLabel: 'शेताचे ठिकाण',
    liveStateReady: 'तयार',
    liveStateListening: 'ऐकत आहे',
    liveStateSimulating: 'व्हॉइस सिम्युलेशन',
    liveStateSpeaking: 'बोलत आहे',
    presets: [
      'माझा टोमॅटो कुठे विकावा?',
      'पुढच्या आठवड्यात कांद्याचा भाव काय असेल?',
      '20 क्विंटल टोमॅटोतून किती निव्वळ नफा मिळेल?',
      'ब्याडगी मिरचीसाठी कोणती बाजारपेठ उत्तम आहे?',
      'धारवाड पट्ट्यात हवामान आणि नुकसानाचा धोका कसा आहे?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'टोमॅटो सर्वोत्तम बाजार', text: 'हुब्बल्लीतून 40 क्विंटल टोमॅटो कुठे विकावा?' },
      { id: 'v_onion', label: 'कांदा 7-दिवस अंदाज', text: 'पुढच्या आठवड्यात लाल कांद्याचे दर कसे राहतील?' },
      { id: 'v_chilli', label: 'ब्याडगी मिरची नफा', text: '25 क्विंटल ब्याडगी मिरचीतून किती नफा मिळेल?' },
      { id: 'v_weather', label: 'पाऊस व साठवण धोका', text: 'आज हवामान आणि पावसामुळे पिकाचे नुकसान होऊ शकते का?' },
    ],
  },
  te: {
    pageTitle: 'AI రైతు సహాయకుడు',
    pageSubtitle: 'తెలుగు, ಕನ್ನಡ, हिन्दी, मराठी, தமிழ் లేదా English లో టైప్ చేసి, మాట్లాడి లేదా వాయిస్ సిమ్యులేటర్ ద్వారా అడగండి.',
    greeting:
      'నమస్కారం! మీ పంటను ఎక్కడ అమ్మాలి, వచ్చే వారం ధరల అంచనా ఏమిటి, వాతావరణ నష్టం ప్రమాదం లేదా రవాణా తర్వాత నికర లాభం ఎంత వస్తుందో అడగండి.',
    placeholder: 'పంట ధర, ఉత్తమ మార్కెట్ లేదా లాభం గురించి అడగండి...',
    askBtn: 'అడగండి',
    speakBtn: 'మైక్',
    listeningBtn: 'వింటోంది...',
    suggestedTitle: 'సూచించిన ప్రశ్నలు',
    suggestedDesc: 'వెంటనే అడగడానికి క్రింది ప్రశ్నను నొక్కండి:',
    voiceSimTitle: 'రైతు వాయిస్ సిమ్యులేటర్',
    voiceSimDesc: 'మైక్రోఫోన్ లేకుండానే రైతు వాయిస్ ఇన్‌పుట్ మరియు AI వాయిస్ సమాధానాన్ని పరీక్షించండి.',
    simulateBtn: 'రైతు వాయిస్ సిమ్యులేట్ చేయండి',
    customVoiceLabel: 'మాట్లాడే వాక్యం (సిమ్యులేట్ ముందు మార్చవచ్చు)',
    customVoicePlaceholder: 'ఉదా: ధార్వాడ్ నుండి 25 క్వింటాళ్ల ఉల్లిపాయ ఎక్కడ అమ్మాలి?',
    autoSpeakLabel: 'AI సమాధానాలను స్వయంచాలకంగా వినిపించు',
    listenLabel: 'వినండి',
    stopLabel: 'ఆపండి',
    speedLabel: 'వాయిస్ వేగం',
    originLabel: 'పంట ప్రాంతం',
    liveStateReady: 'సిద్ధం',
    liveStateListening: 'వింటోంది',
    liveStateSimulating: 'వాయిస్ సిమ్యులేషన్',
    liveStateSpeaking: 'మాట్లాడుతోంది',
    presets: [
      'నా టమోటాను ఎక్కడ అమ్మాలి?',
      'వచ్చే వారం ఉల్లిపాయ ధరలు ఎలా ఉంటాయి?',
      '20 క్వింటాళ్ల టమోటాపై ఎంత నికర లాభం వస్తుంది?',
      'బ్యాడగి మిర్చికి ఏ మార్కెట్ అత్యధిక ఆదాయం ఇస్తుంది?',
      'ధార్వాడ్ ప్రాంతంలో వాతావరణం మరియు పంట నష్టం ప్రమాదం ఎలా ఉంది?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'టమోటా ఉత్తమ మార్కెట్', text: 'హుబ్బళ్లి నుండి 40 క్వింటాళ్ల టమోటా ఎక్కడ అమ్మాలి?' },
      { id: 'v_onion', label: 'ఉల్లి 7-రోజుల అంచనా', text: 'వచ్చే వారం ఎర్ర ఉల్లిపాయ ధర ఎంత ఉండొచ్చు?' },
      { id: 'v_chilli', label: 'బ్యాడగి మిర్చి లాభం', text: '25 క్వింటాళ్ల బ్యాడగి మిర్చికి నికర లాభం ఎంత?' },
      { id: 'v_weather', label: 'వర్షం & నిల్వ ప్రమాదం', text: 'ఈరోజు వాతావరణం మరియు వర్షం వల్ల పంటకు నష్టం ఉందా?' },
    ],
  },
  ta: {
    pageTitle: 'AI விவசாயி உதவியாளர்',
    pageSubtitle: 'தமிழ், ಕನ್ನಡ, हिन्दी, मराठी, తెలుగు அல்லது English மொழியில் தட்டச்சு செய்து, பேசி அல்லது குரல் சிமுலேட்டர் மூலம் கேளுங்கள்.',
    greeting:
      'வணக்கம்! உங்கள் விளைபொருளை எங்கே விற்கலாம், அடுத்த வார விலை கணிப்பு என்ன, வானிலை சேத அபாயம் அல்லது போக்குவரத்துக்குப் பிறகு நிகர லாபம் எவ்வளவு என்று கேளுங்கள்.',
    placeholder: 'பயிர் விலை, சிறந்த சந்தை அல்லது லாபம் பற்றி கேளுங்கள்...',
    askBtn: 'கேள்',
    speakBtn: 'மைக்',
    listeningBtn: 'கேட்கிறது...',
    suggestedTitle: 'பரிந்துரைக்கப்பட்ட கேள்விகள்',
    suggestedDesc: 'உடனடியாக கேட்க கீழே உள்ள கேள்வியை தட்டவும்:',
    voiceSimTitle: 'விவசாயி குரல் சிமுலேட்டர்',
    voiceSimDesc: 'மைக்ரோஃபோன் இல்லாமலேயே விவசாயி குரல் மற்றும் AI குரல் பதிலை சோதிக்கவும்.',
    simulateBtn: 'குரல் சிமுலேட் செய்',
    customVoiceLabel: 'பேசும் வாக்கியம் (சிமுலேட் முன் மாற்றலாம்)',
    customVoicePlaceholder: 'எ.கா: தார்வாடில் இருந்து 25 குவிண்டால் வெங்காயம் எங்கே விற்கலாம்?',
    autoSpeakLabel: 'AI பதில்களை தானாகப் பேசி காட்டு',
    listenLabel: 'கேள்',
    stopLabel: 'நிறுத்து',
    speedLabel: 'குரல் வேகம்',
    originLabel: 'பண்ணை பகுதி',
    liveStateReady: 'தயார்',
    liveStateListening: 'கேட்கிறது',
    liveStateSimulating: 'குரல் சிமுலேஷன்',
    liveStateSpeaking: 'பேசுகிறது',
    presets: [
      'என் தக்காளியை எங்கே விற்க வேண்டும்?',
      'அடுத்த வாரம் வெங்காய விலை எப்படி இருக்கும்?',
      '20 குவிண்டால் தக்காளியில் எவ்வளவு நிகர லாபம் கிடைக்கும்?',
      'பியாடகி மிளகாய்க்கு எந்த சந்தை சிறந்தது?',
      'தார்வாட் பகுதியில் வானிலை மற்றும் சேத அபாயம் எப்படி உள்ளது?',
    ],
    voiceScenarios: [
      { id: 'v_tomato', label: 'தக்காளி சிறந்த சந்தை', text: 'ஹுப்பள்ளியில் இருந்து 40 குவிண்டால் தக்காளியை எங்கே விற்கலாம்?' },
      { id: 'v_onion', label: 'வெங்காயம் 7-நாள் கணிப்பு', text: 'அடுத்த வாரம் சிவப்பு வெங்காய விலை என்னவாகும்?' },
      { id: 'v_chilli', label: 'பியாடகி மிளகாய் லாபம்', text: '25 குவிண்டால் பியாடகி மிளகாயில் எவ்வளவு லாபம் கிடைக்கும்?' },
      { id: 'v_weather', label: 'மழை மற்றும் சேத ஆய்வு', text: 'இன்று மழை மற்றும் சேமிப்பு சேத அபாயம் உள்ளதா?' },
    ],
  },
};

const CROP_SYNONYMS = [
  { id: 'tomato_nati', terms: ['nati tomato', 'tomato nati', 'ನಾಟಿ ಟೊಮೇಟೊ', 'देशी टमाटर', 'नाटी टोमॅटो', 'నాటి టమోటా', 'நாட்டு தக்காளி'] },
  { id: 'tomato', terms: ['tomato', 'tomatoes', 'ಟೊಮೇಟೊ', 'ಟೊಮ್ಯಾಟೊ', 'टमाटर', 'टोमॅटो', 'టమోటా', 'టమాటా', 'தக்காளி'] },
  { id: 'onion_rose', terms: ['rose onion', 'bangalore rose', 'ರೋಸ್ ಈರುಳ್ಳಿ', 'गुलाबी प्याज', 'रोझ कांदा', 'రోజ్ ఉల్లి', 'ரோஸ் வெங்காயம்'] },
  { id: 'onion', terms: ['onion', 'onions', 'ಈರುಳ್ಳಿ', 'प्याज', 'कांदा', 'ఉల్లిపాయ', 'ఉల్లి', 'வெங்காயம்'] },
  { id: 'potato', terms: ['potato', 'potatoes', 'ಆಲೂಗಡ್ಡೆ', 'आलू', 'बटाटा', 'బంగాళాదుంప', 'ఆలుగడ్డ', 'உருளைக்கிழங்கு'] },
  { id: 'brinjal', terms: ['brinjal', 'eggplant', 'ಬದನೆಕಾಯಿ', 'बैंगन', 'वांगी', 'వంకాయ', 'கத்திரிக்காய்'] },
  { id: 'maize', terms: ['maize', 'corn', 'ಮೆಕ್ಕೆಜೋಳ', 'मक्का', 'मका', 'మొక్కజొన్న', 'மக்காச்சோளம்'] },
  { id: 'paddy_sona', terms: ['paddy', 'rice', 'sona masoori', 'ಭತ್ತ', 'ಸೋನಾ ಮಸೂರಿ', 'धान', 'चावल', 'भात', 'तांदूळ', 'వరి', 'బియ్యం', 'நெல்', 'அரிசி'] },
  { id: 'jowar', terms: ['jowar', 'sorghum', 'ಜೋಳ', 'ज्वार', 'ज्वारी', 'జొన్న', 'சோளம்'] },
  { id: 'ragi', terms: ['ragi', 'millet', 'ರಾಗಿ', 'रागी', 'नाचणी', 'రాగి', 'கேழ்வரகு', 'ராகி'] },
  { id: 'wheat', terms: ['wheat', 'khapli', 'ಗೋಧಿ', 'गेहूं', 'गहू', 'గోధుమ', 'கோதுமை'] },
  { id: 'tur_dal', terms: ['tur', 'toor', 'red gram', 'pigeon pea', 'ತೊಗರಿ', 'तूर', 'अरहर', 'तूर डाळ', 'కంది', 'துவரை'] },
  { id: 'chana', terms: ['chana', 'bengal gram', 'gram', 'ಕಡಲೆ', 'चना', 'हरभरा', 'శనగ', 'கொண்டைக்கடலை'] },
  { id: 'moong', terms: ['moong', 'green gram', 'ಹೆಸರು', 'मूंग', 'मूग', 'పెసర', 'பாசிப்பயறு'] },
  { id: 'chilli_guntur', terms: ['guntur chilli', 'teja', 'ಗುಂಟೂರು', 'गुंटूर मिर्च', 'గుంటూరు మిర్చి', 'குண்டூர் மிளகாய்'] },
  { id: 'chilli', terms: ['chilli', 'chili', 'byadgi', 'ಮೆಣಸಿನಕಾಯಿ', 'ಬ್ಯಾಡಗಿ', 'मिर्च', 'ब्याडगी', 'मिरची', 'మిర్చి', 'మిరప', 'மிளகாய்', 'பியாடகி'] },
  { id: 'groundnut', terms: ['groundnut', 'peanut', 'ಶೇಂಗಾ', 'ನೆಲಗಡಲೆ', 'मूंगफली', 'भुईमूग', 'వేరుశెనగ', 'நிலக்கடலை'] },
  { id: 'soybean', terms: ['soybean', 'soya', 'ಸೋಯಾಬೀನ್', 'सोयाबीन', 'सोयाबिन', 'సోయాబీన్', 'சோயாபீன்'] },
  { id: 'turmeric', terms: ['turmeric', 'ಹಳದಿ', 'ಅರಿಶಿನ', 'हल्दी', 'हळद', 'పసుపు', 'மஞ்சள்'] },
  { id: 'cotton', terms: ['cotton', 'ಹತ್ತಿ', 'कपास', 'कापूस', 'పత్తి', 'பருத்தி'] },
  { id: 'jaggery', terms: ['jaggery', 'cane', 'sugarcane', 'ಬೆಲ್ಲ', 'ಕಬ್ಬು', 'गुड़', 'गूळ', 'బెల్లం', 'வெல்லம்'] },
  { id: 'banana', terms: ['banana', 'yelakki', 'ಬಾಳೆ', 'ಬಾಳೆಹಣ್ಣು', 'केला', 'केळी', 'అరటి', 'வாழை'] },
];

const CROP_LOCALIZED_NAMES = {
  tomato: { en: 'Tomato (Hybrid)', kn: 'ಟೊಮೇಟೊ (ಹೈಬ್ರಿಡ್)', hi: 'टमाटर (हाइब्रिड)', mr: 'टोमॅटो (हायब्रीड)', te: 'టమోటా (హైబ్రిడ్)', ta: 'தக்காளி (ஹைப்ரிட்)' },
  onion: { en: 'Onion (Red)', kn: 'ಕೆಂಪು ಈರುಳ್ಳಿ', hi: 'लाल प्याज', mr: 'लाल कांदा', te: 'ఎర్ర ఉల్లిపాయ', ta: 'சிவப்பு வெங்காயம்' },
  chilli: { en: 'Chilli (Byadgi)', kn: 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ', hi: 'ब्याडगी मिर्च', mr: 'ब्याडगी मिरची', te: 'బ్యాడగి మిర్చి', ta: 'பியாடகி மிளகாய்' },
  maize: { en: 'Maize (Yellow)', kn: 'ಹಳದಿ ಮೆಕ್ಕೆಜೋಳ', hi: 'पीला मक्का', mr: 'पिवळा मका', te: 'మొక్కజొన్న', ta: 'மக்காச்சோளம்' },
  potato: { en: 'Potato (Jyoti)', kn: 'ಆಲೂಗಡ್ಡೆ', hi: 'आलू', mr: 'बटाटा', te: 'బంగాళాదుంప', ta: 'உருளைக்கிழங்கு' },
};

const ORIGIN_SYNONYMS = [
  { id: 'dharwad', terms: ['dharwad', 'ಧಾರವಾಡ', 'धारवाड़', 'धारवाड', 'ధార్వాడ్', 'தார்வாட்'] },
  { id: 'belagavi', terms: ['belagavi', 'belgaum', 'ಬೆಳಗಾವಿ', 'बेलगावी', 'बेळगाव', 'బెలగావి', 'பெலகாவி'] },
  { id: 'hubballi', terms: ['hubballi', 'hubli', 'ಹುಬ್ಬಳ್ಳಿ', 'हुब्बल्ली', 'हुबळी', 'హుబ్బళ్లి', 'ஹுப்பள்ளி'] },
  { id: 'mysuru', terms: ['mysuru', 'mysore', 'ಮೈಸೂರು', 'मैसूर', 'म्हैसूर', 'మైసూర్', 'மைசூர்'] },
  { id: 'kalaburagi', terms: ['kalaburagi', 'gulbarga', 'ಕಲಬುರಗಿ', 'कलबुर्गी', 'కలబురగి', 'கலபுர்கி'] },
  { id: 'shivamogga', terms: ['shivamogga', 'shimoga', 'ಶಿವಮೊಗ್ಗ', 'शिवमोग्गा', 'శివమొగ్గ', 'சிவமொக்கா'] },
];

export function detectLanguageFromText(text, fallbackLang = 'en') {
  if (!text) return fallbackLang;
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'; // Kannada
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te'; // Telugu
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta'; // Tamil
  if (/[\u0900-\u097F]/.test(text)) {
    // Distinguish Marathi vs Hindi by common Marathi words
    const marathiHints = ['माझा', 'माझ्या', 'कुठे', 'विकावा', 'विकावे', 'कांदा', 'बटाटा', 'मिरची', 'नफा', 'पुढच्या', 'आठवड्यात', 'किती', 'कसा', 'आहे', 'धोका'];
    if (marathiHints.some((w) => text.includes(w))) return 'mr';
    if (fallbackLang === 'mr') return 'mr';
    return 'hi';
  }
  return fallbackLang;
}

function detectCropId(query, fallbackCropId) {
  const lower = query.toLowerCase();
  for (const entry of CROP_SYNONYMS) {
    if (entry.terms.some((t) => lower.includes(t.toLowerCase()))) {
      return entry.id;
    }
  }
  return fallbackCropId || 'tomato';
}

function detectOriginId(query, fallbackOriginId) {
  const lower = query.toLowerCase();
  for (const entry of ORIGIN_SYNONYMS) {
    if (entry.terms.some((t) => lower.includes(t.toLowerCase()))) {
      return entry.id;
    }
  }
  return fallbackOriginId || 'hubballi';
}

function detectQuantity(query) {
  const match = query.match(/(\d+(?:\.\d+)?)\s*(?:qtl|quintal|quintals|ಕ್ವಿಂಟಾಲ್|क्विंटल|क्विंटल|క్వింటాల్|క్వింటాళ్ల|குவிண்டால்)?/i);
  if (match) {
    const n = Number(match[1]);
    if (n >= 1 && n <= 2000) return Math.round(n);
  }
  return null;
}

function detectIntent(query) {
  const q = query.toLowerCase();
  const weatherKeys = ['weather', 'rain', 'spoilage', 'storage', 'humidity', 'ಮಳೆ', 'ಹವಾಮಾನ', 'ಸಂಗ್ರಹ', 'ಹಾಳಾಗು', 'मौसम', 'बारिश', 'भंडारण', 'खराब', 'हवामान', 'पाऊस', 'साठवण', 'नुकसान', 'వాతావరణం', 'వర్షం', 'నిల్వ', 'నష్టం', 'வானிலை', 'மழை', 'சேமிப்பு', 'சேதம்'];
  if (weatherKeys.some((k) => q.includes(k))) return 'weather';

  const forecastKeys = ['next week', 'forecast', 'predict', '7 day', '7-day', 'future', 'trend', 'ಮುಂದಿನ ವಾರ', 'ಭವಿಷ್ಯ', 'ಮುನ್ಸೂಚನೆ', 'ಏರಬಹುದು', 'अगले हफ्ते', 'अगले सप्ताह', 'अनुमान', 'पूर्वानुमान', 'भाव क्या', 'पुढच्या आठवड्यात', 'अंदाज', 'दर कसे', 'వచ్చే వారం', 'అంచనా', 'ధర ఎలా', 'அடுத்த வாரம்', 'கணிப்பு', 'விலை எப்படி'];
  if (forecastKeys.some((k) => q.includes(k))) return 'forecast';

  const profitKeys = ['profit', 'earn', 'revenue', 'net', 'cost', 'quintal', 'qtl', 'ಲಾಭ', 'ನಿವ್ವಳ', 'ಆದಾಯ', 'ಕ್ವಿಂಟಾಲ್', 'मुनाफा', 'नफा', 'आदानी', 'निव्वळ', 'क्विंटल', 'లాభం', 'నికర', 'క్వింటాల్', 'லாபம்', 'நிகர', 'குவிண்டால்'];
  if (profitKeys.some((k) => q.includes(k))) return 'profit';

  return 'best_market';
}

function getLocalizedCropName(crop, lang) {
  const localized = CROP_LOCALIZED_NAMES[crop.id]?.[lang];
  if (localized) return localized;
  if (lang === 'kn' && crop.knName) return crop.knName;
  return crop.name;
}

export function buildAssistantReply({
  query,
  selectedLanguage = 'en',
  selectedCrop = 'tomato',
  originId = 'hubballi',
  selectedDate,
  csvRows = [],
}) {
  const lang = detectLanguageFromText(query, selectedLanguage);
  const cropId = detectCropId(query, selectedCrop);
  const resolvedOriginId = detectOriginId(query, originId);
  const qty = detectQuantity(query) || 40;
  const intent = detectIntent(query);

  const crop = CROPS.find((c) => c.id === cropId) || CROPS[0];
  const summary = CROP_SUMMARY[crop.id] || CROP_SUMMARY.tomato;
  const originName = ORIGINS.find((o) => o.id === resolvedOriginId)?.name || 'Hubballi Rural';
  const cropLabel = getLocalizedCropName(crop, lang);

  // Use date-synchronized markets when available for the selected date
  const snapshot = selectedDate
    ? getCropSnapshotForDate({ cropId: crop.id, selectedDate, csvRows })
    : null;
  const ranked =
    snapshot?.available && snapshot.markets?.length > 0
      ? rankMarketsListForLoad(snapshot.markets, resolvedOriginId, qty)
      : rankMarketsForLoad(crop.id, resolvedOriginId, qty);

  const top = ranked[0];
  const second = ranked[1] || ranked[0];
  const weatherKey =
    resolvedOriginId === 'belagavi'
      ? 'belagavi'
      : resolvedOriginId === 'mysuru'
      ? 'mysuru'
      : resolvedOriginId === 'kalaburagi'
      ? 'kalaburagi'
      : 'dharwad';
  const weather = WEATHER_BELTS[weatherKey];

  const modal = formatINR(top.modalPrice);
  const netPerQtl = formatINR(top.netPerQtl);
  const secondNetPerQtl = formatINR(second.netPerQtl);
  const transport = formatINR(top.transportPerQtl);
  const netTotal = formatINR(top.net);
  const grossTotal = formatINR(top.gross);
  const costsTotal = formatINR(top.totalCosts);
  const pct7d = `${summary.pct7d >= 0 ? '+' : ''}${summary.pct7d}%`;
  const forecast7dPrice = formatINR(Math.round(top.modalPrice * (1 + summary.pct7d / 100)));

  let text = '';

  if (intent === 'weather') {
    const replies = {
      en: `${weather.name} weather alert: ${weather.temp}, rainfall ${weather.rain} (${weather.rainNote}), crop stress ${weather.stress} (${weather.stressLabel}). For ${cropLabel}, prioritize quick dispatch to ${top.name} (${netPerQtl}/qtl net) to avoid transit spoilage.`,
      kn: `${weather.name} ಹವಾಮಾನ ಮಾಹಿತಿ: ತಾಪಮಾನ ${weather.temp}, ಮಳೆ ${weather.rain} (${weather.stressLabel} ಒತ್ತಡ). ${cropLabel} ಬೆಳೆಯನ್ನು ಹಾಳಾಗದಂತೆ ತಪ್ಪಿಸಲು ತಕ್ಷಣ ${top.name} ಮಾರುಕಟ್ಟೆಗೆ ಕಳುಹಿಸಿ (ನಿವ್ವಳ ${netPerQtl}/ಕ್ವಿಂಟಾಲ್).`,
      hi: `${weather.name} मौसम अपडेट: तापमान ${weather.temp}, बारिश ${weather.rain} (तनाव स्तर: ${weather.stressLabel})। ${cropLabel} को खराब होने से बचाने के लिए जल्दी ${top.name} भेजें (शुद्ध आय ${netPerQtl}/क्विंटल)।`,
      mr: `${weather.name} हवामान अंदाज: तापमान ${weather.temp}, पाऊस ${weather.rain} (ताण पातळी: ${weather.stressLabel}). ${cropLabel} नुकसान टाळण्यासाठी लवकर ${top.name} येथे पाठवा (निव्वळ दर ${netPerQtl}/क्विंटल).`,
      te: `${weather.name} వాతావరణ నివేదిక: ఉష్ణోగ్రత ${weather.temp}, వర్షం ${weather.rain} (${weather.stressLabel}). ${cropLabel} పాడవకుండా ఉండటానికి వెంటనే ${top.name} మార్కెట్‌కు పంపండి (నికర ఆదాయం ${netPerQtl}/క్వింటాల్).`,
      ta: `${weather.name} வானிலை தகவல்: வெப்பநிலை ${weather.temp}, மழை ${weather.rain} (${weather.stressLabel}). ${cropLabel} சேதத்தைத் தவிர்க்க உடனே ${top.name} சந்தைக்கு அனுப்பவும் (நிகர வருமானம் ${netPerQtl}/குவிண்டால்).`,
    };
    text = replies[lang] || replies.en;
  } else if (intent === 'forecast') {
    const replies = {
      en: `7-day forecast for ${cropLabel}: ${pct7d} projected movement (target ~${forecast7dPrice}/qtl at ${top.name}). Key driver: ${summary.driver} Current best net return from ${originName} is ${netPerQtl}/qtl.`,
      kn: `${cropLabel} 7 ದಿನಗಳ ಬೆಲೆ ಭವಿಷ್ಯ: ${pct7d} ಬದಲಾವಣೆ ನಿರೀಕ್ಷೆ (${top.name} ನಲ್ಲಿ ಅಂದಾಜು ${forecast7dPrice}/ಕ್ವಿಂಟಾಲ್). ಪ್ರಸ್ತುತ ${originName} ನಿಂದ ನಿವ್ವಳ ಆದಾಯ ${netPerQtl}/ಕ್ವಿಂಟಾಲ್.`,
      hi: `${cropLabel} का 7-दिन का पूर्वानुमान: ${pct7d} बदलाव संभावित (${top.name} में लगभग ${forecast7dPrice}/क्विंटल)। अभी ${originName} से शुद्ध लाभ ${netPerQtl}/क्विंटल है।`,
      mr: `${cropLabel} साठी 7 दिवसांचा अंदाज: ${pct7d} बदल अपेक्षित आहे (${top.name} मध्ये अंदाजे ${forecast7dPrice}/क्विंटल). सध्या ${originName} मधून निव्वळ दर ${netPerQtl}/क्विंटल मिळतो.`,
      te: `${cropLabel} 7 రోజుల ధర అంచనా: ${pct7d} మార్పు అంచనా (${top.name} వద్ద సుమారు ${forecast7dPrice}/క్వింటాల్). ప్రస్తుతం ${originName} నుండి నికర ధర ${netPerQtl}/క్వింటాల్.`,
      ta: `${cropLabel} 7-நாள் விலை கணிப்பு: ${pct7d} மாற்றம் எதிர்பார்க்கப்படுகிறது (${top.name} சந்தையில் சுமார் ${forecast7dPrice}/குவிண்டால்). தற்போது ${originName} இலிருந்து நிகர வருமானம் ${netPerQtl}/குவிண்டால்.`,
    };
    text = replies[lang] || replies.en;
  } else if (intent === 'profit') {
    const replies = {
      en: `For ${qty} qtl of ${cropLabel} from ${originName} to ${top.name} at ${modal}/qtl: Gross ${grossTotal} minus ${costsTotal} transport & mandi charges = ${netTotal} net profit (${netPerQtl}/qtl), beating ${second.shortName} (${secondNetPerQtl}/qtl).`,
      kn: `${originName} ನಿಂದ ${qty} ಕ್ವಿಂಟಾಲ್ ${cropLabel} ಅನ್ನು ${top.name} ನಲ್ಲಿ ${modal}/ಕ್ವಿಂಟಾಲ್ ದರಕ್ಕೆ ಮಾರಿದರೆ: ಒಟ್ಟು ${grossTotal} ರಲ್ಲಿ ಸಾಗಣೆ ಮತ್ತು ಶುಲ್ಕ ${costsTotal} ಕಳೆದು ${netTotal} ನಿವ್ವಳ ಲಾಭ (${netPerQtl}/ಕ್ವಿಂಟಾಲ್) ಸಿಗುತ್ತದೆ.`,
      hi: `${originName} से ${qty} क्विंटल ${cropLabel} ${top.name} में ${modal}/क्विंटल पर बेचने पर: कुल ${grossTotal} में से ${costsTotal} परिवहन व मंडी खर्च घटाकर ${netTotal} शुद्ध मुनाफा (${netPerQtl}/क्विंटल) मिलेगा।`,
      mr: `${originName} मधून ${qty} क्विंटल ${cropLabel} ${top.name} येथे ${modal}/क्विंटल दराने विकल्यास: एकूण ${grossTotal} मधून ${costsTotal} वाहतूक व मंडी खर्च वजा जाता ${netTotal} निव्वळ नफा (${netPerQtl}/क्विंटल) मिळेल.`,
      te: `${originName} నుండి ${qty} క్వింటాళ్ల ${cropLabel} ${top.name} లో ${modal}/క్వింటాల్ ధరకు అమ్మితే: మొత్తం ${grossTotal} లో ఖర్చులు ${costsTotal} తీసివేసి ${netTotal} నికర లాభం (${netPerQtl}/క్వింటాల్) వస్తుంది.`,
      ta: `${originName} இலிருந்து ${qty} குவிண்டால் ${cropLabel} ${top.name} சந்தையில் ${modal}/குவிண்டால் விலைக்கு விற்றால்: மொத்தம் ${grossTotal} இல் செலவு ${costsTotal} கழித்து ${netTotal} நிகர லாபம் (${netPerQtl}/குவிண்டால்) கிடைக்கும்.`,
    };
    text = replies[lang] || replies.en;
  } else {
    const replies = {
      en: `Recommended Market for ${cropLabel}: ${top.name} (${modal}/qtl, S/D ${top.sdRatio}). After ${transport}/qtl transport from ${originName}, your net revenue is ${netPerQtl}/qtl — higher than ${second.shortName} (${secondNetPerQtl}/qtl).`,
      kn: `${cropLabel} ಗೆ ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ: ${top.name} (ದರ ${modal}/ಕ್ವಿಂಟಾಲ್). ${originName} ನಿಂದ ${transport}/ಕ್ವಿಂಟಾಲ್ ಸಾಗಣೆ ವೆಚ್ಚ ಕಳೆದ ನಂತರ ನಿವ್ವಳ ಆದಾಯ ${netPerQtl}/ಕ್ವಿಂಟಾಲ್ — ಇದು ${second.shortName} (${secondNetPerQtl}/ಕ್ವಿಂಟಾಲ್) ಗಿಂತ ಹೆಚ್ಚು.`,
      hi: `${cropLabel} के लिए सर्वश्रेष्ठ मंडी: ${top.name} (भाव ${modal}/क्विंटल)। ${originName} से ${transport}/क्विंटल परिवहन खर्च के बाद शुद्ध आय ${netPerQtl}/क्विंटल है — जो ${second.shortName} (${secondNetPerQtl}/क्विंटल) से बेहतर है।`,
      mr: `${cropLabel} साठी सर्वोत्तम बाजारपेठ: ${top.name} (दर ${modal}/क्विंटल). ${originName} मधून ${transport}/क्विंटल वाहतूक खर्च वजा करून निव्वळ उत्पन्न ${netPerQtl}/क्विंटल आहे — हे ${second.shortName} (${secondNetPerQtl}/क्विंटल) पेक्षा जास्त आहे.`,
      te: `${cropLabel} కు ఉత్తమ మార్కెట్: ${top.name} (ధర ${modal}/క్వింటాల్). ${originName} నుండి ${transport}/క్వింటాల్ రవాణా ఖర్చు తర్వాత నికర ఆదాయం ${netPerQtl}/క్వింటాల్ — ఇది ${second.shortName} (${secondNetPerQtl}/క్వింటాల్) కంటే ఎక్కువ.`,
      ta: `${cropLabel} க்கான சிறந்த சந்தை: ${top.name} (விலை ${modal}/குவிண்டால்). ${originName} இலிருந்து ${transport}/குவிண்டால் போக்குவரத்து செலவுக்குப் பிறகு நிகர வருமானம் ${netPerQtl}/குவிண்டால் — இது ${second.shortName} (${secondNetPerQtl}/குவிண்டால்) விட அதிகம்.`,
    };
    text = replies[lang] || replies.en;
  }

  return {
    lang,
    crop,
    originName,
    topMarket: top,
    intent,
    qty,
    text,
  };
}
