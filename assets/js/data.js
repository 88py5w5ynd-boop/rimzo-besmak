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
    { id:"mug-ceramic", tags:["birthday","graduation"], name:"مج سيراميك بالاسم", price:220, categoryId:"mugs", order:1, featured:true, active:true,
      image:"assets/img/p-mug-ceramic.svg",
      desc:"سيراميك أبيض 330 مل، الاسم محفور بالليزر وثابت مع الغسيل المتكرر. مناسب للشاي والقهوة والسحلب." },
    { id:"mug-travel", tags:["birthday","work"], name:"مج حراري بالاسم", price:320, categoryId:"mugs", order:2, featured:false, active:true,
      image:"assets/img/p-mug-travel.svg",
      desc:"ستانلس بغطاء محكم، يحفظ السخونة لحد 6 ساعات، والاسم محفور على الجسم بخط واضح." },
    { id:"glass-double", tags:["wedding","birthday"], name:"كوب زجاج دوبل بالاسم", price:280, categoryId:"mugs", order:3, featured:false, active:true,
      image:"assets/img/p-glass-double.svg",
      desc:"زجاج مزدوج الجدار، الاسم محفور بحفر رملي ناعم وبيبان زي نقش خفيف على الزجاج." },
    { id:"frame-wood", tags:["wedding","anniversary","graduation"], name:"برواز خشب بالاسم والتاريخ", price:450, categoryId:"frames", order:1, featured:true, active:true,
      image:"assets/img/p-frame-wood.svg",
      desc:"خشب زان طبيعي، الاسم والتاريخ محفورين تحت الصورة. مقاس 20×25 سم مع ستاند أو تعليق." },
    { id:"frame-acrylic", tags:["wedding","newborn"], name:"برواز أكريليك مضيء", price:380, categoryId:"frames", order:2, featured:false, active:true,
      image:"assets/img/p-frame-acrylic.svg",
      desc:"أكريليك شفاف على قاعدة إضاءة، الاسم محفور وبينوّر في الضلمة. هدية ليلة الحنة والأعياد." },
    { id:"frame-photo", tags:["newborn","family"], name:"برواز صور بلوحة اسم", price:420, categoryId:"frames", order:3, featured:false, active:true,
      image:"assets/img/p-frame-photo.svg",
      desc:"برواز خشب مقاس A4 مع لوحة نحاس مطبوع عليها الاسم أو الجملة اللي تختارها." },
    { id:"wood-plaque", tags:["wedding","ramadan"], name:"لوحة خشب محفورة", price:550, categoryId:"wood", order:1, featured:true, active:true,
      image:"assets/img/p-wood-plaque.svg",
      desc:"لوحة خشب موسكي 30×20 سم، حفر عميق للاسم أو الآية أو الجملة اللي تختارها. بتتعلق على الحيطة." },
    { id:"gift-box", tags:["birthday","ramadan"], name:"صندوق هدايا محفور", price:300, categoryId:"wood", order:2, featured:false, active:true,
      image:"assets/img/p-gift-box.svg",
      desc:"صندوق خشب بغطاء، الاسم محفور على الغطاء والتغليف جاهز للهدية على طول." },
    { id:"keychain", tags:["graduation","birthday"], name:"ميدالية مفاتيح خشب بالاسم", price:90, categoryId:"small", order:1, featured:false, active:true,
      image:"assets/img/p-keychain.svg",
      desc:"خشب خفيف بحلقة ستانلس، الاسم محفور على الوشين. أرخص هدية بالاسم وبتفرح." },
    { id:"necklace", tags:["wedding","anniversary"], name:"سلسلة ستانلس بالاسم", price:260, categoryId:"small", order:2, featured:true, active:true,
      image:"assets/img/p-necklace.svg",
      desc:"ستانلس 316 طول 45 سم، الاسم محفور بالليزر على ميدالية مستديرة ومقاوم للمية." }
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
    { name:"منة", city:"المنصورة", stars:5, text:"طلبت مج بالاسم لتخرج أخويا، الحفر طلع أحلى من الصور والتغليف كان تحفة." },
    { name:"أحمد ش.", city:"طلخا", stars:5, text:"البرواز وصل في يومين والاسم محفور بجد مش استيكر. اتصلوا بيا يأكدوا الاسم قبل الحفر." },
    { name:"سارة", city:"المنصورة", stars:4, text:"طلبت ٣ ميداليات لأصحابي، السعر حلو والتغليف نضيف. هطلب تاني." }
  ],
  offers: [
    { id:"o-frames", type:"category", target:"frames", percent:15, title:"خصم 15% على البراويز", active:true },
    { id:"o-mug", type:"product", target:"mug-ceramic", percent:10, title:"خصم 10% على مج السيراميك", active:true },
    { id:"o-bogo", type:"bogo", target:"mugs", percent:0, title:"اشتري 2 والتالت هدية", active:true }
  ]
};
