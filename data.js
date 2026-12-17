/* Restaurant config + menu. One file per restaurant: change this file, not the code.
   Prices in Iraqi dinar. An item either has one `price`, or `variants` (the customer picks one; each has its own price).
   price: null means the price is not on the menu yet: the item shows "السعر عند الكاشير" and cannot be ordered. */
window.RESTAURANT = {
  slug: 'cigkofte',
  name: 'چي كفتة',
  place: 'العراق / شارع فلسطين',
  tagline: 'أول چي كفتة تركية في بغداد',
  hours: '24 ساعة يومياً',
  open24: true,
  address: 'حي الإدريسي، شارع فلسطين، قرب حسينية أحمد الوائلي',
  phone: '07750545444',
  phoneDisplay: '0775 054 5444',
  whatsapp: '9647750545444',
  countryCode: '+964',
  currency: 'د.ع',
  logo: 'assets/logo.webp',
  cover: 'img/cover.webp',
  orderTypes: ['pickup', 'delivery'],
  // After sending, the customer can edit or cancel the order for this many minutes; after that the kitchen starts.
  cancelMinutes: 5,
  // Delivery area and fee range; the exact fee is confirmed on WhatsApp.
  delivery: { area: 'جانب الرصافة من بغداد فقط', from: 1500, to: 7000 },
  theme: {
    // From the logo: deep green (prices, active states) and burnt orange (add, cart, confirm).
    bg: '#f7f6f2', card: '#fff', ink: '#15180f', ink2: '#3a3f33', muted: '#62665a', line: '#e7e5dd',
    brand: '#2c3d22', onBrand: '#fff', cta: '#b3522d', onCta: '#fff', ok: '#187a4f', bad: '#b42318'
  },
  categories: [
    {
      id: 'weight', name: 'وجبات بالوزن', img: 'img/weight.webp', desc: 'تختار الوزن اللي يشبعك، والوجبة تجي ويا ورق خس وليمون.',
      items: [
        { id: 'weight-meal', name: 'وجبة چي كفتة بالوزن', img: 'img/weight.webp',
          desc: 'چي كفتة تركية متبّلة، ويا ورق خس طازج وليمون.', variantLabel: 'اختار الوزن',
          variants: [
            { name: 'ربع كيلو (250 غرام)', short: 'ربع كيلو', price: 5000 },
            { name: 'نص كيلو (500 غرام)', short: 'نص كيلو', price: 10000 },
            { name: 'ثلاث أرباع الكيلو (750 غرام)', short: 'ثلاث أرباع', price: 15000 },
            { name: 'كيلو كامل (1000 غرام)', short: 'كيلو', price: 20000 }
          ] }
      ]
    },
    {
      id: 'midye', name: 'المحار بالوزن', img: 'img/midye.webp', desc: 'محار محشي على الطريقة التركية، مستورد من إزمير وطازج يومياً. طعم البحر… على أصوله.',
      items: [
        { id: 'midye', name: 'محار محشي بالوزن', img: 'img/midye.webp',
          desc: 'محار من إزمير محشي رز متبّل، ويا ليمون طازج.', variantLabel: 'اختار الوزن',
          variants: [
            { name: '250 غرام', short: '250 غرام', note: 'حجم مثالي لشخص واحد', price: 7000 },
            { name: '500 غرام', short: '500 غرام', note: 'يكفي 1-2 شخص', price: 14000 },
            { name: '750 غرام', short: '750 غرام', note: 'يكفي 2-3 أشخاص', price: 21000 },
            { name: 'كيلو كامل', short: 'كيلو', note: 'وجبة عائلية لـ 3-4 أشخاص', price: 28000 }
          ] },
        { id: 'midye-jumbo', name: 'أحجام جامبو للطلبات الخاصة', img: 'img/midye.webp', ask: true,
          desc: '1.5 كيلو للعائلات الكبيرة، 2 كيلو للتجمعات، 3 كيلو للحفلات. السعر والموعد بالتنسيق ويانا.' }
      ]
    },
    {
      id: 'durum', name: 'الدورم', img: 'img/durum.webp', desc: 'لفّة لافاش تركي محشية چي كفتة، عادية لو دبل، ويا شبس إذا تحب.',
      items: [
        { id: 'durum', name: 'دورم چي كفتة', img: 'img/durum.webp',
          desc: 'خبز لافاش تركي، چي كفتة، خس، طماطة، خيار وصوص.', variantLabel: 'اختار الحجم',
          variants: [
            { name: 'عادية', price: 2500 },
            { name: 'دبل', price: 3500 },
            { name: 'عادية ويا شبس', short: 'عادية + شبس', price: 3500 },
            { name: 'دبل ويا شبس', short: 'دبل + شبس', price: 4500 }
          ] }
      ]
    },
    {
      id: 'bowl', name: 'Bowl', img: 'img/bowl.webp', desc: 'صحن كامل وخفيف.',
      items: [{ id: 'bowl', name: 'Bowl چي كفتة', img: 'img/bowl.webp', desc: 'چي كفتة ويا خضار مشكّلة وصوص.', price: 4000 }]
    },
    {
      id: 'sushi', name: 'سوشي', img: 'img/sushi.webp', desc: 'چي كفتة ملفوفة ومقطّعة على طريقة السوشي.',
      items: [{ id: 'sushi', name: 'سوشي چي كفتة', img: 'img/sushi.webp', desc: '200 غرام، لفّة مقطّعة ويا صوصات.', price: 6000 }]
    },
    {
      id: 'sauces', name: 'صوصات', img: 'img/sauce-pom.webp', desc: 'الصوص ويا الطلب بـ 500 دينار، والبطل الكامل بـ 5,000.',
      items: [
        { id: 'sauce-sweet', name: 'حامض حلو', img: 'img/sauce-sweet.webp', desc: 'صوص حامض حلو.', price: 500 },
        { id: 'sauce-pom', name: 'دبس رمان', img: 'img/sauce-pom.webp', desc: 'دبس رمان، حامض وحلو.', price: 500 },
        { id: 'sauce-hot', name: 'صوص حار', img: 'img/sauce-hot.webp', desc: 'للي يحب الحار.', price: 500 },
        { id: 'bottle-pom', name: 'بطل دبس رمان', img: 'img/bottle-pom.webp', tall: true, qtyLabel: 'كم بطل تريد؟', desc: 'بطل كامل تاخذه للبيت.', price: 5000 },
        { id: 'bottle-hot', name: 'بطل صوص حار', img: 'img/bottle-hot.webp', tall: true, qtyLabel: 'كم بطل تريد؟', desc: 'بطل كامل تاخذه للبيت.', price: 5000 }
      ]
    },
    {
      id: 'sides', name: 'جانبيات', img: 'img/lettuce.webp', desc: 'تكمّل بيها وجبتك.',
      items: [
        { id: 'lettuce', name: 'علبة خس وليمون', img: 'img/lettuce.webp', desc: 'ورق خس طازج ويا ليمون.', price: 1500 },
        { id: 'lavash', name: 'خبز لافاش تركي', img: 'img/lavash.webp', desc: 'رغيف لافاش تركي طري.', price: 250 }
      ]
    },
    {
      id: 'drinks', name: 'لبن ومشروبات', img: 'img/laban.webp', desc: 'لبن بارد بأربع نكهات، وشراب الشلغم التركي.',
      items: [
        { id: 'laban', qtyLabel: 'كم كوب تريد؟', name: 'لبن ساده', img: 'img/laban.webp', desc: 'لبن بارد على أصوله.', price: 500 },
        { id: 'laban-lemon', qtyLabel: 'كم كوب تريد؟', name: 'لبن وليمون', img: 'img/laban-lemon.webp', desc: 'لبن بارد ويا عصرة ليمون.', price: 500 },
        { id: 'laban-mint', qtyLabel: 'كم كوب تريد؟', name: 'لبن نعناع', img: 'img/laban-mint.webp', desc: 'لبن بارد ويا نعناع.', price: 500 },
        { id: 'laban-lemon-mint', qtyLabel: 'كم كوب تريد؟', name: 'لبن ليمون ونعناع', img: 'img/laban-lemon-mint.webp', desc: 'لبن بارد ويا ليمون ونعناع.', price: 500 },
        { id: 'shalgam', qtyLabel: 'كم كوب تريد؟', name: 'شراب شلغم', img: 'img/salgam.webp', desc: 'شراب الشلغم التركي.', price: 5000 }
      ]
    },
    {
      id: 'snacks', name: 'سناكس', img: 'img/takis.webp', desc: 'كل كيس بـ 1,000 دينار.',
      items: [
        { id: 'takis', name: 'تاكيز الأزرق', img: 'img/takis.webp', desc: 'رولات ذرة حارة بنكهة الليمون.', price: 1000 },
        { id: 'cheetos', name: 'شيتوز حار نار', img: 'img/cheetos.webp', desc: 'كرات جبن مقرمشة وحارة.', price: 1000 },
        { id: 'doritos', name: 'دوريتوز الأخضر', img: 'img/doritos.webp', desc: 'رقائق ذرة بنكهة الأعشاب.', price: 1000 }
      ]
    }
  ]
};
