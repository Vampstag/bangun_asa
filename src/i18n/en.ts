/**
 * English dictionary. Same shape as id.ts (typed as `Dict`), so the build fails if anything is missing.
 * Proper names, addresses, and registration numbers are intentionally left as they are in Indonesian.
 */
import type { Dict } from './id';

export const en: Dict = {
  lang: 'en',
  ogLocale: 'en_US',
  meta: {
    tagline: 'Construction Services in Tuban and Malang',
    slogan: 'Building Hope Into Reality',
    description:
      'New builds and renovations, from homes to commercial buildings, in Tuban and Malang, East Java. Trusted by 200+ clients, with a transparent process.',
    areaServed: ['East Java', 'Central Java'],
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'Services', href: '/services' },
    { label: 'Cost Calculator', href: '/calculator' },
    { label: 'About Us', href: '/about' },
  ],
  navCta: { label: 'Free Consultation', href: '/#kontak' },
  ui: {
    home: 'home',
    skip: 'Skip to content',
    mainNav: 'Main',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    chooseCs: 'Choose who to chat with',
    swipe: 'Swipe to see more',
    swipePrev: 'Previous',
    swipeNext: 'Next',
    menuText: 'Menu',
    scrollDown: 'Scroll down',
    menuCloseText: 'Close',
    menuContact: 'Contact',
    language: 'Language',
    quickContact: 'Quick contact',
    chatWhatsApp: 'Chat on WhatsApp',
    chatWhatsAppAria: 'Chat on WhatsApp',
    backToTop: 'Back to top ↑',
    step: 'Step',
    viewAllProjects: 'View all projects',
    moreAbout: 'More about us',
    model: {
      process: [
        'Land and site boundary',
        'Stakes and batter boards (reference boards)',
        'Floor plan marked on the ground',
        'Pad footings and tie beams',
        'Columns, brick walls, ring beam, trusses, and roof',
        'Window frames, glass, door, and plaster',
        'Final paint, path, fence, and garden',
      ],
      new: [
        'Foundation and tie beams',
        'Brick walls first, then columns and ring beam',
        'Trusses and roof',
        'Finishing and paint',
      ],
      renovation: [
        'Existing house',
        'Scaffolding goes up',
        'Extra room added, roof replaced',
        'Fresh paint and finishing',
      ],
      total: ['Existing building', 'Demolished, structure kept', 'New layout and walls', 'New roof and finishing'],
      commercial: [
        'Foundation and concrete structure',
        'Walls and glass facade',
        'Canopies, balcony, terrace, and signage',
        'Roof, parking, and surroundings',
      ],
    },
    modelViews: {
      label: 'View building layers',
      follow: 'Follow steps',
      structure: 'Structure',
      mep: 'Utilities',
      plan: '3D floor plan',
      water: 'Clean water',
      waste: 'Waste water',
      power: 'Electricity',
    },
    sideNav: 'Page navigation',
    side: {
      top: 'Top',
      karya: 'Work',
      layanan: 'Services',
      testimoni: 'Reviews',
      bukti: 'Handover',
      sosial: 'Social media',
      proses: 'Process',
      tim: 'Team',
      hitung: 'Calculator',
      kalkulator: 'Calculator',
      catatan: 'How to read',
      dasar: 'The method',
      faq: 'FAQ',
      kontak: 'Contact',
      proyek: 'Projects',
      cakupan: 'Scope',
      cerita: 'Story',
      visi: 'Vision and mission',
      alasan: 'Why us',
      legalitas: 'Legal',
    },
  },
  whatsappText:
    'Hello Bangun Asa Konstruksi, I would like to consult about a project. Please send me more information. Thank you.',
  footer: {
    location: 'Our location',
    navigation: 'Navigation',
    contact: 'Contact us',
    follow: 'Follow',
    headOffice: 'Head Office · Tuban',
    office: 'Office · Malang',
    privacy: 'Privacy policy',
    cookies: 'Cookie settings',
  },
  notFound: {
    meta: 'Page not found',
    title: 'Page not found',
    text: 'The page you are looking for does not exist or has been moved. No worries, let’s start again from the home page.',
    cta: 'Back to home',
    alt: 'A house built by Bangun Asa Konstruksi',
  },
  consent: {
    label: 'Cookie consent',
    text: 'We use cookies from Google, TikTok and Meta to measure our ads. This site’s basic statistics use no cookies.',
    accept: 'Accept',
    decline: 'Decline',
    policy: 'Privacy policy',
  },
  menu: {
    nav: 'Menu',
    chatWith: 'Chat on WhatsApp with',
    callTo: 'Call',
    directions: 'Directions',
  },
  map: {
    directions: 'Directions',
    open: 'Open in Google Maps',
    title: 'Location Map',
  },
  lightbox: {
    label: 'Image preview',
    close: 'Close preview',
    prev: 'Previous image',
    next: 'Next image',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset zoom',
  },
  cta: {
    label: 'Contact',
    title: 'Have a Project?|Let’s Talk',
    whatsapp: 'Chat on WhatsApp',
    note: 'Free consultation and budget estimate. You only move forward when you feel sure.',
  },
  form: {
    optional: '(optional)',
    title: 'Request a Free Quote',
    name: 'Full name',
    type: 'Project type',
    choose: 'Select',
    estimate: 'Estimated area / budget',
    estimatePlaceholder: 'E.g. 120 m² or IDR 500 million',
    location: 'Project location',
    locationPlaceholder: 'City / regency',
    details: 'Project details',
    submit: 'Send via WhatsApp',
    note: 'This button opens WhatsApp with a pre-filled message. You can still edit it before sending.',
    projectTypes: ['House', 'Shophouse', 'Office', 'Warehouse', 'Café / Restaurant', 'Renovation', 'Other'],
    message: {
      intro: 'Hello {brand}, I would like to request a quote.',
      name: 'Name',
      type: 'Project type',
      estimate: 'Estimated area / budget',
      location: 'Location',
      details: 'Project details',
    },
  },
  pages: {
    projects: {
      label: 'Project archive',
      meta: {
        title: 'Projects',
        description:
          'Archive of homes built and renovated by Bangun Asa Konstruksi in Tuban and other cities across East Java.',
      },
      title: 'Homes We|Have Built',
      lead: 'Homes we have built and renovated, from Tuban to other cities across East Java. Each project has its own photos and description.',
      filters: {
        aria: 'Filter projects',
        type: 'Type',
        city: 'City',
        size: 'Floor plan',
        period: 'Built',
        areaFilter: 'Floor area',
        areaFrom: 'Smallest',
        areaTo: 'Largest',
        sort: 'Sort by',
        sortNewest: 'Newest',
        sortOldest: 'Oldest',
        sortArea: 'Largest floor area',
        sortName: 'Name A to Z',
        all: 'All',
        new: 'New build',
        renovation: 'Renovation',
        count: 'Showing {n} of {total} projects',
        similar: 'Request a similar project',
        heading: 'Project list',
        searchLabel: 'Search projects',
        search: 'Search by name, type, or city',
        clearSearch: 'Clear search',
        button: 'Filter',
        reset: 'Clear filters',
        view: 'Choose a view',
        grid: 'Grid',
        list: 'List',
        number: 'Project',
        zoom: 'Enlarge photo',
        open: 'See photos and details',
        emptyTitle: 'No matching project yet',
        emptyText:
          'Try another word or clear the filters. You can also ask our team directly about the project you have in mind.',
        ask: 'Ask on WhatsApp',
      },
      proof: {
        title: 'More Than 200 Homes Handed Over',
        text: 'Both renovations and builds from the ground up. Here are some of the homes we built and the moments we handed them over to their owners.',
        builtTitle: 'Finished homes',
        builtAlt: 'A finished home built by Bangun Asa Konstruksi',
        handoverText:
          'A few moments when our team handed the finished home over to its owners, from renovations and from-scratch builds alike.',
        handoverTitle: 'Handover',
        handoverAlt: 'The Bangun Asa team handing a home over to its owner',
        zoom: 'Enlarge photo',
      },
      detail: {
        back: 'All projects',
        about: 'About this project',
        facts: 'Summary',
        gallery: 'Work in progress',
        ask: 'Ask for a similar project',
        chat: 'Ask on WhatsApp',
        askText:
          'Hello Bangun Asa Konstruksi, I saw {title} ({city}) on your website. I would like to build or renovate a similar home. Please send me more information.',
        prev: 'Previous project',
        next: 'Next project',
        note: 'Photos are on-site documentation of the work.',
      },
    },
    services: {
      label: 'Services',
      meta: {
        title: 'Services',
        description:
          'New builds and renovations, partial or total, for homes through commercial buildings. A transparent process and an integrated team.',
      },
      title: 'Building Hope,|from Homes to|Workplaces',
      lead: 'Two services with the same way of working: a planned and open process, a team that works well together, and results we stand behind, from planning until the building is ready to use.',
      head: { label: 'Scope of services', title: 'Two Services, One Standard' },
      scopeToggle: 'See what is included',
      scopeLabel: 'Scope',
      scopes: [
        [
          'Homes, shophouses, offices, warehouses, cafés, restaurants, and other commercial buildings',
          'Preparation and planning: consultation, survey, design, and cost breakdown (RAB)',
          'Construction from an empty plot',
          'Final finishing and quality checks',
          'Handover: the building is ready to use',
        ],
        [
          'Partial renovation: added rooms, layout changes, and repair of damaged parts',
          'Total renovation: re-planning of the floor plan and layout, and choice of materials',
          'Better function, comfort, and appearance of the building',
          'Site work from start to finish',
          'Finishing and quality checks',
        ],
      ],
    },
    about: {
      label: 'Profile',
      meta: {
        title: 'About Us',
        description:
          'Bangun Asa Konstruksi, a construction company with offices in Tuban and Malang. A transparent process from homes to commercial buildings.',
      },
      title: 'Every Building|Has a Story',
      lead: 'Bangun Asa Konstruksi is a construction company founded on the belief that every building has a story behind it.',
      story: [
        'That is why we build to create *living spaces*, places where everyone can build *hope and a better future*. The structure is the means.',
        'With more than 10 years of experience, Bangun Asa Konstruksi has been trusted with more than 200 projects and clients across many construction needs, from homes and renovations to commercial buildings. That experience keeps strengthening our commitment to professional, transparent, and responsible construction services.',
        'Through a measured way of working, open communication, and consistent quality standards, we aim to be a *trusted partner* at every step of construction, from the planning stage until the building is ready to use.',
      ],
      trio: [
        { k: 'Home', t: 'Where a family grows.' },
        { k: 'Office', t: 'Where ideas are born.' },
        { k: 'Commercial building', t: 'Where a business begins to grow.' },
      ],
      facts: [
        { n: '10', s: '+', t: 'Years of experience' },
        { n: '200', s: '+', t: 'Projects and clients' },
      ],
      vmLabel: 'Vision and mission',
      whyTitle: 'Six Reasons to Choose Bangun Asa',
      vision: {
        label: 'Vision',
        text: 'To be part of creating more living spaces that let everyone build hope and a better future.',
      },
      mission: {
        label: 'Mission',
        items: [
          'To deliver a building process that is honest, transparent, and trustworthy, as the foundation of long-term relationships.',
          'To create living spaces that are liveable and also improve the quality of life of the people who use them.',
          'To promote building approaches that are more effective, efficient, and relevant to future needs.',
          'To make a positive contribution to raising the quality of practice in the construction industry.',
        ],
      },
    },
    privacy: {
      meta: {
        title: 'Privacy Policy',
        description:
          'What data the Bangun Asa Konstruksi website receives, why, and your choices. Basic statistics use no cookies; ad trackers load only if you agree.',
      },
      label: 'Privacy policy',
      title: 'Your Data,|Briefly Explained',
      lead: 'In short: this site’s basic statistics use no cookies and store no IP addresses. Ad trackers (Google, TikTok, Meta) load only if you press Accept.',
      updatedLabel: 'Last updated',
      updated: '2 December 2026',
      contactTitle: 'Contact us about your data',
      sections: [
        {
          title: 'Who we are',
          body: [
            'PT Bangun Asa Konstruksi (“Bangun Asa”, “we”) runs the bangunasa.com website. This page explains what data we receive when you use the site, why, and the choices you have.',
          ],
        },
        {
          title: 'Data we receive',
          body: [
            'Visit statistics. We count visits with our own system: pages opened, where you came from (e.g. Instagram or Google), screen size, device and browser type, reading time, and buttons tapped (WhatsApp, phone, form). This system uses no cookies, stores no IP addresses, and does not identify you personally.',
            'When you contact us. The quote form does not send what you type to our server. It opens WhatsApp with a pre-filled message, which is only sent if you press send in WhatsApp. What you tell us through WhatsApp, phone, or in person is used to reply and prepare a quote.',
            'Location map. The map at the bottom of the page loads directly from Google Maps as you scroll to it, so Google may receive technical data about your visit (IP address and browser) and set cookies under its own policy. The directions button opens Google Maps only when you click it.',
            'Storage on your device. The site briefly remembers the customer service number assigned to you (30 days, so you are not passed between agents) and, if set, your cookie choice. Neither contains personal data.',
          ],
        },
        {
          title: 'Cookies and ad trackers',
          body: [
            'When we enable ad measurement, the site may load Google Analytics, TikTok Pixel and Meta Pixel (Facebook and Instagram). These tools set cookies and send usage data (pages viewed, buttons tapped, device, approximate location) to their providers so we can measure our ads. Personal entries such as your name and project location are not sent.',
            'These tools load only after you press Accept on the cookie bar. If you decline, nothing is loaded and the site works as usual. You can change your choice at any time with the Cookie settings link at the bottom of the site.',
          ],
        },
        {
          title: 'What the data is used for',
          body: [
            'Knowing which pages and ads work, improving the site, answering your requests, and preparing quotes. We do not sell your data.',
          ],
        },
        {
          title: 'Who we share data with',
          body: [
            'Only the service providers we use to run the site: hosting, GitHub (storing and publishing the site), WhatsApp (conversations), and Google, TikTok and Meta if you agree to ad trackers. They process data under their own policies, and some of their servers are outside Indonesia.',
          ],
        },
        {
          title: 'How long we keep it',
          body: [
            'Visit statistics are kept for about two years at most. Conversations and quote request data are kept as long as needed to serve you and meet our obligations.',
          ],
        },
        {
          title: 'Your rights',
          body: [
            'Under Indonesia’s Personal Data Protection Law (Law No. 27 of 2022), you may ask for access to, correction of, or deletion of your personal data, withdraw consent, and object to processing. Contact us below and we will respond as soon as we can.',
          ],
        },
        {
          title: 'Changes to this policy',
          body: ['If this policy changes, this page is updated and the date above changes.'],
        },
      ],
    },
    calculator: {
      label: 'Calculator',
      meta: {
        title: 'Cost Estimate Calculator',
        description:
          'Estimate the cost of building or renovating a house in and around Tuban. The method is open: market prices, official floor coefficients, and the BPS construction cost index for each area.',
      },
      title: 'What Will Your|Dream Home Cost?',
      lead: 'Estimate the cost in one minute. Free, no sign-up, and the calculation basis is open. The result is a first picture for planning a budget, not a quotation.',
      draft:
        'Rates from market research, not yet confirmed by the Bangun Asa team, so this page is not shown in the site menu yet.',
      aria: 'Cost estimate calculator',
      modes: {
        area: 'I know the floor area',
        budget: 'I know my budget',
      },
      fields: {
        type: 'Type of work',
        area: 'Floor area',
        areaHint: 'Total area of all floors to be built or renovated, in m².',
        budget: 'Your budget',
        budgetHint: 'In million rupiah.',
        floors: 'Number of floors',
        finish: 'Finishing level',
        region: 'Project location',
        parts: 'Parts to renovate',
        partsHint: 'Select everything that will be worked on.',
      },
      parts: {
        foundation: 'Foundation',
        structure: 'Structure (columns, beams)',
        floor: 'Floors',
        wall: 'Walls',
        ceiling: 'Ceiling',
        roof: 'Roof',
        utility: 'Electrical and water',
        finishing: 'Paint, doors, windows',
      },
      types: {
        new: 'New house',
        partial: 'Partial renovation',
        full: 'Full renovation',
        commercial: 'Shophouse and commercial building',
      },
      typeHints: {
        new: 'From an empty plot to move-in ready',
        partial: 'Choose the parts to work on',
        full: 'A complete rework of layout and structure',
        commercial: 'Estimated project by project',
      },
      floors: {
        1: '1 floor',
        2: '2 floors',
        3: '3 floors',
      },
      finishes: {
        standard: 'Standard',
        mid: 'Mid-range',
        premium: 'Premium',
      },
      finishHints: {
        standard: '40×40 ceramic tiles, concrete roof tiles, gypsum ceiling',
        mid: '60×60 granite tiles, aluminium frames, tougher paint',
        premium: '80×80 granite tiles, layered ceiling, high-end sanitary ware',
      },
      regionOther: 'Another regency or city',
      regionNote: 'Price differences between areas use the BPS Construction Cost Index {year}.',
      regionOtherNote:
        'Calculated as Tuban for now, then adjusted at the site survey. Transport costs are not included.',
      units: {
        juta: 'million',
        miliar: 'billion',
        minggu: 'weeks',
        bulan: 'months',
      },
      result: {
        costTitle: 'Estimated Cost',
        areaTitle: 'Realistic Floor Area',
        middle: 'Mid estimate',
        duration: 'Estimated duration',
        durationSurvey: 'Set after the site survey',
        perM2: 'About {rate} per m²',
        withBudget: 'With a budget of {budget}',
        customTitle: 'Commercial Building',
        customBig: 'Priced per Project',
        customSub:
          'Shophouses, offices, cafés, and warehouses vary too widely, so we do not guess with an average. Send us the details and our team will work it out.',
        noParts: 'Select at least one part to renovate.',
        tooLow:
          'This budget is not enough for a proper building with the choices above. Try a smaller area, a different type of work, or simpler finishing.',
        breakdownTitle: 'How the Cost Is Split',
        dataDate: 'Price data: {month}',
        disclaimer:
          'A first estimate, not a quotation. The range is wide because there are no drawings or site survey yet. The firm figure comes from the detailed estimate (RAB) after the survey. Also set aside a 10–15% contingency.',
      },
      actions: {
        whatsapp: 'Send the result on WhatsApp',
        form: 'Continue to the quote form',
      },
      waMessage:
        'Hello {brand}, I tried the estimate calculator on your site.\n\nType: {type}{partsLine}\n{sizeLabel}: {size}\nFloors: {floors}\nFinishing: {finish}\nLocation: {region}\nEstimate: {cost}\nDuration: {duration}\n\nI would like a consultation and a detailed estimate (RAB).',
      partsLine: '\nParts: {parts}',
      sizeLabels: {
        area: 'Area',
        budget: 'Budget',
      },
      formNote:
        'From the calculator: {type}, {floors}, {finish} finishing.{partsNote} Estimate {cost}, duration {duration}.',
      partsNote: ' Parts: {parts}.',
      basis: {
        label: 'How it is calculated',
        title: 'Where Do These Numbers Come From?',
        intro: 'We show the method so you can judge it yourself.',
        steps: {
          research: {
            title: 'Base price per m² in Tuban',
            text: 'The median of several full-contract price lists (materials and labour), dated November 2025 to September 2026. Older prices are adjusted for the rise in building material prices.',
          },
          confirmed: {
            title: 'Base price per m² in Tuban',
            text: 'Base rates are set by the Bangun Asa team and updated as material and labour prices change.',
          },
          floors: {
            title: 'Number of floors',
            text: 'The price per m² is multiplied by 1.090 for 2 floors and 1.120 for 3 floors, following the official coefficients for state buildings.',
          },
          region: {
            title: 'Project location',
            text: 'Adjusted with the BPS Construction Cost Index {year}, which compares construction costs in each area with Tuban.',
          },
          parts: {
            title: 'Renovation',
            text: 'Partial renovation uses each part’s share of a house, following Ministry of Public Works guidance. Full renovation is about 90% of a new house, with the widest range.',
          },
          range: {
            title: 'A range, not one number',
            text: 'Without drawings and a survey, a gap of 20 to 40 percent from the final figure is still normal. That is why the result is always a range.',
          },
        },
        specTitle: 'Reference specification for each finishing level',
        specHead: 'Part',
        spec: [
          [
            'Foundation and structure',
            'River stone and footings, reinforced concrete',
            'River stone and footings, reinforced concrete',
            'Reinforced concrete to structural design',
          ],
          [
            'Walls',
            'AAC blocks, render, standard paint',
            'AAC blocks, render, tougher paint',
            'AAC or red brick, special finishes',
          ],
          ['Floors', '40×40 ceramic tiles', '60×60 granite tiles', '80×80 granite tiles or similar'],
          [
            'Roof and ceiling',
            'Light steel, concrete tiles, gypsum',
            'Light steel, ceramic tiles, gypsum',
            'Ceramic or bitumen roofing, layered ceiling',
          ],
          ['Doors and windows', 'Standard frames', 'Aluminium frames', 'High-end aluminium, uPVC, or selected timber'],
          ['Sanitary ware', 'Local SNI-certified brands', 'Mid-range brands', 'High-end brands'],
        ],
        sourcesTitle: 'Official data sources',
        sources: {
          ikk: 'BPS, Construction Cost Index by Province and Regency/City {year}',
          ihpb: 'BPS (as reported by Databoks), building material price index, October 2026: up 9.59% year on year',
          permen: 'Public Works Ministerial Regulation 45/2007: floor coefficients and work component shares',
          kepmen: 'Public Works Ministerial Decree 943/2024: cost formula for state buildings',
        },
      },
      scope: {
        label: 'How to read the result',
        title: 'What Is Counted, and What Is Not',
        included: {
          title: 'Included',
          items: [
            'Foundation, structure, walls, and roof',
            'Finishing at the chosen level: floors, ceilings, paint, doors, and windows',
            'Electrical, clean water, and sanitation inside the building',
            'Materials and labour for the work above',
          ],
        },
        excluded: {
          title: 'Not Included',
          items: [
            'Land price and permit costs (PBG, SLF)',
            'Architectural and interior design, furniture, and furnishings',
            'PLN electricity and PDAM water connections, or a drilled well',
            'Fence, carport, garden, pool, and other outdoor work',
            'Deep foundations if the soil requires them, fill, and site preparation',
            'Hidden damage found during renovation, material price increases, and design changes',
          ],
        },
        why: {
          title: 'Why a Quotation Can Differ',
          text: 'After the site survey our team prepares a detailed estimate (RAB). The soil, the design, and the material specifications you choose set the final number. Consultation and site survey are free.',
        },
      },
    },
  },
  home: {
    hero: {
      tag: 'Construction · Tuban and Malang',
      title: 'Building Hope|Into Reality',
      lead: 'New builds and renovations, from homes to commercial buildings. Delivered professionally, transparently, and responsibly, from planning until the building is ready to use.',
      cta: 'Request a free quote',
      waCta: 'Chat on WhatsApp Now',
      workLink: 'See our work',
      alt: 'Modern two-storey house built by Bangun Asa Konstruksi',
    },
    trust: {
      aria: 'Track record in numbers',
      legalLabel: 'Legal',
      legal: [
        { name: 'Company', text: 'PT BANGUN ASA KONSTRUKSI' },
        { name: 'Business Identification Number (NIB)', text: '1106260081441' },
        { name: 'Ministry of Law decree (AHU)', text: 'AHU-A095587.AH.01.30.Tahun 2026' },
      ],
      certsLabel: 'Competence',
      certsCaption:
        'Professional competence certificates of our experts. Hover to preview, click to view in full and zoom.',
      certs: [
        {
          title: 'Urban Drainage Site Supervisor',
          kind: 'Certificate of competence',
          alt: 'Certificate of competence: Urban Drainage Site Supervisor',
          attach: 'Attachment',
          attachAlt: 'Certificate attachment: Urban Drainage Site Supervisor',
        },
        {
          title: 'Junior Expert in Foundation Design',
          kind: 'Certificate of competence',
          alt: 'Certificate of competence: Junior Expert in Foundation Design',
          attach: 'Attachment',
          attachAlt: 'Certificate attachment: Junior Expert in Foundation Design',
        },
      ],
    },
    intro: {
      label: 'About us',
      text: 'Bangun Asa Konstruksi exists on the belief that every building has a story behind it. We are a trusted partner at every step of construction, from planning until the building is ready to use, with a measured way of working, open communication, and consistent quality standards.',
      imageAlt: 'Modern minimalist house built by Bangun Asa Konstruksi',
      why: {
        label: 'Why Bangun Asa',
        items: [
          {
            title: 'Transparent at Every Step',
            text: 'Trust is built through openness. From budgeting, material specifications, and the work schedule to progress reports, we run the whole process clearly and accountably, so clients can follow the project with calm and confidence.',
          },
          {
            title: 'Flexible With Your Budget',
            text: 'Every project has different needs and investment capacity, so we do not take a rigid approach. The Bangun Asa team helps shape a construction solution that fits your budget, from design and choice of materials to the method of work, without compromising safety, function, and quality.',
          },
          {
            title: 'Quality You Can Stand Behind',
            text: 'We believe a good building is one that serves for the long term. Every project is built to a high standard, with materials that meet specification and thorough supervision, producing a building that is sturdy, neat, functional, and lasting in value.',
          },
          {
            title: 'An Integrated Professional Team',
            text: 'Every project is handled by a team of architects, estimators, site supervisors, and construction workers operating as one system. This collaboration keeps every stage effective and coordinated, and the quality of work consistent.',
          },
          {
            title: 'A Wide Project Reach',
            text: 'Most of our projects are in East Java, but Bangun Asa is also trusted with projects in Central Java. With a structured way of working and good coordination, we are ready to deliver professional construction services across many locations.',
          },
          {
            title: 'Trusted by 200+ Clients',
            text: 'Since being founded in 2024, Bangun Asa has been trusted by more than 200 clients across many kinds of projects, from homes and renovations to commercial buildings. That trust motivates us to keep our work at a high standard, give the best service, and build long-term relationships with every client.',
          },
        ],
      },
    },
    stats: [
      { text: 'Projects and clients who have trusted us with their building.' },
      { text: 'Service regions: East Java and Central Java.' },
      { text: 'Years of construction experience in our team.' },
    ],
    whyHome: {
      title: 'Six Reasons|to Choose Bangun Asa',
      lead: 'This is why clients feel at ease working with us: an open process, a budget we can adjust together, and a team that works well together.',
      short: [
        {
          text: 'We open up the budget, material specifications, schedule, and progress reports from the start, so you can follow your project with peace of mind.',
        },
        {
          text: 'We shape design, materials, and construction methods around what you are able to invest, without giving up quality.',
        },
        {
          text: 'Materials that meet specification and thorough supervision, so the building is sturdy, neat, functional, and valuable over the long term.',
        },
        {
          text: 'Architects, estimators, site supervisors, and construction workers operate as one system, so results stay consistent at every stage.',
        },
        {
          text: 'Most of our projects are in East Java, and we are also trusted in Central Java, with structured coordination at every site.',
        },
        {
          text: 'Since 2024, more than 200 clients have entrusted us with homes, renovations, and commercial buildings.',
        },
      ],
      more: 'Get to know Bangun Asa',
    },
    calcTeaser: {
      label: 'Calculator',
      title: 'What Will Your Dream Home Cost?',
      text: 'Estimate the cost of building or renovating a house in one minute. Free, no sign-up, and the method is open. If it fits, request a detailed estimate (RAB).',
      cta: 'Try the calculator',
      screen: { area: 'Floor area', floors: 'Number of floors', cost: 'Your house cost' },
    },
    legalStrip: {
      label: 'Legal status',
      title: 'Our Legal Documents Are Open to Clients',
      more: 'See legal documents and certificates',
    },
    social: {
      label: 'Social media',
      title: 'Stories, Process, and Inspiration at Every Step',
      followers: 'TikTok followers',
      play: 'Play video',
    },
    audience: {
      aria: 'Who we work for',
      cards: [
        {
          tag: 'B2B',
          who: 'For businesses: shophouses, offices, warehouses, cafés & restaurants',
          title: 'Reliable Business Partner',
          text: 'Architects, estimators, and site supervisors work as one team, so your business is built neatly, on time, and to a consistent standard.',
          cta: 'Request a quote',
        },
        {
          tag: 'B2C',
          who: 'For homeowners and families',
          title: 'Friendly Home Contractor',
          text: 'Where families grow. We build and renovate homes with steady quality, materials as agreed, and supervision on site until the end.',
          cta: 'Consult about your home',
        },
      ],
    },
    services: {
      label: 'Services',
      title: 'Building Hope, from Homes to Workplaces',
      cta: 'Discuss this service',
      items: [
        {
          title: 'New Building Construction',
          text: 'We build homes, shophouses, offices, warehouses, cafés, restaurants, and other commercial buildings. The process is planned and transparent, and the result is sturdy and suited to your needs and budget.',
        },
        {
          title: 'Renovation Services',
          text: 'Partial or total renovation for homes and commercial buildings. Function, comfort, and value improve through careful planning and a neat finish.',
        },
      ],
    },
    work: {
      label: 'Selected work',
      title: 'The Track Record of Projects We Have Completed',
      /** Daftar proyek ada di src/data/content/projects.json (diedit lewat CMS). */
      end: { label: 'Your next project', title: 'Could Be Yours' },
      showcase: [
        {
          title: 'Two-Storey House, Turquoise Facade',
          meta: 'Completed build',
          alt: 'Two-storey house with a turquoise facade and open terrace built by Bangun Asa Konstruksi',
        },
        {
          title: 'Two-Storey House, Grey and Orange',
          meta: 'Completed build',
          alt: 'Grey and orange two-storey house with a glass canopy built by Bangun Asa Konstruksi',
        },
        {
          title: 'Grey Gable-Roof House',
          meta: 'Completed build',
          alt: 'Single-storey grey gable-roof house with an entry staircase built by Bangun Asa Konstruksi',
        },
        {
          title: 'Brown and Grey Panel House',
          meta: 'Completed build',
          alt: 'Single-storey house with brown and grey facade panels built by Bangun Asa Konstruksi',
        },
      ],
    },
    process: {
      label: 'How we work',
      title: 'An Easy Process to Make Your Dream Home a Reality',
      lead: 'Eight steps from the site survey to the handover. We explain every stage and always listen to your input, so you know what comes next.',
      steps: [
        {
          title: 'Site Survey',
          text: 'Our team visits your site to collect data: topography, soil condition, and the measurements of your future home. We also learn what suits the home you have in mind.',
        },
        {
          title: 'Construction Proposal',
          text: 'Within three working days, we send a Construction Proposal based on the survey. It contains the budget plan, the home specification plan, and an estimated construction time.',
        },
        {
          title: 'Talk It Over with Your Family',
          text: 'Go through the proposal at your own pace and discuss it with your family. If anything should be changed or added, this is the right time to tell us.',
        },
        {
          title: 'Securing Your Build Slot',
          text: 'If the proposal matches the home you imagine, you can lock in a build slot for that period by paying a booking fee.',
        },
        {
          title: 'Signing the Work Order (SPK)',
          text: 'After the booking fee, we complete the proposal with details: working drawings, facade, floor plan, bill of quantities (RAB), and payment schedule. Then the SPK is signed as the official start of your home.',
        },
        {
          title: 'Design Meeting',
          text: 'Before construction starts, we introduce you to our architects to discuss and shape the design, floor plan, and architectural style that best fit what you want.',
        },
        {
          title: 'Construction',
          text: 'Once the design, floor plan, working drawings, and architectural style are agreed, construction starts right away. You are welcome to check in yourself from time to time, and we keep sending structured progress documentation.',
        },
        {
          title: 'Handover',
          text: 'Your home is finished. We provide a retention period as part of the warranty, so you can double-check and judge the quality of the work. If a defect or damage appears during that period, you are entitled to make a warranty claim, and we will follow up promptly.',
        },
      ],
    },
    team: {
      label: 'Team',
      title: 'The People Behind Every Building',
      lead: 'Architects, estimators, site supervisors, and construction crews work as one team, so every stage runs smoothly and in step.',
      members: [
        { name: 'Pandu Ario Pratanu, S.T.', role: 'General Manager' },
        { name: 'Mu’tashimuddin', role: 'Project Manager and Pre-Production Supervisor' },
        { name: 'Islamiana Darma Siwi, S.A.P', role: 'Marketing Supervisor' },
        { name: 'Joko Sunarto', role: 'Production Supervisor' },
        { name: 'Arga Dhaniswara, S.T', role: 'Project Estimator' },
        { name: 'Lifyatin Nuzulul R, S.Ars', role: 'Architect' },
        { name: 'Puspita Indah B, S.Ars', role: 'Drafter' },
        { name: 'Ilfan Fawait, S.T.', role: 'Site Supervisor' },
        { name: 'Fachul Riski, S.T.', role: 'Site Supervisor' },
        { name: 'Rayana Surya W, S.T.', role: 'Site Supervisor' },
        { name: 'Reza Aprilia, S.P', role: 'Finance and Logistics' },
        { name: 'Hani Nur Indah, S.Tr.Kes', role: 'Customer Relations Officer' },
        { name: 'Eka Nurdiana, S.Pt.', role: 'Customer Service' },
        { name: 'Wahyu Eko Widodo', role: 'Content Creator' },
      ],
    },
    quote: {
      label: 'Testimonials',
      /** "|" = pindah baris. Isi testimoni ada di src/data/testimonials.ts. */
      title: 'Real Stories and Experiences|from Our Clients',
      translated: 'Translated from the original Indonesian.',
      original: 'Original in Indonesian.',
      share: 'Used our services?',
      shareCta: 'Send a testimonial on WhatsApp',
      shareText: 'Hello Bangun Asa Konstruksi, I would like to send a testimonial about your service.',
      doc: {
        alt: 'Bangun Asa Konstruksi project documentation with the client',
        zoom: 'Enlarge photo',
      },
    },
    faq: {
      label: 'FAQ',
      title: 'Frequently Asked Questions',
      items: [
        {
          q: 'What sets Bangun Asa apart from other contractors?',
          a: 'We put openness first at every stage: budget, material specifications, schedule, and progress reports, so you can follow the project clearly. We can also adjust the budget, without compromising safety, function, or build quality.',
        },
        {
          q: 'Is the consultation free?',
          a: 'Yes. The consultation is free, with an open budget estimate that can flex to what you can invest. You only move forward when you feel sure.',
        },
        {
          q: 'How long does a project take?',
          a: 'It depends on scale, complexity, and type of building. A house usually takes a few months, while commercial projects can take longer. We prepare a detailed schedule from the planning stage, with regular progress reports.',
        },
        {
          q: 'Which areas does Bangun Asa Konstruksi serve?',
          a: 'Most of our projects are in East Java, and we also take on projects in Central Java. Located elsewhere? Just tell our team and we will see what we can do.',
        },
        {
          q: 'Why does early planning matter?',
          a: 'Without solid planning, budgets can balloon from design changes mid-project, permits can hold things up, and schedules can slip. Preparing early also makes a building last longer, with lower repair costs.',
        },
      ],
    },
  },
};
