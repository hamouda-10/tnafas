export type ProductCategory = 'all' | 'breath' | 'sound' | 'fragrance' | 'sleep';

export type VisualArtType =
  | 'photo-diffuser'
  | 'photo-candle'
  | 'photo-mist'
  | 'photo-speaker'
  | 'photo-mask'
  | 'photo-tea'
  | 'art-necklace'
  | 'art-cushion'
  | 'art-journal'
  | 'art-sandtimer'
  | 'art-earbuds'
  | 'art-chime'
  | 'art-lamp'
  | 'art-oil'
  | 'art-incense'
  | 'art-throw';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  image?: string;
  artType: VisualArtType;
  tagline: string;
  description: string;
  variants: string[];
  specs: Array<{ label: string; value: string }>;
  rating: number;
  reviewsCount: number;
  availability: 'متوفر' | 'إصدار محدود' | 'الأكثر طلباً';
  featured?: boolean;
}

export const CATEGORIES: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: 'جميع المنتجات' },
  { id: 'breath', label: 'أدوات التنفس' },
  { id: 'sound', label: 'الأصوات والأجهزة' },
  { id: 'fragrance', label: 'عطور وبخور بحري' },
  { id: 'sleep', label: 'النوم والاسترخاء' },
];

export const IMG = {
  diffuser: '/src/assets/images/prod_ceramic_diffuser_1797956992218.jpg',
  candle: '/src/assets/images/prod_sea_salt_candle_1797956991209.jpg',
  mist: '/src/assets/images/prod_sleep_mist_1797956992197.jpg',
  speaker: '/src/assets/images/prod_ocean_sound_speaker_1797956990399.jpg',
  mask: '/src/assets/images/prod_silk_sleep_mask_1797956992528.jpg',
  tea: '/src/assets/images/prod_ritual_tea_set_1797956993452.jpg',
};

export const PRODUCTS: Product[] = [
  {
    id: 'ceramic-diffuser-sukoon',
    name: 'فواحة سيراميك سكون',
    category: 'fragrance',
    categoryLabel: 'عطور وبخور بحري',
    price: 340,
    oldPrice: 410,
    image: IMG.diffuser,
    artType: 'photo-diffuser',
    tagline: 'بث رذاذ بارد صامت من الخزف المطفي.',
    description:
      'فواحة مصبوبة يدوياً من الخزف الأزرق الرمادي المطفي، تنشر الزيوت العطرية برذاذ فائق النعومة دون حرارة أو ضجيج، مع مؤقت إيقاف تلقائي مثالي لجلسات التنفس والنوم.',
    variants: ['أزرق ضبابي', 'أبيض حجري', 'رمادي عميق'],
    specs: [
      { label: 'السعة', value: '١٨٠ مل' },
      { label: 'التشغيل', value: 'حتى ٨ ساعات صامتة' },
      { label: 'الخامة', value: 'خزف طبيعي مطفي' },
    ],
    rating: 4.9,
    reviewsCount: 142,
    availability: 'الأكثر طلباً',
    featured: true,
  },
  {
    id: 'wave-pebble-speaker',
    name: 'مكبر أمواج أونديل الصغير',
    category: 'sound',
    categoryLabel: 'الأصوات والأجهزة',
    price: 495,
    image: IMG.speaker,
    artType: 'photo-speaker',
    tagline: '٢٤ تسجيلاً ساحلياً في حصاة خزفية ناعمة.',
    description:
      'مكبر صوت بتصميم حصاة بحرية ملساء مع واجهة مثقّبة على هيئة موجة، يضم ٢٤ مشهداً صوتياً مسجّلاً قرب الشواطئ الهادئة وممزوجاً للعمل بمستوى صوت منخفض ومريح للأذن ليلاً.',
    variants: ['عاجي وكحلي', 'رمادي لافندر'],
    specs: [
      { label: 'الأصوات', value: '٢٤ موجة مسجّلة' },
      { label: 'البطارية', value: '٢٢ ساعة تشغيل' },
      { label: 'المؤقت', value: '٣٠ / ٦٠ / ٩٠ دقيقة' },
    ],
    rating: 4.9,
    reviewsCount: 98,
    availability: 'الأكثر طلباً',
    featured: true,
  },
  {
    id: 'night-breeze-candle',
    name: 'شمعة نسيم الليل الشمعية',
    category: 'sleep',
    categoryLabel: 'النوم والاسترخاء',
    price: 165,
    image: IMG.candle,
    artType: 'photo-candle',
    tagline: 'شمع صويا نقي وفتيل خشبي يطقطق بهدوء.',
    description:
      'شمعة داخل كأس زجاجي مثلّج بدرجة الأزرق الساحلي، تمزج عبير ملح البحر الأبيض مع المريمية الناعمة وخشب الأرز. يمنحك فتيل الخشب الطبيعي طقطقة خافتة تهدئ الأعصاب قبل النوم.',
    variants: ['ملح البحر والمريمية', 'لافندر وأرز', 'ياسمين الليل'],
    specs: [
      { label: 'الوزن', value: '٢٦٠ غرام' },
      { label: 'مدة الاشتعال', value: '٥٥ ساعة' },
      { label: 'الشمع', value: 'صويا عضوي ١٠٠٪' },
    ],
    rating: 4.8,
    reviewsCount: 215,
    availability: 'متوفر',
    featured: true,
  },
  {
    id: 'deep-sleep-mist',
    name: 'بخاخ وسادة نوم عميق',
    category: 'fragrance',
    categoryLabel: 'عطور وبخور بحري',
    price: 145,
    oldPrice: 175,
    image: IMG.mist,
    artType: 'photo-mist',
    tagline: 'رشة لافندر فرنسي وبابونج للوسادة والأغطية.',
    description:
      'تركيبة خفيفة غير مسببة للبقع في زجاج كحلي معتم تحفظ الزيوت الطيارة من الضوء. صُمم البخاخ ليكون آخر خطوة في روتين المساء، يهيئ العقل للانفصال عن صخب اليوم.',
    variants: ['١٠٠ مل', '٢٠٠ مل عبوة إعادة تعبئة'],
    specs: [
      { label: 'النوتات', value: 'لافندر · بابونج · نيرولي' },
      { label: 'التركيبة', value: 'خالية من الكحول القاسي' },
      { label: 'الاستخدام', value: 'وسادة وأقمشة' },
    ],
    rating: 4.9,
    reviewsCount: 184,
    availability: 'متوفر',
    featured: true,
  },
  {
    id: 'mulberry-silk-mask',
    name: 'قناع نوم حرير طبيعي كحلي',
    category: 'sleep',
    categoryLabel: 'النوم والاسترخاء',
    price: 190,
    image: IMG.mask,
    artType: 'photo-mask',
    tagline: 'حرير توت نقي ٢٢ موم يحجب الضوء بلطف.',
    description:
      'مبطن بحرير التوت الطبيعي ١٠٠٪ من الجهتين لحماية البشرة الرقيقة حول العينين ومنح برودة لطيفة طوال الليل، مع شريط مرن ناعم لا يضغط على الرأس أثناء النوم الجانبي.',
    variants: ['كحلي عميق', 'فضي لافندر', 'رمادي حجري'],
    specs: [
      { label: 'الكثافة', value: '٢٢ موم حرير توت' },
      { label: 'حجب الضوء', value: '٩٩٪ عزل بصري' },
      { label: 'الملحق', value: 'كيس كتان للسفر' },
    ],
    rating: 4.9,
    reviewsCount: 163,
    availability: 'إصدار محدود',
    featured: true,
  },
  {
    id: 'chamomile-tea-ritual',
    name: 'طقم شاي البابونج والخزامى المسائي',
    category: 'sleep',
    categoryLabel: 'النوم والاسترخاء',
    price: 225,
    image: IMG.tea,
    artType: 'photo-tea',
    tagline: 'كوب خزف يدوي مع مصفاة نحاسية وأعشاب عضوية.',
    description:
      'ثلاثية طقوس المساء الدافئة: كوب خزف ياباني الملمس يحتفظ بحرارة الشاي برفق، مصفاة شاي نحاسية مثقّبة بدقة، وعلبة أعشاب عضوية كاملة من أزهار البابونج والخزامى.',
    variants: ['خلطة السكون المسائية', 'خلطة الهدوء والنعناع'],
    specs: [
      { label: 'سعة الكوب', value: '٢٤٠ مل' },
      { label: 'الأعشاب', value: '١٠٠ غرام عضوية' },
      { label: 'المصفاة', value: 'نحاس مصقول آمن' },
    ],
    rating: 4.8,
    reviewsCount: 87,
    availability: 'متوفر',
    featured: true,
  },
  {
    id: 'brass-breath-necklace',
    name: 'قلادة إيقاع التنفس النحاسية',
    category: 'breath',
    categoryLabel: 'أدوات التنفس',
    price: 210,
    artType: 'art-necklace',
    tagline: 'أنبوب تنفس يطيل الزفير لثماني ثوانٍ هادئة.',
    description:
      'أداة أنيقة من النحاس المصقول غير اللامع تُرتدى كقلادة يومية، تساعدك على تنظيم سرعة الزفير بهدوء تام أينما كنت، في المكتب أو أثناء السفر.',
    variants: ['نحاس مطفي', 'فضي مؤكسد', 'كحلي داكن'],
    specs: [
      { label: 'المادة', value: 'فولاذ طبي مطلي' },
      { label: 'طول السلسلة', value: '٦٠ سم قابلة للتعديل' },
      { label: 'الإيقاع', value: 'زفير ٨–١٠ ثوانٍ' },
    ],
    rating: 4.8,
    reviewsCount: 129,
    availability: 'متوفر',
  },
  {
    id: 'sea-linen-cushion',
    name: 'وسادة تأمل كتان بحري',
    category: 'breath',
    categoryLabel: 'أدوات التنفس',
    price: 295,
    artType: 'art-cushion',
    tagline: 'حشوة قشور الحنطة السوداء لدعم استقامة الظهر.',
    description:
      'وسادة تأمل مستديرة مغطاة بكتان طبيعي قابل للغسل بدرجة لون البحر الهادئ، تتشكل تلقائياً مع قوام جسمك لتثبيت الحوض وإرخاء الكتفين خلال الجلسات الطويلة.',
    variants: ['أزرق صخري', 'كتان طبيعي', 'رمادي ضبابي'],
    specs: [
      { label: 'القطر', value: '٣٨ سم · ارتفاع ١٤ سم' },
      { label: 'الحشوة', value: 'حنطة سوداء طبيعية' },
      { label: 'الغطاء', value: 'كتان نقي قابل للإزالة' },
    ],
    rating: 4.9,
    reviewsCount: 74,
    availability: 'متوفر',
  },
  {
    id: 'ritual-journal',
    name: 'دفتر طقوس الصباح والمساء',
    category: 'breath',
    categoryLabel: 'أدوات التنفس',
    price: 115,
    artType: 'art-journal',
    tagline: 'صفحات ورق قطني لتفريغ الذهن ومتابعة التنفس.',
    description:
      'دفتر مجلّد بالكتان الهادئ يضم ١٨٠ يوماً من تمارين الامتنان، مسارات مراقبة جودة النوم، وأسئلة مسائية قصيرة تمنح ذهنك خاتمة صافية قبل أن تطفئ الضوء.',
    variants: ['أزرق أونديل', 'عاجي حجري'],
    specs: [
      { label: 'الصفحات', value: '٢٢٤ صفحة ورق ١٢٠ غرام' },
      { label: 'التجليد', value: 'كتان فاخر مع فاصل حرير' },
      { label: 'المحتوى', value: 'عربي بالكامل' },
    ],
    rating: 4.7,
    reviewsCount: 91,
    availability: 'متوفر',
  },
  {
    id: 'silent-sand-timer',
    name: 'ساعة رملية صامتة ٤ دقائق',
    category: 'breath',
    categoryLabel: 'أدوات التنفس',
    price: 155,
    artType: 'art-sandtimer',
    tagline: 'مؤقت بصري أنيق لجلسة تنفس بعيداً عن الشاشة.',
    description:
      'منفوخة يدوياً من الزجاج الشفاف المحشو برمل كحلي فائق النعومة ينساب ببطء شديد خلال ٤ دقائق كاملة، لتضبط وقت جلستك دون إشعارات أو شاشات مضيئة.',
    variants: ['رمل كحلي', 'رمل رمادي لافندر'],
    specs: [
      { label: 'المدة', value: '٤ دقائق دقيقة' },
      { label: 'الارتفاع', value: '١٧ سم' },
      { label: 'الخامة', value: 'زجاج بوروسيليكات' },
    ],
    rating: 4.9,
    reviewsCount: 64,
    availability: 'إصدار محدود',
  },
  {
    id: 'sleep-acoustic-earbuds',
    name: 'سماعات نوم سيليكون ناعمة',
    category: 'sound',
    categoryLabel: 'الأصوات والأجهزة',
    price: 185,
    artType: 'art-earbuds',
    tagline: 'عزل ضوضاء خافت ومريحة تماماً للنوم الجانبي.',
    description:
      'مصنوعة من السيليكون الطبي فائق المرونة بتصميم مسطح لا يبرز خارج الأذن، تخفف ضجيج المدينة والشارع بمقدار ٢٧ ديسيبل لتسكن في هدوئك.',
    variants: ['رمادي ضبابي', 'كحلي ليلي'],
    specs: [
      { label: 'العزل الصوتي', value: '٢٧ ديسيبل SNR' },
      { label: 'المقاسات', value: '٤ أطراف سيليكون' },
      { label: 'العلبة', value: 'حافظة معدنية مصغرة' },
    ],
    rating: 4.8,
    reviewsCount: 156,
    availability: 'متوفر',
  },
  {
    id: 'harmonic-brass-chime',
    name: 'جرس تأمل نحاسي متزن',
    category: 'sound',
    categoryLabel: 'الأصوات والأجهزة',
    price: 270,
    artType: 'art-chime',
    tagline: 'رنين نقي ممتد لافتتاح جلسات السكون وإغلاقها.',
    description:
      'جرس يدوي الصنع مضبوط على تردد ٤٣٢ هرتز الدافئ، يصدر نغمة طويلة تتلاشى تدريجياً فتجذب الانتباه إلى اللحظة الحاضرة دون إرباك.',
    variants: ['نحاس مطروق', 'فضي داكن'],
    specs: [
      { label: 'التردد', value: '٤٣٢ هرتز طبيعي' },
      { label: 'زمن الرنين', value: 'حتى ١٨ ثانية' },
      { label: 'الملحق', value: 'مضرب خشبي ووسادة' },
    ],
    rating: 4.9,
    reviewsCount: 53,
    availability: 'إصدار محدود',
  },
  {
    id: 'twilight-sleep-lamp',
    name: 'مصباح غروب هادئ متدرج',
    category: 'sound',
    categoryLabel: 'الأصوات والأجهزة',
    price: 385,
    oldPrice: 440,
    artType: 'art-lamp',
    tagline: 'إضاءة دافئة تخفت تلقائياً بمحاذاة أنفاسك.',
    description:
      'مصباح خافت خالٍ من الضوء الأزرق، يرسم نبضاً ضوئياً بطيئاً يساعدك على مطابقة إيقاع الشهيق والزفير بصرياً حتى يغلبك النعاس فينطفئ وحده.',
    variants: ['ضوء عنبري ناعم', 'ضوء لؤلؤي دافئ'],
    specs: [
      { label: 'درجة اللون', value: '١٨٠٠–٢٤٠٠ كلفن' },
      { label: 'الوضع', value: 'إرشاد تنفس ضوئي' },
      { label: 'الشحن', value: 'USB-C · ١٢ ساعة' },
    ],
    rating: 4.9,
    reviewsCount: 112,
    availability: 'الأكثر طلباً',
  },
  {
    id: 'sea-salt-lavender-oil',
    name: 'زيت عطري: ملح البحر واللافندر',
    category: 'fragrance',
    categoryLabel: 'عطور وبخور بحري',
    price: 120,
    artType: 'art-oil',
    tagline: 'قطرات مركّزة نقية للفواحة أو ماء الاستحمام.',
    description:
      'مزيج عطري بارد ومتوازن من زيوت اللافندر الجبلي، الأوكالبتوس البحري، وقطرة من البرغموت الصافي، يمنح الغرفة إحساس هواء الفجر بعد المطر.',
    variants: ['٣٠ مل', '٥٠ مل'],
    specs: [
      { label: 'النقاء', value: 'زيوت طبيعية ١٠٠٪' },
      { label: 'العبوة', value: 'زجاج كهرماني بقطارة' },
      { label: 'الاستخدام', value: 'فواحات وجلسات بخار' },
    ],
    rating: 4.8,
    reviewsCount: 174,
    availability: 'متوفر',
  },
  {
    id: 'white-oud-coral-incense',
    name: 'أعواد بخور العود الأبيض والمرجان',
    category: 'fragrance',
    categoryLabel: 'عطور وبخور بحري',
    price: 135,
    artType: 'art-incense',
    tagline: '٤٠ عوداً قليل الدخان برائحة خشبية بحرية ناعمة.',
    description:
      'أعواد بخور مصاغة بتركيز منخفض الدخان من خشب الصندل والعود الأبيض ولمسة أملاح معدنية، مع قاعدة حجرية صغيرة تحفظ الرماد بأناقة.',
    variants: ['العود الأبيض والمرجان', 'خشب الأرز والمسك'],
    specs: [
      { label: 'العدد', value: '٤٠ عوداً + حامل حجري' },
      { label: 'زمن الاحتراق', value: '٣٥ دقيقة للعود' },
      { label: 'الكثافة', value: 'دخان لطيف ومنخفض' },
    ],
    rating: 4.8,
    reviewsCount: 88,
    availability: 'متوفر',
  },
  {
    id: 'weighted-knit-throw',
    name: 'بطانية استرخاء محبوكة بثقل لطيف',
    category: 'sleep',
    categoryLabel: 'النوم والاسترخاء',
    price: 620,
    oldPrice: 720,
    artType: 'art-throw',
    tagline: 'ضغط متوازن يهدئ الجهاز العصبي أثناء القراءة والنوم.',
    description:
      'محبوكة يدوياً بضفائر قطنية عريضة تسمح بمرور الهواء بحرية فلا تسبب حرارة زائدة، وتوزّع وزناً هادئاً يضاهي ٤.٥ كجم لمنح الجسم شعوراً بالأمان العميق.',
    variants: ['أزرق ضبابي (٤.٥ كجم)', 'رمادي عميق (٦ كجم)'],
    specs: [
      { label: 'الوزن', value: '٤.٥ كجم / ٦ كجم' },
      { label: 'المقاس', value: '١٣٠ × ١٨٠ سم' },
      { label: 'الخامة', value: 'قطن طبيعي محبوك' },
    ],
    rating: 5.0,
    reviewsCount: 67,
    availability: 'إصدار محدود',
  },
];

export interface BundleOffer {
  id: string;
  title: string;
  subtitle: string;
  items: string[];
  price: number;
  originalPrice: number;
  savingsLabel: string;
  image: string;
  productIds: string[];
}

export const BUNDLES: BundleOffer[] = [
  {
    id: 'bundle-evening-calm',
    title: 'باقة سكون المساء الكاملة',
    subtitle: 'كل ما تحتاجه لتبديل إيقاع الغرفة قبل النوم بساعة.',
    items: ['فواحة سيراميك سكون', 'بخاخ وسادة نوم عميق', 'زيت ملح البحر واللافندر'],
    price: 515,
    originalPrice: 605,
    savingsLabel: 'وفر ٩٠ ر.س',
    image: IMG.diffuser,
    productIds: ['ceramic-diffuser-sukoon', 'deep-sleep-mist', 'sea-salt-lavender-oil'],
  },
  {
    id: 'bundle-deep-ocean-sleep',
    title: 'باقة النوم البحري العميق',
    subtitle: 'عزل الصوت والضوء والدفء في صندوق كتان واحد.',
    items: ['مكبر أمواج أونديل الصغير', 'قناع نوم حرير طبيعي كحلي', 'شمعة نسيم الليل الشمعية'],
    price: 730,
    originalPrice: 850,
    savingsLabel: 'وفر ١٢٠ ر.س',
    image: IMG.speaker,
    productIds: ['wave-pebble-speaker', 'mulberry-silk-mask', 'night-breeze-candle'],
  },
];

export const TESTIMONIALS = [
  {
    name: 'سارة العتيبي',
    role: 'مصممة داخلية · الرياض',
    quote:
      'كنت أقضي أكثر من ساعة أتقلب قبل النوم. بعد استخدام بخاخ الوسادة مع جلسة الخمس دقائق في أونديل، صار المساء أهدأ جزء في يومي.',
  },
  {
    name: 'طارق المنصور',
    role: 'طبيب أسنان · جدة',
    quote:
      'فواحة السيراميك ومكبر الأمواج غيرّا أجواء العيادة والبيت معاً. صوت المد خافت ونقي ولا يشعرك أبداً بأنه تسجيل مكرر.',
  },
  {
    name: 'لمى الحسن',
    role: 'كاتبة ومحررة · الدوحة',
    quote:
      'تفاصيل التغليف وجودة الحرير ودفتر الطقوس تشبه قطعاً فنية في المتحف. تجربة الموقع نفسها تجعلك تتنفس ببطء.',
  },
];

export const FAQS = [
  {
    q: 'هل تتوفر خدمة الشحن لجميع مدن المملكة والخليج؟',
    a: 'نعم، نشحن يومياً إلى جميع مدن المملكة ودول الخليج خلال ٢ إلى ٤ أيام عمل، والشحن مجاني بالكامل للطلبات التي تتجاوز ٣٥٠ ر.س.',
  },
  {
    q: 'هل الزيوت العطرية والبخاخات آمنة للاستخدام اليومي؟',
    a: 'جميع تركيبات أونديل مستخلصة من زيوت نباتية طبيعية ١٠٠٪ وخالية من الكحول القاسي والبارابين والأصباغ الصناعية.',
  },
  {
    q: 'كيف أبدأ استخدام تمارين التنفس والأصوات على الموقع؟',
    a: 'اضغط على زر «ابدأ التنفس» في أي وقت لفتح المرشد التفاعلي، أو اضغط على أيقونة التشغيل للاستماع الفوري إلى أمواج البحر الحية بدون تحميل أي تطبيق.',
  },
  {
    q: 'ما سياسة الاستبدال والاسترجاع؟',
    a: 'نضمن رضاك الكامل مع إمكانية الاستبدال أو الاسترجاع المجاني خلال ١٤ يوماً من تاريخ الاستلام، بشرط بقاء المنتج بحالته الأصلية.',
  },
];

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString('ar-SA')} ر.س`;
}
