/* بيانات المتجر الافتراضية — بتتحفظ أول مرة في المتصفح وتتعدل من admin.html */
window.BESMAK_DEFAULTS = {
  settings: {
    shopName: "باسمك",
    tagline: "هدايا بالاسم — المنصورة",
    phone: "0100 0000 0000",
    whatsapp: "201000000000",
    address: "شارع الجمهورية، وسط البلد، المنصورة، الدقهلية",
    hours: "السبت – الخميس: 10ص – 10م\nالجمعة: 2م – 10م",
    delivery: "توصيل داخل المنصورة خلال 24–48 ساعة، والشحن لباقي المحافظات 2–4 أيام.",
    adminPassword: "besmak2026",
    currency: "ج.م"
  },
  categories: [
    { id: "mugs",   name: "مجات وأكواب",  order: 1 },
    { id: "frames", name: "براويز وإطارات", order: 2 },
    { id: "wood",   name: "حفر على خشب",  order: 3 },
    { id: "small",  name: "هدايا صغيرة",  order: 4 }
  ],
  products: [
    { id:"mug-ceramic", tags:["birthday","graduation"], audience:["him", "her", "colleague"], name:"مج سيراميك بالاسم", price:220, categoryId:"mugs", order:1, featured:true, active:true,
      image:"assets/products/mug-ceramic.webp",
      desc:"سيراميك أبيض 330 مل، الاسم محفور بالليزر وثابت مع الغسيل المتكرر. مناسب للشاي والقهوة والسحلب." },
    { id:"mug-travel", tags:["birthday","work"], audience:["him", "colleague"], name:"مج حراري بالاسم", price:320, categoryId:"mugs", order:2, featured:false, active:true,
      image:"assets/products/mug-travel.webp",
      desc:"ستانلس بغطاء محكم، يحفظ السخونة لحد 6 ساعات، والاسم محفور على الجسم بخط واضح." },
    { id:"glass-double", tags:["wedding","birthday"], audience:["her", "family"], name:"كوب زجاج دوبل بالاسم", price:280, categoryId:"mugs", order:3, featured:false, active:true,
      image:"assets/products/glass-double.webp",
      desc:"زجاج مزدوج الجدار، الاسم محفور بحفر رملي ناعم وبيبان زي نقش خفيف على الزجاج." },
    { id:"frame-wood", tags:["wedding","anniversary","graduation"], audience:["family", "her"], name:"برواز خشب بالاسم والتاريخ", price:450, categoryId:"frames", order:1, featured:true, active:true,
      image:"assets/products/frame-wood.webp",
      desc:"خشب زان طبيعي، الاسم والتاريخ محفورين تحت الصورة. مقاس 20×25 سم مع ستاند أو تعليق." },
    { id:"frame-acrylic", tags:["wedding","newborn"], audience:["her", "family"], name:"برواز أكريليك مضيء", price:380, categoryId:"frames", order:2, featured:false, active:true,
      image:"assets/products/frame-acrylic.webp",
      desc:"أكريليك شفاف على قاعدة إضاءة، الاسم محفور وبينوّر في الضلمة. هدية ليلة الحنة والأعياد." },
    { id:"frame-photo", tags:["newborn","family"], audience:["family"], name:"برواز صور بلوحة اسم", price:420, categoryId:"frames", order:3, featured:false, active:true,
      image:"assets/products/frame-photo.webp",
      desc:"برواز خشب مقاس A4 مع لوحة نحاس مطبوع عليها الاسم أو الجملة اللي تختارها." },
    { id:"wood-plaque", tags:["wedding","ramadan"], audience:["family"], name:"لوحة خشب محفورة", price:550, categoryId:"wood", order:1, featured:true, active:true,
      image:"assets/products/wood-plaque.webp",
      desc:"لوحة خشب موسكي 30×20 سم، حفر عميق للاسم أو الآية أو الجملة اللي تختارها. بتتعلق على الحيطة." },
    { id:"gift-box", tags:["birthday","ramadan"], audience:["her", "family"], name:"صندوق هدايا محفور", price:300, categoryId:"wood", order:2, featured:false, active:true,
      image:"assets/products/gift-box.webp",
      desc:"صندوق خشب بغطاء، الاسم محفور على الغطاء والتغليف جاهز للهدية على طول." },
    { id:"keychain", tags:["graduation","birthday"], audience:["colleague", "him"], name:"ميدالية مفاتيح خشب بالاسم", price:120, categoryId:"small", order:1, featured:false, active:true,
      image:"assets/products/keychain.webp",
      desc:"خشب خفيف بحلقة ستانلس، الاسم محفور على الوشين. أرخص هدية بالاسم وبتفرح." },
    { id:"necklace", tags:["wedding","anniversary"], audience:["her"], name:"سلسلة ستانلس بالاسم", price:260, categoryId:"small", order:2, featured:true, active:true,
      image:"assets/products/necklace.webp",
      desc:"ستانلس 316 طول 45 سم، الاسم محفور بالليزر على ميدالية مستديرة ومقاوم للمية." },
    { id:"box-name", tags:["birthday","graduation"], audience:["him","her","family"], name:"بوكس الاسم الكامل", price:520, categoryId:"small", order:3, featured:true, active:true,
      image:"assets/products/gift-box.webp",
      desc:"مج سيراميك بالاسم + ميدالية مفاتيح خشب + صندوق هدايا محفور، بيتجهزوا سوا في علبة واحدة بسعر أقل من إنك تطلبهم لوحدهم.",
      bundle:[{ id:"mug-ceramic", qty:1 }, { id:"keychain", qty:1 }, { id:"gift-box", qty:1 }] },
  ],
  shipping: [
    { id:"dakahlia", name:"الدقهلية (المنصورة)", price:40, eta:"٢٤–٤٨ ساعة", note:"توصيل داخل المنصورة" },
    { id:"cairo", name:"القاهرة", price:70, eta:"٢–٤ أيام عمل", note:"شحن خارج الدقهلية" },
    { id:"giza", name:"الجيزة", price:70, eta:"٢–٤ أيام عمل", note:"شحن خارج الدقهلية" },
    { id:"alex", name:"الإسكندرية", price:85, eta:"٢–٤ أيام عمل", note:"شحن خارج الدقهلية" },
    { id:"other", name:"باقي المحافظات", price:90, eta:"٣–٥ أيام عمل", note:"شحن، ويتأكد قبل الحفر" }
  ],
  audiences: [
    { id:"him", name:"لشاب" },
    { id:"her", name:"لبنت" },
    { id:"kid", name:"لطفل" },
    { id:"family", name:"للعيلة" },
    { id:"colleague", name:"لزميل شغل" }
  ],
  occasions: [
    { id:"birthday", name:"عيد ميلاد" },
    { id:"wedding", name:"زفاف وخطوبة" },
    { id:"newborn", name:"مولود جديد" },
    { id:"graduation", name:"تخرج" },
    { id:"ramadan", name:"رمضان والأعياد" },
    { id:"anniversary", name:"ذكرى سنوية" }
  ],
  reviews: [
    { name:"منة", city:"المنصورة", date:"نوفمبر ٢٠٢٦", product:"mug-ceramic", stars:5, text:"طلبت مج بالاسم لتخرج أخويا، الحفر طلع أحلى من الصور والتغليف كان تحفة." },
    { name:"أحمد ش.", city:"طلخا", date:"أكتوبر ٢٠٢٦", product:"", stars:5, text:"البرواز وصل في يومين والاسم محفور بجد مش استيكر. اتصلوا بيا يأكدوا الاسم قبل الحفر." },
    { name:"سارة", city:"المنصورة", date:"سبتمبر ٢٠٢٦", product:"keychain", stars:4, text:"طلبت ٣ ميداليات لأصحابي، السعر حلو والتغليف نضيف. هطلب تاني." }
  ],
  offers: [
    { id:"o-frames", type:"category", target:"frames", percent:15, title:"خصم 15% على البراويز", active:true },
    { id:"o-mug", type:"product", target:"mug-ceramic", percent:10, title:"خصم 10% على مج السيراميك", active:true },
    { id:"o-bogo", type:"bogo", target:"mugs", percent:0, title:"اشتري 2 والتالت هدية", active:true }
  ]
};
