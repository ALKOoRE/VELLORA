const $ = id => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el && v != null) el.textContent = v; };
const setHTML = (id, v) => { const el = $(id); if (el && v != null) el.innerHTML = v; };
const setHref = (id, v) => { const el = $(id); if (el && v) el.href = v; };

let currentLang = 'ar';
let toastTimer, tocObserver;

function showToast(msg) {
    const box = $('vellora-toast');
    if (!box) return;
    setText('vellora-toast-msg', msg);
    box.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none'), 3000);
}

function launchWhatsApp(message) {
    const phone = '963930888475';
    const q = message ? `&text=${encodeURIComponent(message)}` : '';
    const appUrl = `whatsapp://send?phone=${phone}${q}`;
    const apiUrl = `https://api.whatsapp.com/send?phone=${phone}${q}`;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

    if (isMobile) {
        const fb = setTimeout(() => { if (!document.hidden) location.href = apiUrl; }, 1800);
        document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(fb); }, { once: true });
        location.href = appUrl;
    } else {
        let opened = false;
        const mark = () => { opened = true; };
        window.addEventListener('blur', mark, { once: true });
        location.href = appUrl;
        setTimeout(() => {
            window.removeEventListener('blur', mark);
            if (!opened) showToast(currentLang === 'ar'
                ? 'جاري فتح تطبيق واتساب... تأكد من تثبيت تطبيق WhatsApp على جهازك'
                : 'Opening WhatsApp App... Please ensure WhatsApp Desktop is installed');
        }, 2400);
    }
}

function launchPrivacyRequest() {
    launchWhatsApp(currentLang === 'ar'
        ? 'السلام عليكم، أتواصل مع فريق الخصوصية في VELLORA بخصوص طلب (الاطلاع / التعديل / الحذف) لبياناتي وتقاريري الطبية.'
        : 'Hello VELLORA Privacy Desk, I would like to submit a data rights request (Access / Correction / Erasure) regarding my medical file.');
}

function launchCorporateInquiry() {
    launchWhatsApp(currentLang === 'ar'
        ? 'السلام عليكم، نتواصل مع مكتب الشراكات المؤسسية في VELLORA لبحث فرص التعاون الطبي في مجال طب وجراحة العيون في بريطانيا.'
        : 'Hello VELLORA Institutional Partnerships Desk, we would like to discuss corporate ophthalmology coordination in the UK.');
}

const content = {
    ar: {
        pageTitleTag: 'سياسة الخصوصية والسرية الطبية | VELLORA فيلورا — طب وجراحة العيون',
        langBtn: 'English', hdrHome: 'الرئيسية', hdrWa: 'واتساب',
        crumbHome: 'الرئيسية', crumbCurrent: 'سياسة الخصوصية والسرية الطبية',
        updated: 'آخر تحديث: 27 نوفمبر 2026',
        heroKicker: 'ميثاق السرية الطبية • المملكة المتحدة',
        title: 'سياسة الخصوصية والسرية الطبية',
        lead: 'في <strong class="text-main font-semibold">VELLORA</strong>، نُعامل تقاريرك وبياناتك الشخصية بالدرجة نفسها من السرية التي تلتزم بها أرقى المستشفيات البريطانية. توضّح هذه الوثيقة بواقعية وشفافية تامة ما نستلمه منك، وكيف نستخدمه، وحقوقك الكاملة في التحكم بملفك.',
        tocTitle: 'فهرس البنود',
        reqTitle: 'هل ترغب بتعديل أو حذف ملفك؟',
        reqDesc: 'يمكنك طلب نسخة من بياناتك أو حذف محادثتك وتقاريرك بالكامل في أي وقت عبر رسالة مباشرة.',
        reqBtn: 'إرسال طلب خصوصية مباشر',
        termsKicker: 'وثيقة ذات صلة', termsTitle: 'الشروط والأحكام', homeText: 'العودة إلى الموقع الرئيسي',
        footerAbout: 'عن فيلورا',
        footerBio: 'خدمات تنسيق طبي متخصصة لعلاج وجراحة العيون في بريطانيا، واستشارات كبار جراحي العيون البريطانيين، برعاية احترافية وسرّية تامة.',
        footerLinks: 'روابط سريعة', fHome: 'الصفحة الرئيسية', fCenters: 'مراكز العيون في بريطانيا', fStudio: 'مكتب التنسيق الذكي', fTerms: 'الشروط والأحكام',
        footerContact: 'التواصل المباشر', footerLoc: 'المملكة المتحدة • خدمة 24/7', footerPartners: 'الشراكات المؤسسية',
        footerCopy: '© 2026 VELLORA UK Ophthalmic Concierge. جميع الحقوق محفوظة.',
        fPriv: 'سياسة الخصوصية والسرية الطبية',
        glance: [
            { icon: 'fa-solid fa-database', title: 'لا تخزين على الموقع', desc: 'موقعنا ثابت ولا يحفظ نموذجك في أي قاعدة بيانات؛ بياناتك تُرسل فقط عندما تضغط على زر الإرسال.' },
            { icon: 'fa-solid fa-user-doctor', title: 'فرز طبي بريطاني', desc: 'تُراجع التقارير حصراً لأغراض الفرز السريري وتحديد الاستشاري والمستشفى الأنسب في بريطانيا.' },
            { icon: 'fa-solid fa-ban', title: 'لا بيع ولا تسويق', desc: 'لا نبيع بياناتك ولا نشاركها مع أي جهة إعلانية أو وسطاء تجاريين تحت أي ظرف.' },
            { icon: 'fa-solid fa-trash-can', title: 'حق الحذف الفوري', desc: 'يمكنك طلب حذف ملفك وتقاريرك بالكامل في أي وقت برسالة واحدة عبر واتساب أو البريد.' }
        ],
        clauses: [
            {
                id: 's1', num: '01', tag: 'التعريف والنطاق', icon: 'fa-solid fa-building-shield',
                title: 'نطاق السياسة والجهة المسؤولة عن بياناتك',
                body: 'تنطبق هذه السياسة على جميع البيانات الشخصية والطبية التي تشاركها طوعاً مع منصة <strong>VELLORA UK Ophthalmic Concierge</strong> عبر موقعنا الإلكتروني أو عبر قنوات التواصل المباشرة (واتساب والبريد الإلكتروني) بهدف تنسيق العلاج والاستشارات الطبية في المملكة المتحدة.',
                bullets: [
                    'تخضع إدارة الملفات الطبية لإشراف سريري مباشر بقيادة الدكتور مرهف الحموي وفق مبادئ السرية الطبية وحماية البيانات البريطانية (UK GDPR).',
                    'نعمل كمنسّق طبي خاص نربطك باستشاريي العيون المسجّلين في المجلس الطبي العام البريطاني (GMC) ومراكز العيون الخاضعة لرقابة هيئة جودة الرعاية الصحية (CQC).'
                ]
            },
            {
                id: 's2', num: '02', tag: 'جمع البيانات', icon: 'fa-solid fa-file-medical',
                title: 'البيانات التي نستلمها منك فعلياً',
                body: 'نلتزم بمبدأ الحد الأدنى من البيانات؛ أي أننا لا نطلب إلا المعلومات الضرورية لفرز حالتك وتنظيم رحلتك العلاجية:',
                bullets: [
                    '<strong>بيانات الهوية والتنسيق:</strong> الاسم الكامل، الجنسية أو بلد الإقامة، الإطار الزمني المفضّل للسفر، عدد المرافقين، وحالة التأشيرة البريطانية (أو الأهلية لـ UK ETA).',
                    '<strong>المعلومات الطبية (بيانات فئة خاصة):</strong> التخصص الدقيق في طب وجراحة العيون، ملخص الحالة، والتقارير أو فحوصات العين (مثل تصوير الشبكية OCT، طبوغرافيا القرنية Pentacam، وفحص قاع العين) التي تختار إرسالها عبر واتساب بعد بدء المحادثة.',
                    '<strong>خدمات الضيافة (اختيارية):</strong> تفضيلات استقبال المطار، المواصلات، المترجم الطبي، أو الإقامة الفندقية.'
                ],
                note: 'معلومة تقنية مهمة: تعبئة الحقول داخل صفحة الموقع لا تُرسل شيئاً تلقائياً ولا تُخزّن على أي خادم؛ لا تصلنا البيانات إلا بعد أن تضغط بنفسك على زر «إرسال الملف عبر واتساب» وتؤكد الإرسال داخل التطبيق.'
            },
            {
                id: 's3', num: '03', tag: 'الغرض من الاستخدام', icon: 'fa-solid fa-stethoscope',
                title: 'كيف نستخدم بياناتك وتقاريرك الطبية',
                body: 'تُستخدم بياناتك حصراً لتنفيذ طلبك العلاجي واللوجستي بدقة، وتشمل الاستخدامات:',
                bullets: [
                    'إجراء الفرز الطبي الأولي لتحديد استشاري ومركز العيون البريطاني الأنسب لتشخيصك.',
                    'حجز المواعيد الحضورية في بريطانيا أو تنسيق الاستشارات المرئية قبل السفر.',
                    'استصدار خطاب القبول الطبي الرسمي من المستشفى البريطاني لدعم ملف التأشيرة الطبية عند الحاجة.',
                    'ترتيب الخدمات اللوجستية التي طلبتها بنفسك (استقبال المطار، السائق الخاص، المترجم الطبي المعتمد، والإقامة).'
                ]
            },
            {
                id: 's4', num: '04', tag: 'مشاركة البيانات', icon: 'fa-solid fa-handshake-angle',
                title: 'متى ومع من نشارك بياناتك (مبدأ الحاجة المعرفية)',
                body: 'لا نشارك ملفك مع أي طرف ثالث إلا بالقدر الضروري جداً لتنفيذ الخدمة وبعد علمك وموافقتك:',
                bullets: [
                    '<strong>مستشفيات واستشاريو العيون في بريطانيا:</strong> نرسل فحوصات وتقارير العين فقط إلى مركز العيون أو الاستشاري المعني بحالتك لإصدار الرأي المبدئي أو تأكيد الموعد.',
                    '<strong>المترجم الطبي المرافق:</strong> يُزوّد بالحد اللازم من السياق الطبي لضمان دقة الترجمة أثناء الجلسات.',
                    '<strong>مزودو الضيافة والمواصلات:</strong> يُزوّدون فقط بالبيانات اللوجستية (الاسم، موعد الوصول، الفندق) ولا يطّلعون مطلقاً على أي تفاصيل أو تقارير طبية.'
                ]
            },
            {
                id: 's5', num: '05', tag: 'الشفافية التقنية', icon: 'fa-solid fa-cookie-bite',
                title: 'ملفات الارتباط (Cookies) والتخزين المحلي',
                body: 'نحترم خصوصيتك الرقمية أثناء تصفح الموقع بقدر احترامنا لسرية ملفك الطبي:',
                bullets: [
                    'لا يستخدم موقع VELLORA أي ملفات تتبّع إعلانية أو شبكات إعادة استهداف (Ad Trackers).',
                    'يستخدم الموقع فقط خاصية التخزين المحلي في متصفحك (<code>localStorage</code>) لحفظ اختيارك للمظهر (الوضع العاجي أو الليلي) حتى لا تضطر لتغييره في كل زيارة.',
                    'عند فتح محادثة واتساب، يخضع نقل الرسائل لتشفير واتساب التام بين الطرفين وسياسة الخصوصية الخاصة بتطبيق WhatsApp.'
                ]
            },
            {
                id: 's6', num: '06', tag: 'أمن المعلومات', icon: 'fa-solid fa-lock',
                title: 'حماية البيانات والسرية الطبية',
                body: 'نطبّق إجراءات عملية صارمة للحفاظ على سرية كل ملف يُعرض علينا:',
                bullets: [
                    'قصر الاطلاع على التقارير الطبية على الفريق السريري المخوّل بإدارة حالتك فقط.',
                    'عند عرض نماذج حالات في أرشيف الموقع لتوضيح آلية العمل، يتم تجريدها بالكامل من أي أسماء أو تواريخ أو تفاصيل قد تكشف هوية المريض.',
                    'تُصدر الفواتير الطبية الرسمية مباشرة من المستشفى البريطاني باسم المريض لضمان الشفافية المالية والخصوصية.'
                ]
            },
            {
                id: 's7', num: '07', tag: 'الاحتفاظ بالبيانات', icon: 'fa-solid fa-clock-rotate-left',
                title: 'مدة الاحتفاظ بملفك الطبي',
                body: 'لا نحتفظ ببياناتك لأطول من الحاجة الفعلية:',
                bullets: [
                    'نحتفظ بالمحادثات والتقارير طوال فترة التنسيق والرحلة العلاجية وفترة المتابعة ما بعد العلاج لضمان استمرارية الرعاية.',
                    'إذا قررت عدم استكمال التنسيق، يمكنك طلب حذف ملفك وتقاريرك فوراً، ونلتزم بتنفيذ الحذف خلال مدة أقصاها 7 أيام عمل ما لم يوجد التزام قانوني يمنع ذلك.'
                ]
            },
            {
                id: 's8', num: '08', tag: 'حقوقك والتواصل', icon: 'fa-solid fa-scale-balanced',
                title: 'حقوقك الكاملة وقنوات التواصل المباشرة',
                body: 'بصفتك صاحب البيانات، يحق لك في أي وقت ممارسة الحقوق التالية دون أي رسوم:',
                bullets: [
                    '<strong>حق الاطلاع والتصحيح:</strong> طلب نسخة من البيانات التي لدينا وتصحيح أي معلومة غير دقيقة.',
                    '<strong>حق سحب الموافقة والحذف:</strong> إيقاف التنسيق وطلب مسح تقاريرك وبياناتك الشخصية بالكامل.',
                    '<strong>التواصل المباشر لفريق الخصوصية:</strong> عبر البريد الإلكتروني <a href="mailto:Vellora.medtravel@gmail.com" class="font-en text-gold font-bold underline">Vellora.medtravel@gmail.com</a> أو مباشرة عبر واتساب على الرقم <span class="font-en font-bold text-main" dir="ltr">+963 930 888 475</span>.'
                ]
            }
        ]
    },
    en: {
        pageTitleTag: 'Privacy & Medical Confidentiality Policy | VELLORA Ophthalmology',
        langBtn: 'عربي', hdrHome: 'Home', hdrWa: 'WhatsApp',
        crumbHome: 'Home', crumbCurrent: 'Privacy & Medical Confidentiality',
        updated: 'Last Updated: 27 November 2026',
        heroKicker: 'Medical Confidentiality Charter • United Kingdom',
        title: 'Privacy & Medical Confidentiality Policy',
        lead: 'At <strong class="text-main font-semibold">VELLORA</strong>, we treat your personal details and medical reports with the same discretion upheld by Britain’s premier hospitals. This document explains transparently what we receive, how it is used, and your full rights over your file.',
        tocTitle: 'Policy Contents',
        reqTitle: 'Need to update or delete your file?',
        reqDesc: 'You may request access to your records or complete erasure of your medical reports at any time.',
        reqBtn: 'Send Direct Privacy Request',
        termsKicker: 'Related Document', termsTitle: 'Terms & Conditions', homeText: 'Return to Main Website',
        footerAbout: 'About VELLORA',
        footerBio: 'Specialized UK ophthalmology concierge and senior eye surgeon coordination in Britain with complete discretion.',
        footerLinks: 'Quick Links', fHome: 'Home Page', fCenters: 'UK Eye Centers', fStudio: 'Concierge Studio', fTerms: 'Terms & Conditions',
        footerContact: 'Direct Contact', footerLoc: 'United Kingdom • 24/7 Service', footerPartners: 'Institutional Partnerships',
        footerCopy: '© 2026 VELLORA UK Ophthalmic Concierge. All rights reserved.',
        fPriv: 'Privacy & Confidentiality Policy',
        glance: [
            { icon: 'fa-solid fa-database', title: 'Zero Server Storage', desc: 'Our static website never stores your form inputs; data is only sent when you tap Send via WhatsApp.' },
            { icon: 'fa-solid fa-user-doctor', title: 'UK Clinical Triage', desc: 'Reports are reviewed strictly to match your case with the optimal UK consultant and hospital.' },
            { icon: 'fa-solid fa-ban', title: 'Never Sold or Shared', desc: 'We never sell your data or share it with advertisers or commercial brokers under any circumstances.' },
            { icon: 'fa-solid fa-trash-can', title: 'Right to Immediate Erasure', desc: 'Request complete deletion of your conversation and medical reports at any time in one message.' }
        ],
        clauses: [
            {
                id: 's1', num: '01', tag: 'Scope & Controller', icon: 'fa-solid fa-building-shield',
                title: 'Policy Scope & Clinical Responsibility',
                body: 'This policy governs all personal and medical information you voluntarily share with <strong>VELLORA UK Ophthalmic Concierge</strong> via our website, WhatsApp, or email for coordinating medical care in the United Kingdom.',
                bullets: [
                    'Medical dossier handling is overseen directly by Dr. Morhaf Al Hamwi in alignment with UK GDPR and strict medical confidentiality principles.',
                    'We operate as a specialized ophthalmology concierge connecting you with GMC-registered ophthalmic consultants and CQC-regulated eye hospitals in Britain.'
                ]
            },
            {
                id: 's2', num: '02', tag: 'Data Collected', icon: 'fa-solid fa-file-medical',
                title: 'Information We Actually Receive',
                body: 'We follow strict data minimization and only request details necessary to triage your case and coordinate your trip:',
                bullets: [
                    '<strong>Identity & Travel Details:</strong> Full name, nationality/country of residence, preferred travel window, companions, and UK Visa / UK ETA status.',
                    '<strong>Medical Information (Special Category Data):</strong> Requested ophthalmic subspecialty, brief case notes, and any eye reports or scans (such as OCT retinal imaging, Pentacam corneal topography, and visual field tests) you choose to share via WhatsApp.',
                    '<strong>Hospitality Preferences (Optional):</strong> Airport VIP meet, private chauffeur, certified medical interpreter, or accommodation requests.'
                ],
                note: 'Important technical note: Typing into our website form does not transmit or save data to any server. Information only reaches our team when you actively tap “Send via WhatsApp” and confirm sending in the app.'
            },
            {
                id: 's3', num: '03', tag: 'Purpose of Use', icon: 'fa-solid fa-stethoscope',
                title: 'How We Use Your Information',
                body: 'Your information is used solely to deliver your requested clinical and concierge coordination:',
                bullets: [
                    'Conducting initial clinical triage to identify the most suitable UK ophthalmic consultant and eye center.',
                    'Scheduling priority in-person UK appointments or pre-travel video consultations.',
                    'Coordinating official UK Hospital Acceptance Letters to support Medical Visitor Visa applications when required.',
                    'Arranging only the VIP travel, translation, and accommodation services you explicitly select.'
                ]
            },
            {
                id: 's4', num: '04', tag: 'Limited Sharing', icon: 'fa-solid fa-handshake-angle',
                title: 'Strict Need-to-Know Sharing',
                body: 'We never share your file with third parties except where strictly necessary to deliver your care and with your knowledge:',
                bullets: [
                    '<strong>UK Eye Hospitals & Ophthalmic Consultants:</strong> Clinical eye reports are shared only with the designated treating eye hospital or consultant.',
                    '<strong>Certified Medical Interpreter:</strong> Provided only with relevant clinical context to ensure accurate consultation translation.',
                    '<strong>Hospitality & Chauffeur Partners:</strong> Receive only logistical details (name, arrival time, hotel) and never have access to medical reports.'
                ]
            },
            {
                id: 's5', num: '05', tag: 'Technical Transparency', icon: 'fa-solid fa-cookie-bite',
                title: 'Cookies & Local Browser Preferences',
                body: 'We respect your digital privacy as much as your medical confidentiality:',
                bullets: [
                    'VELLORA’s website uses zero advertising cookies, behavioral trackers, or third-party ad pixels.',
                    'We only use your browser’s <code>localStorage</code> to remember your visual theme preference (Ivory or Midnight).',
                    'Messages sent via WhatsApp are protected by WhatsApp’s end-to-end encryption and governed by WhatsApp’s privacy policy.'
                ]
            },
            {
                id: 's6', num: '06', tag: 'Security', icon: 'fa-solid fa-lock',
                title: 'Information Security & Confidentiality',
                body: 'We enforce practical safeguards to protect every dossier entrusted to us:',
                bullets: [
                    'Access to medical records is restricted strictly to authorized clinical coordination staff handling your case.',
                    'Any case summaries shown on our website are completely anonymized with zero identifying names, dates, or personal details.',
                    'Official treatment invoices are issued directly by the UK hospital in the patient’s name for complete financial clarity.'
                ]
            },
            {
                id: 's7', num: '07', tag: 'Retention', icon: 'fa-solid fa-clock-rotate-left',
                title: 'How Long We Retain Your File',
                body: 'We never retain personal or clinical records longer than necessary:',
                bullets: [
                    'Records are kept during active coordination, treatment in the UK, and post-treatment follow-up to ensure continuity of care.',
                    'If you decide not to proceed, you may request immediate deletion and we will erase your file within 7 working days unless legally required otherwise.'
                ]
            },
            {
                id: 's8', num: '08', tag: 'Your Rights', icon: 'fa-solid fa-scale-balanced',
                title: 'Your Data Rights & Direct Contact',
                body: 'You hold full control over your personal and medical data at no cost:',
                bullets: [
                    '<strong>Access & Rectification:</strong> Request a copy of your records or ask us to correct any inaccurate detail.',
                    '<strong>Withdrawal & Erasure:</strong> Withdraw consent and request permanent deletion of your file at any time.',
                    '<strong>Direct Privacy Contact:</strong> Email <a href="mailto:Vellora.medtravel@gmail.com" class="font-en text-gold font-bold underline">Vellora.medtravel@gmail.com</a> or message our WhatsApp desk directly at <span class="font-en font-bold text-main" dir="ltr">+963 930 888 475</span>.'
                ]
            }
        ]
    }
};

function renderPage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const d = content[currentLang];
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.title = d.pageTitleTag;

    const textMap = {
        'lang-btn-label': d.langBtn, 'hdr-home-label': d.hdrHome, 'hdr-wa-label': d.hdrWa,
        'crumb-home': d.crumbHome, 'crumb-current': d.crumbCurrent, 'updated-text': d.updated,
        'hero-kicker': d.heroKicker, 'page-title': d.title, 'toc-title': d.tocTitle,
        'req-title': d.reqTitle, 'req-desc': d.reqDesc, 'req-btn': d.reqBtn,
        'm-req-title': d.reqTitle, 'm-req-desc': d.reqDesc, 'm-req-btn': d.reqBtn,
        'sidebar-terms-kicker': d.termsKicker, 'sidebar-terms-title': d.termsTitle, 'sidebar-home-text': d.homeText,
        'm-terms-text': d.termsTitle, 'm-home-text': d.hdrHome,
        'footer-about-title': d.footerAbout, 'footer-bio': d.footerBio, 'footer-quick-links-title': d.footerLinks,
        'footer-link-home': d.fHome, 'footer-link-centers': d.fCenters, 'footer-link-studio': d.fStudio, 'footer-link-terms': d.fTerms,
        'footer-contact-title': d.footerContact, 'footer-location': d.footerLoc, 'footer-partners-link': d.footerPartners,
        'footer-copyright': d.footerCopy, 'footer-privacy': d.fPriv, 'footer-terms': d.fTerms
    };
    Object.entries(textMap).forEach(([id, v]) => setText(id, v));
    setHTML('page-lead', d.lead);

    const homeUrl = `index.html?lang=${currentLang}`;
    const termsUrl = `terms.html?lang=${currentLang}`;
    ['hdr-logo-link', 'hdr-home-btn', 'crumb-home', 'sidebar-home-link', 'm-home-link', 'ftr-logo-link', 'footer-link-home']
        .forEach(id => setHref(id, homeUrl));
    ['sidebar-terms-link', 'm-terms-link', 'footer-link-terms', 'footer-terms']
        .forEach(id => setHref(id, termsUrl));
    setHref('footer-link-centers', `${homeUrl}#centers`);
    setHref('footer-link-studio', `${homeUrl}#studio`);
    setHref('footer-privacy', `privacy.html?lang=${currentLang}`);

    setHTML('glance-grid', d.glance.map(g => `
        <div class="arch-card p-5 space-y-2.5">
            <div class="w-9 h-9 rounded-md bg-[var(--gold-soft)] border border-gold-line text-gold flex items-center justify-center"><i class="${g.icon} text-sm"></i></div>
            <h3 class="text-sm font-bold text-main">${g.title}</h3>
            <p class="text-xs text-secondary leading-relaxed">${g.desc}</p>
        </div>`).join(''));

    setHTML('toc-list', d.clauses.map((c, i) => `
        <a href="#${c.id}" data-clause="${c.id}" class="toc-link${i ? '' : ' is-active'}">
            <span class="toc-num">${c.num}</span>
            <span class="truncate">${c.title}</span>
        </a>`).join(''));

    setHTML('mobile-toc-track', d.clauses.map(c => `
        <a href="#${c.id}" class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-hairline text-[11px] font-bold text-secondary hover:border-gold-line hover:text-gold">
            <span class="font-serif-en text-gold">${c.num}</span>
            <span>${c.tag}</span>
        </a>`).join(''));

    setHTML('clauses-container', d.clauses.map(c => `
        <article id="${c.id}" class="clause-card">
            <div class="clause-header px-5 sm:px-6 py-4 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                    <span class="w-9 h-9 rounded-md bg-[var(--gold-soft)] border border-gold-line text-gold flex items-center justify-center shrink-0"><i class="${c.icon} text-sm"></i></span>
                    <div class="min-w-0">
                        <span class="text-[10px] font-bold text-gold block">${c.tag}</span>
                        <h2 class="font-display text-lg sm:text-xl text-main leading-snug">${c.title}</h2>
                    </div>
                </div>
                <span class="font-serif-en text-2xl font-bold text-gold/80 shrink-0">${c.num}</span>
            </div>
            <div class="p-5 sm:p-6 space-y-3.5">
                <p class="text-xs sm:text-sm text-secondary leading-relaxed">${c.body}</p>
                <ul class="space-y-2.5">${c.bullets.map(b => `
                    <li class="flex items-start gap-2.5 text-xs sm:text-sm text-secondary leading-relaxed">
                        <i class="fa-solid fa-check text-gold text-[10px] mt-1.5 shrink-0"></i><span>${b}</span>
                    </li>`).join('')}</ul>
                ${c.note ? `<div class="mt-4 p-3.5 rounded-md bg-subtle border border-gold-line text-xs text-main leading-relaxed flex items-start gap-2.5"><i class="fa-solid fa-circle-info text-gold mt-0.5 shrink-0"></i><span>${c.note}</span></div>` : ''}
            </div>
        </article>`).join(''));

    initTocSpy();
}

function toggleLanguage() { renderPage(currentLang === 'ar' ? 'en' : 'ar'); }

function initTocSpy() {
    tocObserver?.disconnect();
    const links = [...document.querySelectorAll('#toc-list .toc-link')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    tocObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            links.forEach(a => a.classList.toggle('is-active', a.dataset.clause === entry.target.id));
        }
    }), { rootMargin: '-22% 0px -65% 0px', threshold: 0.01 });
    document.querySelectorAll('.clause-card').forEach(el => tocObserver.observe(el));
}

document.addEventListener('click', e => {
    if (e.target.closest('a[href*="wa.me/"]')) { e.preventDefault(); launchWhatsApp(''); }
});

document.addEventListener('DOMContentLoaded', () => {
    const qLang = new URLSearchParams(location.search).get('lang');
    renderPage(qLang === 'en' ? 'en' : 'ar');
});