// Sabit arayüz ve sayfa metinleri (Türkçe / İngilizce).
// Projeler, yazılar ve çalışma alanları content/ klasöründen gelir.

export const LANGS = ['tr', 'en'];

export const t = {
  tr: {
    locale: 'tr_TR',
    dateLocale: 'tr-TR',
    langName: 'Türkçe',
    switchLabel: 'English',
    skip: 'İçeriğe geç',
    menu: 'Menü',
    theme: 'Gece / gündüz modu',
    nav: {
      home: 'Ana Sayfa',
      about: 'Hakkımda',
      areas: 'Çalışma Alanlarım',
      projects: 'Projeler',
      writing: 'Yazılar ve Fikirler',
      contact: 'İletişim',
    },
    slogan: 'Fikirleri keşfeder, geliştirir ve onları gerçeğe dönüştürürüm.',
    intro:
      'Teknoloji, dijital girişimcilik ve yaratıcı üretim alanlarında fikirler geliştiriyor, dijital projeler tasarlıyor ve yeni fırsatları gerçeğe dönüştürmek için çalışıyorum.',
    steps: [
      { k: '01', title: 'Keşfet', text: 'Fırsatları ve problemleri araştırır, bir fikrin özünü bulurum.' },
      { k: '02', title: 'Geliştir', text: 'Fikri analiz eder, planlar ve uygulanabilir bir yapıya kavuştururum.' },
      { k: '03', title: 'Gerçeğe dönüştür', text: 'Ortaya kullanılabilir bir ürün, proje ya da içerik çıkarırım.' },
    ],
    home: {
      title: 'Melihcan — Dijital Projeler, Girişimcilik ve Yaratıcı Üretim',
      description:
        'Melihcan’ın kişisel web sitesi: dijital proje geliştirme, yapay zekâ ve otomasyon, dijital girişimcilik ve görsel medya alanlarındaki projeler, yazılar ve iş birlikleri.',
      ctaProjects: 'Projeleri incele',
      ctaCollab: 'Birlikte çalışalım',
      areasTitle: 'Çalışma alanlarım',
      areasLead: 'Farklı disiplinleri bir araya getirerek fikirleri uygulanabilir ürünlere dönüştürüyorum.',
      areasAll: 'Tüm çalışma alanları',
      projectsTitle: 'Projelerim',
      projectsLead: 'Fikir aşamasından yayına taşıdığım, gerçek kullanıcılara açık projeler.',
      liveLabel: 'Yayındaki projelerim',
      projectsAll: 'Tüm projeler',
      photoTitle: 'Fotoğraf',
      photoText:
        'Kamera arkası eğitimimden gelen bakışla fotoğraf üretmeye devam ediyorum. Çalışmalarımın bir bölümünü Pexels profilimde paylaşıyorum.',
      photoCta: 'Pexels’te fotoğraflarım',
      writingTitle: 'Son yazılar',
      writingAll: 'Tüm yazılar',
      collabTitle: 'Aklında bir fikir mi var?',
      collabText:
        'Yeni bir dijital ürün, mevcut bir projenin geliştirilmesi ya da yaratıcı bir iş birliği… Fikrini dinlemek ve birlikte neler yapabileceğimizi konuşmak isterim.',
    },
    about: {
      title: 'Hakkımda — Melihcan',
      description:
        'Melihcan kimdir? Trakya Üniversitesi Radyo, Televizyon ve Sinema eğitiminden teknolojiye, dijital girişimciliğe ve yaratıcı üretime uzanan kişisel hikâye.',
      h1: 'Hakkımda',
      lead: 'Merhaba, ben Melihcan. Fikirleri keşfetmeyi, geliştirmeyi ve onları gerçeğe dönüştürmeyi seven biriyim.',
      body: [
        'Türkiye’de doğdum. Trakya Üniversitesi’nde Radyo, Televizyon ve Sinema alanında, kamera arkası üzerine eğitim aldım. Bu eğitim bana bir işin görünen yüzünün arkasındaki planlamayı, ekip çalışmasını ve görsel anlatımın gücünü öğretti.',
        'Zamanla ilgim teknolojiye, dijital ürünlere ve girişimciliğe yöneldi. 3D baskı ve dijital üretim üzerine Deker3D girişimini geliştirdim. Bugün aktif web projelerim Tatil Hesap ve tamamen ücretsiz kullanılabilen Güncel Vergiler üzerinde çalışıyor; yapay zekâ, otomasyon ve dijital iş modelleri üzerine araştırmalar yapıyorum.',
        'Kendimi tek bir meslek etiketiyle tanımlamak yerine farklı disiplinleri bir araya getiren biri olarak görüyorum. Bir fikri analiz etmek, sorunun özünü bulmak ve onu uygulanabilir bir ürüne dönüştürmek beni en çok heyecanlandıran şey.',
        'Bu site; ürettiklerimi, öğrendiklerimi ve gelecekte birlikte geliştirebileceğimiz projeleri bir araya getirdiğim kişisel dijital merkezim.',
      ],
      factsTitle: 'Kısaca',
      facts: [
        ['Eğitim', 'Trakya Üniversitesi — Radyo, Televizyon ve Sinema (kamera arkası)'],
        ['Odak', 'Teknoloji, dijital girişimcilik ve yaratıcı üretim'],
        ['Aktif projeler', 'Tatil Hesap, Güncel Vergiler'],
        ['Dil', 'Türkçe'],
      ],
      approachTitle: 'Yaklaşımım',
    },
    areas: {
      title: 'Çalışma Alanlarım — Dijital Proje Geliştirme, Yapay Zekâ ve Daha Fazlası',
      description:
        'Melihcan’ın çalışma ve ilgi alanları: dijital proje ve platform geliştirme, yapay zekâ ve otomasyon, dijital girişimcilik, görsel medya, SEO ve 3D baskı.',
      h1: 'Çalışma Alanlarım',
      lead:
        'Tek bir sektöre bağlı kalmak yerine farklı alanlarda araştırıyor, öğreniyor ve üretiyorum. Aşağıdaki alanlar; projelerimde çalıştığım, deneyim kazandığım ve geliştirmeye devam ettiğim konular.',
    },
    projects: {
      title: 'Projeler — Melihcan’ın Dijital Projeleri ve Girişimleri',
      description:
        'Melihcan’ın geliştirdiği dijital projeler: aktif web projeleri Tatil Hesap ve ücretsiz Güncel Vergiler ile 3D baskı girişimi Deker3D.',
      h1: 'Projeler',
      lead: 'Geliştirdiğim web projeleri ve girişimler. Her proje, bir fikrin keşfedilip gerçeğe dönüştürülme sürecinin bir parçası.',
      purpose: 'Amaç',
      status: 'Durum',
      tech: 'Teknolojiler',
      link: 'Bağlantı',
      free: 'Ücretsiz',
      visit: 'Projeyi ziyaret et',
      details: 'Detaylar',
      back: 'Tüm projeler',
      notListed: 'Belirtilmedi',
    },
    status: {
      active: 'Aktif',
      development: 'Geliştirme aşamasında',
      completed: 'Tamamlandı',
      archived: 'Arşiv',
    },
    writing: {
      title: 'Yazılar ve Fikirler — Teknoloji, Yapay Zekâ ve Dijital Girişimcilik',
      description:
        'Teknoloji, yapay zekâ, dijital girişimcilik, proje geliştirme ve görsel medya üzerine düşünceler, araştırmalar ve pratik rehberler.',
      h1: 'Yazılar ve Fikirler',
      lead: 'Üretirken öğrendiklerim, araştırmalarım ve üzerinde düşündüğüm fikirler.',
      all: 'Tümü',
      readMore: 'Devamını oku',
      minutes: 'dk okuma',
      related: 'Diğer yazılar',
      back: 'Tüm yazılar',
      langNote: '',
      soon: 'Yeni yazılar yakında burada olacak.',
      onlyTr: '',
      author: 'Yazar',
      toc: 'İçindekiler',
      authorBio: 'Teknoloji, dijital girişimcilik ve yaratıcı üretim alanlarında fikirler geliştiriyor ve dijital projeler tasarlıyorum.',
    },
    categories: {
      technology: 'Teknoloji',
      ai: 'Yapay zekâ',
      entrepreneurship: 'Dijital girişimcilik',
      'project-development': 'Proje geliştirme',
      'digital-world': 'Dijital dünya',
      photography: 'Fotoğrafçılık ve görsel medya',
      research: 'Kişisel araştırmalar ve fikirler',
    },
    contact: {
      title: 'İş Birliği ve İletişim — Melihcan ile Proje Geliştirin',
      description:
        'Melihcan ile iş birliği yapın: dijital ürün ve platform fikirleri, mevcut projelerin geliştirilmesi, yapay zekâ ve otomasyon çözümleri. İletişim: info@melihcan.net',
      h1: 'İş Birliği ve İletişim',
      lead:
        'Yalnızca kendi fikirlerim üzerinde çalışmıyorum. Senin fikrini de dinlemek, değerlendirmek ve birlikte yeni bir projeye dönüştürmek isterim.',
      areasTitle: 'Birlikte neler yapabiliriz?',
      collab: [
        'Yeni dijital ürün ve platform fikirleri',
        'Web tabanlı proje konseptleri',
        'Mevcut projelerin analiz edilmesi ve geliştirilmesi',
        'Yapay zekâ ve otomasyon çözümleri',
        'Dijital iş modelleri',
        'Proje planlama ve fikir geliştirme',
        'Görsel medya ve dijital içerik projeleri',
        'Yaratıcı problem çözme',
      ],
      emailTitle: 'E-posta',
      emailText: 'İş birliği teklifleri ve proje fikirleri için en hızlı yol:',
      socialTitle: 'Diğer bağlantılar',
      formTitle: 'Mesaj gönder',
      formNote: 'Gönder’e bastığında mesajın, e-posta uygulamanda hazır bir taslak olarak açılır.',
      name: 'Adın',
      email: 'E-posta adresin',
      topic: 'Konu',
      topics: ['İş birliği teklifi', 'Proje fikri', 'Mevcut proje geliştirme', 'Diğer'],
      message: 'Mesajın',
      send: 'E-posta taslağı oluştur',
      noscript: 'Form için JavaScript gerekiyor. Doğrudan info@melihcan.net adresine yazabilirsin.',
    },
    notFound: {
      title: 'Sayfa bulunamadı',
      text: 'Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.',
      home: 'Ana sayfaya dön',
    },
    footer: {
      tagline: 'Fikirleri keşfeder, geliştirir ve gerçeğe dönüştürürüm.',
      rights: 'Tüm hakları saklıdır.',
    },
    breadcrumbHome: 'Ana Sayfa',
  },

  en: {
    locale: 'en_US',
    dateLocale: 'en-GB',
    langName: 'English',
    switchLabel: 'Türkçe',
    skip: 'Skip to content',
    menu: 'Menu',
    theme: 'Dark / light mode',
    nav: {
      home: 'Home',
      about: 'About',
      areas: 'Focus Areas',
      projects: 'Projects',
      writing: 'Writing & Ideas',
      contact: 'Contact',
    },
    slogan: 'I discover ideas, develop them, and turn them into reality.',
    intro:
      'I develop ideas, design digital projects and work to turn new opportunities into reality across technology, digital entrepreneurship and creative production.',
    steps: [
      { k: '01', title: 'Discover', text: 'I research opportunities and problems to find the core of an idea.' },
      { k: '02', title: 'Develop', text: 'I analyse, plan and shape the idea into something buildable.' },
      { k: '03', title: 'Make it real', text: 'I deliver a usable product, project or piece of content.' },
    ],
    home: {
      title: 'Melihcan — Digital Projects, Entrepreneurship & Creative Work',
      description:
        'The personal website of Melihcan: projects, writing and collaborations in digital product development, AI and automation, digital entrepreneurship and visual media.',
      ctaProjects: 'View projects',
      ctaCollab: 'Work with me',
      areasTitle: 'Focus areas',
      areasLead: 'I combine different disciplines to turn ideas into products that can actually be built.',
      areasAll: 'All focus areas',
      projectsTitle: 'My projects',
      projectsLead: 'Projects I have taken from idea to launch, open to real users today.',
      liveLabel: 'Live projects',
      projectsAll: 'All projects',
      photoTitle: 'Photography',
      photoText:
        'I keep making photographs with the eye I developed in my behind-the-camera studies. I share part of my work on my Pexels profile.',
      photoCta: 'My photos on Pexels',
      writingTitle: 'Latest writing',
      writingAll: 'All writing',
      collabTitle: 'Have an idea in mind?',
      collabText:
        'A new digital product, improving an existing project or a creative collaboration — I’d love to hear your idea and talk about what we could build together.',
    },
    about: {
      title: 'About — Melihcan',
      description:
        'Who is Melihcan? A personal story from studying radio, television and film at Trakya University to technology, digital entrepreneurship and creative production.',
      h1: 'About me',
      lead: 'Hi, I’m Melihcan. I enjoy discovering ideas, developing them and turning them into reality.',
      body: [
        'I was born in Turkey. At Trakya University I studied Radio, Television and Film, focusing on behind-the-camera work. That education taught me about the planning, teamwork and visual storytelling that sit behind everything you see on screen.',
        'Over time my interest shifted towards technology, digital products and entrepreneurship. I built Deker3D, a venture focused on 3D printing and digital fabrication. Today I am working on my live web projects Tatil Hesap and the completely free Güncel Vergiler, and researching AI, automation and digital business models.',
        'Rather than defining myself by a single job title, I see myself as someone who brings different disciplines together. Analysing an idea, finding the core of a problem and turning it into a usable product is what excites me most.',
        'This site is my personal digital hub — a place that brings together what I make, what I learn and the projects we might build together in the future.',
      ],
      factsTitle: 'In short',
      facts: [
        ['Education', 'Trakya University — Radio, Television and Film (behind the camera)'],
        ['Focus', 'Technology, digital entrepreneurship and creative production'],
        ['Current projects', 'Tatil Hesap, Güncel Vergiler'],
        ['Language', 'Turkish'],
      ],
      approachTitle: 'My approach',
    },
    areas: {
      title: 'Focus Areas — Digital Product Development, AI and More',
      description:
        'Melihcan’s focus areas: digital projects and platforms, AI and automation, digital entrepreneurship, visual media, SEO and 3D printing.',
      h1: 'Focus Areas',
      lead:
        'Instead of sticking to a single industry, I research, learn and build across different fields. These are the areas I work in on my projects, where I have gained experience and keep growing.',
    },
    projects: {
      title: 'Projects — Digital Projects and Ventures by Melihcan',
      description:
        'Digital projects by Melihcan: the live web projects Tatil Hesap and the free Güncel Vergiler, plus the 3D printing venture Deker3D.',
      h1: 'Projects',
      lead: 'Web projects and ventures I have built. Each one is part of the process of discovering an idea and making it real.',
      purpose: 'Purpose',
      status: 'Status',
      tech: 'Technologies',
      link: 'Link',
      free: 'Free',
      visit: 'Visit project',
      details: 'Details',
      back: 'All projects',
      notListed: 'Not specified',
    },
    status: {
      active: 'Active',
      development: 'In development',
      completed: 'Completed',
      archived: 'Archived',
    },
    writing: {
      title: 'Writing & Ideas — Technology, AI and Digital Entrepreneurship',
      description:
        'Thoughts, research and practical guides on technology, AI, digital entrepreneurship, project development and visual media.',
      h1: 'Writing & Ideas',
      lead: 'What I learn while building, my research and the ideas I keep thinking about.',
      all: 'All',
      readMore: 'Read more',
      minutes: 'min read',
      related: 'More writing',
      back: 'All writing',
      langNote: 'Most of my writing is currently published in Turkish. Articles marked “TR” open in Turkish.',
      soon: 'English articles are coming soon. Until then, my writing is available in Turkish on the <a href="/tr/writing/" hreflang="tr" lang="tr">Yazılar ve Fikirler</a> page.',
      onlyTr: 'TR',
      author: 'Author',
      toc: 'Contents',
      authorBio: 'I develop ideas and design digital projects across technology, digital entrepreneurship and creative production.',
    },
    categories: {
      technology: 'Technology',
      ai: 'AI',
      entrepreneurship: 'Digital entrepreneurship',
      'project-development': 'Project development',
      'digital-world': 'Digital world',
      photography: 'Photography & visual media',
      research: 'Personal research & ideas',
    },
    contact: {
      title: 'Collaboration & Contact — Build a Project with Melihcan',
      description:
        'Collaborate with Melihcan on digital product and platform ideas, improving existing projects, and AI and automation solutions. Contact: info@melihcan.net',
      h1: 'Collaboration & Contact',
      lead:
        'I don’t only work on my own ideas. I’d be glad to hear yours, evaluate it and turn it into a new project together.',
      areasTitle: 'What we can work on together',
      collab: [
        'New digital product and platform ideas',
        'Web-based project concepts',
        'Analysing and improving existing projects',
        'AI and automation solutions',
        'Digital business models',
        'Project planning and idea development',
        'Visual media and digital content projects',
        'Creative problem solving',
      ],
      emailTitle: 'Email',
      emailText: 'The fastest way to reach me with collaboration offers and project ideas:',
      socialTitle: 'Elsewhere',
      formTitle: 'Send a message',
      formNote: 'When you press send, your message opens as a ready-to-send draft in your email app.',
      name: 'Your name',
      email: 'Your email',
      topic: 'Topic',
      topics: ['Collaboration offer', 'Project idea', 'Improving an existing project', 'Other'],
      message: 'Your message',
      send: 'Create email draft',
      noscript: 'The form needs JavaScript. You can write directly to info@melihcan.net.',
    },
    notFound: {
      title: 'Page not found',
      text: 'The page you are looking for may have moved or never existed.',
      home: 'Back to home',
    },
    footer: {
      tagline: 'I discover ideas, develop them, and turn them into reality.',
      rights: 'All rights reserved.',
    },
    breadcrumbHome: 'Home',
  },
};

// ---------------------------------------------------------------- Hizmetler (küçük işletmeler)
t.tr.nav.services = 'Hizmetler';
t.en.nav.services = 'Services';

t.tr.services = {
  title: 'Hizmetler — QR Menü, Drone Çekimi, Web Geliştirme, Yapay Zekâ ve SEO | Melihcan',
  description:
    'Küçük işletmeler için QR menü, mekan tanıtımı, drone ve profesyonel çekim; dijital platform geliştirme, yapay zekâ ve otomasyon, SEO ve 3D baskı hizmetleri.',
  h1: 'Hizmetler',
  lead:
    'Esnafın dijitalde doğru görünmesinden yeni bir dijital ürünün hayata geçmesine kadar; çekimden web geliştirmeye, yapay zekâdan SEO’ya uzanan hizmetler.',
  groups: {
    smb: { title: 'Küçük işletmeler için', lead: 'Kafe, restoran, mağaza ve salonların dijitalde güçlü görünmesi için menüden tanıtım filmine, havadan çekimden web sitesine.' },
    digital: { title: 'Dijital proje ve danışmanlık', lead: 'Çalışma alanlarımdaki deneyimle; fikir geliştirmeden platform kurulumuna, otomasyondan görünürlüğe.' },
  },
  related: 'İlgili hizmet',
  homeTitle: 'Küçük işletmeler için',
  homeLead: 'Esnafın dijitalde güçlü görünmesi için QR menü, tanıtım çekimleri ve web çözümleri.',
  all: 'Tüm hizmetler',
  includes: 'Neler dahil?',
  audience: 'Kimler için?',
  processTitle: 'Nasıl çalışıyoruz?',
  process: [
    { k: '01', title: 'Tanışma', text: 'İşletmenizi, hedefinizi ve ihtiyacınızı kısa bir görüşmede konuşuyoruz.' },
    { k: '02', title: 'Planlama', text: 'Kapsamı, çekim gününü ve teslim edilecekleri netleştiriyor, teklifi paylaşıyorum.' },
    { k: '03', title: 'Üretim', text: 'Çekim, tasarım ve kurulum işlerini planlandığı gibi gerçekleştiriyorum.' },
    { k: '04', title: 'Teslim', text: 'Düzenlenmiş içerikleri ve hazır sistemleri kullanıma uygun biçimde teslim ediyorum.' },
  ],
  faqTitle: 'Sık sorulan sorular',
  cta: 'Teklif iste',
  ctaTitle: 'İşletmeniz için konuşalım',
  ctaText: 'Hangi hizmete ihtiyacınız olduğundan emin değilseniz sorun değil. İşletmenizi anlatın, birlikte en uygun çözümü belirleyelim.',
  note: 'Not',
  other: 'Diğer hizmetler',
  back: 'Tüm hizmetler',
};

t.en.services = {
  title: 'Services — QR Menus, Drone Filming, Web Development, AI and SEO | Melihcan',
  description:
    'QR menus, venue promos, drone and professional shoots for small businesses, plus digital platform development, AI and automation, SEO and 3D printing.',
  h1: 'Services',
  lead:
    'From helping local businesses look right online to bringing a new digital product to life — shoots, web development, AI and SEO.',
  groups: {
    smb: { title: 'For small businesses', lead: 'Menus, promo films, aerial footage and websites that help cafés, restaurants, shops and salons stand out online.' },
    digital: { title: 'Digital projects & consulting', lead: 'Drawing on my focus areas — from developing ideas and building platforms to automation and visibility.' },
  },
  related: 'Related service',
  homeTitle: 'For small businesses',
  homeLead: 'QR menus, promo shoots and web solutions that help local businesses stand out online.',
  all: 'All services',
  includes: 'What’s included',
  audience: 'Who it’s for',
  processTitle: 'How we work',
  process: [
    { k: '01', title: 'Intro', text: 'We talk briefly about your business, your goals and what you need.' },
    { k: '02', title: 'Planning', text: 'We agree on scope, shoot date and deliverables, and I share a quote.' },
    { k: '03', title: 'Production', text: 'I carry out the shoot, design and setup as planned.' },
    { k: '04', title: 'Delivery', text: 'You receive edited content and ready-to-use systems.' },
  ],
  faqTitle: 'Frequently asked questions',
  cta: 'Request a quote',
  ctaTitle: 'Let’s talk about your business',
  ctaText: 'Not sure which service you need? That’s fine. Tell me about your business and we’ll find the right solution together.',
  note: 'Note',
  other: 'Other services',
  back: 'All services',
};

// ---------------------------------------------------------------- Sık sorulan sorular
t.tr.nav.faq = 'SSS';
t.en.nav.faq = 'FAQ';

t.tr.faq = {
  title: 'Sık Sorulan Sorular — QR Menü, Çekim, Drone, SEO ve Fiyatlandırma',
  description:
    'Melihcan’ın hizmetleri hakkında sık sorulan sorular: fiyatlandırma, süreç, QR menü, drone ve fotoğraf çekimi, SEO ve iş birliği.',
  h1: 'Sık Sorulan Sorular',
  lead: 'Hizmetler, süreç ve iş birliği hakkında en çok merak edilenler.',
  groups: { general: 'Genel', qr: 'QR Menü', shoot: 'Fotoğraf, video ve drone çekimi', digital: 'Dijital projeler ve SEO' },
  moreTitle: 'Sorunuzun cevabı burada yok mu?',
  moreText: 'Bana doğrudan yazın; genellikle kısa bir mesaj, en hızlı cevabı getirir.',
  servicesLink: 'Sık sorulan soruların tamamı',
};

t.en.faq = {
  title: 'Frequently Asked Questions — QR Menus, Shoots, Drone, SEO and Pricing',
  description:
    'Frequently asked questions about Melihcan’s services: pricing, process, QR menus, drone and photo shoots, SEO and collaboration.',
  h1: 'Frequently Asked Questions',
  lead: 'What people most often ask about services, process and working together.',
  groups: { general: 'General', qr: 'QR menus', shoot: 'Photo, video and drone shoots', digital: 'Digital projects and SEO' },
  moreTitle: 'Didn’t find your answer?',
  moreText: 'Write to me directly — a short message is usually the quickest way to an answer.',
  servicesLink: 'See all frequently asked questions',
};

