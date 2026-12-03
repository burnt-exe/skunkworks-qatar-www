// Shared Qatar destinations and complete static language content.
export const destinations = {
  site: 'https://skunkworksqatar.com/',
  store: 'https://store.skunkworksqatar.com/',
  storeProducts: 'https://store.skunkworksqatar.com/collections/all',
  storePrivacy: 'https://store.skunkworksqatar.com/policies/privacy-policy',
  whatsapp: 'https://wa.me/97466770716',
  phone: '+974 6677 0716',
  telephone: 'tel:+97466770716',
  email: 'info@skunkworksqatar.com'
};

// Enable only after this exact host has working DNS, TLS and Qatar Shopify
// routing. Until then, Store leads to the local section and a Doha enquiry.
export const commerce = { ready: false };

export const locales = {
  ar: {
    language: 'ar', locale: 'ar-QA', direction: 'rtl',
    title: 'حلول تقنية للأعمال في قطر | Skunkworks قطر',
    description: 'تعرّف على Skunkworks قطر. ناقش احتياجات أعمالك من البرمجيات والحلول السحابية والذكاء الاصطناعي والتدريب مع فريقنا في الدوحة.',
    country: 'قطر', homeLabel: 'الصفحة الرئيسية لـ Skunkworks قطر',
    skip: 'انتقل إلى المحتوى',
    mainNavigation: 'التنقل الرئيسي', mobileNavigation: 'التنقل في قطر',
    menu: 'القائمة', closeMenu: 'إغلاق القائمة',
    about: 'من نحن', solutions: 'الحلول', services: 'الخدمات',
    approach: 'كيف نعمل', contact: 'تواصل معنا', store: 'متجر قطر',
    chat: 'تواصل عبر واتساب', location: 'الدوحة، قطر',
    heroTitle: ['تقنية تخدم', 'أعمالك في قطر.'],
    heroSummary: 'من اختيار البرمجيات المناسبة إلى التخطيط للخطوة التالية في أعمالك. تحدّث إلى فريقنا في الدوحة عن الحلول السحابية والذكاء الاصطناعي واحتياجات فريقك.',
    explore: 'استكشف الحلول', talk: 'تحدّث إلى فريقنا',
    enquiryDraft: 'مرحبًا Skunkworks قطر، أود مناقشة الاحتياجات التقنية لمؤسستي.',
    heroTopics: ['برمجيات وحلول سحابية', 'استشارات وتخطيط', 'تدريب ودعم'],
    aboutEyebrow: 'Skunkworks قطر',
    aboutTitle: 'نبدأ بأهداف أعمالك.',
    aboutText: 'Skunkworks قطر هي نقطة تواصلك المحلية للاستفسارات عن برمجيات الأعمال والحلول التقنية. أخبرنا بما تريد تحقيقه، وسنساعدك على استكشاف الخيارات وتحديد الخطوات المناسبة لمؤسستك.',
    aboutNote: 'تواصل مباشر مع فريق الدوحة، ومتطلبات واضحة، ونطاق عمل متفق عليه قبل البدء.',
    solutionsEyebrow: 'حلول لأعمالك',
    solutionsTitle: 'ما الذي يحتاجه فريقك للخطوة التالية؟',
    solutionsSummary: 'ابدأ بما تريد تحسينه في عملك. نناقش معك الخيارات المناسبة لبيئة عملك وأولوياتك.',
    solutionsItems: [
      { icon: 'workplace', title: 'بيئة عمل رقمية مترابطة', text: 'استكشف البريد الإلكتروني للأعمال ومشاركة الملفات وأدوات التعاون. ناقش مدى ملاءمة Microsoft 365 وطريقة ترخيصه لاحتياجات فريقك.', link: 'ناقش احتياجات بيئة العمل' },
      { icon: 'cloud', title: 'التخطيط للحلول السحابية', text: 'حدّد متطلبات الوصول إلى البيانات والأمان والعمل اليومي قبل الانتقال إلى السحابة. ابدأ بتقييم احتياجاتك وتحديد خطوات الانتقال المناسبة.', link: 'ناقش خطتك السحابية' },
      { icon: 'ai', title: 'ذكاء اصطناعي للاستخدام العملي', text: 'حدّد المهام التي يمكن أن تستفيد من الذكاء الاصطناعي، مع مراعاة صلاحيات الوصول إلى البيانات والمراجعة البشرية واحتياجات التدريب.', link: 'استكشف فرص الذكاء الاصطناعي' }
    ],
    servicesEyebrow: 'من الفكرة إلى خطة واضحة',
    servicesTitle: 'دعم القرارات التقنية في أعمالك.',
    servicesSummary: 'ناقش مع فريقنا في قطر ما تحتاجه من استشارات أو تنفيذ أو تدريب. نحدّد معك نطاق العمل وطريقة التسليم قبل الاتفاق.',
    servicesItems: [
      { title: 'البرمجيات والتراخيص', text: 'قارن خيارات البرمجيات وفقًا للمستخدمين والأجهزة ومتطلبات العمل.', details: ['مراجعة المتطلبات', 'مقارنة خيارات الترخيص', 'تأكيد الشروط وعرض السعر'] },
      { title: 'التخطيط للتنفيذ والتغيير', text: 'وضّح ما يلزم لتجهيز الحل أو الانتقال إليه قبل بدء العمل.', details: ['تحديد النطاق والأولويات', 'مراجعة متطلبات الانتقال', 'تحديد خطوات التسليم والمتابعة'] },
      { title: 'التدريب والدعم', text: 'ناقش المهارات والمساعدة التي يحتاجها فريقك لاستخدام أدواته بثقة.', details: ['تحديد الاحتياجات التدريبية', 'تمكين المستخدمين', 'تحديد احتياجات الدعم والمتابعة'] }
    ],
    approachEyebrow: 'كيف نعمل',
    approachTitle: 'خطوة واضحة في كل مرحلة.',
    approachItems: [
      { title: 'نفهم احتياجاتك', text: 'شاركنا أهدافك وأدواتك الحالية ومتطلبات فريقك والجدول الزمني الذي تتطلّع إليه.' },
      { title: 'نضع خطة واضحة', text: 'نناقش الخيارات ونوضّح نطاق العمل والمتطلبات والشروط التجارية.' },
      { title: 'نحدّد الخطوة التالية', text: 'نتفق على الإجراء المناسب، سواء كان شراء برمجيات أو التخطيط للتنفيذ أو التدريب أو المتابعة.' }
    ],
    storeEyebrow: 'متجر Skunkworks قطر',
    storeTitle: 'هل تبحث عن منتج أو ترخيص؟',
    storeSummary: 'المتجر هو وجهتك لتصفّح المنتجات والأسعار. وللاحتياجات التي تتطلّب استشارة، تواصل مع فريقنا في الدوحة.',
    storeVisit: 'انتقل إلى متجر قطر',
    storePending: 'نعمل على تجهيز متجر قطر على عنوانه الجديد. للاستفسار عن المنتجات والأسعار والطلبات، تواصل مع فريقنا في الدوحة.',
    storeEnquiry: 'استفسر عن المنتجات',
    storeDraft: 'مرحبًا Skunkworks قطر، أود الاستفسار عن المنتجات والتراخيص والأسعار.',
    storeProducts: 'منتجات المتجر', storePrivacy: 'سياسة خصوصية المتجر',
    contactTitle: 'لنناقش الخطوة التالية في أعمالك.',
    contactSummary: 'تواصل مع Skunkworks قطر للاستفسارات عن الحلول والبرمجيات والتدريب. أخبرنا باحتياجاتك، وسنناقش معك الخطوات المناسبة.',
    footerSummary: 'نقطة تواصلك في قطر للاستفسارات عن برمجيات الأعمال والحلول التقنية والتدريب.',
    footerNavigation: 'روابط قطر', exploreQatar: 'استكشف Skunkworks قطر', dohaContact: 'فريق الدوحة',
    storeFooterPending: 'عنواننا الجديد قيد التجهيز.',
    backToTop: 'العودة إلى أعلى الصفحة',
    runtime: { language: 'ar', locale: 'ar-QA', lightThemeLabel: 'التبديل إلى المظهر الفاتح', darkThemeLabel: 'التبديل إلى المظهر الداكن' }
  },
  en: {
    language: 'en', locale: 'en-QA', direction: 'ltr',
    title: 'Technology solutions in Qatar | Skunkworks Qatar',
    description: 'Meet Skunkworks Qatar. Discuss business software, cloud solutions, AI and training needs with our team in Doha.',
    country: 'Qatar', homeLabel: 'Skunkworks Qatar home',
    skip: 'Skip to content',
    mainNavigation: 'Main navigation', mobileNavigation: 'Qatar navigation',
    menu: 'Menu', closeMenu: 'Close menu',
    about: 'About', solutions: 'Solutions', services: 'Services',
    approach: 'How we work', contact: 'Contact', store: 'Qatar store',
    chat: 'Chat on WhatsApp', location: 'Doha, Qatar',
    heroTitle: ['Technology for', 'business in Qatar.'],
    heroSummary: 'From choosing the right software to planning your next business step. Talk to our Doha team about cloud solutions, practical AI and the needs of your people.',
    explore: 'Explore solutions', talk: 'Talk to our team',
    enquiryDraft: 'Hello Skunkworks Qatar, I would like to discuss my organisation’s technology needs.',
    heroTopics: ['Software & cloud', 'Advice & planning', 'Training & support'],
    aboutEyebrow: 'Skunkworks Qatar',
    aboutTitle: 'Your business goals come first.',
    aboutText: 'Skunkworks Qatar is your local point of contact for business software and technology enquiries. Tell us what you want to achieve, and we will help you explore the options and identify the right next steps for your organisation.',
    aboutNote: 'Direct conversations with the Doha team. Clear requirements. An agreed scope before work begins.',
    solutionsEyebrow: 'Solutions for your business',
    solutionsTitle: 'What does your team need next?',
    solutionsSummary: 'Start with what you want to improve. Explore options that fit the way your organisation works and what matters most to your team.',
    solutionsItems: [
      { icon: 'workplace', title: 'A connected workplace', text: 'Explore business email, shared files and collaboration tools. Discuss how Microsoft 365 and its licensing options fit the needs of your team.', link: 'Discuss your workplace' },
      { icon: 'cloud', title: 'A clear plan for the cloud', text: 'Consider data access, security and everyday operations before moving to the cloud. Start with your requirements and a practical migration plan.', link: 'Discuss your cloud plans' },
      { icon: 'ai', title: 'AI with a practical purpose', text: 'Identify tasks where AI could help, with attention to data permissions, human review and the training your people need.', link: 'Explore your AI opportunities' }
    ],
    servicesEyebrow: 'From an idea to a clear plan',
    servicesTitle: 'Support for your technology decisions.',
    servicesSummary: 'Discuss your advisory, implementation or training needs with our Qatar team. We will clarify the scope and delivery arrangements with you before agreement.',
    servicesItems: [
      { title: 'Software & licensing', text: 'Compare software choices against your users, devices and business requirements.', details: ['Requirements review', 'Licensing options', 'Confirmed terms and quotation'] },
      { title: 'Implementation planning', text: 'Understand what needs to be in place for a setup or migration before work begins.', details: ['Scope and priorities', 'Migration requirements', 'Delivery and handover planning'] },
      { title: 'Training & support', text: 'Discuss the skills and assistance your people need to use their tools with confidence.', details: ['Training needs', 'User adoption', 'Support and follow-up requirements'] }
    ],
    approachEyebrow: 'How we work',
    approachTitle: 'A clear next step, at every stage.',
    approachItems: [
      { title: 'Understand your needs', text: 'Share your goals, current tools, team requirements and preferred timeline.' },
      { title: 'Make a clear plan', text: 'Explore the options and clarify the scope, requirements and commercial terms.' },
      { title: 'Agree the next step', text: 'Decide how to move forward, whether that is software purchasing, implementation planning, training or follow-up.' }
    ],
    storeEyebrow: 'Skunkworks Qatar store',
    storeTitle: 'Looking for a product or licence?',
    storeSummary: 'The store is the place to browse products and prices. For requirements that need a conversation, speak to our Doha team.',
    storeVisit: 'Visit the Qatar store',
    storePending: 'We are preparing our new store address. For product information, pricing and orders, please contact our Doha team.',
    storeEnquiry: 'Ask about products',
    storeDraft: 'Hello Skunkworks Qatar, I would like to ask about products, licences and pricing.',
    storeProducts: 'Store products', storePrivacy: 'Store privacy policy',
    contactTitle: 'Let’s talk about your next step.',
    contactSummary: 'Contact Skunkworks Qatar about solutions, software or training. Tell us what you need, and we will discuss the next steps with you.',
    footerSummary: 'Your Qatar point of contact for business software, technology solutions and training enquiries.',
    footerNavigation: 'Qatar footer navigation', exploreQatar: 'Explore Skunkworks Qatar', dohaContact: 'Doha team',
    storeFooterPending: 'Our new address is being prepared.',
    backToTop: 'Back to top',
    runtime: { language: 'en', locale: 'en-QA', lightThemeLabel: 'Switch to light theme', darkThemeLabel: 'Switch to dark theme' }
  }
};
