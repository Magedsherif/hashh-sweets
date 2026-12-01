(function () {
  'use strict';

  var FLAVORS = {
    whiteVelvet: {
      id: 'whiteVelvet',
      ar: 'وايت فيلفيت',
      en: 'White Velvet',
      icing: '#f7f3ee',
      topping: '#b3263a'
    },
    goldenLotus: {
      id: 'goldenLotus',
      ar: 'جولدن لوتس',
      en: 'Golden Lotus',
      icing: '#c8894a',
      topping: '#8a5a2b'
    },
    chocoTornado: {
      id: 'chocoTornado',
      ar: 'تشوكو تورنيدو',
      en: 'Choco Tornado',
      icing: '#4a2516',
      topping: '#f7f3ee'
    },
    kinderBliss: {
      id: 'kinderBliss',
      ar: 'كيندر بليس',
      en: 'Kinder Bliss',
      icing: '#f2efe8',
      topping: '#5a3220'
    },
    ferreroRoyal: {
      id: 'ferreroRoyal',
      ar: 'فريرو رويال',
      en: 'Ferrero Royal',
      icing: '#6b3b1f',
      topping: '#c9a063'
    },
    raffaelloSnow: {
      id: 'raffaelloSnow',
      ar: 'رافايلو سنو',
      en: 'Raffaello Snow',
      icing: '#fbfaf6',
      topping: '#e9e2d0'
    },
    oreoCrush: {
      id: 'oreoCrush',
      ar: 'اوريو كراش',
      en: 'Oreo Crush',
      icing: '#f4f1ec',
      topping: '#1d1a1a'
    },
    pinkVelvet: {
      id: 'pinkVelvet',
      ar: 'بينك فيلفيت',
      en: 'Pink Velvet',
      icing: '#f4a6c0',
      topping: '#ffffff'
    },
    royalPistachio: {
      id: 'royalPistachio',
      ar: 'رويال بيستاشيو',
      en: 'Royal Pistachio',
      icing: '#a8c47a',
      topping: '#6f8f3a'
    },
    pastry: {
      id: 'pastry',
      ar: 'باستري',
      en: 'Pastry',
      icing: '#e9cf9a',
      topping: '#d9a35b'
    },
    raniMango: {
      id: 'raniMango',
      ar: 'راني مانجو',
      en: 'Rani Mango',
      icing: '#ffb347',
      topping: '#ff8c1a'
    },
    twistToot: {
      id: 'twistToot',
      ar: 'تويست توت',
      en: 'Twist Toot (Berry)',
      icing: '#8e2a5a',
      topping: '#d14b8f'
    }
  };

  var CATEGORIES = [
    {
      id: 'donuts',
      ar: 'دوناتس',
      en: 'Donuts',
      type: 'donut',
      items: [
        { id: 'donut-whiteVelvet', flavor: 'whiteVelvet', price: 40, isNew: false },
        { id: 'donut-goldenLotus', flavor: 'goldenLotus', price: 40, isNew: false },
        { id: 'donut-chocoTornado', flavor: 'chocoTornado', price: 40, isNew: false },
        { id: 'donut-kinderBliss', flavor: 'kinderBliss', price: 45, isNew: false },
        { id: 'donut-ferreroRoyal', flavor: 'ferreroRoyal', price: 45, isNew: false },
        { id: 'donut-raffaelloSnow', flavor: 'raffaelloSnow', price: 45, isNew: false },
        { id: 'donut-oreoCrush', flavor: 'oreoCrush', price: 45, isNew: false },
        { id: 'donut-pinkVelvet', flavor: 'pinkVelvet', price: 45, isNew: true },
        { id: 'donut-royalPistachio', flavor: 'royalPistachio', price: 50, isNew: true },
        { id: 'donut-pastry', flavor: 'pastry', price: 40, isNew: true },
        { id: 'donut-coming-soon', comingSoon: true }
      ]
    },
    {
      id: 'bambolini',
      ar: 'بامبوليني',
      en: 'Bambolini',
      type: 'bambolini',
      items: [
        { id: 'bamb-whiteVelvet', flavor: 'whiteVelvet', price: 40, isNew: false },
        { id: 'bamb-goldenLotus', flavor: 'goldenLotus', price: 40, isNew: false },
        { id: 'bamb-chocoTornado', flavor: 'chocoTornado', price: 40, isNew: false },
        { id: 'bamb-kinderBliss', flavor: 'kinderBliss', price: 45, isNew: false },
        { id: 'bamb-ferreroRoyal', flavor: 'ferreroRoyal', price: 45, isNew: false },
        { id: 'bamb-raffaelloSnow', flavor: 'raffaelloSnow', price: 45, isNew: false },
        { id: 'bamb-oreoCrush', flavor: 'oreoCrush', price: 45, isNew: true },
        { id: 'bamb-pinkVelvet', flavor: 'pinkVelvet', price: 45, isNew: true },
        { id: 'bamb-royalPistachio', flavor: 'royalPistachio', price: 50, isNew: true },
        { id: 'bamb-raniMango', flavor: 'raniMango', price: 45, isNew: true },
        { id: 'bamb-twistToot', flavor: 'twistToot', price: 45, isNew: true },
        { id: 'bamb-pastry', flavor: 'pastry', price: 40, isNew: true }
      ]
    },
    {
      id: 'miniDonuts',
      ar: 'ميني دوناتس',
      en: 'Mini Donuts',
      type: 'mini-donut',
      items: [
        { id: 'mdonut-whiteVelvet', flavor: 'whiteVelvet', price: 25, isNew: false },
        { id: 'mdonut-goldenLotus', flavor: 'goldenLotus', price: 25, isNew: false },
        { id: 'mdonut-chocoTornado', flavor: 'chocoTornado', price: 25, isNew: false },
        { id: 'mdonut-kinderBliss', flavor: 'kinderBliss', price: 30, isNew: false },
        { id: 'mdonut-ferreroRoyal', flavor: 'ferreroRoyal', price: 30, isNew: false },
        { id: 'mdonut-raffaelloSnow', flavor: 'raffaelloSnow', price: 30, isNew: false },
        { id: 'mdonut-oreoCrush', flavor: 'oreoCrush', price: 30, isNew: false },
        { id: 'mdonut-pinkVelvet', flavor: 'pinkVelvet', price: 30, isNew: true },
        { id: 'mdonut-royalPistachio', flavor: 'royalPistachio', price: 45, isNew: true },
        { id: 'mdonut-pastry', flavor: 'pastry', price: 25, isNew: true },
        { id: 'mdonut-coming-soon', comingSoon: true }
      ]
    },
    {
      id: 'miniBambolini',
      ar: 'ميني بامبوليني',
      en: 'Mini Bambolini',
      type: 'mini-bambolini',
      items: [
        { id: 'mbamb-whiteVelvet', flavor: 'whiteVelvet', price: 25, isNew: false },
        { id: 'mbamb-goldenLotus', flavor: 'goldenLotus', price: 25, isNew: false },
        { id: 'mbamb-chocoTornado', flavor: 'chocoTornado', price: 25, isNew: false },
        { id: 'mbamb-kinderBliss', flavor: 'kinderBliss', price: 30, isNew: false },
        { id: 'mbamb-ferreroRoyal', flavor: 'ferreroRoyal', price: 30, isNew: false },
        { id: 'mbamb-raffaelloSnow', flavor: 'raffaelloSnow', price: 30, isNew: false },
        { id: 'mbamb-oreoCrush', flavor: 'oreoCrush', price: 30, isNew: true },
        { id: 'mbamb-pinkVelvet', flavor: 'pinkVelvet', price: 30, isNew: true },
        { id: 'mbamb-royalPistachio', flavor: 'royalPistachio', price: 45, isNew: true },
        { id: 'mbamb-raniMango', flavor: 'raniMango', price: 30, isNew: true },
        { id: 'mbamb-twistToot', flavor: 'twistToot', price: 30, isNew: true },
        { id: 'mbamb-pastry', flavor: 'pastry', price: 25, isNew: true }
      ]
    },
    {
      id: 'boxes',
      ar: 'بوكسات وعروض',
      en: 'Boxes & Offers',
      type: 'box',
      noteAr: 'نصف العدد كلاسيك والنصف الآخر بامبوليني',
      noteEn: 'Half of the count is classic donuts and the other half is bambolini',
      items: [
        { id: 'box-3', ar: 'بوكس 3 قطع', en: 'Box of 3 Pieces', price: 120, pieces: 3, boxStyle: 'classic' },
        { id: 'box-6-mini', ar: 'بوكس 6 قطع ميني', en: 'Box of 6 Mini Pieces', price: 130, pieces: 6, boxStyle: 'mini' },
        { id: 'box-8-mini', ar: 'بوكس 8 قطع ميني', en: 'Box of 8 Mini Pieces', price: 175, pieces: 8, boxStyle: 'mini' },
        { id: 'box-6', ar: 'بوكس 6 قطع', en: 'Box of 6 Pieces', price: 220, pieces: 6, boxStyle: 'classic' },
        { id: 'box-10-mini', ar: 'بوكس 10 قطع ميني', en: 'Box of 10 Mini Pieces', price: 220, pieces: 10, boxStyle: 'mini' },
        { id: 'box-4-4', ar: '4 كبير + 4 ميني', en: '4 Large + 4 Mini Box', price: 230, pieces: 8, boxStyle: 'mix' }
      ]
    }
  ];

  var BEST_SELLERS = [
    { categoryId: 'donuts', itemId: 'donut-kinderBliss' },
    { categoryId: 'donuts', itemId: 'donut-pastry' },
    { categoryId: 'donuts', itemId: 'donut-chocoTornado' },
    { categoryId: 'boxes', itemId: 'box-4-4' },
    { categoryId: 'donuts', itemId: 'donut-pinkVelvet' },
    { categoryId: 'donuts', itemId: 'donut-ferreroRoyal' },
    { categoryId: 'boxes', itemId: 'box-6-mini' }
  ];

  var CONTACT = {
    phoneDisplay: '01036265090',
    phoneHref: 'tel:+201036265090',
    whatsappNumber: '201036265090',
    whatsappUrl: 'https://wa.me/201036265090',
    instagramUrl: 'https://www.instagram.com/hashh.sweets',
    tiktokUrl: 'https://www.tiktok.com/@hashh.sweets',
    facebookUrl: 'https://www.facebook.com/hashhdonuts',
    menuPdfUrl: 'https://drive.google.com/file/d/1hvSronIqa1eF4RiB3AY9jJNnV78TRxko/view',
    logoRemoteUrl: 'https://ugc.production.linktr.ee/9ad1f2f4-9c0f-454b-af69-cfedbee497a4_--2.png?io=true&size=avatar-v3_0'
  };

  var I18N = {
    ar: {
      brandName: 'هَشّ',
      brandSub: 'HASHH DONUTS',
      navHome: 'الرئيسية',
      navMenu: 'المنيو',
      navBest: 'الأكثر مبيعاً',
      navBoxes: 'البوكسات',
      navWhy: 'ليه هش',
      navContact: 'تواصل',
      cartBtnLabel: 'السلة',
      heroBadge: 'دمياط 📍 • توصيل لكل المحافظة',
      heroTitle: 'في ناس بتعمل دونتس… وفي هَشّ 😉',
      heroSubtitle: 'دوناتس وبامبوليني Fresh بالطلب — بتتخبز يومياً وتوصلك سخنة وطازة لحد باب بيتك.',
      heroCtaOrder: 'اطلب دلوقتي',
      heroCtaWhatsapp: 'واتساب',
      heroFlavorsLabel: 'جرّب النكهات في الـ 3D:',
      scrollHint: 'اسحب لتحت واكتشف المنيو',
      marqueeItems: [
        'دوناتس Fresh بالطلب',
        'بتوصلك سخنة وطازة',
        'دمياط 📍',
        'توصيل لكل محافظة دمياط',
        'Baked Daily • Fresh & Delicious',
        'Sweet Moments Start Here.'
      ],
      whyTag: 'ليه تختار هَشّ؟',
      whyTitle: 'سر الطعم اللي يخليك تطلب تاني',
      whyCards: [
        {
          icon: '🔥',
          title: 'Fresh بالطلب',
          desc: 'كل قطعة بتتجهز مخصوص لطلبك بكميات يومية محدودة عشان تضمن أعلى جودة وقوام هش.'
        },
        {
          icon: '🛵',
          title: 'سخنة وطازة لحد باب البيت',
          desc: 'توصيل سريع لكل أنحاء محافظة دمياط، بتوصلك طازة كأنها لسه طالعة من المطبخ.'
        },
        {
          icon: '🍩',
          title: 'Baked Daily',
          desc: 'نكهات غنية من كيندر، بيستاشيو، لوتس، وفيريرو مع عجينة خفيفة وحشوات بامبوليني كريمي.'
        }
      ],
      menuTag: 'منيو هَشّ',
      menuTitle: 'اختار طعمك المفضل',
      sauceNote: 'إضافة صوص +10 جنيه',
      viewPdfText: 'شوف المنيو الأصلي PDF',
      addBtn: '+ أضف',
      addedToast: 'تمت الإضافة للسلة',
      newBadge: 'جديد',
      miniTag: 'ميني',
      comingSoonTitle: 'قريباً',
      comingSoonDesc: 'نكهة جديدة بنحضّرها قريب',
      currency: 'ج.م',
      bestTag: 'اختيارات الجمهور',
      bestTitle: 'الأكثر مبيعاً',
      bestSubtitle: 'لف الكاروسيل واختار أكثر النكهات اللي بيطلبوها في دمياط',
      prevBtn: 'السابق',
      nextBtn: 'التالي',
      statsTag: 'مجتمع هَشّ',
      statsTitle: 'أرقامنا على السوشيال ميديا',
      statTiktokFollowers: 'متابع على تيك توك',
      statTiktokLikes: 'إعجاب على تيك توك',
      statInstaFollowers: 'متابع على إنستجرام',
      contactTag: 'اطلب وتابعنا',
      contactTitle: 'تواصل معنا في دمياط',
      contactLocationTitle: 'التوصيل والمنطقة',
      contactLocationValue: 'دمياط – توصيل لكل محافظة دمياط',
      contactLocationSub: 'نعمل بنظام الطلب المسبق والتوصيل الساخن الطازج — للحجز والاستفسار ابعتلنا في أي وقت.',
      contactPhoneTitle: 'اتصل بنا',
      contactWaTitle: 'واتساب للطلبات',
      contactWaValue: 'اطلب سريع عبر واتساب',
      contactIgTitle: 'إنستجرام',
      contactTtTitle: 'تيك توك',
      contactFbTitle: 'فيسبوك',
      contactBigWaCta: 'ابعت طلبك على واتساب دلوقتي',
      footerSlogan: 'Sweet Moments Start Here. • في ناس بتعمل دونتس وفي هش',
      footerCopy: '© 2026 HASHH Donuts — جميع الحقوق محفوظة',
      cartTitle: 'سلة الطلبات',
      cartEmpty: 'سلتك فاضية دلوقتي — ضيف دوناتس أو بوكس من المنيو!',
      cartSauceLabel: 'صوص +10',
      cartTotalLabel: 'الإجمالي',
      cartNamePlaceholder: 'الاسم',
      cartPhonePlaceholder: 'رقم الموبايل',
      cartAddressPlaceholder: 'العنوان (المنطقة في دمياط)',
      cartNotesPlaceholder: 'ملاحظات إضافية (اختياري)',
      cartSubmitWa: 'ابعت الطلب على واتساب',
      cartClear: 'تفريغ السلة',
      cartValidationError: 'من فضلك ضيف أصناف للسلة واكتب الاسم ورقم الموبايل.',
      qtyRemoveLabel: 'حذف',
      saucePrice: 10
    },
    en: {
      brandName: 'HASHH',
      brandSub: 'DONUTS • DAMIETTA',
      navHome: 'Home',
      navMenu: 'Menu',
      navBest: 'Best Sellers',
      navBoxes: 'Boxes',
      navWhy: 'Why Hashh',
      navContact: 'Contact',
      cartBtnLabel: 'Cart',
      heroBadge: 'Damietta 📍 • Governorate-Wide Delivery',
      heroTitle: 'Some make donuts… and there is HASHH 😉',
      heroSubtitle: 'Fresh made-to-order Donuts & Bambolini — baked daily and delivered warm straight to your door.',
      heroCtaOrder: 'Order Now',
      heroCtaWhatsapp: 'WhatsApp',
      heroFlavorsLabel: 'Preview flavors in 3D:',
      scrollHint: 'Scroll down to explore the menu',
      marqueeItems: [
        'Fresh Made-to-Order Donuts',
        'Delivered Warm & Fresh',
        'Damietta 📍',
        'Delivery Across Damietta',
        'Baked Daily • Fresh & Delicious',
        'Sweet Moments Start Here.'
      ],
      whyTag: 'Why Hashh?',
      whyTitle: 'Crafted fresh for every single order',
      whyCards: [
        {
          icon: '🔥',
          title: 'Fresh to Order',
          desc: 'Limited daily batches prepared fresh per order so every bite stays airy, fluffy, and rich.'
        },
        {
          icon: '🛵',
          title: 'Warm to Your Door',
          desc: 'Fast delivery across Damietta Governorate, arriving warm and fresh right from our kitchen.'
        },
        {
          icon: '🍩',
          title: 'Baked Daily',
          desc: 'Signature toppings from Kinder, Pistachio, Lotus, and Ferrero over classic donuts and creamy bambolini.'
        }
      ],
      menuTag: 'HASHH Menu',
      menuTitle: 'Pick Your Favorite Flavor',
      sauceNote: 'Add Extra Sauce +10 EGP',
      viewPdfText: 'View Original PDF Menu',
      addBtn: '+ Add',
      addedToast: 'Added to cart',
      newBadge: 'New',
      miniTag: 'Mini',
      comingSoonTitle: 'Coming Soon',
      comingSoonDesc: 'A new flavor is baking soon',
      currency: 'EGP',
      bestTag: 'Crowd Favorites',
      bestTitle: 'Best Sellers',
      bestSubtitle: 'Spin the 3D showcase and pick Damietta’s most ordered flavors',
      prevBtn: 'Prev',
      nextBtn: 'Next',
      statsTag: 'HASHH Community',
      statsTitle: 'Our Social Presence',
      statTiktokFollowers: 'TikTok Followers',
      statTiktokLikes: 'TikTok Likes',
      statInstaFollowers: 'Instagram Followers',
      contactTag: 'Order & Follow',
      contactTitle: 'Reach Us in Damietta',
      contactLocationTitle: 'Delivery Area',
      contactLocationValue: 'Damietta – Delivery across Damietta Governorate',
      contactLocationSub: 'Fresh made-to-order delivery brand — message or call us anytime to reserve your box.',
      contactPhoneTitle: 'Call Us',
      contactWaTitle: 'Order on WhatsApp',
      contactWaValue: 'Quick WhatsApp Order',
      contactIgTitle: 'Instagram',
      contactTtTitle: 'TikTok',
      contactFbTitle: 'Facebook',
      contactBigWaCta: 'Send Your Order on WhatsApp',
      footerSlogan: 'Sweet Moments Start Here. • Baked Daily',
      footerCopy: '© 2026 HASHH Donuts — All rights reserved',
      cartTitle: 'Your Order Cart',
      cartEmpty: 'Your cart is empty — add donuts or a box from the menu!',
      cartSauceLabel: 'Sauce +10',
      cartTotalLabel: 'Total',
      cartNamePlaceholder: 'Your Name',
      cartPhonePlaceholder: 'Phone Number',
      cartAddressPlaceholder: 'Address (Area in Damietta)',
      cartNotesPlaceholder: 'Extra notes (optional)',
      cartSubmitWa: 'Send Order via WhatsApp',
      cartClear: 'Clear Cart',
      cartValidationError: 'Please add items to your cart and enter your name and phone number.',
      qtyRemoveLabel: 'Remove',
      saucePrice: 10
    }
  };

  window.HASHH_DATA = {
    FLAVORS: FLAVORS,
    CATEGORIES: CATEGORIES,
    BEST_SELLERS: BEST_SELLERS,
    CONTACT: CONTACT,
    I18N: I18N
  };
})();
