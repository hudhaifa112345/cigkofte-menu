/* Restaurant config + menu. One file per restaurant: change this file, not the code.
   Prices in Iraqi dinar. Option groups: type "one" (radio) or "many" (checkbox, up to max).
   In a "one" group with sets:true, the choice price replaces the base price; otherwise it is added. */
window.RESTAURANT = {
  slug: 'cigkofte',
  name: 'چي كفتة',
  branch: 'فرع فلسطين - حي الإدريسي',
  hours: '24 ساعة',
  open24: true,
  address: 'بغداد، فلسطين، حي الإدريسي، قرب حسينية أحمد الوائلي',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('حي الإدريسي فلسطين بغداد'),
  phone: '07750545444',
  phoneDisplay: '0775 054 5444',
  whatsapp: '9647750545444',
  countryCode: '+964',
  currency: 'د.ع',
  logo: 'assets/logo.jpg',
  cover: 'img/cover.webp',
  orderTypes: ['pickup', 'delivery'],
  theme: {
    // From the logo: deep green (prices, active states) and burnt orange (add, cart, confirm).
    bg: '#f7f6f2', card: '#fff', ink: '#15180f', ink2: '#3a3f33', muted: '#62665a', line: '#e7e5dd',
    brand: '#2c3d22', onBrand: '#fff', cta: '#b3522d', onCta: '#fff', ok: '#187a4f', bad: '#b42318'
  },
  // Carousels at the top of the menu, in order.
  carousels: [
    { title: 'العروض المميزة', ids: ['weight-meal', 'sushi', 'durum', 'bowl'] },
    { title: 'الأكثر طلبًا', ids: ['durum', 'weight-meal', 'shalgam', 'sauce-pom'] }
  ],
  categories: [
    {
      id: 'weight', name: 'وجبات چي كفتة', desc: 'تختار الوزن، وتتقدّم ويا خس وليمون.',
      items: [
        { id: 'weight-meal', name: 'وجبة چي كفتة بالوزن', img: 'img/weight.webp', desc: 'چي كفتة تركية متبّلة، تتقدّم ويا ورق خس وليمون.', price: 5000, from: true, tags: ['الأكثر طلبًا'],
          options: [{ name: 'الوزن', type: 'one', required: true, sets: true, choices: [
            { name: 'ربع كيلو (250 غرام)', price: 5000 }, { name: 'نص كيلو (500 غرام)', price: 10000 },
            { name: 'ثلاث ارباع الكيلو (750 غرام)', price: 15000 }, { name: 'كيلو (1000 غرام)', price: 20000 } ] }] }
      ]
    },
    {
      id: 'durum', name: 'الدورم', desc: 'لفّة لافاش تركي محشية چي كفتة، عادية لو دبل.',
      items: [
        { id: 'durum', name: 'دورم چي كفتة', img: 'img/durum.webp', desc: 'لافاش تركي، چي كفتة، خضار وصوص.', price: 2500, from: true, tags: ['الأكثر طلبًا'],
          options: [
            { name: 'الحجم', type: 'one', required: true, sets: true, choices: [{ name: 'عادية', price: 2500 }, { name: 'دبل', price: 3500 }] },
            { name: 'إضافات', type: 'many', max: 4, choices: [{ name: 'شبس', price: 1000 }, { name: 'حامض حلو', price: 500 }, { name: 'دبس رمان', price: 500 }, { name: 'صوص حار', price: 500 }] }
          ] }
      ]
    },
    {
      id: 'bowl', name: 'Bowl چي كفتة', desc: 'صحن كامل وخفيف.',
      items: [{ id: 'bowl', name: 'Bowl چي كفتة', img: 'img/bowl.webp', desc: 'كفتة ويا خضار وصوص.', price: 4000 }]
    },
    {
      id: 'sushi', name: 'سوشي چي كفتة', desc: 'لفّة مقطّعة على طريقة السوشي.',
      items: [{ id: 'sushi', name: 'سوشي چي كفتة', img: 'img/sushi.webp', desc: '200 غرام، لفّة مقطّعة ويا صوصات.', price: 6000, tags: ['جديد'] }]
    },
    {
      id: 'sauces', name: 'صوصات', desc: 'كل صوص بـ 500 دينار.',
      items: [
        { id: 'sauce-sweet', name: 'حامض حلو', img: 'img/sauce-sweet.webp', desc: 'صوص حامض حلو ويا الكفتة.', price: 500 },
        { id: 'sauce-pom', name: 'دبس رمان', img: 'img/sauce-pom.webp', desc: 'دبس رمان أصلي، حامض وحلو.', price: 500 },
        { id: 'sauce-hot', name: 'صوص حار', img: 'img/sauce-hot.webp', desc: 'للي يحب الحار.', price: 500, tags: ['حار'] }
      ]
    },
    {
      id: 'extras', name: 'إضافات', desc: '',
      items: [
        { id: 'lettuce', name: 'علبة خس وليمون', img: 'img/lettuce.webp', desc: 'ورق خس طازج وليمون.', price: 1500 },
        { id: 'lavash', name: 'خبز لافاش تركي', img: 'img/lavash.webp', desc: 'رغيف لافاش تركي طري.', price: 250 }
      ]
    },
    {
      id: 'drinks', name: 'مشروبات باردة', desc: 'باردة ومنعشة ويا الكفتة.',
      items: [
        { id: 'shalgam', name: 'شراب شلغم', tags: ['الأكثر طلبًا'], img: 'img/salgam.webp', desc: 'شراب الشلغم التركي.', price: 5000 },
        { id: 'lemon', name: 'ليمون ساده', img: 'img/lemon.webp', desc: 'ليمون بارد ومنعش.', price: 500 },
        { id: 'mint', name: 'ليمون ونعناع', img: 'img/mint.webp', desc: 'ليمون ويا نعناع طازج.', price: 500 }
      ]
    },
    {
      // Prices not on the paper menu: shown as "السعر عند الكاشير" and not orderable until set.
      id: 'snacks', name: 'سناكس', desc: 'اسأل الكاشير عن الأسعار.',
      items: [
        { id: 'takis', name: 'تاكيز الأزرق', img: 'img/takis.webp', desc: 'رولات ذرة حارة بنكهة الليمون.', price: null },
        { id: 'cheetos', name: 'شيتوز حار نار', img: 'img/cheetos.webp', desc: 'كرات جبن مقرمشة وحارة.', price: null, tags: ['حار'] },
        { id: 'doritos', name: 'دوريتوز الأخضر', img: 'img/doritos.webp', desc: 'رقائق ذرة بنكهة الأعشاب.', price: null }
      ]
    }
  ]
};
