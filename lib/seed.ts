import "server-only";
import { rawQ } from "./db";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const SETTINGS: Record<string, string> = {
  site_url: process.env.SITE_URL || "https://theswarmbymeriem.com",
  contact_email: "Bee@theswarmbymeriem.com",
  contact_phone: "+971 52 397 7069",
  whatsapp: "971523977069",
  address_en: "United Arab Emirates",
  address_ar: "الإمارات العربية المتحدة",
  map_embed: "",
  instagram: "",
  facebook: "",
  linkedin: "",
  youtube: "",
  tiktok: "",
  notify_email: "Bee@theswarmbymeriem.com",
  bank_name: "",
  bank_account_name: "The Swarm by Meriem",
  bank_iban: "",
  bank_swift: "",
  payment_note_en:
    "Please transfer the amount and mention your booking reference. Your seat is confirmed once payment is received. Payment in person at the first session is possible when agreed with our team.",
  payment_note_ar:
    "يُرجى تحويل المبلغ مع ذكر رقم الحجز. يتم تأكيد المقعد بعد استلام الدفعة. ويمكن الدفع حضوريًا في الجلسة الأولى عند الاتفاق مع فريقنا.",
  ai_enabled: "true",
  ai_model: process.env.GEMINI_MODEL || "gemini-3.6-flash",
  ai_extra:
    "Training location details are shared after booking. If a visitor has an active swarm on their property, tell them to keep a safe distance, not to spray or disturb the bees, and to contact the team on WhatsApp right away.",
  llms_txt: "",
  robots_extra: "",
  ga4_id: "",
  site_theme: "cream",
  meta_pixel_id: "",
  google_ads_id: "",
  google_ads_label: "",
  tiktok_pixel_id: "",
  gsc_verification: "",
  org_description_en:
    "The Swarm by Meriem is a UAE beekeeping, research and philanthropic company founded by Dr. Meriem Hammal, veterinarian and professional beekeeper. It runs certified beekeeping training, ethical swarm relocation training, The Bees School UAE, workshops, private events and pollinator research.",
  org_description_ar:
    "ذا سوارم من مريم شركة إماراتية لتربية النحل والبحث العلمي والعمل الخيري، أسستها د. مريم حمّال، الطبيبة البيطرية ومربية النحل المحترفة. تقدم تدريبًا معتمدًا في تربية النحل، وتدريبًا على نقل الطرود بأخلاقيات، ومدرسة النحل الإمارات، وورش عمل وفعاليات خاصة وأبحاثًا في علوم الملقِّحات.",
};

const SEO: Array<[string, string, string, string, string, string, number]> = [
  ["/", "Home", "The Swarm by Meriem | Beekeeping Training & Bee School UAE", "ذا سوارم من مريم | تدريب تربية النحل ومدرسة النحل في الإمارات", "Certified beekeeping training, The Bees School UAE, workshops, private events and ethical swarm relocation, led by Dr. Meriem Hammal.", "تدريب معتمد في تربية النحل، ومدرسة النحل الإمارات، وورش عمل وفعاليات خاصة ونقل الطرود بأخلاقيات، بقيادة د. مريم حمّال.", 1],
  ["/about", "About", "About Dr. Meriem Hammal & The Swarm | UAE Beekeeping", "عن ذا سوارم ود. مريم حمّال | ذا سوارم من مريم", "Meet Dr. Meriem Hammal, the “Bee Fairy Lady” — veterinarian and professional beekeeper — and the mission behind The Swarm.", "تعرّف على د. مريم حمّال «جنيّة النحل»، الطبيبة البيطرية ومربية النحل المحترفة، وعلى رسالة ذا سوارم.", 0.8],
  ["/b-school", "B School", "B School — The Bees School UAE | Courses, Training & Honey Tasting", "مدرسة النحل الإمارات | دورات وتدريب وتذوّق العسل", "Certified beekeeping training, ethical swarm relocation, honey tasting and school visits in the UAE with Dr. Meriem Hammal.", "تدريب معتمد في تربية النحل، ونقل الطرود بأخلاقيات، وتذوّق العسل، وزيارات مدرسية في الإمارات مع د. مريم حمّال.", 0.9],
  ["/workshop", "Workshop", "Bee Workshops in the UAE | The Swarm by Meriem", "ورش عمل عن النحل في الإمارات | ذا سوارم من مريم", "Hands-on bee workshops for children, families, teams and adults across the UAE. Send your details and continue on WhatsApp.", "ورش تفاعلية عن النحل للأطفال والعائلات والفرق والكبار في الإمارات. أرسل بياناتك وتابع عبر واتساب.", 0.8],
  ["/community", "Community Engagement", "Community Engagement | The Swarm by Meriem", "المشاركة المجتمعية | ذا سوارم من مريم", "Beekeeping programmes for women in rural areas, youth, schools and CSR partners.", "برامج تربية النحل للنساء في المناطق الريفية والشباب والمدارس وشركاء المسؤولية المجتمعية.", 0.7],
  ["/research", "Research & Development", "Research & Development | The Swarm by Meriem", "البحث والتطوير | ذا سوارم من مريم", "Research on pollinator health, native bees and food security, and partnerships with government, corporate and research institutions.", "أبحاث في صحة الملقِّحات والنحل المحلي والأمن الغذائي، وشراكات مع الجهات الحكومية والمؤسسات ومراكز الأبحاث.", 0.7],
  ["/gallery", "Gallery", "Gallery | The Swarm by Meriem", "معرض الصور | ذا سوارم من مريم", "Photos from our apiaries, training sessions, school visits and events.", "صور من مناحلنا ودوراتنا التدريبية وزياراتنا المدرسية وفعالياتنا.", 0.6],
  ["/blog", "Journal", "Journal — Notes from the Apiary | The Swarm by Meriem", "المدونة — ملاحظات من المنحل | ذا سوارم من مريم", "Articles about bees, beekeeping in the UAE, pollinators and sustainability.", "مقالات عن النحل وتربيته في الإمارات والملقِّحات والاستدامة.", 0.7],
  ["/contact", "Contact", "Contact The Swarm by Meriem | Bookings & Swarm Help", "تواصل مع ذا سوارم من مريم | الحجوزات والمدارس ونقل الطرود", "Reach our team by WhatsApp, phone or email for training, school visits, events, swarm relocation and partnerships.", "تواصل مع فريقنا عبر واتساب أو الهاتف أو البريد للتدريب والزيارات المدرسية والفعاليات ونقل الطرود والشراكات.", 0.8],
  ["/book", "Booking", "Book a Programme | The Swarm by Meriem", "احجز برنامجًا | ذا سوارم من مريم", "Reserve your seat in beekeeping training or request a school visit, workshop or private event.", "احجز مقعدك في دورة تربية النحل أو اطلب زيارة مدرسية أو ورشة أو فعالية خاصة.", 0.6],
  ["/privacy", "Privacy", "Privacy Policy | The Swarm by Meriem", "سياسة الخصوصية | ذا سوارم من مريم", "How The Swarm by Meriem collects and protects your data.", "كيف تجمع ذا سوارم من مريم بياناتك وتحميها.", 0.2],
  ["/terms", "Terms", "Terms of Use | The Swarm by Meriem", "شروط الاستخدام | ذا سوارم من مريم", "Booking, cancellation and safety terms.", "شروط الحجز والإلغاء والسلامة.", 0.2],
];

export async function seed() {
  // settings (insert missing keys only)
  if (!SETTINGS.auth_secret) SETTINGS.auth_secret = randomBytes(32).toString("hex");
  for (const [k, v] of Object.entries(SETTINGS)) {
    await rawQ("INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT (key) DO NOTHING", [k, v]);
  }
  for (const [path, label, te, ta, de, da, pr] of SEO) {
    await rawQ(
      "INSERT INTO seo(path,label,title_en,title_ar,desc_en,desc_ar,priority,noindex) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (path) DO NOTHING",
      [path, label, te, ta, de, da, pr, path === "/book"]
    );
  }

  const users = await rawQ("SELECT COUNT(*)::int AS n FROM users");
  if (Number(users[0].n) === 0) {
    const email = (process.env.ADMIN_EMAIL || "bee@theswarmbymeriem.com").toLowerCase();
    const pass = process.env.ADMIN_PASSWORD || "Swarm@2027";
    await rawQ("INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,'admin')", [
      "Administrator",
      email,
      await bcrypt.hash(pass, 10),
    ]);
    console.log(`[swarm] First admin created: ${email}`);
  }

  const progs = await rawQ("SELECT COUNT(*)::int AS n FROM programs");
  if (Number(progs[0].n) === 0) await seedPrograms();

  const faqs = await rawQ("SELECT COUNT(*)::int AS n FROM faqs");
  if (Number(faqs[0].n) === 0) await seedFaqs();

  const proj = await rawQ("SELECT COUNT(*)::int AS n FROM projects");
  if (Number(proj[0].n) === 0) await seedProjects();

  const posts = await rawQ("SELECT COUNT(*)::int AS n FROM posts");
  if (Number(posts[0].n) === 0) await seedPosts();

  const media = await rawQ("SELECT COUNT(*)::int AS n FROM media");
  if (Number(media[0].n) === 0) await seedMedia();

  await migrate();
}

/** One-time data updates for databases created by earlier versions. */
async function migrate() {
  const row = await rawQ("SELECT value FROM settings WHERE key='migration'");
  const v = Number(row[0]?.value || 0);
  if (v < 2) {
    // Dec 2026 review: new navigation + Dr. Meriem is not an entomologist
    await rawQ("DELETE FROM seo WHERE path IN ('/training','/bees-school','/workshops-events')");
    await rawQ("UPDATE seo SET label='Research & Development', title_en='Research & Development | The Swarm by Meriem', title_ar='البحث والتطوير | ذا سوارم من مريم' WHERE path='/research'");
    const fixes: Array<[string, string]> = [
      ["veterinarian, entomologist and professional beekeeper", "veterinarian and professional beekeeper"],
      ["a veterinarian and entomologist", "a veterinarian and professional beekeeper"],
      ["Veterinarian, entomologist and professional beekeeper", "Veterinarian and professional beekeeper"],
      ["Veterinarian, entomologist, beekeeper", "Veterinarian & professional beekeeper"],
      ["veterinary and entomological knowledge", "veterinary and scientific knowledge of the colony"],
      ["الطبيبة البيطرية وعالمة الحشرات ومربية النحل المحترفة", "الطبيبة البيطرية ومربية النحل المحترفة"],
      ["الطبيبة البيطرية وعالمة الحشرات ومربية النحل", "الطبيبة البيطرية ومربية النحل المحترفة"],
      ["طبيبة بيطرية وعالمة حشرات ومربية نحل محترفة", "طبيبة بيطرية ومربية نحل محترفة"],
      ["طبيبة بيطرية وعالمة حشرات", "طبيبة بيطرية ومربية نحل محترفة"],
      ["طبيبة بيطرية، عالمة حشرات، مربية نحل", "طبيبة بيطرية ومربية نحل محترفة"],
    ];
    const cols: Record<string, string[]> = {
      programs: ["summary_en", "summary_ar", "body_en", "body_ar", "tagline_en", "tagline_ar"],
      settings: ["value"],
      seo: ["desc_en", "desc_ar", "title_en", "title_ar"],
      content: ["en", "ar"],
      posts: ["body_en", "body_ar", "excerpt_en", "excerpt_ar"],
    };
    for (const [table, cs] of Object.entries(cols))
      for (const c of cs)
        for (const [a, b] of fixes) await rawQ(`UPDATE ${table} SET ${c}=replace(${c},$1,$2) WHERE ${c} LIKE '%' || $1 || '%'`, [a, b]);
    await ensureHoneyTasting();
    await rawQ("INSERT INTO settings(key,value) VALUES('migration','2') ON CONFLICT(key) DO UPDATE SET value='2'");
  }
}

async function ensureHoneyTasting() {
  const ex = await rawQ("SELECT 1 FROM programs WHERE slug='honey-tasting'");
  if (ex.length) return;
  await insertProgram({
    slug: "honey-tasting",
    category: "tasting",
    title_en: "Honey Tasting",
    title_ar: "تذوّق العسل",
    tagline_en: "Discover honey with all your senses",
    tagline_ar: "اكتشف العسل بكل حواسك",
    summary_en: "A guided tasting that explores the colours, aromas and flavours of different honeys — and what they tell us about flowers, seasons and the bees that made them.",
    summary_ar: "تجربة تذوّق موجَّهة تستكشف ألوان أنواع العسل المختلفة وروائحها ونكهاتها، وما تخبرنا به عن الأزهار والمواسم والنحل الذي صنعها.",
    body_en: "## A journey through honey\nEach tasting is guided by our team and introduces how honey is made, how its character changes with the flowers bees visit, and how to recognise quality.\n\n## Details\nDates, duration and fees are shared on request — send your details and we'll continue on WhatsApp.",
    body_ar: "## رحلة بين أنواع العسل\nيرشد فريقنا كل جلسة تذوّق، ونتعرّف فيها على طريقة صنع العسل، وكيف تتغير صفاته باختلاف الأزهار التي يزورها النحل، وكيف نميّز جودته.\n\n## التفاصيل\nنشارك المواعيد والمدة والرسوم عند الطلب، أرسل بياناتك وسنكمل معك عبر واتساب.",
    includes_en: "Guided tasting of several honeys\nHow honey is made and stored\nRecognising quality and origin",
    includes_ar: "تذوّق موجَّه لعدة أنواع من العسل\nكيف يُصنع العسل ويُخزَّن\nتمييز الجودة والمصدر",
    audience_en: "Adults, families & groups",
    audience_ar: "للكبار والعائلات والمجموعات",
    duration_en: "Details on request",
    duration_ar: "التفاصيل عند الطلب",
    image: "/img/comb-05.jpg",
    booking_mode: "enquire",
    sort: 3,
  });
}

async function insertProgram(p: Record<string, unknown>) {
  const keys = Object.keys(p);
  const rows = await rawQ(
    `INSERT INTO programs(${keys.join(",")}) VALUES(${keys.map((_, i) => "$" + (i + 1)).join(",")}) RETURNING id`,
    Object.values(p)
  );
  return rows[0].id as number;
}

async function seedPrograms() {
  const cert = await insertProgram({
    slug: "certified-beekeeping-training",
    category: "training",
    title_en: "Certified Beekeeping Training",
    title_ar: "الدورة المعتمدة في تربية النحل",
    tagline_en: "Five practical Saturdays in the apiary",
    tagline_ar: "خمسة أيام سبت عملية داخل المنحل",
    summary_en:
      "A practical, certified programme for beginners and enthusiasts who want to keep bees responsibly in the UAE — taught in the apiary by a veterinarian and professional beekeeper.",
    summary_ar:
      "برنامج عملي معتمد للمبتدئين والهواة الراغبين في تربية النحل بمسؤولية في الإمارات، يُقدَّم داخل المنحل على يد طبيبة بيطرية ومربية نحل محترفة.",
    body_en:
      "## What you will learn\nFrom your first look inside a hive to confident colony management, the programme combines short theory with practical sessions at the apiary.\n\n## Who it is for\nBeginners, hobbyists, farm owners and anyone who wants to understand bees and keep them responsibly.\n\n## Certification\nParticipants who complete the practical sessions receive a certificate of completion from The Swarm by Meriem.",
    body_ar:
      "## ماذا ستتعلم\nمن نظرتك الأولى داخل الخلية حتى إدارة الطائفة بثقة، يجمع البرنامج بين جزء نظري مختصر وجلسات عملية في المنحل.\n\n## لمن هذا البرنامج\nللمبتدئين والهواة وأصحاب المزارع وكل من يريد فهم النحل وتربيته بمسؤولية.\n\n## الشهادة\nيحصل المشاركون الذين يُتمّون الجلسات العملية على شهادة إتمام من ذا سوارم من مريم.",
    includes_en:
      "Practical sessions in a working apiary\nHive anatomy and the life of the colony\nHive inspections, frame handling and smoker use\nColony health, pests and seasonal care\nBeekeeping in the UAE climate\nCertificate of completion",
    includes_ar:
      "جلسات عملية في منحل فعلي\nتشريح الخلية وحياة الطائفة\nفحص الخلايا والتعامل مع الإطارات واستخدام المدخّن\nصحة الطائفة والآفات والرعاية الموسمية\nتربية النحل في مناخ الإمارات\nشهادة إتمام",
    audience_en: "Adults · beginners welcome",
    audience_ar: "للبالغين · المبتدئون مرحَّب بهم",
    duration_en: "5 Saturdays · practical sessions",
    duration_ar: "5 أيام سبت · جلسات عملية",
    image: "/img/bees-hand-wide.jpg",
    price: 2200,
    discount_price: 1900,
    discount_label_en: "New Year rate",
    discount_label_ar: "عرض العام الجديد",
    booking_mode: "book",
    featured: true,
    sort: 1,
  });
  await rawQ(
    `INSERT INTO sessions(program_id,label_en,label_ar,start_date,end_date,schedule_en,schedule_ar,seats,price,discount_price,status) VALUES
     ($1,'January 2027 cohort','دفعة يناير 2027','2027-01-09','2027-02-06','Saturdays · 9 Jan to 6 Feb 2027','أيام السبت · من 9 يناير حتى 6 فبراير 2027',12,2200,1900,'open'),
     ($1,'October 2027 cohort','دفعة أكتوبر 2027','2027-10-16','2027-11-13','Saturdays · 16 Oct to 13 Nov 2027','أيام السبت · من 16 أكتوبر حتى 13 نوفمبر 2027',12,2200,NULL,'open')`,
    [cert]
  );

  await insertProgram({
    slug: "ethical-swarm-relocation-training",
    category: "training",
    title_en: "Ethical Swarm Relocation Training",
    title_ar: "تدريب نقل الطرود بأخلاقيات",
    tagline_en: "Move swarms safely — for people and for bees",
    tagline_ar: "انقل الطرود بأمان، للناس وللنحل",
    summary_en:
      "Training on how to approach, collect and relocate bee swarms ethically, without harming the colony. Reach out for dates and details.",
    summary_ar:
      "تدريب على كيفية التعامل مع طرود النحل وجمعها ونقلها بأخلاقيات ودون إيذاء الطائفة. تواصل معنا لمعرفة المواعيد والتفاصيل.",
    body_en:
      "## Why ethical relocation\nA swarm is a colony looking for a new home. With the right knowledge it can be relocated safely instead of being destroyed.\n\n## Who it is for\nProperty and facility managers, municipalities, pest-control teams moving to bee-friendly methods, and beekeepers.\n\n## Have a swarm right now?\nKeep a safe distance, do not spray the bees, and message us on WhatsApp.",
    body_ar:
      "## لماذا النقل الأخلاقي\nالطرد هو طائفة نحل تبحث عن بيت جديد، ومع المعرفة الصحيحة يمكن نقلها بأمان بدلًا من إبادتها.\n\n## لمن هذا التدريب\nلمديري العقارات والمرافق، والبلديات، وفِرق مكافحة الآفات التي تتجه إلى أساليب صديقة للنحل، ولمربي النحل.\n\n## يوجد طرد لديك الآن؟\nابتعد مسافة آمنة، ولا ترشّ النحل، وراسلنا فورًا عبر واتساب.",
    includes_en: "Understanding swarming behaviour\nSafety and protective equipment\nCollection and transport methods\nSettling the swarm in its new hive",
    includes_ar: "فهم سلوك التطريد\nالسلامة ومعدات الحماية\nطرق الجمع والنقل\nتوطين الطرد في خليته الجديدة",
    audience_en: "Professionals & beekeepers",
    audience_ar: "للمختصين ومربي النحل",
    duration_en: "Dates on request",
    duration_ar: "المواعيد عند الطلب",
    image: "/img/comb-04.jpg",
    booking_mode: "enquire",
    sort: 2,
  });

  await insertProgram({
    slug: "bees-school-visit",
    category: "school",
    title_en: "The Bees School UAE — School Visit",
    title_ar: "مدرسة النحل الإمارات — زيارة مدرسية",
    tagline_en: "Hands-on bee learning for every grade",
    tagline_ar: "تعلّم عملي عن النحل لكل الصفوف",
    summary_en:
      "Interactive sessions in classrooms, gardens or apiaries that introduce students to pollinators, ecosystems and sustainability.",
    summary_ar:
      "جلسات تفاعلية في الصفوف أو الحدائق أو المناحل تعرّف الطلاب بالملقِّحات والنظم البيئية والاستدامة.",
    body_en:
      "## A visit tailored to your students\nWe adapt every visit to the age group and curriculum, combining real hive frames, observation tools and creative activities.\n\n## Request the brochure\nAsk for our school brochure to see formats, durations and fees.",
    body_ar:
      "## زيارة مصمّمة لطلابك\nنكيّف كل زيارة حسب الفئة العمرية والمنهج، ونجمع بين إطارات الخلايا الحقيقية وأدوات المراقبة والأنشطة الإبداعية.\n\n## اطلب الكتيّب\nاطلب كتيّب المدارس لتطّلع على أشكال الزيارات ومددها ورسومها.",
    includes_en: "Age-appropriate interactive session\nReal hive frames and observation tools\nPollinator and sustainability activities\nOption of a supervised apiary visit",
    includes_ar: "جلسة تفاعلية مناسبة للعمر\nإطارات خلايا حقيقية وأدوات مراقبة\nأنشطة عن الملقِّحات والاستدامة\nإمكانية زيارة منحل بإشراف",
    audience_en: "Schools, nurseries & educators",
    audience_ar: "للمدارس والحضانات والمعلّمين",
    duration_en: "Brochure on request",
    duration_ar: "الكتيّب عند الطلب",
    image: "/img/comb-08.jpg",
    booking_mode: "request",
    featured: true,
    sort: 3,
  });

  await insertProgram({
    slug: "bee-workshops",
    category: "workshop",
    title_en: "Bee Workshops",
    title_ar: "ورش عمل النحل",
    tagline_en: "Curiosity, honey and hands-on discovery",
    tagline_ar: "فضول وعسل واكتشاف بالممارسة",
    summary_en:
      "Hands-on workshops for children, families and adults — from the life of the colony to the journey of honey. Reach out for the brochure.",
    summary_ar:
      "ورش عمل تفاعلية للأطفال والعائلات والكبار، من حياة الطائفة حتى رحلة العسل. تواصل معنا للحصول على الكتيّب.",
    body_en: "## Workshops for every curious mind\nEach workshop blends science, senses and creativity. Request the brochure for topics, durations and fees.",
    body_ar: "## ورش لكل عقل فضولي\nتمزج كل ورشة بين العلم والحواس والإبداع. اطلب الكتيّب لمعرفة المواضيع والمدد والرسوم.",
    includes_en: "Guided discovery of the hive\nHoney and pollination activities\nCreative take-home element",
    includes_ar: "اكتشاف موجَّه للخلية\nأنشطة عن العسل والتلقيح\nعنصر إبداعي يأخذه المشارك معه",
    audience_en: "Children, families & adults",
    audience_ar: "للأطفال والعائلات والكبار",
    duration_en: "Brochure on request",
    duration_ar: "الكتيّب عند الطلب",
    image: "/img/comb-09.jpg",
    booking_mode: "request",
    sort: 4,
  });

  await insertProgram({
    slug: "private-events-csr",
    category: "event",
    title_en: "Private Events — Birthdays & CSR",
    title_ar: "الفعاليات الخاصة — أعياد الميلاد والمسؤولية المجتمعية",
    tagline_en: "Celebrations and team days with a purpose",
    tagline_ar: "احتفالات وأيام فرق ذات أثر",
    summary_en:
      "Bee-themed birthdays and CSR activities for companies — memorable experiences that connect people with nature.",
    summary_ar:
      "أعياد ميلاد بطابع النحل وأنشطة مسؤولية مجتمعية للشركات، تجارب لا تُنسى تربط الناس بالطبيعة.",
    body_en:
      "## Birthdays\nA magical, educational celebration built around the world of bees.\n\n## CSR activities\nTeam experiences that support pollinators and biodiversity, designed with your sustainability goals in mind.",
    body_ar:
      "## أعياد الميلاد\nاحتفال ساحر وتعليمي يدور حول عالم النحل.\n\n## أنشطة المسؤولية المجتمعية\nتجارب جماعية تدعم الملقِّحات والتنوع الحيوي، مصمّمة وفق أهداف الاستدامة لدى مؤسستك.",
    includes_en: "Tailored programme for your group\nAt your venue or ours\nEducational and fun for all ages",
    includes_ar: "برنامج مصمّم لمجموعتك\nفي موقعك أو موقعنا\nتعليمي وممتع لكل الأعمار",
    audience_en: "Families & companies",
    audience_ar: "للعائلات والشركات",
    duration_en: "On request",
    duration_ar: "عند الطلب",
    image: "/img/comb-07.jpg",
    booking_mode: "request",
    sort: 5,
  });
}

async function seedFaqs() {
  const F: Array<[string, string, string, string, string]> = [
    ["Do I need any experience to join the certified training?", "هل أحتاج إلى خبرة سابقة للانضمام إلى الدورة المعتمدة؟", "No. The programme is designed for beginners and enthusiasts. Everything is explained step by step, and the practical sessions are guided by our team.", "لا. صُمّم البرنامج للمبتدئين والهواة، ويُشرح كل شيء خطوة بخطوة، والجلسات العملية بإشراف فريقنا.", "training"],
    ["When is the next training and how much does it cost?", "متى الدورة القادمة وكم رسومها؟", "The next cohort runs on Saturdays from 9 January to 6 February 2027. The fee is AED 2,200, with a New Year rate of AED 1,900 per person. The following cohort runs from 16 October to 13 November 2027.", "تُقام الدفعة القادمة أيام السبت من 9 يناير حتى 6 فبراير 2027، والرسوم 2,200 درهم، مع عرض العام الجديد بسعر 1,900 درهم للشخص. وتُقام الدفعة التالية من 16 أكتوبر حتى 13 نوفمبر 2027.", "training"],
    ["How do I pay?", "كيف أدفع؟", "After you book, you receive a booking reference and payment details. Your seat is confirmed once payment is received. Paying in person at the first session is possible when agreed with our team.", "بعد الحجز تستلم رقم الحجز وتفاصيل الدفع، ويتأكد مقعدك بعد استلام الدفعة. ويمكن الدفع حضوريًا في الجلسة الأولى عند الاتفاق مع فريقنا.", "booking"],
    ["Can you come to our school?", "هل يمكنكم زيارة مدرستنا؟", "Yes. The Bees School UAE runs sessions in classrooms, school gardens and apiaries, adapted to each age group. Request the brochure or a visit through the booking page.", "نعم. تقدم مدرسة النحل الإمارات جلسات في الصفوف وحدائق المدارس والمناحل، مكيّفة لكل فئة عمرية. اطلب الكتيّب أو الزيارة من صفحة الحجز.", "school"],
    ["A swarm has settled on my property. What should I do?", "استقرّ طرد نحل في منزلي، ماذا أفعل؟", "Keep a safe distance, keep children and pets away, and do not spray or disturb the bees. Message us on WhatsApp with a photo and location so we can advise on ethical relocation.", "ابتعد مسافة آمنة، وأبعد الأطفال والحيوانات الأليفة، ولا ترشّ النحل أو تزعجه. راسلنا عبر واتساب مع صورة والموقع لنرشدك إلى النقل الأخلاقي.", "relocation"],
    ["Are your activities safe for children?", "هل أنشطتكم آمنة للأطفال؟", "Our children's activities are age-appropriate and supervised by our team. Please tell us in advance about any allergy to bee stings.", "أنشطتنا للأطفال مناسبة لأعمارهم وتتم بإشراف فريقنا. يُرجى إبلاغنا مسبقًا بأي حساسية من لسعات النحل.", "general"],
    ["Do you organise birthdays and corporate CSR activities?", "هل تنظّمون أعياد ميلاد وأنشطة مسؤولية مجتمعية للشركات؟", "Yes. We design bee-themed birthdays and CSR activities for companies. Send an enquiry with the date, location and number of guests.", "نعم. نصمّم أعياد ميلاد بطابع النحل وأنشطة مسؤولية مجتمعية للشركات. أرسل استفسارك مع التاريخ والموقع وعدد الضيوف.", "events"],
  ];
  let i = 0;
  for (const [qe, qa, ae, aa, c] of F) {
    await rawQ("INSERT INTO faqs(q_en,q_ar,a_en,a_ar,category,sort) VALUES($1,$2,$3,$4,$5,$6)", [qe, qa, ae, aa, c, i++]);
  }
}

async function seedProjects() {
  const P: Array<[string, string, string, string, string, string]> = [
    ["native-bees", "Native bee species of the UAE", "أنواع النحل المحلية في الإمارات", "Documenting and protecting the bee species that are adapted to the region's climate and flora.", "توثيق أنواع النحل المتكيّفة مع مناخ المنطقة ونباتاتها وحمايتها.", "/img/comb-01.jpg"],
    ["pollinator-health", "Pollinator health & colony wellbeing", "صحة الملقِّحات ورفاه الطائفة", "A veterinary approach to colony health, pests and disease prevention.", "منهج بيطري في صحة الطوائف والآفات والوقاية من الأمراض.", "/img/comb-02.jpg"],
    ["food-security", "Bees and food security", "النحل والأمن الغذائي", "Understanding pollination services and their value for agriculture in arid regions.", "فهم خدمات التلقيح وقيمتها للزراعة في المناطق الجافة.", "/img/comb-03.jpg"],
    ["royal-jelly", "Royal jelly & queen breeding", "الغذاء الملكي وتربية الملكات", "Specialised know-how in queen rearing and royal jelly production.", "خبرة متخصصة في تربية الملكات وإنتاج الغذاء الملكي.", "/img/comb-05.jpg"],
    ["community", "Community beekeeping & livelihoods", "تربية النحل المجتمعية ومصادر الرزق", "Training women in rural areas and youth to build sustainable income from beekeeping.", "تدريب النساء في المناطق الريفية والشباب لبناء دخل مستدام من تربية النحل.", "/img/comb-07.jpg"],
    ["wellbeing", "Bees, nature and wellbeing", "النحل والطبيعة وجودة الحياة", "Nature-based experiences around the hive that support mental health and calm.", "تجارب في الطبيعة حول الخلية تدعم الصحة النفسية والهدوء.", "/img/comb-10.jpg"],
  ];
  let i = 0;
  for (const [slug, te, ta, se, sa, img] of P) {
    await rawQ(
      "INSERT INTO projects(slug,title_en,title_ar,summary_en,summary_ar,image,kind,sort,status_en,status_ar) VALUES($1,$2,$3,$4,$5,$6,'focus',$7,'Focus area','مجال تركيز')",
      [slug, te, ta, se, sa, img, i++]
    );
  }
}

async function seedPosts() {
  await rawQ(
    `INSERT INTO posts(slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,cover,tags,published,published_at) VALUES
    ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,$10)`,
    [
      "what-to-do-when-a-swarm-arrives",
      "What to do when a swarm arrives at your home",
      "ماذا تفعل عندما يصل طرد نحل إلى منزلك",
      "A swarm can look alarming, but it is usually calm. Here is how to stay safe and help the bees find a new home.",
      "قد يبدو طرد النحل مخيفًا، لكنه في الغالب هادئ. إليك كيف تحافظ على سلامتك وتساعد النحل على إيجاد بيت جديد.",
      "## Why bees swarm\nSwarming is how a honey bee colony reproduces. The old queen leaves with part of the colony to look for a new home, while the rest stay behind with a new queen.\n\n## Stay calm and keep your distance\nA resting swarm is usually gentle because the bees have no home to defend. Keep children and pets away and give the cluster space.\n\n## Please do not spray\nInsecticides kill the colony and can contaminate your garden. Ethical relocation saves the bees and solves the problem.\n\n## Call for help\nTake a photo, note the location and message our team on WhatsApp. We will advise you on the safest next step.",
      "## لماذا يطرد النحل\nالتطريد هو طريقة تكاثر طائفة نحل العسل؛ إذ تغادر الملكة القديمة مع جزء من الطائفة بحثًا عن مسكن جديد، بينما يبقى الباقون مع ملكة جديدة.\n\n## حافظ على هدوئك وابتعد\nالطرد المستريح يكون عادة هادئًا لأنه لا يملك خلية يدافع عنها. أبعد الأطفال والحيوانات الأليفة واترك للعنقود مساحته.\n\n## من فضلك لا ترشّ\nالمبيدات تقتل الطائفة وقد تلوّث حديقتك. النقل الأخلاقي ينقذ النحل ويحل المشكلة.\n\n## اطلب المساعدة\nالتقط صورة، وحدّد الموقع، وراسل فريقنا عبر واتساب، وسنرشدك إلى الخطوة الأكثر أمانًا.",
      "/img/comb-04.jpg",
      "swarm,safety",
      "2026-12-01",
    ]
  );
  await rawQ(
    `INSERT INTO posts(slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,cover,tags,published,published_at) VALUES
    ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE,$10)`,
    [
      "why-bees-matter-for-food-security",
      "Why bees matter for food security",
      "لماذا يهمّ النحل للأمن الغذائي",
      "Pollinators quietly support many of the fruits, vegetables and seeds we rely on. Protecting them is protecting our food.",
      "تدعم الملقِّحات بصمت كثيرًا من الفواكه والخضروات والبذور التي نعتمد عليها. وحمايتها حماية لغذائنا.",
      "## The invisible workforce\nWhen a bee moves from flower to flower, it carries pollen that allows many plants to produce fruit and seeds.\n\n## A fragile balance\nHabitat loss, pesticides and climate pressure affect pollinators worldwide. In arid regions, every healthy colony counts.\n\n## What you can do\nPlant flowering native species, avoid unnecessary pesticides and support local, responsible beekeeping. And bring your children to meet the bees — understanding starts early.",
      "## القوة العاملة الخفية\nعندما تنتقل النحلة من زهرة إلى أخرى، تحمل حبوب اللقاح التي تمكّن نباتات كثيرة من إنتاج الثمار والبذور.\n\n## توازن هش\nيؤثر فقدان الموائل والمبيدات وضغوط المناخ في الملقِّحات حول العالم، وفي المناطق الجافة لكل طائفة سليمة قيمتها.\n\n## ما الذي يمكنك فعله\nازرع نباتات محلية مزهرة، وتجنّب المبيدات غير الضرورية، وادعم تربية النحل المحلية المسؤولة. واصطحب أطفالك للتعرّف على النحل، فالفهم يبدأ مبكرًا.",
      "/img/comb-03.jpg",
      "pollinators,food",
      "2026-11-20",
    ]
  );
}

async function seedMedia() {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const real: Array<[string, string, string, string]> = [
    ["meriem-portrait.jpg", "Dr. Meriem Hammal smiling among her bees", "د. مريم حمّال مبتسمة بين نحلها", "founder"],
    ["bees-hand-wide.jpg", "Honey bees walking calmly across a beekeeper's hand", "نحل العسل يمشي بهدوء على يد مربية النحل", "apiaries"],
    ["bees-hand-frame.jpg", "Bees clustering on a hive frame held by hand", "نحل متجمّع على إطار خلية محمول باليد", "apiaries"],
    ["meriem-boat.jpg", "Dr. Meriem Hammal on a nature trip by boat", "د. مريم حمّال في رحلة طبيعية بالقارب", "community"],
  ];
  let sort = 0;
  for (const [f, en, ar, cat] of real) {
    const file = path.join(process.cwd(), "public", "img", f);
    if (!fs.existsSync(file)) continue;
    const data = fs.readFileSync(file);
    await rawQ(
      "INSERT INTO media(filename,mime,data,size,alt_en,alt_ar,category,in_gallery,sort) VALUES($1,'image/jpeg',$2,$3,$4,$5,$6,TRUE,$7)",
      [f, data, data.length, en, ar, cat, sort++]
    );
  }
  const cats = ["apiaries", "training", "school", "events"];
  for (let i = 1; i <= 6; i++) {
    const file = path.join(process.cwd(), "public", "img", `comb-${String(i).padStart(2, "0")}.jpg`);
    if (!fs.existsSync(file)) continue;
    const data = fs.readFileSync(file);
    await rawQ(
      "INSERT INTO media(filename,mime,data,width,height,size,alt_en,alt_ar,category,in_gallery,sort) VALUES($1,'image/jpeg',$2,1600,1200,$3,$4,$5,$6,TRUE,$7)",
      [
        `placeholder-${i}.jpg`,
        data,
        data.length,
        "Honeycomb close-up (placeholder — replace with a real photo)",
        "لقطة قريبة لأقراص العسل (صورة مؤقتة)",
        cats[(i - 1) % cats.length],
        10 + i,
      ]
    );
  }
}
