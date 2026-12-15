const $ = id => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el && v != null) el.textContent = v; };
const setHTML = (id, v) => { const el = $(id); if (el && v != null) el.innerHTML = v; };
const setPlaceholder = (id, v) => { const el = $(id); if (el && v != null) el.placeholder = v; };
const setLabel = (id, v) => setHTML(id, String(v || '').replace(/\*/g, '<span class="text-rose-500">*</span>'));

const state = {
    lang: 'ar',
    visa: '',
    consultMode: 'in_person',
    centerId: null,
    lastCenterNote: '',
    centerFilter: 'all',
    hospitalId: 'moorfields',
    compassIdx: 0,
    journeyStep: 0,
    caseIdx: 0,
    submitted: false,
    matchedNat: null,
    companions: 'patient_1',
    services: { airport: true, chauffeur: true, interpreter: true, stay: false },
    docs: { report: true, scans: false, passport: true, labs: false }
};

let toastTimer, centerSliderCleanup;

function showToast(msg) {
    const box = $('vellora-toast');
    if (!box) return;
    setText('vellora-toast-msg', msg);
    box.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none'), 3000);
}

// [Arabic, English, UK ETA eligible (1/0)]
const nationalities = [
    ['الكويت','Kuwait',1],['المملكة العربية السعودية','Saudi Arabia',1],['الإمارات العربية المتحدة','United Arab Emirates',1],['قطر','Qatar',1],
    ['البحرين','Bahrain',1],['سلطنة عُمان','Oman',1],['الأردن','Jordan',0],['العراق','Iraq',0],['مصر','Egypt',0],['سوريا','Syria',0],
    ['لبنان','Lebanon',0],['فلسطين','Palestine',0],['اليمن','Yemen',0],['ليبيا','Libya',0],['تونس','Tunisia',0],['الجزائر','Algeria',0],
    ['المغرب','Morocco',0],['السودان','Sudan',0],['موريتانيا','Mauritania',0],['الصومال','Somalia',0],['جيبوتي','Djibouti',0],['جزر القمر','Comoros',0],
    ['أفغانستان','Afghanistan',0],['ألبانيا','Albania',0],['أندورا','Andorra',1],['أنغولا','Angola',0],['أنتيغوا وباربودا','Antigua and Barbuda',1],
    ['الأرجنتين','Argentina',1],['أرمينيا','Armenia',0],['أستراليا','Australia',1],['النمسا','Austria',1],['أذربيجان','Azerbaijan',0],
    ['الباهاما','Bahamas',1],['بنغلاديش','Bangladesh',0],['باربادوس','Barbados',1],['بيلاروسيا','Belarus',0],['بلجيكا','Belgium',1],
    ['بليز','Belize',1],['بنين','Benin',0],['بوتان','Bhutan',0],['بوليفيا','Bolivia',0],['البوسنة والهرسك','Bosnia and Herzegovina',0],
    ['بوتسوانا','Botswana',1],['البرازيل','Brazil',1],['بروناي','Brunei',1],['بلغاريا','Bulgaria',1],['بوركينا فاسو','Burkina Faso',0],
    ['بوروندي','Burundi',0],['الرأس الأخضر','Cabo Verde',0],['كمبوديا','Cambodia',0],['الكاميرون','Cameroon',0],['كندا','Canada',1],
    ['جمهورية أفريقيا الوسطى','Central African Republic',0],['تشاد','Chad',0],['تشيلي','Chile',1],['الصين','China',0],['كولومبيا','Colombia',0],
    ['الكونغو','Congo',0],['جمهورية الكونغو الديمقراطية','Democratic Republic of the Congo',0],['كوستاريكا','Costa Rica',1],['ساحل العاج',"Côte d'Ivoire",0],
    ['كرواتيا','Croatia',1],['كوبا','Cuba',0],['قبرص','Cyprus',1],['التشيك','Czech Republic',1],['الدنمارك','Denmark',1],['دومينيكا','Dominica',0],
    ['جمهورية الدومينيكان','Dominican Republic',0],['الإكوادور','Ecuador',0],['السلفادور','El Salvador',0],['غينيا الاستوائية','Equatorial Guinea',0],
    ['إريتريا','Eritrea',0],['إستونيا','Estonia',1],['إسواتيني','Eswatini',0],['إثيوبيا','Ethiopia',0],['فيجي','Fiji',0],['فنلندا','Finland',1],
    ['فرنسا','France',1],['الغابون','Gabon',0],['غامبيا','Gambia',0],['جورجيا','Georgia',0],['ألمانيا','Germany',1],['غانا','Ghana',0],
    ['اليونان','Greece',1],['غرينادا','Grenada',1],['غواتيمالا','Guatemala',1],['غينيا','Guinea',0],['غينيا بيساو','Guinea-Bissau',0],
    ['غيانا','Guyana',1],['هايتي','Haiti',0],['هندوراس','Honduras',0],['هونغ كونغ','Hong Kong',1],['المجر','Hungary',1],['آيسلندا','Iceland',1],
    ['الهند','India',0],['إندونيسيا','Indonesia',0],['إيران','Iran',0],['إيرلندا','Ireland',1],['إيطاليا','Italy',1],['جامايكا','Jamaica',0],
    ['اليابان','Japan',1],['كازاخستان','Kazakhstan',0],['كينيا','Kenya',0],['كيريباتي','Kiribati',1],['كوسوفو','Kosovo',0],
    ['قيرغيزستان','Kyrgyzstan',0],['لاوس','Laos',0],['لاتفيا','Latvia',1],['ليسوتو','Lesotho',0],['ليبيريا','Liberia',0],['ليختنشتاين','Liechtenstein',1],
    ['ليتوانيا','Lithuania',1],['لوكسمبورغ','Luxembourg',1],['مدغشقر','Madagascar',0],['مالاوي','Malawi',0],['ماليزيا','Malaysia',1],
    ['جزر المالديف','Maldives',1],['مالي','Mali',0],['مالطا','Malta',1],['جزر مارشال','Marshall Islands',1],['موريشيوس','Mauritius',1],
    ['المكسيك','Mexico',1],['ميكرونيزيا','Micronesia',1],['مولدوفا','Moldova',0],['موناكو','Monaco',1],['منغوليا','Mongolia',0],
    ['الجبل الأسود','Montenegro',0],['موزمبيق','Mozambique',0],['ميانمار','Myanmar',0],['ناميبيا','Namibia',0],['ناورو','Nauru',1],
    ['نيبال','Nepal',0],['هولندا','Netherlands',1],['نيوزيلندا','New Zealand',1],['نيكاراغوا','Nicaragua',1],['النيجر','Niger',0],
    ['نيجيريا','Nigeria',0],['كوريا الشمالية','North Korea',0],['مقدونيا الشمالية','North Macedonia',0],['النرويج','Norway',1],['باكستان','Pakistan',0],
    ['بالاو','Palau',1],['بنما','Panama',1],['بابوا غينيا الجديدة','Papua New Guinea',1],['باراغواي','Paraguay',1],['بيرو','Peru',1],
    ['الفلبين','Philippines',0],['بولندا','Poland',1],['البرتغال','Portugal',1],['رومانيا','Romania',1],['روسيا','Russia',0],['رواندا','Rwanda',0],
    ['سانت كيتس ونيفيس','Saint Kitts and Nevis',1],['سانت لوسيا','Saint Lucia',1],['سانت فينسنت والغرينادين','Saint Vincent and the Grenadines',1],
    ['ساموا','Samoa',1],['سان مارينو','San Marino',1],['ساو تومي وبرينسيبي','Sao Tome and Principe',0],['السنغال','Senegal',0],['صربيا','Serbia',0],
    ['سيشل','Seychelles',1],['سيراليون','Sierra Leone',0],['سنغافورة','Singapore',1],['سلوفاكيا','Slovakia',1],['سلوفينيا','Slovenia',1],
    ['جزر سليمان','Solomon Islands',1],['جنوب أفريقيا','South Africa',0],['كوريا الجنوبية','South Korea',1],['جنوب السودان','South Sudan',0],
    ['إسبانيا','Spain',1],['سريلانكا','Sri Lanka',0],['سورينام','Suriname',0],['السويد','Sweden',1],['سويسرا','Switzerland',1],['تايوان','Taiwan',1],
    ['طاجيكستان','Tajikistan',0],['تنزانيا','Tanzania',0],['تايلاند','Thailand',0],['تيمور الشرقية','Timor-Leste',0],['توغو','Togo',0],
    ['تونغا','Tonga',1],['ترينيداد وتوباغو','Trinidad and Tobago',0],['تركيا','Turkey',0],['تركمانستان','Turkmenistan',0],['توفالو','Tuvalu',1],
    ['أوغندا','Uganda',0],['أوكرانيا','Ukraine',0],['المملكة المتحدة','United Kingdom',1],['الولايات المتحدة','United States',1],
    ['الأوروغواي','Uruguay',1],['أوزبكستان','Uzbekistan',0],['فانواتو','Vanuatu',0],['الفاتيكان','Vatican City',1],['فنزويلا','Venezuela',0],
    ['فيتنام','Vietnam',0],['زامبيا','Zambia',0],['زيمبابوي','Zimbabwe',0]
].map(([ar, en, eta]) => ({ ar, en, eta: !!eta }));

const drCredentials = {
    ar: [
        'عضو المجمع الملكي البريطاني لأطباء العيون (RCOphth), UK',
        'عضو في الأكاديمية الأمريكية لأطباء العيون (AAO)',
        'مؤسس مركز الحموي للأبحاث الطبية الحيوية (Al Hamwi BioMedical)',
        'باحث متخصص في زراعة القرنية واعتلال الشبكية الدقيق',
        'رئيس مجلس إدارة جمعية المدد الطبية الخيرية'
    ],
    en: [
        'Member of the Royal College of Ophthalmologists (RCOphth), UK',
        'Member of the American Academy of Ophthalmology (AAO)',
        'Establisher, Al Hamwi BioMedical Research Centre',
        'Corneal Transplant & Retinopathy Specialist Researcher',
        'Chairman, Al Madad Medical Charity'
    ]
};

const compassItems = [
    { specialtyIdx: 1, centerId: 'moorfields', ar: 'القرنية', en: 'Cornea', hosp: { ar: 'مستشفى مورفيلدز للعيون — وحدة القرنية (Moorfields)', en: 'Moorfields Eye Hospital — Corneal Service (EC1)' }, speed: { ar: '48 – 72 ساعة', en: '48 – 72 Hours' }, scans: { ar: 'الموصى به: تقرير فحص العيون + تصوير طبوغرافيا القرنية (Pentacam / Topography).', en: 'Recommended: Ophthalmic summary + corneal topography scans (Pentacam / Topography).' } },
    { specialtyIdx: 2, centerId: 'moorfields', ar: 'الشبكية', en: 'Retina', hosp: { ar: 'مستشفى مورفيلدز للعيون — جراحة الشبكية (Moorfields)', en: 'Moorfields Eye Hospital — Vitreoretinal Unit (EC1)' }, speed: { ar: '48 ساعة', en: '48 Hours' }, scans: { ar: 'الموصى به: تصوير مقطعي للشبكية (OCT) وفحص قاع العين أو تصوير الأوعية (OCT-A).', en: 'Recommended: Retinal OCT imaging, fundus report, or angiography (OCT-A).' } },
    { specialtyIdx: 3, centerId: 'moorfields-private', ar: 'المياه البيضاء', en: 'Cataract', hosp: { ar: 'مورفيلدز برايف للعيون — هارلي ستريت (Moorfields Private)', en: 'Moorfields Private Eye Hospital — Harley St (W1)' }, speed: { ar: '48 – 72 ساعة', en: '48 – 72 Hours' }, scans: { ar: 'الموصى به: قياس العدسة البيومتري (IOLMaster Biometry) وفحص حدة الإبصار.', en: 'Recommended: Optical biometry (IOLMaster) and visual acuity summary.' } },
    { specialtyIdx: 4, centerId: 'moorfields-private', ar: 'المياه الزرقاء', en: 'Glaucoma', hosp: { ar: 'مورفيلدز برايف — وحدة الجلوكوما وضغط العين', en: 'Moorfields Private — Glaucoma & MIGS Unit (W1)' }, speed: { ar: '48 – 72 ساعة', en: '48 – 72 Hours' }, scans: { ar: 'الموصى به: تخطيط مجال الرؤية (Visual Field) وتصوير العصب البصري (RNFL OCT).', en: 'Recommended: Visual field test and optic nerve scan (RNFL OCT).' } },
    { specialtyIdx: 5, centerId: 'harley-eye', ar: 'الليزر والعدسات', en: 'Refractive', hosp: { ar: 'مجمع هارلي ستريت التخصصي للعيون والليزر (W1)', en: 'Harley Street Ophthalmic & Laser Suites (W1)' }, speed: { ar: '48 – 72 ساعة', en: '48 – 72 Hours' }, scans: { ar: 'الموصى به: فحص سماكة وتضاريس القرنية (Corneal Tomography) وقياس الانكسار.', en: 'Recommended: Corneal tomography / pachymetry and refraction report.' } },
    { specialtyIdx: 6, centerId: 'moorfields-pediatric', ar: 'عيون الأطفال', en: 'Pediatric Eye', hosp: { ar: 'مركز ريتشارد ديسموند لطب عيون الأطفال (Moorfields)', en: "Richard Desmond Children's Eye Centre (EC1)" }, speed: { ar: '3 – 5 أيام', en: '3 – 5 Days' }, scans: { ar: 'الموصى به: تقرير فحص الحول وحركة عضلات العين وفحص الشبكية للأطفال.', en: 'Recommended: Pediatric orthoptic / strabismus report and retinal exam.' } }
];

const wikiImg = file => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, '_'))}?width=960`;

const centers = [
    {
        id: 'moorfields', category: 'cornea-retina', specialtyIdx: 1, postcode: 'EC1',
        turnaround: { ar: 'جدولة خلال 48 – 72 ساعة', en: 'Scheduled in 48 – 72h' },
        district: { ar: 'سيتي رود، لندن EC1', en: 'City Road, London EC1' },
        proximity: { ar: '15 دقيقة من هارلي ستريت', en: '15 mins from Harley St' },
        title: { ar: 'مستشفى مورفيلدز للعيون (المقر الرئيسي)', en: 'Moorfields Eye Hospital (City Road)' },
        desc: { ar: 'أقدم وأعرق مركز عالمي متخصص في طب وجراحة العيون وزراعة القرنية وجراحات الشبكية المعقدة في لندن، ويضم نخبة كبار استشاريي العيون في المملكة المتحدة.', en: "The world's oldest and foremost specialist eye hospital in London, globally renowned for complex corneal transplantation and vitreoretinal surgery." },
        subspecialties: { ar: ['زراعة القرنية الجزئية والكلية', 'جراحة الشبكية والجسم الزجاجي', 'علاج القرنية المخروطية', 'أمراض التهاب العنبية والشبكية'], en: ['Partial & Full Corneal Transplant', 'Vitreoretinal Microsurgery', 'Advanced Keratoconus Care', 'Complex Uveitis & Medical Retina'] },
        imgs: [wikiImg('Finsbury moorfields eye hospital 1.jpg'), wikiImg('Moorfields Eye Hospital, City Road - geograph.org.uk - 4156006.jpg'), wikiImg('Moorfields Eye Hospital , clock - geograph.org.uk - 6628239.jpg')],
        tag: { ar: 'القرنية والشبكية', en: 'Cornea & Retina' }
    },
    {
        id: 'moorfields-private', category: 'cataract-glaucoma', specialtyIdx: 3, postcode: 'W1',
        turnaround: { ar: 'جدولة خلال 48 ساعة', en: 'Scheduled in 48h' },
        district: { ar: 'هارلي ستريت / نيو كافنديش W1', en: 'New Cavendish St / Harley St, W1' },
        proximity: { ar: 'قلب منطقة هارلي ستريت الطبية', en: 'Heart of Harley Street District' },
        title: { ar: 'مورفيلدز برايف للعيون (هارلي ستريت)', en: 'Moorfields Private Eye Hospital' },
        desc: { ar: 'جناح الرعاية الخاصة لكبار استشاريي مورفيلدز في قلب لندن، يقدّم أحدث جراحات المياه البيضاء والعدسات الدقيقة وصمامات المياه الزرقاء (الجلوكوما) بأجنحة خاصة.', en: 'The dedicated private division of Moorfields consultants in central London, offering bespoke cataract lens surgery and micro-invasive glaucoma care.' },
        subspecialties: { ar: ['جراحة المياه البيضاء بالليزر', 'زراعة العدسات متعددة البؤر والتوريك', 'جراحة الجلوكوما المجهرية (MIGS)', 'تجميل الجفون والقنوات الدمعية'], en: ['Laser-Assisted Cataract Surgery', 'Multifocal & Toric IOL Implants', 'Micro-Invasive Glaucoma (MIGS)', 'Oculoplastic & Lacrimal Care'] },
        imgs: [wikiImg('Shoreditch, Moorfields Eye Hospital, City Road, EC1 - geograph.org.uk - 986491.jpg'), 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=960&q=85', 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=960&q=85'],
        tag: { ar: 'المياه البيضاء والزرقاء', en: 'Cataract & Glaucoma' }
    },
    {
        id: 'moorfields-pediatric', category: 'pediatric-eye', specialtyIdx: 6, postcode: 'EC1',
        turnaround: { ar: 'جدولة خلال 3 – 5 أيام', en: 'Scheduled in 3 – 5 Days' },
        district: { ar: 'بجوار مورفيلدز، لندن EC1', en: 'Adjacent to Moorfields, London EC1' },
        proximity: { ar: 'أكبر مركز عيون أطفال في أوروبا', en: "Europe's Largest Children's Eye Hub" },
        title: { ar: 'مركز ريتشارد ديسموند لطب عيون الأطفال', en: "Richard Desmond Children's Eye Centre" },
        desc: { ar: 'المركز المرجعي الأوروبي الأكبر لطب وجراحة عيون الأطفال، متخصص في علاج الحول، المياه البيضاء والزرقاء الخلقية، وأمراض الشبكية الوراثية لدى الأطفال.', en: "Europe's premier pediatric ophthalmology center specializing in complex strabismus, congenital cataract/glaucoma, and inherited childhood retinal conditions." },
        subspecialties: { ar: ['جراحة الحول وتقويم عضلات العين', 'المياه البيضاء والزرقاء الخلقية', 'أمراض الشبكية الوراثية للأطفال', 'علاج الكسل البصري المتقدم'], en: ['Complex Strabismus Surgery', 'Congenital Cataract & Glaucoma', 'Inherited Pediatric Retinal Care', 'Specialist Amblyopia Management'] },
        imgs: [wikiImg('Moorfields Eye Hospital - geograph.org.uk - 3855899.jpg'), wikiImg('Moorfields Eye Hospital - geograph.org.uk - 722872.jpg'), 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=960&q=85'],
        tag: { ar: 'طب عيون الأطفال', en: 'Pediatric Ophthalmology' }
    },
    {
        id: 'harley-eye', category: 'laser-refractive', specialtyIdx: 5, postcode: 'W1',
        turnaround: { ar: 'جدولة خلال 48 – 72 ساعة', en: 'Scheduled in 48 – 72h' },
        district: { ar: 'هارلي ستريت، لندن W1', en: 'Harley Street, London W1' },
        proximity: { ar: '5 دقائق من ريجنتس بارك', en: "5 mins from Regent's Park" },
        title: { ar: 'مجمع هارلي ستريت التخصصي للعيون والليزر', en: 'Harley Street Ophthalmic & Laser Suites' },
        desc: { ar: 'عيادات وأجنحة جراحية متطورة في هارلي ستريت لتصحيح الإبصار بالليزر (SMILE / Femto-LASIK)، زراعة العدسات داخل العين (ICL)، والتشخيص البصري فائق الدقة.', en: 'State-of-the-art ophthalmic diagnostic and laser suites on Harley Street for SMILE, Femto-LASIK, ICL phakic lenses, and high-definition retinal imaging.' },
        subspecialties: { ar: ['تصحيح الإبصار بتقنية SMILE', 'الفيمتو ليزك المخصص للقرنية', 'زراعة العدسات داخل العين (ICL)', 'التصوير البصري ثلاثي الأبعاد'], en: ['SMILE Laser Vision Correction', 'Wavefront-Guided Femto-LASIK', 'Implantable Collamer Lenses (ICL)', '3D Anterior & Retinal Diagnostics'] },
        imgs: [wikiImg('112a Harley Street in Devonshire Street southside.jpg'), wikiImg("London Women's Clinic Harley Street.jpg"), 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=960&q=85'],
        tag: { ar: 'الليزر وتصحيح الإبصار', en: 'Laser & Refractive' }
    }
];

const centerFilters = [
    { id: 'all', icon: 'fa-solid fa-eye', ar: 'جميع مراكز العيون (4)', en: 'All Eye Centers (4)' },
    { id: 'cornea-retina', icon: 'fa-solid fa-layer-group', ar: 'القرنية والشبكية', en: 'Cornea & Retina' },
    { id: 'cataract-glaucoma', icon: 'fa-solid fa-glasses', ar: 'المياه البيضاء والزرقاء', en: 'Cataract & Glaucoma' },
    { id: 'pediatric-eye', icon: 'fa-solid fa-child', ar: 'عيون الأطفال', en: 'Pediatric Eye Care' },
    { id: 'laser-refractive', icon: 'fa-solid fa-wand-magic-sparkles', ar: 'الليزر وتصحيح الإبصار', en: 'Laser & Refractive' }
];

const journeyStages = [
    { num: '01', icon: 'fa-solid fa-stethoscope', ar: { short: 'الفرز', time: 'اليوم الأول', title: 'الفرز الطبي الأولي', desc: 'دراسة تقاريرك وفحوصات العين بإشراف د. مرهف الحموي لتحديد استشاري ومركز العيون البريطاني الأنسب لحالتك.', perk: 'سرّية طبية مطلقة' }, en: { short: 'Triage', time: 'Day 1', title: 'Initial Clinical Triage', desc: 'Thorough review of your medical dossier under Dr. Morhaf Al Hamwi to match you with the ideal UK specialist.', perk: 'Absolute Confidentiality' } },
    { num: '02', icon: 'fa-regular fa-calendar-check', ar: { short: 'المواعيد', time: '48 – 72 ساعة', title: 'خطة العلاج والمواعيد', desc: 'تقرير مبدئي وحجز مباشر لدى كبار الاستشاريين بدون قوائم انتظار، مع استصدار خطاب القبول الرسمي.', perk: 'فواتير مباشرة للمستشفى' }, en: { short: 'Booking', time: '48 – 72 Hours', title: 'Care Plan & Appointments', desc: 'Consultant feedback, priority UK appointments without waitlists, and official hospital acceptance letter.', perk: 'Direct Hospital Billing' } },
    { num: '03', icon: 'fa-solid fa-plane-arrival', ar: { short: 'الاستقبال', time: 'عند الوصول', title: 'الاستقبال والإقامة الملكية', desc: 'استقبال VIP في المطار، سيارة فاخرة بسائق محترف، وإقامة فندقية هادئة مختارة بجوار المستشفى.', perk: 'ضيافة بريطانية VIP' }, en: { short: 'Arrival', time: 'Upon Arrival', title: 'VIP Arrival & Residence', desc: 'Private airport reception, executive chauffeur transfers, and curated 5-star stays beside your hospital.', perk: 'VIP UK Hospitality' } },
    { num: '04', icon: 'fa-solid fa-language', ar: { short: 'المتابعة', time: 'متابعة مستمرة', title: 'المرافقة وما بعد العلاج', desc: 'مترجم ومرافق طبي معتمد في كافة العيادات لضمان دقة التواصل السريري، ومتابعة منتظمة بعد العودة.', perk: 'مترجم طبي معتمد' }, en: { short: 'Care', time: 'Ongoing Care', title: 'Escort & Post-Op Follow-Up', desc: 'Certified medical interpreter at every clinical session and structured follow-up after returning home.', perk: 'Certified Medical Escort' } }
];

const comparisonRows = [
    { ar: { c: 'فرز الملف الطبي', v: 'بإشراف سريري مباشر من د. مرهف الحموي', a: 'تنسيق إداري أو تسويقي بدون طبيب مشرف' }, en: { c: 'Clinical Triage', v: 'Direct UK physician oversight by Dr. Morhaf Al Hamwi', a: 'Non-clinical sales or travel agent routing' } },
    { ar: { c: 'اختيار الاستشاري', v: 'استشاريون مسجّلون في GMC ومستشفيات معتمدة من CQC', a: 'خيارات محدودة مرتبطة بعقود عمولات' }, en: { c: 'Consultant Selection', v: 'GMC-registered senior consultants & CQC hospitals', a: 'Limited options tied to commercial commissions' } },
    { ar: { c: 'الشفافية المالية', v: 'فواتير رسمية مباشرة باسم المريض لحساب المستشفى', a: 'فواتير مجمّعة وهوامش غير واضحة' }, en: { c: 'Financial Clarity', v: 'Official hospital invoices billed directly to patient', a: 'Bundled markups with opaque treatment fees' } },
    { ar: { c: 'المتابعة الطبية', v: 'متابعة سريرية قبل السفر وأثناء الإقامة وبعد العودة', a: 'ينتهي التواصل فور حجز الموعد الأول' }, en: { c: 'Continuity of Care', v: 'Pre-travel, bedside in London, and post-return follow-up', a: 'Support ends once the first appointment is booked' } }
];

const caseStudies = [
    { code: 'CASE 01', icon: 'fa-solid fa-eye', ar: { short: 'زراعة القرنية', tag: 'زراعة قرنية جزئية (DMEK)', metric: '6 أيام', metricSub: 'حتى موعد الجراحة', title: 'تنسيق زراعة قرنية دقيقة في لندن', summary: 'مراجعة فحوصات طبوغرافيا القرنية (Pentacam) قبل السفر بإشراف د. مرهف الحموي، حجز استشارة فورية وجراحة مجدولة خلال أقل من أسبوع في مورفيلدز، مع إقامة مجاورة ومتابعة ما بعد العملية.', steps: ['فرز طبي وتصوير Pentacam', 'حجز استشاري قرنية وجراحة', 'إقامة ومتابعة ما بعد الزراعة'] }, en: { short: 'Cornea', tag: 'Partial Corneal Transplant (DMEK)', metric: '6 Days', metricSub: 'To Surgery Slot', title: 'Precision Corneal Procedure in London', summary: 'Pre-travel Pentacam topography review under Dr. Morhaf Al Hamwi, priority Moorfields corneal surgeon booking within a week, alongside nearby luxury stay and post-op care.', steps: ['Pentacam & clinical triage', 'Priority corneal surgeon slot', 'Curated stay & follow-up'] } },
    { code: 'CASE 02', icon: 'fa-solid fa-bullseye', ar: { short: 'جراحة الشبكية', tag: 'جراحة الشبكية والجسم الزجاجي', metric: '48 ساعة', metricSub: 'للمعاينة العاجلة', title: 'تدخل جراحي عاجل للشبكية في بريطانيا', summary: 'تقييم صور الشبكية المقطعية (OCT) فور استلامها، تأمين موعد عاجل لدى استشاري جراحة شبكية في لندن خلال 48 ساعة، واستقبال خاص في المطار مع مترجم طبي مرافق في العيادة.', steps: ['تقييم فوري لصور OCT', 'موعد عاجل لاستشاري الشبكية', 'استقبال VIP ومترجم عيون'] }, en: { short: 'Retina', tag: 'Vitreoretinal Surgery', metric: '48 Hours', metricSub: 'Urgent Triage', title: 'Urgent Vitreoretinal Intervention in the UK', summary: 'Immediate review of retinal OCT imaging, priority appointment secured with a senior London vitreoretinal surgeon within 48 hours, with VIP airport transfer and ophthalmic escort.', steps: ['Immediate OCT scan review', 'Priority retinal surgeon slot', 'VIP arrival & medical escort'] } },
    { code: 'CASE 03', icon: 'fa-solid fa-child', ar: { short: 'عيون الأطفال', tag: 'طب عيون الأطفال والحول', metric: '5 أيام', metricSub: 'للتنسيق الشامل', title: 'رحلة علاجية متكاملة لطفل في مركز عيون تخصصي', summary: 'تأمين موعد لدى استشاري عيون أطفال في مركز ريتشارد ديسموند بلندن، استقبال عائلي خاص في المطار، شقة فندقية مجهزة قريبة من المركز، ومترجم طبي مرافق في جميع الفحوصات.', steps: ['موعد استشاري عيون أطفال', 'استقبال وشقة عائلية مجاورة', 'مترجم طبي في كل فحص'] }, en: { short: 'Pediatric Eye', tag: 'Pediatric Ophthalmology & Strabismus', metric: '5 Days', metricSub: 'End-to-End Setup', title: 'Complete Family Pediatric Eye Care Journey', summary: 'Specialist pediatric ophthalmologist slot secured at Richard Desmond Centre in London, private family airport transfer, serviced residence nearby, and medical interpreter throughout.', steps: ['Pediatric eye specialist slot', 'Family VIP arrival & stay', 'Certified medical escort'] } }
];

const faqs = [
    { cat: { ar: 'التنسيق', en: 'Process' }, q: { ar: 'كيف تبدأ عملية تنسيق علاج العيون مع فيلورا في بريطانيا؟', en: 'How does eye care coordination with VELLORA in the UK begin?' }, a: { ar: 'تبدأ بإرسال بياناتكم وتقارير وفحوصات العين المبدئية (مثل OCT أو Pentacam)، حيث يشرف د. مرهف الحموي على الفرز السريري الدقيق لتحديد استشاري ومركز العيون البريطاني الأنسب لحالتكم.', en: 'It starts by sharing your details and initial eye reports (such as OCT or Pentacam scans). Dr. Morhaf Al Hamwi conducts clinical triage to match your case with the optimal UK eye hospital and surgeon.' } },
    { cat: { ar: 'الضيافة', en: 'Hospitality' }, q: { ar: 'هل تساعد منصة فيلورا في ترتيبات السفر والإقامة بجوار مستشفيات العيون؟', en: 'Does VELLORA organize travel and stays near London eye hospitals?' }, a: { ar: 'نعم بالكامل، نوفر استقبالاً خاصاً في مطارات بريطانيا، سيارات فاخرة مع سائق، وإقامة فندقية أو شقق مفروشة مريحة بالقرب من مستشفى مورفيلدز أو عيادات هارلي ستريت.', en: 'Completely. We arrange private UK airport reception, luxury chauffeur transfers, and comfortable hotels or serviced residences near Moorfields Eye Hospital or Harley Street.' } },
    { cat: { ar: 'التخصصات الدقيقة', en: 'Subspecialties' }, q: { ar: 'ما هي تخصصات العيون الدقيقة التي تشملها خدماتكم في بريطانيا؟', en: 'Which ophthalmic subspecialties do you cover in the UK?' }, a: { ar: 'نختص حصرياً بطب وجراحة العيون الدقيقة، وتشمل: زراعة القرنية وعلاج القرنية المخروطية، جراحات الشبكية والجسم الزجاجي، المياه البيضاء (الساد) والزرقاء (الجلوكوما)، تصحيح الإبصار بالليزر، وتجميل الجفون وطب عيون الأطفال.', en: 'We specialize exclusively in ophthalmology and eye surgery, including corneal transplantation & keratoconus, vitreoretinal surgery, cataract & glaucoma care, laser vision correction, oculoplastics, and pediatric ophthalmology.' } },
    { cat: { ar: 'الترجمة', en: 'Escort' }, q: { ar: 'هل تتوفر خدمة الترجمة الطبية المعتمدة خلال فحوصات وجراحات العيون؟', en: 'Is certified medical translation available during eye clinic visits?' }, a: { ar: 'بالتأكيد. يتواجد مرافق ومترجم طبي متخصص في كافة الفحوصات التشخيصية واللقاءات مع استشاري العيون لضمان الفهم الدقيق لخطة العلاج وتعليمات ما بعد العملية.', en: 'Yes. A dedicated certified medical interpreter accompanies you during diagnostic tests and consultations with your eye surgeon to ensure complete clarity on treatment and post-op care.' } },
    { cat: { ar: 'التأشيرة', en: 'UK Visa' }, q: { ar: 'ماذا لو لم تكن لدي تأشيرة بريطانية سارية حالياً؟', en: 'What if I do not currently hold a UK visa?' }, a: { ar: 'نتولّى إرشادكم في الإجراءات الرسمية واستصدار خطاب القبول الطبي الرسمي من مستشفى العيون البريطاني المعالج لدعم ملف التأشيرة الطبية أو تصريح UK ETA.', en: 'We guide you through the official pathway and coordinate your Hospital Medical Acceptance Letter from the treating UK eye center to support your UK Medical Visitor Visa or UK ETA.' } }
];

const formCatalog = {
    specialties: {
        ar: ['زراعة وأمراض القرنية والقرنية المخروطية', 'أمراض وجراحة الشبكية والجسم الزجاجي', 'المياه البيضاء (الساد) وزراعة العدسات', 'المياه الزرقاء (الجلوكوما) وضغط العين', 'تصحيح الإبصار والليزر (SMILE / Femto-LASIK / ICL)', 'طب عيون الأطفال والحول والعيون الخلقية', 'تجميل الجفون والقنوات الدمعية (Oculoplastics)', 'فحص العيون الشامل / استشارة عيون عامة'],
        en: ['Cornea Transplantation & Keratoconus', 'Retina & Vitreoretinal Surgery', 'Cataract Surgery & Premium Intraocular Lenses', 'Glaucoma & Micro-Invasive Eye Pressure Care', 'Laser Vision Correction (SMILE / Femto-LASIK / ICL)', 'Pediatric Ophthalmology & Strabismus', 'Oculoplastic & Lacrimal Surgery', 'Comprehensive Ophthalmic Evaluation / General Eye Inquiry']
    },
    timelines: {
        ar: ['عاجل جداً (خلال 7 أيام)', 'خلال أسبوعين إلى 3 أسابيع', 'خلال الشهر القادم', 'تخطيط واستفسار عام'],
        en: ['Urgent (Within 7 Days)', 'Within 2–3 Weeks', 'Within Next Month', 'Planning Ahead / General Inquiry']
    },
    consultModes: {
        ar: [{ id: 'in_person', icon: 'fa-hospital', label: 'حجز موعد حضوري في بريطانيا' }, { id: 'teleconsult', icon: 'fa-video', label: 'استشارة مرئية قبل السفر' }],
        en: [{ id: 'in_person', icon: 'fa-hospital', label: 'In-Person UK Appointment' }, { id: 'teleconsult', icon: 'fa-video', label: 'Pre-Travel Video Consultation' }]
    },
    visas: {
        ar: [{ id: 'has_visa', label: 'تأشيرة بريطانية سارية' }, { id: 'no_visa', label: 'أحتاج تأشيرة طبية' }, { id: 'eta_exempt', label: 'مؤهل لـ UK ETA / معفى' }],
        en: [{ id: 'has_visa', label: 'Valid UK Visa' }, { id: 'no_visa', label: 'Require Medical Visa' }, { id: 'eta_exempt', label: 'UK ETA / Exempt' }]
    },
    companions: [
        { id: 'patient_only', ar: 'المريض فقط', en: 'Patient Only' },
        { id: 'patient_1', ar: 'مع مرافق', en: '+1 Companion' },
        { id: 'family_suite', ar: 'عائلة', en: 'Family' }
    ],
    services: [
        { id: 'airport', icon: 'fa-solid fa-plane-arrival', ar: 'استقبال المطار VIP', en: 'Airport VIP Meet' },
        { id: 'chauffeur', icon: 'fa-solid fa-car', ar: 'سيارة خاصة بسائق', en: 'Private Chauffeur' },
        { id: 'interpreter', icon: 'fa-solid fa-language', ar: 'مترجم طبي معتمد', en: 'Medical Interpreter' },
        { id: 'stay', icon: 'fa-solid fa-hotel', ar: 'ترتيب الإقامة الفندقية', en: 'Hotel / Suite Stay' }
    ],
    docs: [
        { id: 'report', ar: 'تقرير طبي حديث لطبيب العيون', en: 'Recent Ophthalmologist Report' },
        { id: 'scans', ar: 'فحص القرنية أو الشبكية (OCT / Pentacam)', en: 'Corneal / Retinal Scans (OCT / Pentacam)' },
        { id: 'passport', ar: 'صورة جواز السفر', en: 'Passport Copy' },
        { id: 'labs', ar: 'قياس النظر أو مجال الرؤية', en: 'Refraction / Visual Field Test' }
    ]
};

const dict = {
    ar: {
        pageTitle: 'VELLORA | فيلورا — UK Ophthalmic Concierge (UK)',
        hdrBook: 'ابدأ التنسيق', hdrWa: 'واتساب', langBtn: 'English', waDirect: 'واتساب مباشر',
        navAbout: 'الإشراف الطبي', navCenters: 'مراكز العيون في بريطانيا', navJourney: 'رحلة المريض', navStudio: 'مكتب التنسيق الذكي', navFaq: 'الأسئلة الشائعة',
        heroKicker: 'بريطانيا • تنسيق طبي متخصص بطب وجراحة العيون',
        heroTitle: 'رعاية عيون استثنائية في بريطانيا،<br><span class="text-gold">بإشراف جراحي يبدأ قبل سفرك ويمتد حتى تمام التعافي</span>',
        heroDesc: 'تتولّى <strong class="text-main font-semibold">VELLORA</strong> ترتيب رحلتك العلاجية لطب وجراحة العيون بالكامل في أعرق مستشفيات العيون البريطانية: من فرز فحوصات القرنية والشبكية وحجز موعدك لدى كبار جراحي العيون، إلى الاستقبال والإقامة والمرافقة الطبية بسرّية تامة.',
        heroBtn1: 'ابدأ تنسيق رحلتك العلاجية', heroBtn2: 'استكشف مراكز العيون في بريطانيا',
        stat1: 'سرّية تامة لملفك وتقاريرك', stat2: 'إشراف طبي بريطاني مباشر', stat3: 'ردّ خلال 30 دقيقة 24/7',
        compassTitle: 'بوصلة التخصصات الدقيقة لطب وجراحة العيون في بريطانيا', compassApply: 'اعتماد تخصص العين في نموذج الاستشارة',
        drName: 'د. مرهف الحموي', drTitle: 'Founder & Medical Director',
        drCrest1: 'المجمع الملكي البريطاني', drCrest2: 'الأكاديمية الأمريكية', drCrest3: 'مركز الحموي للأبحاث',
        drQuoteAuthor: '— د. مرهف الحموي، المؤسس والمدير الطبي', drCtaNote: 'مراجعة سريرية سرّية لملفك قبل السفر', drCtaBtn: 'اعرض ملفك للفرز الطبي',
        aboutTitle: 'إشراف طبي بريطاني مباشر بقيادة <span class="text-gold">الدكتور مرهف الحموي</span>',
        aboutBio: 'تأسست منصة <strong class="text-main font-semibold">VELLORA</strong> لتكون الجسر الطبي المتخصص بين مرضى العيون وكبار استشاريي وجراحي العيون في بريطانيا. يمتلك الدكتور مرهف الحموي مسيرة سريرية وبحثية في كبرى المؤسسات البريطانية والأكاديمية العالمية لطب العيون، ليضمن فرز كل حالة بدقة وتوجيهها إلى الجراح والمستشفى الأنسب دون وسطاء.',
        drQuote: '«الثقة الطبية لا تُبنى بالوعود، بل بدقة التشخيص، واختيار الجراح الصحيح، ووضوح كل خطوة قبل أن يغادر المريض وطنه.»',
        diffTitle: 'الفارق بين الإشراف الطبي في VELLORA والمكاتب التقليدية',
        diffColCriteria: 'المعيار', diffColVellora: 'الإشراف الطبي في VELLORA', diffColAgency: 'المكاتب التقليدية',
        centersTitle: 'أرقى مستشفيات ومراكز طب وجراحة العيون في بريطانيا', centersSub: 'شبكة متخصصة تضم أعرق مؤسسات ومراكز العيون في لندن، مع تنسيق مباشر لمواعيد كبار جراحي القرنية والشبكية والليزر بدون قوائم انتظار.',
        centersStat1: '4 مراكز عيون مرجعية', centersStat2: 'رقابة CQC البريطانية', centersStat3: 'جدولة خلال 48–72 ساعة',
        journeyTitle: 'أربع مراحل واضحة من التقييم الأولي حتى عودتك سالماً',
        b1: 'استشاريون معتمدون', b2: 'رقابة بريطانية', b3: 'فواتير مباشرة',
        studioTitle: 'جهّز ملفك العلاجي في صفحة واحدة واضحة', studioSub: 'جميع الحقول أمامك مباشرة دون تنقّل بين بطاقات؛ كل اختيار يُضاف تلقائياً إلى بطاقة ملفك ورسالة واتساب الجاهزة للإرسال.',
        sec1: 'البيانات الأساسية والتخصص', sec2: 'التأشيرة وتفاصيل الرحلة والضيافة', sec3: 'المستندات والملاحظات والتأكيد',
        lName: 'الاسم الكامل *', lNat: 'الجنسية / بلد الإقامة *', lSpec: 'التخصص الدقيق في طب العيون *', lTime: 'الإطار الزمني للسفر *', lMode: 'نوع الاستشارة المطلوبة', lVisa: 'حالة التأشيرة البريطانية *',
        lComp: 'المسافرون والمرافقون', lServ: 'خدمات الكونسيرج والضيافة المطلوبة (اختياري)', lDocs: 'المستندات المتوفرة لديك حالياً (اختياري)', lNotes: 'تفاصيل الحالة الطبية أو ملاحظات إضافية (اختياري)',
        pName: 'مثال: عبد الله أحمد', pNat: 'ابحث أو اختر الجنسية...', pSpec: 'اختر تخصص العيون الدقيق...', pTime: 'اختر الإطار الزمني...', pNotes: 'اكتب هنا تفاصيل حالة العين أو الفحوصات المتوفرة لمساعدة الطبيب في الفرز الأولي...',
        consent: 'أوافق على <a href="privacy.html?lang=ar" target="_blank" rel="noopener" class="font-bold text-main underline decoration-[#C49A52] underline-offset-4">سياسة الخصوصية</a> وأفهم أن بياناتي ومعلوماتي الطبية ستُرسل إلى فريق VELLORA عبر واتساب لأجل التنسيق الطبي. <span class="text-rose-500">*</span>',
        disclaimer: 'تنويه طبي: الفرز الأولي يهدف لاختيار استشاري ومركز العيون الأنسب في بريطانيا ولا يُعدّ تشخيصاً طبياً بديلاً عن الفحص السريري؛ في الحالات الطارئة للعين يرجى التواصل فوراً مع طوارئ العيون المحلية.',
        dossierTitle: 'بطاقة ملفك العلاجي', togglePreview: 'معاينة نص رسالة واتساب قبل الإرسال', copyWa: 'نسخ النص', sendWa: 'إرسال الملف عبر الواتساب الآن', sendStep3: 'إرسال الملف عبر واتساب الآن',
        casesTitle: 'نماذج واقعية لكيفية إدارة الحالات المعقّدة', casesSub: 'ملخصات مجهولة الهوية توضّح سرعة التنسيق ودقة الجدولة في بريطانيا مع الحفاظ الكامل على سرّية المرضى.', casesSeal: 'ملفات مجهولة الهوية • سرّية طبية 100%',
        faqTitle: 'الأسئلة الأكثر تكراراً حول علاج وجراحة العيون في بريطانيا', faqSub: 'إجابات واضحة ومباشرة حول آلية الفرز الطبي، التأشيرة، والترتيبات اللوجستية.', faqHelpTitle: 'لديك استفسار خاص بحالتك؟', faqHelpDesc: 'تواصل مباشرة مع فريق التنسيق الطبي عبر واتساب للحصول على إجابة فورية وسرّية.', faqHelpBtn: 'تحدث مع المنسّق الطبي',
        footerAboutTitle: 'عن فيلورا', footerBio: 'خدمات تنسيق طبي متخصصة لعلاج وجراحة العيون في بريطانيا، واستشارات كبار جراحي العيون البريطانيين، برعاية احترافية وسرّية تامة.',
        footerAboutLink: 'الإشراف الطبي و د.مرهف', footerLinks: 'روابط سريعة', footerContact: 'التواصل المباشر', footerLoc: 'المملكة المتحدة • خدمة 24/7', footerPartners: 'الشراكات المؤسسية',
        footerCopy: '© 2026 VELLORA UK Ophthalmic Concierge. جميع الحقوق محفوظة.', footerPriv: 'سياسة الخصوصية والسرية الطبية', footerTerms: 'الشروط والأحكام',
        toastAdded: 'تم إرفاق اختياراتك في نموذج التنسيق الطبي', toastCopied: 'تم نسخ نص رسالة واتساب إلى الحافظة',
        err: { 'patient-name': 'يرجى كتابة الاسم الكامل', 'nationality-search': 'يرجى اختيار الجنسية أو بلد الإقامة', 'patient-specialty': 'يرجى اختيار التخصص الطبي', 'patient-timeline': 'يرجى اختيار الإطار الزمني', 'visa-options-group': 'يرجى اختيار حالة التأشيرة البريطانية', 'consent-box': 'يلزم الموافقة على سياسة الخصوصية للمتابعة' }
    },
    en: {
        pageTitle: 'VELLORA | UK Ophthalmic Concierge (UK)',
        hdrBook: 'Book Now', hdrWa: 'WhatsApp', langBtn: 'عربي', waDirect: 'Direct WhatsApp',
        navAbout: 'Medical Oversight', navCenters: 'UK Eye Centers', navJourney: 'Patient Journey', navStudio: 'Concierge Studio', navFaq: 'FAQ',
        heroKicker: 'United Kingdom • Specialist Ophthalmology Concierge',
        heroTitle: 'Exceptional Eye Care in the UK,<br><span class="text-gold">Surgical Oversight From First Review to Full Recovery</span>',
        heroDesc: '<strong class="text-main font-semibold">VELLORA</strong> orchestrates your entire ophthalmology and eye surgery journey across Britain\'s premier eye institutions: from corneal and retinal scan triage and priority senior ophthalmic surgeon slots to private arrival, luxury accommodation, and dedicated medical escort.',
        heroBtn1: 'Start Your Care Journey', heroBtn2: 'Explore UK Eye Centers',
        stat1: 'Strictly confidential medical dossier', stat2: 'Direct UK clinical oversight', stat3: 'Reply within 30 minutes, 24/7',
        compassTitle: 'UK Ophthalmology Subspecialty Compass', compassApply: 'Apply Eye Subspecialty to Form',
        drName: 'Dr. Morhaf Al Hamwi', drTitle: 'Founder & Medical Director',
        drCrest1: 'Royal College (UK)', drCrest2: 'American Academy', drCrest3: 'Al Hamwi BioMedical',
        drQuoteAuthor: '— Dr. Morhaf Al Hamwi, Founder & Medical Director', drCtaNote: 'Confidential clinical review before you travel', drCtaBtn: 'Submit File for Clinical Triage',
        aboutTitle: 'Direct UK Clinical Governance Led by <span class="text-gold">Dr. Morhaf Al Hamwi</span>',
        aboutBio: '<strong class="text-main font-semibold">VELLORA</strong> was established as a dedicated clinical bridge between eye care patients and Britain\'s senior ophthalmic surgeons. Dr. Morhaf Al Hamwi brings an exemplary clinical and research career across UK ophthalmic institutions, ensuring every eye case is triaged with scientific precision and matched to the optimal surgeon.',
        drQuote: '“Medical trust is never built on promises, but on diagnostic precision, selecting the right surgeon, and clarity at every step before leaving home.”',
        diffTitle: 'Clinical UK Oversight vs. Traditional Travel Agencies',
        diffColCriteria: 'Standard', diffColVellora: 'VELLORA • Direct UK Clinical Oversight', diffColAgency: 'Traditional Agencies',
        centersTitle: "Britain's Premier Eye Hospitals & Ophthalmic Centers", centersSub: "A dedicated network of London's foremost ophthalmic institutions with priority consultant scheduling and zero waitlists.",
        centersStat1: '4 Flagship Eye Centers', centersStat2: 'CQC UK Regulated', centersStat3: '48–72h Scheduling',
        journeyTitle: 'Four Clear Stages From First Review to Safe Return',
        b1: 'GMC Consultants', b2: 'CQC Hospitals', b3: 'Direct Billing',
        studioTitle: 'Complete Your Medical Dossier in One Clear View', studioSub: 'All fields are visible at once with zero hidden tabs; every choice updates your live dossier card and WhatsApp message automatically.',
        sec1: 'Patient Details & Specialty', sec2: 'UK Visa, Travel & VIP Concierge', sec3: 'Documents, Notes & Confirmation',
        lName: 'Full Name *', lNat: 'Nationality / Residence *', lSpec: 'Ophthalmic Subspecialty *', lTime: 'Expected Timeline *', lMode: 'Consultation Format', lVisa: 'UK Visa Status *',
        lComp: 'Travelers & Companions', lServ: 'VIP Concierge Services (Optional)', lDocs: 'Documents Currently Ready (Optional)', lNotes: 'Case Details or Additional Notes (Optional)',
        pName: 'e.g. Abdullah Ahmad', pNat: 'Search or select nationality...', pSpec: 'Select an eye subspecialty...', pTime: 'Select a timeline...', pNotes: 'Share brief eye condition notes or scan details to assist initial ophthalmic triage...',
        consent: 'I agree to the <a href="privacy.html?lang=en" target="_blank" rel="noopener" class="font-bold text-main underline decoration-[#C49A52] underline-offset-4">Privacy Policy</a> and understand my details will be sent to VELLORA via WhatsApp for medical coordination. <span class="text-rose-500">*</span>',
        disclaimer: 'Medical Notice: Initial triage matches your file with the optimal UK ophthalmic consultant and eye center and does not replace clinical diagnosis; in an eye emergency, contact local emergency eye services immediately.',
        dossierTitle: 'Your Live Medical Dossier', togglePreview: 'Preview WhatsApp Message Before Sending', copyWa: 'Copy Text', sendWa: 'Send Dossier via WhatsApp Now', sendStep3: 'Send Dossier via WhatsApp Now',
        casesTitle: 'How We Coordinate Complex Cases in Practice', casesSub: 'Anonymized summaries illustrating our speed and scheduling precision in the UK while upholding strict patient confidentiality.', casesSeal: 'Anonymized Dossiers • 100% Confidentiality',
        faqTitle: 'Common Questions About Eye Care in the UK', faqSub: 'Clear, transparent answers regarding clinical triage, UK medical visas, and concierge logistics.', faqHelpTitle: 'Have a specific question about your case?', faqHelpDesc: 'Message our medical coordination team directly on WhatsApp for a prompt, confidential reply.', faqHelpBtn: 'Chat with a Medical Coordinator',
        footerAboutTitle: 'About VELLORA', footerBio: 'Specialized UK ophthalmology concierge and senior eye surgeon coordination in Britain with complete discretion.',
        footerAboutLink: 'Medical Oversight', footerLinks: 'Quick Links', footerContact: 'Direct Contact', footerLoc: 'United Kingdom • 24/7 Service', footerPartners: 'Institutional Partnerships',
        footerCopy: '© 2026 VELLORA UK Ophthalmic Concierge. All rights reserved.', footerPriv: 'Privacy & Confidentiality Policy', footerTerms: 'Terms & Conditions',
        toastAdded: 'Your selections have been attached to the consultation form', toastCopied: 'WhatsApp message copied to clipboard',
        err: { 'patient-name': 'Please enter your full name', 'nationality-search': 'Please select your nationality', 'patient-specialty': 'Please select a medical specialty', 'patient-timeline': 'Please select a timeline', 'visa-options-group': 'Please select your UK visa status', 'consent-box': 'Please accept the Privacy Policy to continue' }
    }
};

// Hero Compass
function renderHeroCompass(lang) {
    const box = $('hero-specialty-pills');
    if (!box) return;
    box.innerHTML = '';
    compassItems.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `compass-pill px-4 py-2 text-xs text-center ${idx === state.compassIdx ? 'is-active' : ''}`;
        btn.textContent = item[lang];
        btn.onclick = () => { state.compassIdx = idx; renderHeroCompass(lang); };
        box.appendChild(btn);
    });
    const cur = compassItems[state.compassIdx] || compassItems[0];
    setText('compass-hosp-name', cur.hosp[lang]);
    setText('compass-speed', cur.speed[lang]);
    setText('compass-scans', cur.scans[lang]);
}

function applyCompassToStudio() {
    const cur = compassItems[state.compassIdx] || compassItems[0];
    inquireCenter(null, cur.centerId);
    const sel = $('patient-specialty');
    if (cur?.specialtyIdx && sel?.options[cur.specialtyIdx]) {
        sel.selectedIndex = cur.specialtyIdx;
        updateWhatsAppPreview();
    }
}

// UK Eye Centers
const getFilteredCenters = () => state.centerFilter === 'all' ? centers : centers.filter(c => c.category === state.centerFilter);

function stepActiveCenter(delta) {
    const list = getFilteredCenters();
    if (list.length < 2) return;
    const idx = Math.max(0, list.findIndex(c => c.id === state.hospitalId));
    state.hospitalId = list[(idx + delta + list.length) % list.length].id;
    renderCentersExplorer(state.lang);
}

function renderCenterFilters(lang) {
    const bar = $('centers-filter-bar');
    if (!bar) return;
    bar.innerHTML = '';
    centerFilters.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(state.centerFilter === cat.id));
        btn.className = `center-filter-pill ${state.centerFilter === cat.id ? 'is-active' : ''}`;
        btn.innerHTML = `<i class="${cat.icon}"></i><span>${cat[lang]}</span>`;
        btn.onclick = () => {
            state.centerFilter = cat.id;
            const list = getFilteredCenters();
            if (list.length && !list.some(c => c.id === state.hospitalId)) state.hospitalId = list[0].id;
            renderCenterFilters(lang);
            renderCentersExplorer(lang);
        };
        bar.appendChild(btn);
    });
}

function renderCentersExplorer(lang) {
    const detail = $('centers-detail-stage');
    if (!detail) return;
    centerSliderCleanup?.();
    centerSliderCleanup = null;

    const list = getFilteredCenters();
    if (list.length && !list.some(c => c.id === state.hospitalId)) state.hospitalId = list[0].id;
    const activeIdx = Math.max(0, list.findIndex(c => c.id === state.hospitalId));
    const rtl = lang === 'ar';

    const dock = $('centers-mobile-dock');
    if (dock) {
        dock.innerHTML = '';
        let activeEl = null;
        list.forEach((c, i) => {
            const sel = c.id === state.hospitalId;
            const fb = `https://placehold.co/320x180/081B2E/D4AF37?text=${encodeURIComponent(c.postcode)}`;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `centers-mobile-dock-card ${sel ? 'is-active' : ''}`;
            btn.innerHTML = `
                <div class="relative h-20 w-full bg-[#061321] overflow-hidden">
                    <img src="${c.imgs[0]}" alt="${c.title[lang]}" class="w-full h-full object-contain p-1" loading="lazy" onerror="this.onerror=null;this.src='${fb}';">
                    <span class="absolute top-1.5 ltr:left-1.5 rtl:right-1.5 font-en text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-[#061321]/90 text-[#D4AF37] border border-[#D4AF37]/40">${c.postcode}</span>
                    <span class="absolute bottom-1 ltr:right-1.5 rtl:left-1.5 font-serif-en text-xs font-bold text-[#FBF7EB]/90">0${i + 1}</span>
                </div>
                <div class="p-2 space-y-0.5">
                    <div class="text-[11px] font-bold text-main truncate">${c.title[lang]}</div>
                    <div class="text-[10px] text-gold truncate">${c.tag[lang]}</div>
                </div>`;
            btn.onclick = () => { state.hospitalId = c.id; renderCentersExplorer(lang); };
            dock.appendChild(btn);
            if (sel) activeEl = btn;
        });
        if (activeEl && dock.scrollWidth > dock.clientWidth) {
            dock.scrollTo({ left: activeEl.offsetLeft - (dock.clientWidth - activeEl.offsetWidth) / 2, behavior: 'smooth' });
        }
    }

    const master = $('centers-master-list');
    if (master) {
        master.innerHTML = '';
        list.forEach((c, i) => {
            const sel = c.id === state.hospitalId;
            const fb = `https://placehold.co/160x120/081B2E/D4AF37?text=${encodeURIComponent(c.postcode)}`;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `centers-desktop-card ${sel ? 'is-active' : ''}`;
            btn.innerHTML = `
                <div class="relative w-16 h-14 rounded-md overflow-hidden bg-[#061321] shrink-0 border border-gold-line">
                    <img src="${c.imgs[0]}" alt="${c.title[lang]}" class="w-full h-full object-contain p-0.5" loading="lazy" onerror="this.onerror=null;this.src='${fb}';">
                    <span class="absolute bottom-0.5 inset-x-0.5 text-center font-en text-[8px] font-bold bg-[#061321]/90 text-[#D4AF37] rounded-xs">${c.postcode}</span>
                </div>
                <div class="min-w-0 flex-1 space-y-0.5">
                    <div class="flex items-center gap-2">
                        <span class="font-serif-en text-sm font-bold text-gold">0${i + 1}</span>
                        <h3 class="text-xs xl:text-sm font-bold text-main truncate">${c.title[lang]}</h3>
                    </div>
                    <div class="text-[11px] text-muted truncate">${c.tag[lang]} • ${c.turnaround[lang]}</div>
                </div>
                <i class="fa-solid ${rtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-[10px] shrink-0 ${sel ? 'text-gold' : 'text-muted opacity-35'}"></i>`;
            btn.onclick = () => { state.hospitalId = c.id; renderCentersExplorer(lang); };
            master.appendChild(btn);
        });
    }

    const cur = list[activeIdx] || centers[0];
    const many = cur.imgs.length > 1;
    const fb = `https://placehold.co/960x640/081B2E/D4AF37?text=${encodeURIComponent(cur.title.en)}`;
    const slides = cur.imgs.map((src, i) => `<img src="${src}" alt="${cur.title[lang]} (${i + 1})" class="hc-slide${i ? '' : ' is-active'}" decoding="async" onerror="this.onerror=null;this.src='${fb}';">`).join('');
    const navs = many ? `
        <span class="hc-photo-counter ltr:left-3.5 rtl:right-3.5"><i class="fa-regular fa-images text-[10px]"></i><span class="hc-counter-val">${rtl ? 'صورة ' : 'Photo '}1 / ${cur.imgs.length}</span></span>
        <button type="button" class="hc-nav hc-nav-left" data-dir="${rtl ? 1 : -1}" aria-label="${rtl ? 'الصورة السابقة' : 'Previous Photo'}"><i class="fa-solid fa-chevron-left text-xs"></i></button>
        <button type="button" class="hc-nav hc-nav-right" data-dir="${rtl ? -1 : 1}" aria-label="${rtl ? 'الصورة التالية' : 'Next Photo'}"><i class="fa-solid fa-chevron-right text-xs"></i></button>` : '';
    const thumbs = many ? `<div class="hc-thumb-strip" role="group" aria-label="${rtl ? 'صور المركز' : 'Center Photos'}">${cur.imgs.map((src, i) => `
        <button type="button" class="hc-thumb-btn${i ? '' : ' is-active'}" data-slide-idx="${i}" aria-label="${rtl ? 'عرض الصورة ' : 'View photo '}${i + 1}">
            <img src="${src}" alt="${cur.title[lang]} ${i + 1}" loading="lazy" onerror="this.onerror=null;this.src='${fb}';">
            <span class="hc-thumb-badge font-en">0${i + 1}</span>
        </button>`).join('')}</div>` : '';
    const switcher = list.length > 1 ? `
        <div class="flex items-center gap-1.5">
            <span class="hidden sm:inline text-[11px] text-muted me-1">${rtl ? 'تبديل المركز:' : 'Switch center:'}</span>
            <button type="button" onclick="stepActiveCenter(-1)" aria-label="Previous Center" class="w-8 h-8 rounded-full border border-gold-line bg-subtle text-main hover:text-gold flex items-center justify-center transition cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-right' : 'fa-chevron-left'} text-[11px]"></i></button>
            <button type="button" onclick="stepActiveCenter(1)" aria-label="Next Center" class="w-8 h-8 rounded-full border border-gold-line bg-subtle text-main hover:text-gold flex items-center justify-center transition cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-[11px]"></i></button>
        </div>` : '';

    detail.innerHTML = `
        <div class="arch-frame">
            <span class="arch-corner arch-corner-tl" aria-hidden="true"></span>
            <span class="arch-corner arch-corner-tr" aria-hidden="true"></span>
            <span class="arch-corner arch-corner-bl" aria-hidden="true"></span>
            <span class="arch-corner arch-corner-br" aria-hidden="true"></span>
            <div class="relative z-10 px-4 sm:px-6 py-3 bg-surface border-b border-hairline flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex flex-wrap items-center gap-2 text-xs min-w-0">
                    <span class="font-en font-bold text-gold px-2.5 py-0.5 rounded-full bg-subtle border border-gold-line">${String(activeIdx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}</span>
                    <span class="font-bold text-gold">${cur.tag[lang]}</span>
                    <span class="text-muted">•</span>
                    <span class="text-secondary inline-flex items-center gap-1 truncate"><i class="fa-solid fa-location-dot text-gold text-[10px]"></i><span>${cur.district[lang]}</span></span>
                </div>
                ${switcher}
            </div>
            <div class="hc-stage-slider">${slides}${navs}</div>
            ${thumbs}
            <div class="relative z-10 p-5 sm:p-7 space-y-5">
                <div class="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-hairline">
                    <h3 class="font-display text-2xl sm:text-3xl text-main">${cur.title[lang]}</h3>
                    <div class="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
                        <span class="text-gold font-bold"><i class="fa-regular fa-clock me-1"></i>${cur.turnaround[lang]}</span>
                        <span class="text-muted">• ${cur.proximity[lang]}</span>
                    </div>
                </div>
                <p class="text-xs sm:text-sm text-secondary leading-relaxed">${cur.desc[lang]}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    ${cur.subspecialties[lang].map(s => `<div class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-md bg-subtle border border-hairline text-xs font-medium text-main"><i class="fa-solid fa-check text-gold text-[10px] shrink-0"></i><span>${s}</span></div>`).join('')}
                </div>
                <div class="pt-3 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span class="text-[11px] text-muted inline-flex items-center gap-1.5"><i class="fa-solid fa-shield-halved text-gold"></i><span>${rtl ? 'مركز عيون بريطاني معتمد وخاضع لرقابة CQC' : 'CQC-Regulated UK Ophthalmic Center'}</span></span>
                    <button type="button" onclick="inquireCenter(event,'${cur.id}')" class="btn-editorial px-6 py-3 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2">
                        <i class="fa-regular fa-calendar-check"></i><span>${rtl ? 'طلب موعد في هذا المركز' : 'Request Appointment Here'}</span>
                    </button>
                </div>
            </div>
        </div>`;

    if (many) centerSliderCleanup = initCenterSlider(detail.querySelector('.arch-frame'), lang);
}

function initCenterSlider(root, lang) {
    const stage = root.querySelector('.hc-stage-slider');
    const slides = [...stage.querySelectorAll('.hc-slide')];
    const thumbs = [...root.querySelectorAll('.hc-thumb-btn')];
    const counter = stage.querySelector('.hc-counter-val');
    let cur = 0, timer, startX = 0;

    const show = i => {
        cur = i;
        slides.forEach((el, k) => el.classList.toggle('is-active', k === i));
        thumbs.forEach((t, k) => t.classList.toggle('is-active', k === i));
        if (counter) counter.textContent = `${lang === 'ar' ? 'صورة ' : 'Photo '}${i + 1} / ${slides.length}`;
    };
    const step = d => show((cur + d + slides.length) % slides.length);
    const play = () => { clearInterval(timer); timer = setInterval(() => step(1), 4500); };

    stage.querySelectorAll('.hc-nav').forEach(b => b.addEventListener('click', () => { step(+b.dataset.dir); play(); }));
    thumbs.forEach((t, k) => t.addEventListener('click', () => { show(k); play(); }));
    stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) { step(dx > 0 ? -1 : 1); play(); }
    }, { passive: true });

    play();
    return () => clearInterval(timer);
}

function inquireCenter(e, centerId) {
    e?.preventDefault();
    const notesEl = $('patient-notes');
    const c = centers.find(x => x.id === centerId);
    if (!notesEl || !c) return;
    const txt = state.lang === 'ar'
        ? `أرغب بالاستفسار عن حجز موعد في: ${c.title.ar}`
        : `I would like to inquire about booking an appointment at: ${c.title.en}`;
    const cur = notesEl.value.trim();
    notesEl.value = state.lastCenterNote && cur.includes(state.lastCenterNote)
        ? cur.replace(state.lastCenterNote, txt)
        : (cur ? `${txt}\n${cur}` : txt);
    state.centerId = centerId;
    state.lastCenterNote = txt;

    const sel = $('patient-specialty');
    if (c.specialtyIdx && sel?.options[c.specialtyIdx]) sel.selectedIndex = c.specialtyIdx;
    updateWhatsAppPreview();
    showToast(dict[state.lang].toastAdded);
    $('concierge-form-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Patient Journey
function selectJourneyStep(idx) {
    state.journeyStep = (idx + journeyStages.length) % journeyStages.length;
    renderJourneySection(state.lang);
}

function renderJourneySection(lang) {
    const rtl = lang === 'ar';
    setHTML('journey-desktop-grid', journeyStages.map(st => {
        const d = st[lang];
        return `<article class="journey-stage-card p-6 flex flex-col justify-between gap-5">
            <div class="space-y-4">
                <div class="flex items-center justify-between gap-2">
                    <div class="w-11 h-11 rounded-full bg-[#081B2E] border border-[#D4AF37]/65 text-[#D4AF37] flex items-center justify-center shadow-sm"><i class="${st.icon} text-sm"></i></div>
                    <span class="font-serif-en text-2xl font-bold text-[#D4AF37]/90">${st.num}</span>
                </div>
                <div class="space-y-2">
                    <span class="inline-block text-[10px] font-bold uppercase tracking-wider text-[#E8C975] px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30">${d.time}</span>
                    <h3 class="font-display text-xl text-[#F7F3EA]">${d.title}</h3>
                    <p class="text-xs text-[#CBD6E2] leading-relaxed">${d.desc}</p>
                </div>
            </div>
            <div class="pt-3.5 border-t border-white/10 flex items-center gap-2 text-[11px] font-semibold text-[#E8C975]"><i class="fa-solid fa-check text-[10px]"></i><span>${d.perk}</span></div>
        </article>`;
    }).join(''));

    setHTML('journey-mobile-tabs', journeyStages.map((st, idx) => `
        <button type="button" role="tab" aria-selected="${idx === state.journeyStep}" onclick="selectJourneyStep(${idx})" class="journey-mobile-tab ${idx === state.journeyStep ? 'is-active' : ''}">
            <span class="tab-num">${st.num}</span>
            <span class="text-[10px] font-bold truncate max-w-full">${st[lang].short}</span>
        </button>`).join(''));

    const prog = $('journey-mobile-progress');
    if (prog) prog.style.width = `${((state.journeyStep + 1) / journeyStages.length) * 100}%`;

    const cur = journeyStages[state.journeyStep] || journeyStages[0];
    const cd = cur[lang];
    setHTML('journey-mobile-stage', `
        <div class="journey-stage-card p-5 space-y-4">
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-[#081B2E] border border-[#D4AF37]/65 text-[#D4AF37] flex items-center justify-center shrink-0"><i class="${cur.icon} text-sm"></i></div>
                    <div>
                        <span class="text-[10px] font-bold text-[#E8C975] block">${cd.time}</span>
                        <h3 class="font-display text-xl text-[#F7F3EA] leading-snug">${cd.title}</h3>
                    </div>
                </div>
                <span class="font-serif-en text-2xl font-bold text-[#D4AF37]/80 shrink-0">${cur.num}</span>
            </div>
            <p class="text-xs text-[#CBD6E2] leading-relaxed">${cd.desc}</p>
            <div class="pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E8C975]"><i class="fa-solid fa-check text-[10px]"></i><span>${cd.perk}</span></span>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="selectJourneyStep(${state.journeyStep - 1})" aria-label="Previous Stage" class="w-8 h-8 rounded-full border border-[#D4AF37]/45 bg-white/[0.05] text-[#F7F3EA] flex items-center justify-center cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-right' : 'fa-chevron-left'} text-[10px]"></i></button>
                    <button type="button" onclick="selectJourneyStep(${state.journeyStep + 1})" aria-label="Next Stage" class="w-8 h-8 rounded-full border border-[#D4AF37]/45 bg-white/[0.05] text-[#F7F3EA] flex items-center justify-center cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-[10px]"></i></button>
                </div>
            </div>
        </div>`);
}

// Dossier Form Controls
function fillSelect(id, options, placeholder) {
    const sel = $(id);
    if (!sel) return;
    const prev = sel.selectedIndex;
    sel.innerHTML = `<option value="" disabled>${placeholder}</option>` + options.map(o => `<option value="${o}">${o}</option>`).join('');
    sel.selectedIndex = prev > 0 ? prev : 0;
}

function renderChipGroup(id, items, renderBtn) {
    const box = $(id);
    if (!box) return;
    box.innerHTML = '';
    items.forEach(item => box.appendChild(renderBtn(item)));
}

function renderStudioControls(lang) {
    renderChipGroup('consult-mode-group', formCatalog.consultModes[lang], opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `arch-choice py-3 px-3 text-xs flex items-center justify-center gap-2 ${state.consultMode === opt.id ? 'is-active' : ''}`;
        b.innerHTML = `<i class="fa-solid ${opt.icon} text-xs"></i><span>${opt.label}</span>`;
        b.onclick = () => { state.consultMode = opt.id; renderStudioControls(lang); updateWhatsAppPreview(); };
        return b;
    });

    renderChipGroup('visa-options-group', formCatalog.visas[lang], opt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `arch-choice py-3 px-2.5 text-xs text-center ${state.visa === opt.id ? 'is-active' : ''}`;
        b.textContent = opt.label;
        b.onclick = () => { state.visa = opt.id; renderStudioControls(lang); updateWhatsAppPreview(); };
        return b;
    });

    renderChipGroup('studio-companions-group', formCatalog.companions, item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `studio-chip py-2.5 px-2 text-[11px] ${state.companions === item.id ? 'is-active' : ''}`;
        b.textContent = item[lang];
        b.onclick = () => { state.companions = item.id; renderStudioControls(lang); updateWhatsAppPreview(); };
        return b;
    });

    renderChipGroup('studio-services-group', formCatalog.services, sv => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `studio-chip ${state.services[sv.id] ? 'is-active' : ''}`;
        b.innerHTML = `<i class="${sv.icon} text-[11px]"></i><span class="truncate">${sv[lang]}</span>`;
        b.onclick = () => { state.services[sv.id] = !state.services[sv.id]; renderStudioControls(lang); updateWhatsAppPreview(); };
        return b;
    });

    renderChipGroup('studio-docs-group', formCatalog.docs, doc => {
        const active = !!state.docs[doc.id];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `studio-chip justify-start ${active ? 'is-active' : ''}`;
        b.innerHTML = `<i class="fa-solid ${active ? 'fa-circle-check' : 'fa-circle opacity-30'} text-xs"></i><span class="truncate">${doc[lang]}</span>`;
        b.onclick = () => { state.docs[doc.id] = !active; renderStudioControls(lang); updateWhatsAppPreview(); };
        return b;
    });
}

// Nationality Combobox & UK ETA Hint
const normSearch = s => String(s || '').toLowerCase().trim().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u065F]/g, '');

function showNationalityDropdown() { $('nationality-dropdown')?.classList.remove('hidden'); }

function clearNationalityInput() {
    const inp = $('nationality-search');
    if (inp) { inp.value = ''; inp.focus(); }
    state.matchedNat = null;
    updateSmartVisaHint(null, false);
    filterNationalities();
    showNationalityDropdown();
    updateWhatsAppPreview();
}

function updateSmartVisaHint(nat, autoSync = true) {
    const box = $('smart-visa-hint');
    const txt = $('smart-visa-hint-text');
    if (!box || !txt) return;
    state.matchedNat = nat || null;
    if (!nat) return box.classList.add('hidden');
    box.classList.remove('hidden');
    const ar = state.lang === 'ar';
    txt.textContent = nat.eta
        ? (ar ? `ملاحظة: حاملو جواز (${nat.ar}) مؤهلون لتصريح السفر الإلكتروني السريع UK ETA.` : `Note: ${nat.en} passport holders are eligible for fast-track UK ETA.`)
        : (ar ? 'ملاحظة: نتكفل باستصدار خطاب القبول الطبي الرسمي من المستشفى البريطاني لدعم التأشيرة.' : 'Note: VELLORA coordinates your official UK Hospital Acceptance Letter to support your Medical Visa.');
    if (autoSync) {
        state.visa = nat.eta ? 'eta_exempt' : 'no_visa';
        renderStudioControls(state.lang);
    }
}

function filterNationalities() {
    const input = $('nationality-search'), dd = $('nationality-dropdown'), clr = $('nationality-clear-btn');
    if (!input || !dd) return;
    const raw = input.value.trim();
    if (clr) { clr.classList.toggle('hidden', !raw); clr.classList.toggle('inline-flex', !!raw); }

    const q = normSearch(raw);
    if (!q) {
        updateSmartVisaHint(null, false);
    } else {
        const exact = nationalities.find(n => normSearch(n.ar) === q || normSearch(n.en) === q);
        if (exact) updateSmartVisaHint(exact, true);
    }

    dd.innerHTML = '';
    const matches = nationalities.filter(n => normSearch(n.ar).includes(q) || normSearch(n.en).includes(q));
    if (!matches.length) {
        const el = document.createElement('div');
        el.className = 'px-3 py-2 text-xs text-muted cursor-pointer hover:bg-subtle';
        el.textContent = state.lang === 'ar' ? `استخدام: "${input.value}"` : `Use: "${input.value}"`;
        el.onclick = () => { dd.classList.add('hidden'); updateWhatsAppPreview(); };
        return dd.appendChild(el);
    }
    matches.forEach(n => {
        const el = document.createElement('div');
        el.className = 'px-3 py-2 text-xs text-main hover:bg-subtle cursor-pointer flex items-center justify-between gap-2 rounded-sm';
        el.innerHTML = `<span class="truncate">${state.lang === 'ar' ? `${n.ar} <span class="text-muted text-[11px]">(${n.en})</span>` : `${n.en} <span class="text-muted text-[11px]">(${n.ar})</span>`}</span>` +
            (n.eta ? '<span class="font-en text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-subtle border border-gold-line text-gold shrink-0">ETA</span>' : '');
        el.onclick = () => {
            input.value = state.lang === 'ar' ? n.ar : n.en;
            if (clr) { clr.classList.remove('hidden'); clr.classList.add('inline-flex'); }
            dd.classList.add('hidden');
            updateSmartVisaHint(n, true);
            updateWhatsAppPreview();
        };
        dd.appendChild(el);
    });
}

// WhatsApp Builder & Live Dossier
const waClean = v => String(v || '').replace(/[*_~`]/g, '').trim();
const getFieldVal = id => waClean($(id)?.value);

function toggleWaPreviewBox() {
    const box = $('wa-preview-collapse');
    if (!box) return;
    $('wa-preview-chevron')?.classList.toggle('rotate-180', !box.classList.toggle('hidden'));
}

function buildWhatsAppMessage() {
    const ar = state.lang === 'ar';
    const ns = ar ? 'غير محدد بعد' : 'Not specified yet';
    const name = getFieldVal('patient-name') || ns;
    const nat = getFieldVal('nationality-search') || ns;
    const spec = getFieldVal('patient-specialty') || ns;
    const time = getFieldVal('patient-timeline') || ns;
    const mode = waClean((formCatalog.consultModes[state.lang].find(m => m.id === state.consultMode) || formCatalog.consultModes[state.lang][0]).label);
    const visa = waClean(formCatalog.visas[state.lang].find(v => v.id === state.visa)?.label) || ns;
    const comp = waClean((formCatalog.companions.find(c => c.id === state.companions) || formCatalog.companions[1])[state.lang]);
    const svList = formCatalog.services.filter(s => state.services[s.id]).map(s => s[state.lang]);
    const docsList = formCatalog.docs.filter(d => state.docs[d.id]).map(d => d[state.lang]);
    const notes = getFieldVal('patient-notes');

    const L = ar ? '\u200F' : '';
    const rule = '━━━━━━━━━━━━━━━━';
    const rows = ar ? [
        `👤 *الاسم:* ${name}`, `🌍 *الجنسية:* ${nat}`, `🩺 *التخصص:* ${spec}`, `📋 *نوع الاستشارة:* ${mode}`,
        `⏳ *الإطار الزمني:* ${time}`, `🛂 *التأشيرة:* ${visa}`, `👥 *المسافرون:* ${comp}`,
        ...(svList.length ? [`✨ *خدمات الكونسيرج:* ${svList.join('، ')}`] : []),
        ...(docsList.length ? [`📎 *المستندات الجاهزة:* ${docsList.join('، ')}`] : []),
        ...(notes ? [`📝 *تفاصيل الحالة:* ${notes}`] : [])
    ] : [
        `👤 *Patient:* ${name}`, `🌍 *Nationality:* ${nat}`, `🩺 *Specialty:* ${spec}`, `📋 *Format:* ${mode}`,
        `⏳ *Timeline:* ${time}`, `🛂 *UK Visa:* ${visa}`, `👥 *Travelers:* ${comp}`,
        ...(svList.length ? [`✨ *Concierge Services:* ${svList.join(', ')}`] : []),
        ...(docsList.length ? [`📎 *Ready Documents:* ${docsList.join(', ')}`] : []),
        ...(notes ? [`📝 *Case Notes:* ${notes}`] : [])
    ];

    const intro = ar
        ? ['السلام عليكم ورحمة الله وبركاته 🤍', 'أودّ طلب استشارة وتنسيق طبي متخصص في *طب وجراحة العيون* مع منصة *VELLORA* في بريطانيا، وفيما يلي ملفّي العلاجي:']
        : ['Hello VELLORA Concierge 🤍', 'I would like to request specialized ophthalmology & eye surgery coordination in the UK. My dossier details are below:'];
    const outro = ar
        ? 'نرجو التكرّم بالتواصل معي لتحديد الموعد والخطوات القادمة.'
        : 'Kindly contact me to arrange the appointment and next steps.';

    return [
        L + rule, L + '✦ *VELLORA* ✦', L + '_UK Ophthalmic Concierge_', L + rule, '',
        ...intro.map(x => L + x), '',
        ...rows.map(x => L + x), '',
        L + rule, L + outro
    ].join('\n');
}

function updateWhatsAppPreview() {
    if (state.submitted) validateForm(true);
    const ar = state.lang === 'ar';
    const dash = '—';
    const name = getFieldVal('patient-name');
    const nat = getFieldVal('nationality-search');
    const spec = getFieldVal('patient-specialty');
    const time = getFieldVal('patient-timeline');
    const visa = formCatalog.visas[state.lang].find(v => v.id === state.visa)?.label || '';
    const comp = (formCatalog.companions.find(c => c.id === state.companions) || formCatalog.companions[1])[state.lang];
    const svList = formCatalog.services.filter(s => state.services[s.id]).map(s => s[state.lang]);
    const docsList = formCatalog.docs.filter(d => state.docs[d.id]).map(d => d[state.lang]);
    const consent = !!$('patient-consent')?.checked;

    const done = [name.length >= 2, nat.length >= 2, !!spec, !!time, !!visa, consent].filter(Boolean).length;
    const pct = Math.round((done / 6) * 100);
    setText('dossier-pct-badge', `${pct}%`);
    const bar = $('dossier-progress-fill');
    if (bar) bar.style.width = `${Math.max(8, pct)}%`;

    const setBadge = (id, ok, pending) => {
        const el = $(id);
        if (!el) return;
        el.innerHTML = ok ? `<i class="fa-solid fa-check me-1"></i>${ar ? 'مكتمل' : 'Done'}` : pending;
        el.className = ok
            ? 'text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--gold-soft)] border border-gold-line text-gold'
            : 'text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-subtle border border-hairline text-muted';
    };
    setBadge('sec-badge-1', name.length >= 2 && nat.length >= 2 && !!spec && !!time, ar ? 'مطلوب' : 'Required');
    setBadge('sec-badge-2', !!visa, ar ? 'مطلوب' : 'Required');
    setBadge('sec-badge-3', consent, ar ? 'تأكيد الخصوصية' : 'Consent');

    const mode = (formCatalog.consultModes[state.lang].find(m => m.id === state.consultMode) || formCatalog.consultModes[state.lang][0]).label;
    const center = state.centerId ? centers.find(c => c.id === state.centerId) : null;

    const rows = ar ? [
        ['المريض', name || dash], ['الجنسية', nat || dash], ['التخصص', spec || dash],
        ...(center ? [['المستشفى المقترح', center.title.ar]] : []),
        ['نوع الاستشارة', mode], ['الإطار الزمني', time || dash], ['التأشيرة', visa || dash],
        ['المسافرون', comp], ['الضيافة', svList.join(' • ') || dash],
        ['المستندات', docsList.length ? `${docsList.length} / 4 جاهزة` : dash]
    ] : [
        ['Patient', name || dash], ['Nationality', nat || dash], ['Specialty', spec || dash],
        ...(center ? [['Preferred Center', center.title.en]] : []),
        ['Format', mode], ['Timeline', time || dash], ['UK Visa', visa || dash],
        ['Travelers', comp], ['Concierge', svList.join(' • ') || dash],
        ['Documents', docsList.length ? `${docsList.length} / 4 Ready` : dash]
    ];

    setHTML('dossier-summary-rows', rows.map(([k, v]) => `
        <div class="py-2 flex items-center justify-between gap-3">
            <dt class="text-muted shrink-0">${k}</dt>
            <dd class="font-semibold text-main text-end truncate">${v}</dd>
        </div>`).join(''));
    setText('whatsapp-message-box', buildWhatsAppMessage());
}

function copyWhatsAppMessage() {
    const msg = buildWhatsAppMessage();
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(msg).then(() => showToast(dict[state.lang].toastCopied)).catch(() => fallbackCopy(msg));
    } else {
        fallbackCopy(msg);
    }
}

function fallbackCopy(text) {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(dict[state.lang].toastCopied);
}

function setFieldError(id, msg) {
    const el = $(id);
    if (!el) return;
    let err = $(`err-${id}`);
    if (!err) {
        err = document.createElement('p');
        err.id = `err-${id}`;
        err.setAttribute('role', 'alert');
        err.className = 'hidden items-center gap-1.5 mt-1.5 text-[11px] font-bold text-rose-500';
        (id === 'nationality-search' ? el.parentElement : el).insertAdjacentElement('afterend', err);
    }
    err.innerHTML = msg ? `<i class="fa-solid fa-circle-exclamation"></i><span>${msg}</span>` : '';
    err.classList.toggle('hidden', !msg);
    err.classList.toggle('flex', !!msg);
}

function validateForm(showErrors) {
    const checks = [
        ['patient-name', getFieldVal('patient-name').length >= 2],
        ['nationality-search', getFieldVal('nationality-search').length >= 2],
        ['patient-specialty', getFieldVal('patient-specialty') !== ''],
        ['patient-timeline', getFieldVal('patient-timeline') !== ''],
        ['visa-options-group', state.visa !== ''],
        ['consent-box', !!$('patient-consent')?.checked]
    ];
    let firstBad = null;
    checks.forEach(([id, ok]) => {
        if (showErrors) setFieldError(id, ok ? '' : dict[state.lang].err[id]);
        if (!ok && !firstBad) firstBad = id;
    });
    return firstBad;
}

function sendToWhatsAppDirect() {
    state.submitted = true;
    const bad = validateForm(true);
    if (bad) {
        const el = $(bad);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (el && ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) el.focus({ preventScroll: true });
        return;
    }
    launchWhatsApp(buildWhatsAppMessage());
}

function launchWhatsApp(message) {
    const phone = '963930888475';
    const q = message ? `&text=${encodeURIComponent(message)}` : '';
    const appUrl = `whatsapp://send?phone=${phone}${q}`;
    const apiUrl = `https://api.whatsapp.com/send?phone=${phone}${q}`;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

    if (isMobile) {
        const fb = setTimeout(() => { if (!document.hidden) location.href = apiUrl; }, 1800);
        const cancel = () => clearTimeout(fb);
        document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, { once: true });
        window.addEventListener('pagehide', cancel, { once: true });
        location.href = appUrl;
    } else {
        let opened = false;
        const mark = () => { opened = true; };
        window.addEventListener('blur', mark, { once: true });
        document.addEventListener('visibilitychange', () => { if (document.hidden) opened = true; }, { once: true });
        location.href = appUrl;
        setTimeout(() => {
            window.removeEventListener('blur', mark);
            if (!opened) showToast(state.lang === 'ar' ? 'جاري فتح تطبيق واتساب... تأكد من تثبيت تطبيق WhatsApp على جهازك' : 'Opening WhatsApp App... Please ensure WhatsApp Desktop is installed');
        }, 2400);
    }
}

function launchCorporateInquiry() {
    launchWhatsApp(state.lang === 'ar'
        ? 'السلام عليكم، نتواصل مع مكتب الشراكات المؤسسية في VELLORA لبحث فرص التعاون الطبي في مجال طب وجراحة العيون في بريطانيا.'
        : 'Hello VELLORA Institutional Partnerships Desk, we would like to discuss corporate ophthalmology coordination in the UK.');
}

// Cases, Comparison & FAQ
function selectCaseStudy(idx) {
    state.caseIdx = (idx + caseStudies.length) % caseStudies.length;
    renderCaseStudies(state.lang);
}

function caseCardHTML(item, idx, lang, mobileNav) {
    const c = item[lang];
    const rtl = lang === 'ar';
    const right = mobileNav ? `
        <div class="flex items-center gap-1.5">
            <button type="button" onclick="selectCaseStudy(${idx - 1})" aria-label="Previous Case" class="w-7 h-7 rounded-full border border-gold-line bg-subtle text-main hover:text-gold flex items-center justify-center cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-right' : 'fa-chevron-left'} text-[10px]"></i></button>
            <button type="button" onclick="selectCaseStudy(${idx + 1})" aria-label="Next Case" class="w-7 h-7 rounded-full border border-gold-line bg-subtle text-main hover:text-gold flex items-center justify-center cursor-pointer"><i class="fa-solid ${rtl ? 'fa-chevron-left' : 'fa-chevron-right'} text-[10px]"></i></button>
        </div>` : `<span class="font-en text-[10px] font-bold text-gold tracking-wider">${item.code}</span>`;

    return `<article class="case-dossier-card flex flex-col justify-between">
        <div>
            <div class="case-dossier-strip px-5 py-3.5 flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-md bg-[var(--gold-soft)] border border-gold-line text-gold flex items-center justify-center shrink-0"><i class="${item.icon} text-xs"></i></span>
                    <span class="text-xs font-bold text-main truncate">${c.tag}</span>
                </div>
                <div class="text-end shrink-0">
                    <div class="font-serif-en text-lg font-bold text-gold leading-none">${c.metric}</div>
                    <div class="text-[9px] text-muted mt-0.5">${c.metricSub}</div>
                </div>
            </div>
            <div class="p-5 sm:p-6 space-y-4">
                <h3 class="font-display text-xl text-main leading-snug">${c.title}</h3>
                <p class="text-xs sm:text-[13px] text-secondary leading-relaxed">${c.summary}</p>
                <div class="pt-3 border-t border-hairline space-y-2">
                    ${c.steps.map((st, i) => `<div class="flex items-center gap-2.5 text-[11px] font-medium text-main"><span class="w-5 h-5 rounded-full bg-subtle border border-gold-line text-gold font-en text-[10px] font-bold flex items-center justify-center shrink-0">${i + 1}</span><span>${st}</span></div>`).join('')}
                </div>
            </div>
        </div>
        <div class="px-5 py-3 bg-subtle/60 border-t border-hairline flex items-center justify-between text-[11px] text-muted">
            <span class="inline-flex items-center gap-1.5"><i class="fa-solid fa-lock text-gold text-[10px]"></i><span>${rtl ? 'ملف مجهول الهوية' : 'Anonymized Dossier'}</span></span>
            ${right}
        </div>
    </article>`;
}

function renderCaseStudies(lang) {
    setHTML('cases-grid', caseStudies.map((item, i) => caseCardHTML(item, i, lang, false)).join(''));
    setHTML('cases-mobile-tabs', caseStudies.map((item, i) => `
        <button type="button" role="tab" aria-selected="${i === state.caseIdx}" onclick="selectCaseStudy(${i})" class="case-mobile-tab ${i === state.caseIdx ? 'is-active' : ''}">
            <span class="case-tab-num">0${i + 1}</span>
            <span class="text-[11px] font-bold truncate max-w-full">${item[lang].short}</span>
        </button>`).join(''));
    setHTML('cases-mobile-stage', caseCardHTML(caseStudies[state.caseIdx] || caseStudies[0], state.caseIdx, lang, true));
}

function renderFAQ(lang) {
    setHTML('faq-accordion-container', faqs.map((item, idx) => `
        <div id="faq-card-${idx}" class="faq-card ${idx ? '' : 'is-open'}">
            <button type="button" onclick="toggleFaq(${idx})" aria-expanded="${!idx}" class="w-full p-4 sm:p-5 flex items-center justify-between gap-3.5 text-start focus:outline-none cursor-pointer">
                <div class="flex items-start sm:items-center gap-3 min-w-0">
                    <span class="font-serif-en text-xl font-bold text-gold shrink-0 leading-none mt-0.5 sm:mt-0">${String(idx + 1).padStart(2, '0')}</span>
                    <div class="min-w-0 space-y-1">
                        <span class="inline-block text-[10px] font-bold text-gold px-2 py-0.5 rounded-full bg-[var(--gold-soft)] border border-gold-line">${item.cat[lang]}</span>
                        <div class="text-sm sm:text-[15px] font-bold text-main leading-snug">${item.q[lang]}</div>
                    </div>
                </div>
                <span class="faq-toggle-icon" aria-hidden="true"><i class="fa-solid fa-plus text-xs"></i></span>
            </button>
            <div id="faq-ans-${idx}" class="faq-answer ${idx ? '' : 'open'}">
                <div class="accordion-inner"><div class="px-4 sm:px-5 pb-5 pt-0"><div class="pt-3.5 border-t border-hairline text-xs sm:text-sm text-secondary leading-relaxed">${item.a[lang]}</div></div></div>
            </div>
        </div>`).join(''));
}

function toggleFaq(idx) {
    const card = $(`faq-card-${idx}`), ans = $(`faq-ans-${idx}`);
    if (!card || !ans) return;
    const wasOpen = ans.classList.contains('open');
    document.querySelectorAll('.faq-card').forEach(el => {
        el.classList.remove('is-open');
        el.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.faq-answer').forEach(el => el.classList.remove('open'));
    if (!wasOpen) {
        card.classList.add('is-open');
        ans.classList.add('open');
        card.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded', 'true');
    }
}

function toggleDiffComparison() {
    const body = $('diff-collapse-body');
    if (!body) return;
    const open = body.classList.toggle('open');
    $('diff-toggle-btn')?.setAttribute('aria-expanded', String(open));
    $('diff-toggle-icon')?.classList.toggle('rotate-180', open);
    setText('diff-toggle-label', open ? (state.lang === 'ar' ? 'إخفاء المقارنة' : 'Hide Comparison') : (state.lang === 'ar' ? 'عرض المقارنة' : 'View Comparison'));
}

// Language Switcher
function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'ar';
    const ar = state.lang === 'ar';
    const t = dict[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.title = t.pageTitle;

    const textMap = {
        'lang-btn-label': t.langBtn, 'hdr-book-label': t.hdrBook, 'hdr-wa-label': t.hdrWa,
        'nav-link-about': t.navAbout, 'footer-link-about': t.footerAboutLink,
        'nav-link-centers': t.navCenters, 'footer-link-centers': t.navCenters,
        'nav-link-journey': t.navJourney, 'footer-link-journey': t.navJourney,
        'nav-link-studio': t.navStudio, 'footer-link-studio': t.navStudio,
        'nav-link-faq': t.navFaq, 'footer-link-faq': t.navFaq,
        'sticky-book-text': t.hdrBook, 'sticky-wa-text': t.waDirect,
        'hero-kicker': t.heroKicker, 'hero-btn-primary': t.heroBtn1, 'hero-btn-secondary': t.heroBtn2,
        'stat-1-label': t.stat1, 'stat-2-label': t.stat2, 'stat-3-label': t.stat3, 'compass-apply-btn': t.compassApply,
        'dr-img-name': t.drName, 'dr-img-title': t.drTitle, 'dr-crest-1': t.drCrest1, 'dr-crest-2': t.drCrest2, 'dr-crest-3': t.drCrest3,
        'dr-quote': t.drQuote, 'dr-quote-author': t.drQuoteAuthor, 'dr-cta-btn': t.drCtaBtn,
        'diff-title': t.diffTitle, 'diff-col-criteria': t.diffColCriteria, 'diff-col-vellora': t.diffColVellora, 'diff-col-agency': t.diffColAgency,
        'centers-title': t.centersTitle, 'centers-subtitle': t.centersSub, 'centers-stat-1': t.centersStat1, 'centers-stat-2': t.centersStat2, 'centers-stat-3': t.centersStat3,
        'journey-title': t.journeyTitle, 'bento-stat-1': t.b1, 'bento-stat-2': t.b2, 'bento-stat-3': t.b3,
        'studio-title': t.studioTitle, 'studio-subtitle': t.studioSub,
        'sec-title-1': t.sec1, 'sec-title-2': t.sec2, 'sec-title-3': t.sec3,
        'label-companions': t.lComp, 'label-concierge-services': t.lServ, 'label-ready-docs': t.lDocs,
        'medical-disclaimer-text': t.disclaimer, 'dossier-title': t.dossierTitle, 'copy-wa-label': t.copyWa,
        'btn-send-whatsapp': t.sendWa, 'btn-send-step3': t.sendStep3,
        'cases-title': t.casesTitle, 'cases-subtitle': t.casesSub, 'cases-seal-text': t.casesSeal,
        'faq-title': t.faqTitle, 'faq-subtitle': t.faqSub, 'faq-help-title': t.faqHelpTitle, 'faq-help-desc': t.faqHelpDesc, 'faq-help-btn': t.faqHelpBtn,
        'footer-about-title': t.footerAboutTitle, 'footer-bio': t.footerBio, 'footer-quick-links-title': t.footerLinks,
        'footer-contact-title': t.footerContact, 'footer-location': t.footerLoc, 'footer-partners-link': t.footerPartners, 'footer-copyright': t.footerCopy
    };
    Object.entries(textMap).forEach(([id, v]) => setText(id, v));

    setHTML('hero-title', t.heroTitle);
    setHTML('hero-description', t.heroDesc);
    setHTML('compass-title', `<i class="fa-solid fa-compass text-gold"></i><span>${t.compassTitle}</span>`);
    setHTML('about-title', t.aboutTitle);
    setHTML('about-bio', t.aboutBio);
    setHTML('dr-cta-note', `<i class="fa-solid fa-lock text-gold me-1.5"></i>${t.drCtaNote}`);
    setHTML('consent-text', t.consent);
    setHTML('toggle-preview-label', `<i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i><span>${t.togglePreview}</span>`);

    setLabel('label-name', t.lName);
    setLabel('label-nationality', t.lNat);
    setLabel('label-specialty', t.lSpec);
    setLabel('label-timeline', t.lTime);
    setLabel('label-consult-mode', t.lMode);
    setLabel('label-visa', t.lVisa);
    setLabel('label-notes', t.lNotes);

    setPlaceholder('patient-name', t.pName);
    setPlaceholder('nationality-search', t.pNat);
    setPlaceholder('patient-notes', t.pNotes);

    const credIcons = ['fa-solid fa-award', 'fa-solid fa-globe', 'fa-solid fa-flask', 'fa-solid fa-eye', 'fa-solid fa-hand-holding-heart'];
    setHTML('credentials-container', drCredentials[state.lang].map((c, i) => `
        <div class="cred-card p-3.5 flex items-start gap-3${i === 4 ? ' sm:col-span-2' : ''}">
            <div class="w-8 h-8 rounded-md bg-[var(--gold-soft)] border border-gold-line text-gold flex items-center justify-center shrink-0 mt-0.5"><i class="${credIcons[i]} text-xs"></i></div>
            <div class="min-w-0"><span class="font-en text-[10px] font-bold text-gold block">0${i + 1}</span><span class="text-xs sm:text-[13px] font-medium text-main leading-relaxed">${c}</span></div>
        </div>`).join(''));

    const diffOpen = $('diff-collapse-body')?.classList.contains('open');
    setText('diff-toggle-label', diffOpen ? (ar ? 'إخفاء المقارنة' : 'Hide Comparison') : (ar ? 'عرض المقارنة' : 'View Comparison'));
    setHTML('diff-comparison-rows', comparisonRows.map(row => {
        const r = row[state.lang];
        return `<div class="grid grid-cols-12 items-center">
            <div class="col-span-3 p-4 font-bold text-main">${r.c}</div>
            <div class="col-span-5 p-4 border-s border-hairline bg-[var(--gold-soft)] text-main font-semibold flex items-start gap-2"><i class="fa-solid fa-circle-check text-gold text-xs mt-1 shrink-0"></i><span>${r.v}</span></div>
            <div class="col-span-4 p-4 border-s border-hairline text-muted">${r.a}</div>
        </div>`;
    }).join(''));
    setHTML('diff-comparison-mobile', comparisonRows.map(row => {
        const r = row[state.lang];
        return `<div class="arch-card p-4 space-y-2.5">
            <div class="text-xs font-bold text-gold pb-2 border-b border-hairline">${r.c}</div>
            <div class="p-3 rounded-md bg-[var(--gold-soft)] border border-gold-line space-y-1">
                <div class="text-[10px] font-bold text-gold uppercase tracking-wider">VELLORA</div>
                <div class="text-xs font-semibold text-main flex items-start gap-2"><i class="fa-solid fa-circle-check text-gold mt-0.5 shrink-0"></i><span>${r.v}</span></div>
            </div>
            <div class="px-1 text-[11px] text-muted flex items-start gap-2"><i class="fa-solid fa-minus opacity-50 mt-0.5 shrink-0"></i><span><strong class="font-semibold">${t.diffColAgency}:</strong> ${r.a}</span></div>
        </div>`;
    }).join(''));

    fillSelect('patient-specialty', formCatalog.specialties[state.lang], t.pSpec);
    fillSelect('patient-timeline', formCatalog.timelines[state.lang], t.pTime);
    renderHeroCompass(state.lang);
    renderCenterFilters(state.lang);
    renderCentersExplorer(state.lang);
    renderJourneySection(state.lang);
    renderStudioControls(state.lang);
    renderCaseStudies(state.lang);
    renderFAQ(state.lang);

    const fp = $('footer-privacy'), ft = $('footer-terms');
    if (fp) { fp.textContent = t.footerPriv; fp.href = `privacy.html?lang=${state.lang}`; }
    if (ft) { ft.textContent = t.footerTerms; ft.href = `terms.html?lang=${state.lang}`; }

    if (state.matchedNat) {
        const natInp = $('nationality-search');
        if (natInp) natInp.value = state.matchedNat[state.lang];
        updateSmartVisaHint(state.matchedNat, false);
    }
    filterNationalities();
    updateWhatsAppPreview();
}

function toggleLanguage() { applyLanguage(state.lang === 'ar' ? 'en' : 'ar'); }

// Scroll Reveal, Nav Scroll-Spy & Header Fade
function initScrollReveal() {
    const els = [...document.querySelectorAll('.reveal')];
    if (!els.length) return;
    document.documentElement.classList.add('js-reveal-ready');
    const showAll = () => els.forEach(el => el.classList.add('is-visible'));
    const check = () => {
        const vh = window.innerHeight || 800;
        els.forEach(el => { if (el.getBoundingClientRect().top <= vh + 80) el.classList.add('is-visible'); });
    };
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
        }), { threshold: 0.01 });
        els.forEach(el => io.observe(el));
    }
    check();
    window.addEventListener('scroll', check, { passive: true });
    setTimeout(showAll, 800);
}

function initNavScrollSpy() {
    const track = $('editorial-nav-track');
    const pills = track ? [...track.querySelectorAll('.nav-rail-pill[data-section]')] : [];
    if (!pills.length) return;
    let activeId = '';

    const setActive = id => {
        if (!id || id === activeId) return;
        activeId = id;
        pills.forEach(p => {
            const match = p.dataset.section === id;
            p.classList.toggle('is-active', match);
            if (match && track.scrollWidth > track.clientWidth) {
                track.scrollTo({ left: p.offsetLeft - (track.clientWidth - p.offsetWidth) / 2, behavior: 'smooth' });
            }
        });
    };

    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver(entries => entries.forEach(e => {
            if (e.isIntersecting) setActive(e.target.id);
        }), { rootMargin: '-28% 0px -60% 0px', threshold: 0.01 });
        pills.forEach(p => { const sec = $(p.dataset.section); if (sec) spy.observe(sec); });
    }
    pills.forEach(p => p.addEventListener('click', () => setActive(p.dataset.section)));
}

function initHeaderFade() {
    let ticking = false;
    const update = () => {
        ticking = false;
        const header = document.querySelector('.site-header');
        const target = $('faq-card-0') || $('faq') || document.querySelector('body > footer');
        const footer = document.querySelector('body > footer');
        if (!header || !target) return;

        const vh = window.innerHeight || 800;
        const top = target.getBoundingClientRect().top;
        const startY = vh * 0.72 - 285;
        const endY = vh * 0.30 - 285;
        let progress = top <= endY ? 1 : (top < startY ? (startY - top) / (startY - endY) : 0);
        if (footer && footer.getBoundingClientRect().top <= vh - 40) progress = 1;

        const eased = progress * progress * (3 - 2 * progress);
        header.style.opacity = String(1 - eased);
        header.style.transform = `translate3d(0, ${-eased * 100}%, 0)`;
        header.style.pointerEvents = eased >= 0.98 ? 'none' : '';
        eased >= 0.98 ? header.setAttribute('aria-hidden', 'true') : header.removeAttribute('aria-hidden');
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('load', update);
    update();
}

// Global Events & Init
document.addEventListener('click', e => {
    const inp = $('nationality-search'), dd = $('nationality-dropdown');
    if (inp && dd && !inp.contains(e.target) && !dd.contains(e.target)) dd.classList.add('hidden');
    const waLink = e.target.closest('a[href*="wa.me/"]');
    if (waLink) { e.preventDefault(); launchWhatsApp(''); }
});

window.addEventListener('scroll', () => {
    $('mobile-sticky-bar')?.classList.toggle('is-visible', window.scrollY > 340);
}, { passive: true });

document.addEventListener('DOMContentLoaded', () => {
    const qLang = new URLSearchParams(location.search).get('lang');
    applyLanguage(qLang === 'en' ? 'en' : 'ar');
    initScrollReveal();
    initNavScrollSpy();
    initHeaderFade();
});