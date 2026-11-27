/**
 * Official Hospital Services Data — Bharti Neuropsychiatry Hospital
 * Tagline: The Mind Solutions Center & Hospital, Bhusawal
 * Medical Director: Dr. Parag Keshav Mahajan, M.D. (Psychiatry)
 * 
 * Based directly on the official hospital services poster.
 */

export const HOSPITAL_SERVICES = [
  {
    id: 'schizophrenia',
    code: 'A',
    title: 'Schizophrenia & Psychosis',
    titleMarathi: 'स्किझोफ्रेनिया व तीव्र मानसिक आजार',
    badge: 'Psychiatric Care',
    category: 'clinical',
    shortDesc: 'Comprehensive medical evaluation, antipsychotic pharmacotherapy, and family psychoeducation for psychotic disorders.',
    shortDescMarathi: 'विचित्र भास, संशय व वर्तनातील बदलांवर आधुनिक वैद्यकीय उपचार आणि कौटुंबिक मार्गदर्शन.',
    symptoms: [
      { en: 'Suspicious thoughts or extreme distrust', mr: 'संशय येणे किंवा अवाजवी अविश्वास वाटणे' },
      { en: 'Hallucinations (hearing voices or seeing things others cannot)', mr: 'विचित्र आवाज ऐकू येणे किंवा भास होणे' },
      { en: 'Talking or laughing to oneself in solitude', mr: 'एकांतात स्वतःशीच बोलणे वा एकटेच हसणे' },
      { en: 'Abnormal behaviour, agitation, or bizarre gestures', mr: 'विचित्र वर्तन वा असामान्य शारीरिक हावभाव' },
      { en: 'Difficulty concentrating on daily tasks and work', mr: 'दैनंदिन कामात लक्ष न लागणे व कार्यक्षमता खालावणे' },
      { en: 'Social withdrawal and cutting off communication', mr: 'लोकांपासून अलिप्त राहणे व संवाद बंद करणे' },
      { en: 'Neglect of personal hygiene, bathing, and food', mr: 'स्वतःच्या स्वच्छतेकडे, आंघोळीकडे व अन्नाकडे दुर्लक्ष करणे' },
      { en: 'Unusual, disconnected, or disorganized speech', mr: 'विचित्र, असंबद्ध बोलणे वा अर्थहीन संवाद' }
    ],
    accentColor: '#FF684A',
    bgLight: '#fff1ee'
  },
  {
    id: 'depression',
    code: 'B',
    title: 'Depression & Mood Disorders',
    titleMarathi: 'उदासीनता (डिप्रेशन) व मनःस्थिती विकार',
    badge: 'Emotional Care',
    category: 'clinical',
    shortDesc: 'Compassionate medical care, evidence-based antidepressants, and psychotherapy to restore enthusiasm, self-esteem, and daily joy.',
    shortDescMarathi: 'दीर्घकालीन उदासपणा, निराशा व आत्मविश्वासाच्या अभावावर शास्त्रीय उपचार आणि समुपदेशन.',
    hasUrgentHelpNote: true,
    urgentMessage: {
      en: 'If you or someone you know is having suicidal thoughts or severe despair, professional help is available. Mental illness is treatable, and you do not have to fight this alone.',
      mr: 'जर आपल्या मनात नैराश्य, निरुपयोगीपणाची भावना किंवा आत्महत्येचे विचार येत असतील तर लगेच मानसोपचार तज्ज्ञांचा सल्ला घ्या. उदासीनतेवर प्रभावी उपचार शक्य आहेत; आपण एकटे नाही आहात.'
    },
    symptoms: [
      { en: 'Persistent sadness, emptiness, or hopelessness', mr: 'सतत उदास वाटणे, रिकामेपणा वा तीव्र निराशा' },
      { en: 'Frequent crying spells or emotional numbness', mr: 'वारंवार रडणे किंवा भावनाहीन वाटणे' },
      { en: 'Reduced self-confidence and feelings of inferiority', mr: 'आत्मविश्वास कमालीचा कमी होणे व न्यूनगंड' },
      { en: 'Significant changes in appetite or body weight', mr: 'भूकेत व वजनात अनपेक्षित घट वा वाढ' },
      { en: 'Loss of interest in hobbies, work, and social life', mr: 'आवडीच्या गोष्टी, काम व उत्साहात प्रचंड घट' },
      { en: 'Difficulty concentrating, thinking clearly, or deciding', mr: 'एकाग्रतेचा अभाव व निर्णय घेण्यात अडचण' },
      { en: 'Overwhelming feelings of guilt or worthlessness', mr: 'स्वतःला निरुपयोगी वा दोषी मानण्याची भावना' },
      { en: 'Suicidal thoughts or thoughts of giving up', mr: 'आत्महत्येचे किंवा जीवन संपवण्याचे विचार येणे' }
    ],
    accentColor: '#00BFA6',
    bgLight: '#E5F8F4'
  },
  {
    id: 'anxiety',
    code: 'C',
    title: 'Anxiety, Panic & Phobias',
    titleMarathi: 'चिंतारोग, पॅनिक व अकारण भीती',
    badge: 'Anxiety Relief',
    category: 'clinical',
    shortDesc: 'Structured medical and cognitive treatments for racing thoughts, panic attacks, chest tightness, and disabling irrational fears.',
    shortDescMarathi: 'छातीत धडधडणे, अकारण भीती, घबराट व पॅनिक अटॅकवर प्रभावी वैद्यकीय व वर्तणूक उपचार.',
    symptoms: [
      { en: 'Excessive, uncontrollable worry about everyday situations', mr: 'दैनंदिन गोष्टींबद्दल प्रमाणाबाहेर सतत चिंता वाटणे' },
      { en: 'Restlessness, pacing, or feeling keyed up on edge', mr: 'सतत अस्वस्थता व एका जागी शांत न बसता येणे' },
      { en: 'Palpitations, rapid heartbeat, and breathlessness', mr: 'छातीत धडधडणे, धाप लागणे व चक्कर येणे' },
      { en: 'Trembling hands, sweating, and bodily tension', mr: 'हात-पाय थरथरणे, घाम फुटणे व स्नायूंचा ताण' },
      { en: 'Sudden, overwhelming panic attacks and fear of dying', mr: 'अचानक तीव्र घाबरून जाणे (पॅनिक अटॅक) व मृत्यूची भीती' },
      { en: 'Social anxiety, stage fear, and irrational phobias', mr: 'लोकांसमोर जाण्याची भीती (सोशल अँक्झायटी) व विशिष्ट फोबिया' }
    ],
    accentColor: '#FFD43B',
    bgLight: '#fffbf0'
  },
  {
    id: 'ocd',
    code: 'D',
    title: 'OCD (Obsessive Compulsive Disorder)',
    titleMarathi: 'ओसीडी (मनचाळेपणा / अतिविचार व कृती)',
    badge: 'Specialized Therapy',
    category: 'clinical',
    shortDesc: 'Medical intervention combined with Exposure and Response Prevention (ERP) for distressing intrusive thoughts and compulsive repetitive rituals.',
    shortDescMarathi: 'वारंवार येणारे अनिष्ट विचार आणि हात धुणे, तपासणे यांसारख्या सक्तीच्या कृतींवर विशेष मानसोपचार.',
    symptoms: [
      { en: 'Repetitive, unwanted distressing thoughts that refuse to leave', mr: 'मनात नको असलेले अनिष्ट विचार वारंवार घोळणे' },
      { en: 'Repeated hand washing, excessive bathing, or cleaning rituals', mr: 'वारंवार हात धुणे, तासन् तास आंघोळ किंवा अतिस्वच्छता करणे' },
      { en: 'Repeated checking of door locks, gas cylinders, switches, and bags', mr: 'कुलूप, गॅस, दिवे, दप्तर वारंवार तपासून पाहणे' },
      { en: 'Urge for symmetry, precise order, and rigid rules', mr: 'वस्तू एकाच ठराविक क्रमाने ठेवण्याचा हट्ट किंवा नियम' },
      { en: 'Severe anxiety, restlessness, and mental agony if rituals are stopped', mr: 'सवय मोडल्यास किंवा कोणी टोकल्यास तीव्र अस्वस्थता व संताप' }
    ],
    accentColor: '#845EC2',
    bgLight: '#f6f2fc'
  },
  {
    id: 'mania',
    code: 'E',
    title: 'Mania & Bipolar Disorder',
    titleMarathi: 'उन्माद (मॅनिया) व बायपोलर विकार',
    badge: 'Mood Stabilization',
    category: 'clinical',
    shortDesc: 'Mood stabilizing medications and clinical monitoring to balance high-energy euphoric episodes and protect personal and financial well-being.',
    shortDescMarathi: 'अतिउत्साह, न झोपता सतत कामात व्यस्त राहणे, अवास्तव खर्च व मोठेपणाच्या कल्पनांवर औषधोपचार.',
    symptoms: [
      { en: 'Abnormally elevated mood, hyperactivity, and boundless energy', mr: 'अस्वाभाविक अतिउत्साह, अतिसक्रियता व न थकणारी ऊर्जा' },
      { en: 'Rapid, non-stop, loud talking that is hard to interrupt', mr: 'सतत, जलद व मोठ्याने बोलणे, इतरांना बोलू न देणे' },
      { en: 'Grandiose ideas, delusions of superiority or special powers', mr: 'स्वतःला अतिश्रीमंत, ज्ञानी किंवा विशेष शक्ती असलेला मानणे' },
      { en: 'Dramatically reduced need for sleep without feeling tired', mr: 'रात्री केवळ १-२ तास झोपूनही ताजेतवाने वाटणे' },
      { en: 'Impulsive financial spending, reckless ventures, or risky behaviour', mr: 'अवाजवी खरेदी, विनाविचार मोठी कर्जे काढणे वा धोकादायक निर्णय' },
      { en: 'Extreme irritability and anger when contradicted', mr: 'कोणी विरोध केल्यास अचानक प्रचंड राग व आक्रमक होणे' }
    ],
    accentColor: '#D65DB1',
    bgLight: '#fdf2f9'
  },
  {
    id: 'neurology',
    code: 'F',
    title: 'Brain & Neurological Conditions',
    titleMarathi: 'मेंदू व मज्जासंस्था विकार (फेफरे, पक्षाघात)',
    badge: 'Neuropsychiatry',
    category: 'neuro',
    shortDesc: 'Integrated neuropsychiatric evaluation for seizure disorders, post-stroke recovery, involuntary tremors, and neurocognitive disturbances.',
    shortDescMarathi: 'फेफरे (फिट्स), पक्षाघातानंतरचे मानसिक बदल व मज्जातंतूंच्या समस्यांवर डिजिटल ईईजीसह उपचार.',
    symptoms: [
      { en: 'Fits, seizures, convulsions, or fainting spells (Epilepsy)', mr: 'फेफरे (फिट्स) येणे, झटका येणे किंवा अचानक बेशुद्ध पडणे' },
      { en: 'Post-stroke emotional, mood, and behavioural changes (Paralysis)', mr: 'पक्षाघात (लकवा) नंतर होणारे वर्तणूक बदल, नैराश्य व स्मरणदोष' },
      { en: 'Involuntary body tremors, Parkinsonian stiffness, and shaking', mr: 'हात-पाय किंवा मान थरथरणे आणि हालचाली मंदावणे' },
      { en: 'Chronic persistent headaches, migraines, and nerve pangs', mr: 'जुनाट डोकेदुखी, अर्धे डोके दुखणे (मायग्रेन) व मज्जातंतू वेदना' },
      { en: 'Sudden confusion, disorientation, and altered consciousness', mr: 'अचानक गोंधळून जाणे, वेळ व ठिकाण न समजणे' }
    ],
    accentColor: '#2C73D2',
    bgLight: '#edf4fd'
  },
  {
    id: 'memory',
    code: 'G',
    title: 'Memory Disorders & Dementia',
    titleMarathi: 'स्मरणशक्ती समस्या व डिमेंशिया / अल्झायमर',
    badge: 'Elderly Care',
    category: 'neuro',
    shortDesc: 'Comprehensive cognitive assessments, memory stimulation strategies, and caregiver guidance for forgetfulness, Alzheimer’s, and age-related decline.',
    shortDescMarathi: 'विसरभोळेपणा, जुने-नवे विसरणे, रस्ते चुकणे व वृद्धापकाळातील वर्तणूक बदलांवर काळजीपूर्वक उपचार.',
    symptoms: [
      { en: 'Progressive forgetfulness interfering with daily routines', mr: 'महत्त्वाच्या गोष्टी, घेतलेले निर्णय वारंवार विसरणे' },
      { en: 'Getting lost in familiar streets, colonies, or within home', mr: 'ओळखीच्या परिसरात रस्ता चुकणे किंवा गोंधळणे' },
      { en: 'Difficulty recognizing relatives, family members, or names', mr: 'नातेवाईक, मित्रमंडळी वा त्यांची नावे ओळखण्यात अडचण' },
      { en: 'Sundowning: confusion, anxiety, and pacing after dusk', mr: 'संध्याकाळनंतर चिडचिड, भीती किंवा घराबाहेर पडण्याचा हट्ट' },
      { en: 'Loss of ability to handle money, keys, medicines, or cooking', mr: 'हिशोब करणे, औषध घेणे किंवा स्वतःचे काम करणे अशक्य होणे' }
    ],
    accentColor: '#0081CF',
    bgLight: '#e9f5fc'
  },
  {
    id: 'sexual_health',
    code: 'H',
    title: 'Sexual Health & Psychosexual Guidance',
    titleMarathi: 'लैंगिक समस्या व वैज्ञानिक सल्ला (गुप्तता हमी)',
    badge: '100% Confidential',
    category: 'wellness',
    shortDesc: 'Confidential, evidence-based, stigma-free medical consultation and psychosexual counseling by Dr. Parag Mahajan.',
    shortDescMarathi: 'शीघ्रपतन, ताठरतेची अडचण व लैंगिक भीती यांवर पूर्णपणे गुप्त व वैज्ञानिक वैद्यकीय मार्गदर्शन.',
    symptoms: [
      { en: 'Premature ejaculation (PE) causing marital distress', mr: 'शीघ्रपतन आणि त्यामुळे येणारा मानसिक ताण' },
      { en: 'Erectile difficulties (ED) and performance anxiety', mr: 'लैंगिक असमर्थता, ताठरतेची कमतरता व अपयशाची भीती' },
      { en: 'Loss of sexual desire, libido, and marital intimacy issues', mr: 'लैंगिक इच्छेचा अभाव व वैवाहिक संबंधांमधील तणाव' },
      { en: 'Misconceptions, guilt, myths, and unscientific misinformation', mr: 'लैंगिक आरोग्याबाबतचे गैरसमज, भीती व अवाजवी अपराधीपणा' },
      { en: 'Strict patient confidentiality with non-judgmental counseling', mr: '१००% गुप्तता आणि सन्मानपूर्वक, कोणताही संकोच न बाळगता चर्चा' }
    ],
    accentColor: '#0089BA',
    bgLight: '#e9f6fa'
  },
  {
    id: 'addiction',
    code: 'I',
    title: 'Addiction & De-addiction Support',
    titleMarathi: 'व्यसनाधीनता व व्यसनमुक्ती केंद्र',
    badge: 'De-Addiction Care',
    category: 'wellness',
    shortDesc: 'Safe medically supervised detoxification, withdrawal symptom management, anti-craving medications, and psychological relapse prevention.',
    shortDescMarathi: 'दारू, सिगारेट, तंबाखू, गुटखा व गांजाच्या विळख्यातून सुरक्षित बाहेर पडण्यासाठी शास्त्रीय उपचार.',
    symptoms: [
      { en: 'Alcohol dependency and inability to stop drinking', mr: 'दारूचे व्यसन व मद्यपानावर नियंत्रण नसणे' },
      { en: 'Tobacco, Gutkha, Beedi, and Cigarette dependency', mr: 'तंबाखू, गुटखा, विडी व सिगारेटचे तीव्र व्यसन' },
      { en: 'Cannabis (Ganja), Charas, and other narcotic substances', mr: 'गांजा, भांग, अफू व इतर अमली पदार्थांचे व्यसन' },
      { en: 'Severe withdrawal tremors, sleeplessness, seizures, or hallucinations', mr: 'व्यसन सोडताना होणारा थरकाप, घाम फुटणे, अनिद्रा वा भ्रम' },
      { en: 'Relapse prevention therapy and psychological motivation', mr: 'पुन्हा व्यसनाकडे न वळण्यासाठी मानसिक सक्षमीकरण व समुपदेशन' }
    ],
    accentColor: '#4D8076',
    bgLight: '#eff6f4'
  },
  {
    id: 'child_adolescent',
    code: 'J',
    title: 'Child & Adolescent Behavioral Guidance',
    titleMarathi: 'लहान मुलांच्या व विद्यार्थ्यांच्या समस्या',
    badge: 'Youth & Studies',
    category: 'child',
    shortDesc: 'Child-friendly behavioral assessments, ADHD management, study counseling, exam anxiety relief, and parent coaching.',
    shortDescMarathi: 'अभ्यासात लक्ष न लागणे, अतिचंचलता (ADHD), हट्टीपणा, भीती व स्क्रीन व्यसनावर बाल मानसोपचार.',
    symptoms: [
      { en: 'Poor concentration, distractibility, and falling grades', mr: 'अभ्यासात लक्ष न लागणे, एकाग्रतेचा अभाव व गुण कमी होणे' },
      { en: 'Hyperactivity, restlessness, impulsiveness (ADHD)', mr: 'अतिचंचलता, एका जागी शांत न बसणे व अतिउतावीळपणा (ADHD)' },
      { en: 'Extreme shyness, social inhibition, and difficulty making friends', mr: 'अतिलाजाळूपणा, लोकांमध्ये मिसळण्यास भीती वाटणे' },
      { en: 'School refusal, separation anxiety, and severe exam phobia', mr: 'शाळेत जाण्यास नकार देणे, पोटदुखीची तक्रार व परीक्षेची भीती' },
      { en: 'Bedwetting (Nocturnal Enuresis), nail-biting, and tics', mr: 'रात्री अंथरूण ओले करणे, नखे कुरतडणे किंवा डोळे मिचकावणे' },
      { en: 'Extreme stubbornness, temper tantrums, and mobile/gaming addiction', mr: 'अतिहट्टीपणा, राग येऊन आदळआपट करणे व मोबाईलचे व्यसन' }
    ],
    accentColor: '#75C94B',
    bgLight: '#f2faed'
  }
];

export const DIAGNOSTIC_FACILITIES = [
  {
    id: 'digital_video_eeg',
    name: 'Digital Video EEG',
    nameMarathi: 'डिजिटल व्हिडिओ ई.ई.जी. (Digital Video EEG)',
    badge: 'Neuro-Diagnostic',
    desc: 'State-of-the-art computerized electroencephalography with synchronized video recording for accurate diagnosis of epilepsy, seizures, blackouts, and brain waves.',
    descMarathi: 'मेंदूच्या लहरींचे संगणकीय मापन व व्हिडिओ रेकॉर्डिंगद्वारे फेफरे (fits) व मेंदूच्या आजारांचे अचूक निदान.',
    iconName: 'Activity',
    color: '#00BFA6'
  },
  {
    id: 'stress_test',
    name: 'Clinical Stress Assessment',
    nameMarathi: 'तणाव तपासणी व विश्लेषण (Stress Test)',
    badge: 'Autonomic & Emotional',
    desc: 'Standardized physiological and psychological evaluation of chronic autonomic arousal, cardiac pulse variance, and emotional exhaustion.',
    descMarathi: 'मानसिक तणावाचे शारीरिक व मानसिक मापन, जेणेकरून तणावामुळे होणाऱ्या आजारांवर वेळेत उपचार करता येतात.',
    iconName: 'HeartPulse',
    color: '#FF684A'
  },
  {
    id: 'biofeedback',
    name: 'Biofeedback Therapy',
    nameMarathi: 'बायोफीडबॅक थेरपी (Biofeedback)',
    badge: 'Non-Invasive Therapy',
    desc: 'Advanced neuro-training apparatus that trains patients to voluntarily control physiological stress responses, heart rhythm, and muscle tightness.',
    descMarathi: 'शारीरिक ताण, स्नायूंची कडकपणा व नाडीचे नियमन शिकवून चिंता व मायग्रेनपासून आराम मिळवून देणारे अत्याधुनिक तंत्रज्ञान.',
    iconName: 'Compass',
    color: '#845EC2'
  },
  {
    id: 'iq_test',
    name: 'Standardized IQ Testing',
    nameMarathi: 'बुद्धिमत्ता मापन चाचणी (IQ Test)',
    badge: 'Cognitive Norms',
    desc: 'Bhatia Battery, Malin’s Intelligence Scale, and standard Indian normed tools for cognitive quotient assessment, school certification, and clinical evaluation.',
    descMarathi: 'भाटिया बॅटरी व इतर भारतीय मानकीकृत चाचण्यांद्वारे मुलांची खरी बुद्धिमत्ता आणि बौद्धिक क्षमतेचे शास्त्रीय मापन.',
    iconName: 'Brain',
    color: '#2C73D2'
  },
  {
    id: 'aptitude_test',
    name: 'Ability & Aptitude Testing',
    nameMarathi: 'क्षमता व अभियोग्यता चाचण्या (Ability & Aptitude Test)',
    badge: 'Career & Academic',
    desc: 'Comprehensive multi-domain testing for verbal, numerical, spatial, and mechanical aptitudes to guide students toward the right careers.',
    descMarathi: 'विद्यार्थ्यांची उपजत आवड, बौद्धिक क्षमता व योग्य करिअर निवडीसाठी शास्त्रीय अभियोग्यता मूल्यमापन.',
    iconName: 'Award',
    color: '#0081CF'
  },
  {
    id: 'personality_assessment',
    name: 'Personality Assessment (MAPS & KIEI)',
    nameMarathi: 'सायकोमेट्रिक व्यक्तिमत्त्व चाचणी (MAPS व KIEI)',
    badge: 'Standardized Psychometry',
    desc: 'Standardized computerized MAPS 20-Dimension Psychometric Profile and Kundu Introversion-Extraversion Inventory (KIEI) for comprehensive behavioral profiling.',
    descMarathi: '२०-घटकीय मॅप्स व्यक्तिमत्त्व चाचणी व कुंदू अंतर्मुखता-बहिर्मुखता विश्लेषण, सविस्तर क्लिनिकल अहवालासह.',
    iconName: 'Layers',
    color: '#D65DB1'
  },
  {
    id: 'child_assessment',
    name: 'Child Developmental & Behavioral Evaluation',
    nameMarathi: 'बाल मानसशास्त्रीय मूल्यमापन (Child Assessment)',
    badge: 'Pediatric Mental Health',
    desc: 'Specialized screening tools for Attention Deficit Hyperactivity Disorder (ADHD), Autism spectrum traits, learning disabilities (Dyslexia), and conduct issues.',
    descMarathi: 'मुलांमधील अतिचंचलता, शिकण्यातील अडचणी (Dyslexia) व वर्तणुकीच्या समस्यांचे तज्ज्ञांमार्फत वैज्ञानिक मूल्यमापन.',
    iconName: 'Sparkles',
    color: '#75C94B'
  }
];

export const VIDEO_CONSULTATION_INFO = {
  title: 'Video Consultation / Online Doctor Consultation',
  titleMarathi: 'व्हिडिओ कन्सल्टेशन — घरी बसून तज्ज्ञ डॉक्टरांचा सल्ला',
  doctorName: 'Dr. Parag Keshav Mahajan',
  doctorDegree: 'M.D. (Psychiatry), Medical Director',
  notice: {
    en: 'Video consultations are available. Please note that consultations can be conducted via video call. (No booking or consultation buttons are provided; please contact the hospital directly to arrange a consultation).',
    mr: 'व्हिडिओ सल्ला उपलब्ध आहे. कृपया नोंद घ्या की सल्लामसलत व्हिडिओ कॉलद्वारे देखील केली जाऊ शकते. (सल्लामसलतीसाठी थेट दवाखान्याशी दूरध्वनीद्वारे संपर्क साधावा).'
  },
  features: [
    { en: 'Direct face-to-face video consultation with Dr. Parag Mahajan', mr: 'डॉ. पराग महाजन यांच्याशी थेट व्हिडिओ कॉलवर सविस्तर संवाद' },
    { en: 'No travel required — ideal for outstation patients across Maharashtra and India', mr: 'प्रवासाची गरज नाही — भुसावळ बाहेर राहणाऱ्या रुग्णांसाठी अत्यंत सोयीचे' },
    { en: 'Digital prescription sent directly via WhatsApp / Email', mr: 'अधिकृत डिजिटल प्रिस्क्रिप्शन थेट व्हॉट्सॲप व ईमेलवर उपलब्ध' },
    { en: '100% private, secure, and confidential clinical consultation', mr: 'पूर्णपणे सुरक्षित, गोपनीय व खाजगी वैद्यकीय चर्चा' },
    { en: 'Consultation available in Marathi, Hindi, and English', mr: 'मराठी, हिंदी व इंग्रजी भाषेत सहज सल्लामसलत' }
  ],
  instructions: {
    en: 'Video consultations are available. Please note that consultations can be conducted via video call. For appointment scheduling and details, please call the hospital reception directly.',
    mr: 'व्हिडिओ सल्ला उपलब्ध आहे. कृपया नोंद घ्या की सल्लामसलत व्हिडिओ कॉलद्वारे देखील केली जाऊ शकते. सविस्तर माहिती व वेळेसाठी कृपया दवाखान्याशी थेट संपर्क साधा.'
  }
};
