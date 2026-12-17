/* Restaurant config + menu. One file per restaurant: change this file, not the code.
   Prices in Iraqi dinar. An item either has one `price`, or `variants` (the customer picks one; each has its own price).
   price: null means the price is not on the menu yet: the item shows "السعر عند الكاشير" and cannot be ordered. */
window.RESTAURANT = {
  slug: 'cigkofte',
  name: 'چي كفتة',
  tagline: 'نكهة تركية · لمسة عراقية',
  claim: 'أول چي كفتة تركية في بغداد',
  hours: '24 ساعة يومياً',
  open24: true,
  address: { line1: 'حي الإدريسي، شارع فلسطين', line2: 'قرب حسينية أحمد الوائلي · بغداد' },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('حسينية أحمد الوائلي، حي الإدريسي، شارع فلسطين، بغداد'),
  phone: '07750545444',
  phoneDisplay: '0775 054 5444',
  whatsapp: '9647750545444',
  countryCode: '+964',
  currency: 'د.ع',
  logo: 'assets/logo.webp',
  cover: 'img/cover.webp',
  orderTypes: ['pickup', 'delivery'],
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
      id: 'sauces', name: 'صوصات', img: 'img/sauce-pom.webp', desc: 'كل صوص بـ 500 دينار.',
      items: [
        { id: 'sauce-sweet', name: 'حامض حلو', img: 'img/sauce-sweet.webp', desc: 'صوص حامض حلو.', price: 500 },
        { id: 'sauce-pom', name: 'دبس رمان', img: 'img/sauce-pom.webp', desc: 'دبس رمان، حامض وحلو.', price: 500 },
        { id: 'sauce-hot', name: 'صوص حار', img: 'img/sauce-hot.webp', desc: 'للي يحب الحار.', price: 500 }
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
      id: 'drinks', name: 'مشروبات باردة', img: 'img/salgam.webp', desc: 'باردة ومنعشة ويا الكفتة.',
      items: [
        { id: 'shalgam', name: 'شراب شلغم', img: 'img/salgam.webp', desc: 'شراب الشلغم التركي.', price: 5000 },
        { id: 'lemon', name: 'ليمون ساده', img: 'img/lemon.webp', desc: 'عصير ليمون بارد.', price: 500 },
        { id: 'mint', name: 'ليمون ونعناع', img: 'img/mint.webp', desc: 'ليمون ويا نعناع طازج.', price: 500 }
      ]
    },
    {
      id: 'snacks', name: 'سناكس', img: 'img/takis.webp', desc: 'أسعارها عند الكاشير.',
      items: [
        { id: 'takis', name: 'تاكيز الأزرق', img: 'img/takis.webp', desc: 'رولات ذرة حارة بنكهة الليمون.', price: null },
        { id: 'cheetos', name: 'شيتوز حار نار', img: 'img/cheetos.webp', desc: 'كرات جبن مقرمشة وحارة.', price: null },
        { id: 'doritos', name: 'دوريتوز الأخضر', img: 'img/doritos.webp', desc: 'رقائق ذرة بنكهة الأعشاب.', price: null }
      ]
    }
  ]
};
