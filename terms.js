const $ = id => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el && v != null) el.textContent = v; };
const setHTML = (id, v) => { const el = $(id); if (el && v != null) el.innerHTML = v; };
const setHref = (id, v) => { const el = $(id); if (el && v) el.href = v; };
const setNavLabel = (id, v) => { const span = $(id)?.querySelector('span'); if (span && v != null) span.textContent = v; };

const PHONE_DISPLAY = '+963 930 888 475';
const PHONE_LINK = 'https://wa.me/963930888475';

let currentLang = 'ar';
let headerCurrent = 0, headerTarget = 0, headerRafId = null;
let tocObserver, revealObserver;

const dict = {
    ar: {
        pageTitle: 'الشروط والأحكام | VELLORA فيلورا — طب وجراحة العيون',
        langBtn: 'English', back: 'الرئيسية', stickyHome: 'الرئيسية', hdrWa: 'واتساب', mmWa: 'واتساب مباشر',
        navLeadership: 'الإشراف الطبي', navCenters: 'مراكز العيون في بريطانيا', navJourney: 'رحلة المريض',
        navStudio: 'مكتب التنسيق الذكي', navPrivacy: 'سياسة الخصوصية', navTerms: 'الشروط والأحكام',
        crumbHome: 'الرئيسية', crumbCurrent: 'الشروط والأحكام', title: 'الشروط والأحكام',
        lead: 'باستخدامك موقع VELLORA وخدماتها توافق على الشروط التالية. اقرأها بهدوء، وإن كان لديك أي سؤال فنحن جاهزون للإجابة.',
        updated: 'آخر تحديث: 21 نوفمبر 2026', toc: 'محتويات الصفحة',
        sidebarPrivKicker: 'وثيقة ذات صلة', sidebarPrivTitle: 'سياسة الخصوصية والسرية الطبية',
        sidebarPrivDesc: 'اطّلع على كيفية تعاملنا مع بياناتك الطبية ومعلوماتك الشخصية وحقوقك الكاملة.',
        sidebarHomeText: 'العودة إلى الموقع الرئيسي',
        contactTitle: 'لأي سؤال بخصوص هذه الشروط', contactText: 'راسلنا عبر واتساب وسنرد عليك بأقرب وقت ممكن.', contactBtn: 'تواصل عبر واتساب',
        footerAboutTitle: 'عن فيلورا',
        footerBio: 'خدمات تنسيق طبي متخصصة لعلاج وجراحة العيون في بريطانيا، واستشارات كبار جراحي العيون البريطانيين، برعاية احترافية وسرّية تامة.',
        footerLinksTitle: 'روابط سريعة', footerLinkLeadership: 'الإشراف الطبي و د. مرهف', footerLinkCenters: 'مراكز العيون في بريطانيا',
        footerLinkJourney: 'رحلة المريض والحوكمة', footerLinkStudio: 'مكتب التنسيق الذكي', footerLinkFaq: 'الأسئلة الشائعة',
        footerContactTitle: 'التواصل المباشر', footerLocation: 'المملكة المتحدة • خدمة 24/7',
        copy: '© 2026 VELLORA UK Ophthalmic Concierge. جميع الحقوق محفوظة.',
        privacy: 'سياسة الخصوصية والسرية الطبية', terms: 'الشروط والأحكام', backHome: 'العودة إلى الموقع'
    },
    en: {
        pageTitle: 'Terms & Conditions | VELLORA Ophthalmology',
        langBtn: 'عربي', back: 'Home', stickyHome: 'Back to Home', hdrWa: 'WhatsApp', mmWa: 'Direct WhatsApp',
        navLeadership: 'Medical Oversight', navCenters: 'UK Eye Centers', navJourney: 'Patient Journey',
        navStudio: 'Concierge Studio', navPrivacy: 'Privacy Policy', navTerms: 'Terms & Conditions',
        crumbHome: 'Home', crumbCurrent: 'Terms & Conditions', title: 'Terms & Conditions',
        lead: 'By using the VELLORA website and services you agree to the terms below. Please read them calmly, and if you have any question we are happy to answer.',
        updated: 'Last updated: 21 November 2026', toc: 'On this page',
        sidebarPrivKicker: 'Related Document', sidebarPrivTitle: 'Privacy & Medical Confidentiality Policy',
        sidebarPrivDesc: 'Learn how we handle and protect your medical and personal details, and your full rights.',
        sidebarHomeText: 'Back to Main Website',
        contactTitle: 'Questions about these terms', contactText: 'Message us on WhatsApp and we will reply as soon as we can.', contactBtn: 'Contact us on WhatsApp',
        footerAboutTitle: 'About VELLORA',
        footerBio: 'Specialized UK ophthalmology concierge and senior eye surgeon coordination in Britain with complete discretion.',
        footerLinksTitle: 'Quick Links', footerLinkLeadership: 'Medical Oversight & Dr. Morhaf', footerLinkCenters: 'UK Eye Centers',
        footerLinkJourney: 'Patient Journey & Governance', footerLinkStudio: 'Concierge Studio', footerLinkFaq: 'FAQ',
        footerContactTitle: 'Direct Contact', footerLocation: 'United Kingdom • 24/7 Service',
        copy: '© 2026 VELLORA UK Ophthalmic Concierge. All rights reserved.',
        privacy: 'Privacy & Medical Confidentiality Policy', terms: 'Terms & Conditions', backHome: 'Back to the website'
    }
};

const glance = [
    { icon: 'fa-solid fa-handshake-angle', ar: ['خدمة تنسيق', 'ننسّق رحلتك العلاجية، والعلاج يقدّمه أطباء ومستشفيات مستقلون.'], en: ['A coordination service', 'We coordinate your care journey; treatment is provided by independent doctors and hospitals.'] },
    { icon: 'fa-solid fa-circle-check', ar: ['الحجز بتأكيد كتابي', 'لا يُعد الحجز نهائياً إلا بعد تأكيدنا لك عبر واتساب.'], en: ['Booking needs written confirmation', 'A booking is final only once we confirm it to you on WhatsApp.'] },
    { icon: 'fa-solid fa-passport', ar: ['نتكفل بالتأشيرة والقبول', 'ننجز إجراءات التأشيرة والقبول لدى المستشفى نيابةً عنك.'], en: ['We handle visa and admission', 'We complete the visa and hospital admission procedures on your behalf.'] },
    { icon: 'fa-solid fa-file-invoice-dollar', ar: ['تكاليف واضحة مسبقاً', 'نوضّح التكاليف المتوقعة قبل أن تلتزم بأي حجز.'], en: ['Costs explained upfront', 'We explain expected costs before you commit to any booking.'] }
];

const sections = [
    {
        id: 's1', icon: 'fa-solid fa-file-signature',
        ar: { t: 'القبول والنطاق', b: ['يقدّم موقع VELLORA (فيلورا) خدمة تنسيق طبي متخصص في طب وجراحة العيون في بريطانيا. باستخدامك هذا الموقع، أو بإرسال طلب عبر النموذج أو واتساب، فإنك تقرّ بأنك قرأت هذه الشروط وتوافق عليها.', 'إن لم توافق على أي جزء منها فنرجو عدم استخدام الموقع أو إرسال طلب.'] },
        en: { t: 'Acceptance and scope', b: ['The VELLORA website provides specialized ophthalmology and eye surgery coordination services in the UK. By using this website, or by sending a request through the form or WhatsApp, you confirm that you have read and agree to these terms.', 'If you do not agree with any part of them, please do not use the website or send a request.'] }
    },
    {
        id: 's2', icon: 'fa-solid fa-user-doctor',
        ar: { t: 'طبيعة خدماتنا', b: ['نحن جهة تنسيق وتسهيل متخصصة في طب وجراحة العيون: نساعدك في ترتيب المواعيد مع استشاريي ومستشفيات العيون في بريطانيا، والاستقبال والإقامة والمواصلات، ومرافقتك خلال الرحلة وتوجيهك في إجراءات التأشيرة.', 'العلاج والجراحة يقدّمهما استشاريو ومستشفيات العيون المستقلون الذين ننسّق معهم، ولكل منهم شروطه وسياساته. الفرز الأولي لفحوصات العين هدفه اختيار استشاري ومركز العيون الأنسب، ولا يُعد تشخيصاً ولا خطة علاج.', { note: 'المحتوى المنشور في هذا الموقع للتعريف بالخدمة فقط، وليس نصيحة طبية ولا بديلاً عن استشارة الطبيب. في الحالات الطارئة اتصل فوراً بخدمات الطوارئ في بلدك ولا تنتظر ردّنا.' }] },
        en: { t: 'The nature of our services', b: ['We are a specialized ophthalmology coordination and facilitation service: we help arrange appointments with UK ophthalmic consultants and eye hospitals, reception, accommodation and transport, accompany you during the trip and guide you through visa procedures.', 'Ophthalmic treatment and surgery are provided by the independent eye consultants and hospitals we coordinate with, each under its own terms and policies. The initial review of your eye scans is meant to select the most suitable ophthalmic consultant and eye center; it is not a diagnosis or a treatment plan.', { note: 'The content of this website describes our service only; it is not medical advice and does not replace consulting a doctor. In an emergency, call your local emergency services immediately and do not wait for our reply.' }] }
    },
    {
        id: 's3', icon: 'fa-solid fa-calendar-check',
        ar: { t: 'الطلبات والمواعيد', b: ['إرسال الطلب وحده لا يُنشئ التزاماً علينا. يُعتبر الحجز مؤكداً عندما نؤكده لك كتابياً عبر واتساب.', 'تخضع المواعيد لتوفر المستشارين والمستشفيات وسياساتهم، وقد تتغير أو تُلغى من جهتهم. وفي هذه الحالة سنبلغك ونسعى لترتيب بديل مناسب.'] },
        en: { t: 'Requests and appointments', b: ['Sending a request on its own does not bind us. A booking is confirmed when we confirm it to you in writing on WhatsApp.', 'Appointments depend on the availability and policies of the consultants and hospitals, and may be changed or cancelled by them. If that happens we will inform you and try to arrange a suitable alternative.'] }
    },
    {
        id: 's4', icon: 'fa-solid fa-clipboard-check',
        ar: { t: 'مسؤولياتك', b: ['لنتمكن من خدمتك بشكل صحيح، نرجو منك:', { list: ['تقديم معلومات ووثائق صحيحة وكاملة، وإبلاغنا بأي تغيير في حالتك الصحية أو خططك.', 'التأكد من صلاحية جواز السفر والوثائق المطلوبة للسفر والإقامة.', 'الالتزام بتعليمات الأطباء والمستشفيات ومواعيدهم.', 'إرسال الطلب بنفسك إن كنت بالغاً، أو عبر وليّ الأمر إن كان المريض قاصراً أو غير قادر على التصرف.'] }] },
        en: { t: 'Your responsibilities', b: ['So that we can serve you properly, we ask you to:', { list: ['Provide accurate and complete information and documents, and tell us about any change in your health or plans.', 'Make sure your passport and the documents required for travel and stay are valid.', 'Follow the instructions and appointment times of the doctors and hospitals.', 'Send the request yourself if you are an adult, or through a parent or legal guardian if the patient is a minor or unable to act.'] }] }
    },
    {
        id: 's5', icon: 'fa-solid fa-passport',
        ar: { t: 'التأشيرة والسفر', b: ['نتكفل بإنجاز إجراءات التأشيرة الطبية والحصول على القبول لدى المستشفى المعالج نيابةً عنك، ونتابع طلبك معك خطوة بخطوة حتى اكتماله.'] },
        en: { t: 'Visas and travel', b: ['We take care of completing your medical visa procedures and obtaining admission at the treating hospital on your behalf, and we follow your request with you step by step until it is complete.'] }
    },
    {
        id: 's6', icon: 'fa-solid fa-file-invoice-dollar',
        ar: { t: 'التكاليف والمدفوعات', b: ['رسوم العلاج والإقامة والمواصلات وغيرها يحدّدها مقدّمو الخدمة المستقلون ولهم شروطهم. نوضّح لك التكاليف المتوقعة والترتيبات المالية قبل أن تلتزم بأي حجز، وأي رسوم لخدماتنا نحن يُتفق عليها معك مسبقاً.', 'تختلف سياسات الإلغاء والاسترداد من مقدّم خدمة لآخر، ونبلغك بها قبل تأكيد الحجز.'] },
        en: { t: 'Costs and payments', b: ['Fees for treatment, accommodation, transport and other services are set by the independent providers, each under its own terms. We explain the expected costs and financial arrangements before you commit to any booking, and any fee for our own services is agreed with you in advance.', 'Cancellation and refund policies differ from one provider to another, and we tell you about them before a booking is confirmed.'] }
    },
    {
        id: 's7', icon: 'fa-solid fa-scale-balanced',
        ar: { t: 'النتائج الطبية وحدود المسؤولية', b: ['تختلف نتائج العلاج من حالة لأخرى، ولا نضمن أي نتيجة طبية. القرارات العلاجية يتخذها الأطباء المعالجون بحسب حالتك.', 'نبذل العناية المعقولة في اختيار مقدّمي الخدمة والتنسيق معهم، ولا نتحمل المسؤولية عن أفعال أو إهمال أطراف مستقلة، ولا عن ظروف خارجة عن إرادتنا كإغلاق الحدود أو إلغاء الرحلات أو تأخرها، وذلك بالقدر الذي يسمح به القانون. ولا يمتد هذا إلى ما لا يجوز قانوناً استثناؤه.'] },
        en: { t: 'Medical outcomes and limits of liability', b: ['Treatment results vary from case to case and we do not guarantee any medical outcome. Treatment decisions are made by the treating doctors according to your condition.', 'We take reasonable care in selecting and coordinating with providers. We are not responsible for the acts or omissions of independent parties, or for circumstances beyond our control such as border closures or cancelled or delayed travel, to the extent the law allows. This does not extend to anything that cannot lawfully be excluded.'] }
    },
    {
        id: 's8', icon: 'fa-solid fa-copyright',
        ar: { t: 'الاستخدام المقبول والملكية الفكرية', b: ['محتوى الموقع من نصوص وتصميم وشعار ملك لـ VELLORA أو مرخّص لها، ولا يجوز نسخه أو إعادة نشره دون إذن مسبق.', 'يُمنع استخدام الموقع بطريقة مخالفة للقانون، أو إرسال معلومات كاذبة أو مضلّلة، أو محاولة تعطيل الموقع أو الوصول غير المصرّح به إليه.'] },
        en: { t: 'Acceptable use and intellectual property', b: ['The website content, including text, design and logo, belongs to or is licensed to VELLORA and may not be copied or republished without prior permission.', 'You may not use the website unlawfully, send false or misleading information, or try to disrupt the website or gain unauthorised access to it.'] }
    },
    {
        id: 's9', icon: 'fa-solid fa-arrows-rotate',
        ar: { t: 'الخصوصية والتعديلات والتواصل', b: ['نتعامل مع بياناتك وفق <a class="privacy-inline font-bold text-main underline decoration-[#C49A52] decoration-2 underline-offset-4 hover:text-gold" href="privacy.html?lang=ar">سياسة الخصوصية والسرية الطبية</a>.', 'قد نعدّل هذه الشروط من وقت لآخر، ويظهر تاريخ آخر تحديث أعلى الصفحة. استمرارك في استخدام الموقع بعد التعديل يعني موافقتك على النسخة الجديدة. تخضع هذه الشروط للقانون المعمول به، ونرحّب بالتواصل معنا أولاً لحل أي خلاف ودياً.', { contact: true }] },
        en: { t: 'Privacy, changes and contact', b: ['We handle your data according to our <a class="privacy-inline font-bold text-main underline decoration-[#C49A52] decoration-2 underline-offset-4 hover:text-gold" href="privacy.html?lang=en">Privacy & Medical Confidentiality Policy</a>.', 'We may update these terms from time to time; the last-updated date appears at the top of the page. Continuing to use the website after a change means you accept the new version. These terms are governed by the applicable law, and we welcome you contacting us first so we can try to resolve any dispute amicably.', { contact: true }] }
    }
];

// Smooth Header Slide-Up on Footer Approach
function computeHeaderTarget() {
    const footer = document.querySelector('footer');
    if (!footer) { headerTarget = 0; return; }
    const vh = window.innerHeight || 800;
    const raw = Math.min(1, Math.max(0, (vh + 270 - footer.getBoundingClientRect().top) / 380));
    headerTarget = raw * raw * (3 - 2 * raw);
}

function applyHeaderTransform() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const shiftPx = headerCurrent * ((header.offsetHeight || 134) + 24);
    header.style.transform = `translate3d(0, ${(-shiftPx).toFixed(2)}px, 0)`;
    header.style.opacity = Math.max(0, 1 - headerCurrent).toFixed(3);
    header.style.pointerEvents = headerCurrent > 0.55 ? 'none' : '';
}

function tickHeaderSlide() {
    headerCurrent += (headerTarget - headerCurrent) * 0.14;
    if (Math.abs(headerTarget - headerCurrent) < 0.001) {
        headerCurrent = headerTarget;
        applyHeaderTransform();
        headerRafId = null;
        return;
    }
    applyHeaderTransform();
    headerRafId = requestAnimationFrame(tickHeaderSlide);
}

function scheduleHeaderSlide(snap) {
    computeHeaderTarget();
    if (snap) { headerCurrent = headerTarget; applyHeaderTransform(); return; }
    if (!headerRafId) headerRafId = requestAnimationFrame(tickHeaderSlide);
}

// Render Body & Bilingual Page
function renderBody(items, lang) {
    return items.map(it => {
        if (typeof it === 'string') return `<p class="text-sm sm:text-[15px] leading-8 text-secondary">${it}</p>`;
        if (it.list) return `<ul class="space-y-2.5">${it.list.map(li => `<li class="flex items-start gap-3 text-sm sm:text-[15px] leading-7 text-secondary"><i class="fa-solid fa-check mt-2 text-[10px] text-gold shrink-0"></i><span>${li}</span></li>`).join('')}</ul>`;
        if (it.note) return `<div class="dossier-note flex items-start gap-3 p-4"><i class="fa-solid fa-circle-info mt-1 text-gold shrink-0"></i><p class="text-sm leading-7 font-medium text-main">${it.note}</p></div>`;
        if (it.contact) return `
            <div class="bg-band border border-gold-line rounded-md p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="space-y-1">
                    <h3 class="font-display text-xl text-[#F7F3EA]">${dict[lang].contactTitle}</h3>
                    <p class="text-xs sm:text-sm text-band-muted">${dict[lang].contactText}</p>
                </div>
                <a href="${PHONE_LINK}" target="_blank" rel="noopener" class="btn-whatsapp inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold px-4 py-3 shrink-0">
                    <i class="fa-brands fa-whatsapp text-lg"></i>
                    <span>${dict[lang].contactBtn}</span>
                    <span class="font-en text-xs opacity-90" dir="ltr" style="direction: ltr; unicode-bidi: isolate;">${PHONE_DISPLAY}</span>
                </a>
            </div>`;
        return '';
    }).join('');
}

function render(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    const t = dict[currentLang];
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.pageTitle;

    const homeUrl = `index.html?lang=${currentLang}`;
    const privacyUrl = `privacy.html?lang=${currentLang}`;
    const termsUrl = `terms.html?lang=${currentLang}`;

    const textMap = {
        'lang-btn-label': t.langBtn, 'back-text': t.back, 'hdr-wa-label': t.hdrWa,
        'sticky-home-text': t.stickyHome, 'sticky-wa-text': t.mmWa,
        'crumb-home': t.crumbHome, 'crumb-current': t.crumbCurrent, 'updated-text': t.updated,
        'page-title': t.title, 'page-lead': t.lead, 'toc-title': t.toc,
        'sidebar-privacy-kicker': t.sidebarPrivKicker, 'sidebar-privacy-title': t.sidebarPrivTitle,
        'sidebar-privacy-desc': t.sidebarPrivDesc, 'sidebar-home-text': t.sidebarHomeText,
        'footer-about-title': t.footerAboutTitle, 'footer-bio': t.footerBio,
        'footer-quick-links-title': t.footerLinksTitle, 'footer-contact-title': t.footerContactTitle,
        'footer-location': t.footerLocation, 'footer-link-leadership': t.footerLinkLeadership,
        'footer-link-centers': t.footerLinkCenters, 'footer-link-journey': t.footerLinkJourney,
        'footer-link-studio': t.footerLinkStudio, 'footer-link-faq': t.footerLinkFaq,
        'footer-copy': t.copy, 'footer-privacy': t.privacy, 'footer-terms': t.terms, 'footer-back-text': t.backHome
    };
    Object.entries(textMap).forEach(([id, v]) => setText(id, v));

    setNavLabel('nav-link-leadership', t.navLeadership);
    setNavLabel('nav-link-centers', t.navCenters);
    setNavLabel('nav-link-journey', t.navJourney);
    setNavLabel('nav-link-studio', t.navStudio);
    setNavLabel('nav-link-privacy', t.navPrivacy);
    setNavLabel('nav-link-terms', t.navTerms);

    ['brand-link', 'back-link', 'crumb-home', 'sidebar-home-link', 'footer-logo-link', 'footer-back', 'sticky-home-link']
        .forEach(id => setHref(id, homeUrl));
    ['nav-link-privacy', 'sidebar-privacy-card', 'footer-privacy'].forEach(id => setHref(id, privacyUrl));
    setHref('footer-terms', termsUrl);
    ['leadership', 'centers', 'journey', 'studio'].forEach(sec => {
        setHref(`nav-link-${sec}`, `${homeUrl}#${sec}`);
        setHref(`footer-link-${sec}`, `${homeUrl}#${sec}`);
    });
    setHref('footer-link-faq', `${homeUrl}#faq`);

    setHTML('glance-grid', glance.map(g => `
        <div class="arch-card p-5 sm:p-6 text-center space-y-3">
            <div class="mx-auto w-11 h-11 rounded-md icon-badge flex items-center justify-center text-lg"><i class="${g.icon}"></i></div>
            <h3 class="font-bold text-main text-base">${g[currentLang][0]}</h3>
            <p class="text-xs sm:text-[13px] leading-6 text-secondary">${g[currentLang][1]}</p>
        </div>`).join(''));

    setHTML('toc-list', sections.map((s, i) => `
        <li>
            <a href="#${s.id}" data-toc="${s.id}" class="toc-link flex items-center gap-3 px-3 py-2 text-[13px]">
                <span class="font-en text-[11px] font-bold text-gold w-5 shrink-0">${String(i + 1).padStart(2, '0')}</span>
                <span>${s[currentLang].t}</span>
            </a>
        </li>`).join(''));

    setHTML('sections', sections.map((s, i) => `
        <section id="${s.id}" class="scroll-mt-40 arch-card p-6 sm:p-8 relative overflow-hidden reveal">
            <span class="font-serif-en absolute top-3 ltr:right-5 rtl:left-5 text-6xl sm:text-7xl font-bold text-gold opacity-10 select-none pointer-events-none">${String(i + 1).padStart(2, '0')}</span>
            <div class="flex items-center gap-3.5 pb-4 mb-5 border-b border-hairline relative">
                <div class="w-10 h-10 rounded-md icon-badge flex items-center justify-center shrink-0"><i class="${s.icon}"></i></div>
                <h2 class="font-display text-xl sm:text-2xl text-main">${s[currentLang].t}</h2>
            </div>
            <div class="space-y-4 relative">${renderBody(s[currentLang].b, currentLang)}</div>
        </section>`).join(''));

    document.querySelectorAll('.privacy-inline').forEach(a => { a.href = privacyUrl; });

    observeSections();
    initScrollReveal();
    scheduleHeaderSlide(true);
}

function toggleLanguage() { render(currentLang === 'ar' ? 'en' : 'ar'); }

function observeSections() {
    tocObserver?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    tocObserver = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) {
            document.querySelectorAll('.toc-link').forEach(a => a.classList.toggle('active', a.dataset.toc === e.target.id));
        }
    }), { rootMargin: '-25% 0px -65% 0px' });
    document.querySelectorAll('#sections section').forEach(el => tocObserver.observe(el));
}

function initScrollReveal() {
    const els = [...document.querySelectorAll('.reveal')];
    if (!els.length) return;
    revealObserver?.disconnect();
    document.documentElement.classList.add('js-reveal-ready');
    const showAll = () => els.forEach(el => el.classList.add('is-visible'));
    const check = () => {
        const vh = window.innerHeight || 800;
        els.forEach(el => { if (el.getBoundingClientRect().top <= vh + 80) el.classList.add('is-visible'); });
    };
    if ('IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(entries => entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('is-visible'); revealObserver.unobserve(e.target); }
        }), { threshold: 0.01 });
        els.forEach(el => revealObserver.observe(el));
    }
    check();
    window.addEventListener('scroll', check, { passive: true });
    setTimeout(showAll, 800);
}

// Events & Init
document.addEventListener('click', e => {
    if (!e.target.closest('a[href*="wa.me/"]')) return;
    e.preventDefault();
    const phone = '963930888475';
    const appUrl = `whatsapp://send?phone=${phone}`;
    const apiUrl = `https://api.whatsapp.com/send?phone=${phone}`;
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));
    if (isMobile) {
        const fb = setTimeout(() => { if (!document.hidden) location.href = apiUrl; }, 1800);
        const cancel = () => clearTimeout(fb);
        document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, { once: true });
        window.addEventListener('pagehide', cancel, { once: true });
    }
    location.href = appUrl;
});

window.addEventListener('scroll', () => {
    scheduleHeaderSlide(false);
    $('mobile-sticky-bar')?.classList.toggle('is-visible', window.scrollY > 320);
}, { passive: true });

window.addEventListener('resize', () => scheduleHeaderSlide(false), { passive: true });

document.addEventListener('DOMContentLoaded', () => {
    const qLang = new URLSearchParams(location.search).get('lang');
    render(qLang === 'en' ? 'en' : 'ar');
});