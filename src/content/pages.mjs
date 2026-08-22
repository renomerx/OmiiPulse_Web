export const commonFaqs = [
  {
    q: 'What is OmiiPulse?',
    a: 'OmiiPulse is an Indian digital learning engine built for serious NEET preparation. It combines topic-wise practice, previous-year questions (PYQs), mistake analytics, daily goals, XP, leaderboards, and cloud synchronization into one focused, distraction-free environment.'
  },
  {
    q: 'Where can I download the official OmiiPulse Android app?',
    a: 'The official OmiiPulse Android application (v1.1.2) is available directly from this website. You can download the APK file (OmiiPulse_v1.1.2.apk) safely using our official Google Drive distribution link.'
  },
  {
    q: 'Why is OmiiPulse distributed directly as an APK instead of Google Play?',
    a: 'OmiiPulse is currently distributed directly through its official product website to provide immediate, direct updates and early access to NEET aspirants without store delays. Every official release is verified directly by our team.'
  },
  {
    q: 'What should I do if Android says "Installation from unknown sources is blocked"?',
    a: 'This is a standard Android security message when installing an app outside Google Play. Tap Settings on the prompt, locate "Install unknown apps", select your browser or Files app, and toggle "Allow from this source". Then return to the APK file and tap Install.'
  },
  {
    q: 'How does Google Play Protect handle the OmiiPulse APK?',
    a: 'Android or Play Protect may scan applications installed outside Google Play. Always verify that your download came from our official website (omiipulse.netlify.app) and Google Drive link. If prompted, confirm the installation to proceed safely.'
  },
  {
    q: 'What should I do if I get a "Parse error" or "App not installed"?',
    a: 'A parse error usually means the APK file download was interrupted or incomplete. Delete the file, ensure a stable internet connection, and redownload OmiiPulse_v1.1.2.apk from our official website. If you are updating an existing copy, ensure your existing version was installed from an official OmiiPulse release.'
  },
  {
    q: 'Is there a free plan?',
    a: 'Yes. OmiiPulse Free provides daily and topic-wise practice, core PYQ access, progress tracking, daily goals, XP and levels, leaderboard participation, basic analytics, and cloud account synchronization. Free access has no fixed expiry while the free tier remains available under the Terms.'
  },
  {
    q: 'How does the Pro plan work?',
    a: 'OmiiPulse Pro Annual costs ₹99 under current early-access pricing and provides 365 days of access. It is a fixed-term plan with manual renewal and does not auto-renew. Eligible payments are processed through Cashfree Payments, and access is usually activated within 1–5 minutes after successful payment verification.'
  },
  {
    q: 'Does OmiiPulse guarantee a NEET rank or admission?',
    a: 'No. OmiiPulse is an educational support product. Results depend on many factors including preparation, consistency, prior knowledge, exam conditions and official evaluation. We do not promise marks, ranks, selection or admission.'
  },
  {
    q: 'What information may OmiiPulse collect?',
    a: 'Depending on the features you use, this may include account details, Google Sign-In identifiers, learning activity, progress, device and diagnostic data, notification tokens and transaction references. Please read the Privacy Policy for the complete, contextual explanation.'
  },
  {
    q: 'Can I delete my account and data?',
    a: 'Yes. A verified user may request account deletion through the published in-app control when available or through the Data Deletion request form on this website. Limited records may be retained where legally required or necessary for security and dispute resolution.'
  },
  {
    q: 'Where can I get support?',
    a: 'Use the Support or Contact page, or email mail@renomerx.is-a.dev. Privacy and grievance requests may be sent to mail@renomerx.is-a.dev. Requests can be submitted at any time, although response times may vary. Never send passwords, complete card numbers, CVVs, OTPs, UPI PINs or unrelated sensitive documents.'
  }
];

const featureItems = [
  ['book', 'Structured Study Resources', 'Organise concepts, revision material and practice around the way NEET learners actually prepare.'],
  ['target', 'Focused Topic Practice', 'Move from reading to active recall with topic-level practice, customizable test sizes, and purposeful revision loops.'],
  ['chart', 'Performance Analytics', 'See learning activity in a high-signal dashboard that highlights consistency, weak topics, and mistake trends.'],
  ['brain', 'Mistake Vault', 'Automatically log incorrect and saved questions to revisit and re-test until concepts are mastered.'],
  ['sparkles', 'Goals, XP & Leaderboards', 'Earn experience points, maintain daily study streaks, and rank on topic leaderboards to stay motivated.'],
  ['shield', 'Cloud Account Sync', 'Seamlessly sync your progress, bookmarks, and test history securely via Google Sign-In and Firebase.']
];

export const pages = [
  {
    slug: '',
    navKey: 'home',
    title: 'OmiiPulse — Modern NEET Preparation App | Download Official Android APK',
    description: 'OmiiPulse is a modern, focused digital learning engine for NEET preparation. Download official Android APK v1.1.2 for topic-wise practice, PYQs, analytics, and goals.',
    keywords: 'OmiiPulse, OmiiPulse APK download, NEET preparation app, NEET practice app, NEET PYQs, Indian EdTech, OmiiPulse v1.1.2',
    render: (h) => `
      <section class="hero" aria-labelledby="home-title">
        <div class="site-shell-wide hero-grid">
          <div class="hero-copy">
            <span class="badge badge-cyan"><span class="status-dot"></span> Official Release • Android APK v1.1.2</span>
            <h1 id="home-title" class="title-xl">Your preparation. <span class="gradient-text">Finally in sync.</span></h1>
            <p class="lede">OmiiPulse is a modern, focused learning engine for serious NEET aspirants. Topic-wise practice, previous-year questions, mistake vault, performance analytics, and gamified progress—built for real results.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="https://drive.google.com/file/d/1YlKTKLWBTFH-D0iIe9kh66xvH9UV6nAm/view?usp=drive_link" target="_blank" rel="noopener noreferrer">
                Download APK (v1.1.2) ${h.icon('download')}
              </a>
              <a class="btn btn-secondary" href="/download/">
                How to Install ${h.icon('arrow-right')}
              </a>
            </div>
            <div class="hero-note" aria-label="Product status">
              <span>${h.icon('check')} Free tier included in APK</span>
              <span>${h.icon('check')} Android 7.0+ compatible</span>
              <span>${h.icon('check')} Official direct download</span>
            </div>
          </div>
          <div class="hero-visual" aria-label="OmiiPulse Android Application Interactive Preview">
            <div class="visual-glow"></div>
            <svg class="dna-orbit" viewBox="0 0 600 600" aria-hidden="true">
              <path d="M94 420C170 270 418 330 500 160" fill="none" stroke="#7c5cff" stroke-width="2" stroke-dasharray="6 10"/>
              <path d="M100 160C182 330 420 270 506 430" fill="none" stroke="#06b6bb" stroke-width="2" stroke-dasharray="5 12"/>
              <g fill="#fff" stroke="#b9adff"><circle cx="140" cy="342" r="7"/><circle cx="204" cy="310" r="6"/><circle cx="278" cy="306" r="7"/><circle cx="354" cy="290" r="6"/><circle cx="424" cy="244" r="7"/></g>
            </svg>
            ${h.phoneMock()}
            <div class="float-chip one"><span class="float-icon">${h.icon('target')}</span><span>Focused Practice<br><small>Topic-wise &amp; PYQs</small></span></div>
            <div class="float-chip two"><span class="float-icon">${h.icon('chart')}</span><span>Progress Signals<br><small>Analytics &amp; XP</small></span></div>
          </div>
        </div>
      </section>

      <section class="trustbar" aria-label="OmiiPulse trust principles">
        <div class="site-shell trust-grid">
          ${[['shield','Official Release','Verified Android APK v1.1.2'],['lock','Secure Sign-In','Firebase Authentication'],['file','Transparent Access','Free &amp; Pro ₹99 options'],['map','NEET Aspirant Focus','Built for Physics, Chem &amp; Bio']].map(([i,t,s])=>`<div class="trust-item"><span class="trust-icon">${h.icon(i)}</span><span><strong>${t}</strong><span>${s}</span></span></div>`).join('')}
        </div>
      </section>

      <section id="product-preview" class="section dark-section" aria-labelledby="preview-title">
        <div class="site-shell-wide">
          <div class="section-head center reveal">
            <span class="eyebrow">Interactive Product Experience</span>
            <h2 id="preview-title" class="title-lg">Experience OmiiPulse before you install.</h2>
            <p class="lede">Explore live product workflows across Topic Practice, Timed Sessions, Analytics, Smart Vault, and Custom Tests.</p>
          </div>
          ${h.interactiveShowcase()}
        </div>
      </section>

      <section class="section" aria-labelledby="overview-title">
        <div class="site-shell overview-grid">
          <div class="study-panel reveal" aria-label="Conceptual progress dashboard">
            ${h.studyDashboard()}
          </div>
          <div class="reveal">
            <span class="eyebrow">One learning rhythm</span>
            <h2 id="overview-title" class="title-lg">Turn preparation into a <span class="gradient-text">clear daily system.</span></h2>
            <p class="lede">OmiiPulse connects practice, previous-year questions, and mistake review into a seamless daily habit instead of fragmented tools.</p>
            <ul class="list-check">
              <li><span class="check-bullet">${h.icon('check')}</span><span>Know exactly which topics deserve your attention today.</span></li>
              <li><span class="check-bullet">${h.icon('check')}</span><span>Track accuracy and speed across Biology, Physics, and Chemistry.</span></li>
              <li><span class="check-bullet">${h.icon('check')}</span><span>Build consistent study habits through daily targets, XP, and levels.</span></li>
            </ul>
            <a class="card-link" href="/features/">Explore all feature capabilities ${h.icon('arrow-right')}</a>
          </div>
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="features-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Product foundation</span><h2 id="features-title" class="title-lg">Purposeful tools. <span class="gradient-text">Zero noise.</span></h2><p class="lede">Every capability is built around clarity, repeatable study, and authentic progress visibility.</p></div>
          <div class="grid-3">
            ${featureItems.map(([i,t,d])=>h.featureCard(i,t,d)).join('')}
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="download-section-title">
        <div class="site-shell">
          <div class="section-head center reveal">
            <span class="eyebrow">Official Android App</span>
            <h2 id="download-section-title" class="title-lg">Get the official OmiiPulse APK.</h2>
            <p class="lede">Download version 1.1.2 directly from our official Google Drive host and install it on any Android device in minutes.</p>
          </div>
          ${h.downloadCard()}
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="pricing-home-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Simple transparent access</span><h2 id="pricing-home-title" class="title-lg">Start free. Upgrade for <span class="gradient-text">₹99 a year.</span></h2><p class="lede">OmiiPulse Pro Annual provides 365 days of full PYQ access, Mistake Vault, and advanced analytics at ₹99. Manual renewal only, no hidden fees.</p></div>
          ${h.pricingCards()}
        </div>
      </section>

      <section class="section" aria-labelledby="founder-title">
        <div class="site-shell">
          <div class="overview-grid">
            <div class="reveal">
              <span class="eyebrow">Meet the founder</span>
              <h2 id="founder-title" class="title-lg">Built independently with a <span class="gradient-text">student-first purpose.</span></h2>
              <p class="lede">Aryan founded OmiiPulse to make high-quality NEET preparation more accessible, affordable and technology-driven. After experiencing competitive-exam pressure firsthand, he saw the need for better tools to practise consistently, analyse progress and stay motivated without relying solely on expensive coaching.</p>
              <p class="lede">As a solo developer and entrepreneur, he built OmiiPulse from the ground up around topic-wise practice, previous-year questions, analytics, cloud synchronization and gamified progress.</p>
              <p class="text-sm font-bold text-ink-800 mt-6">Aryan</p>
              <p class="text-xs text-ink-500 mt-1">Founder &amp; CEO, OmiiPulse</p>
              <div class="hero-actions"><a class="btn btn-secondary btn-sm" href="https://github.com/renomerx" target="_blank" rel="noopener noreferrer">GitHub ${h.icon('external')}</a><a class="btn btn-secondary btn-sm" href="https://renomerx.is-a.dev" target="_blank" rel="noopener noreferrer">Portfolio ${h.icon('external')}</a></div>
            </div>
            <figure class="founder-media reveal"><img src="/assets/images/founder/aryan-portrait.webp" width="820" height="887" loading="lazy" alt="Aryan, solo developer and Founder &amp; CEO of OmiiPulse"><figcaption>From a student’s struggle to a focused learning solution.</figcaption></figure>
          </div>
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="faq-home-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Straight answers</span><h2 id="faq-home-title" class="title-lg">Frequently asked questions.</h2><p class="lede">Everything you need to know about downloading, installing, and using OmiiPulse.</p></div>
          ${h.faqList(commonFaqs.slice(0,6))}
          <div class="text-center mt-8"><a class="btn btn-secondary" href="/faq/">Read all FAQs ${h.icon('arrow-right')}</a></div>
        </div>
      </section>

      <section class="section-sm" aria-labelledby="download-home-cta">
        <div class="site-shell">
          ${h.cta({title:'Ready to elevate your NEET preparation?', text:'Download OmiiPulse Android v1.1.2 today and start your focused topic practice.', primary:['Download APK (v1.1.2)','https://drive.google.com/file/d/1YlKTKLWBTFH-D0iIe9kh66xvH9UV6nAm/view?usp=drive_link'], secondary:['Installation Guide','/download/'], id:'download-home-cta'})}
        </div>
      </section>
    `
  },
  {
    slug: 'about', navKey: 'about', title: 'About OmiiPulse — A Learner-First Indian EdTech Platform', description: 'Learn why OmiiPulse is being built, the principles behind the product, and its mission to make focused NEET preparation clearer and more sustainable.',
    render: (h) => `
      ${h.pageHero('About OmiiPulse','A learning platform built for clarity—not clutter.','OmiiPulse is an Indian EdTech product helping NEET aspirants practise by topic, work with previous-year questions, review mistakes and understand progress without hype or unnecessary complexity.')}
      <section class="section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Why we started</span><h2 class="title-lg">Preparation is hard. <span class="gradient-text">The product should be empowering.</span></h2><p class="lede">Learners often move between scattered notes, videos, test tools, reminders and spreadsheets. OmiiPulse is designed as a coherent study environment where each action has a clear purpose.</p><p class="lede">We started with NEET preparation because the journey demands depth, consistency and thoughtful revision.</p></div>${h.studyDashboard()}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">How we build</span><h2 class="title-lg">Principles before features.</h2></div><div class="grid-4">${[['eye','Clarity','Explain product status, data use, pricing and limitations in plain language.'],['target','Focus','Prioritise tools that support real study actions over vanity features.'],['shield','Responsibility','Treat learner trust, privacy and accurate claims as product requirements.'],['sparkles','Craft','Make a polished experience that feels calm, fast and accessible.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell mission-grid"><article class="mission-card violet reveal"><span class="badge badge-dark">Our Mission</span><h3 class="mt-6">Make focused preparation easier to sustain.</h3><p>Unify structured resources, purposeful practice, revision cues and progress visibility in a trustworthy digital experience.</p></article><article class="mission-card navy reveal"><span class="badge badge-dark">Our Vision</span><h3 class="mt-6">A dependable learning layer for ambitious students.</h3><p>Expand responsibly into intelligent study tools, community, documentation and additional exam categories without compromising clarity.</p></article></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Founder’s story</span><h2 class="title-lg">Trust is earned in the details.</h2><p class="lede">Aryan founded OmiiPulse after experiencing competitive-exam pressure firsthand. As a solo developer and entrepreneur, he designed and built the product around consistent practice, PYQs, mistake review, progress analytics, cloud synchronization and motivation that does not depend on fabricated result claims.</p><p class="text-sm font-bold mt-6">Aryan</p><p class="text-xs text-ink-500 mt-1">Founder &amp; CEO, OmiiPulse</p><div class="hero-actions"><a class="card-link" href="https://github.com/renomerx" target="_blank" rel="noopener noreferrer">GitHub ${h.icon('external')}</a><a class="card-link" href="https://renomerx.is-a.dev" target="_blank" rel="noopener noreferrer">Portfolio ${h.icon('external')}</a></div></div><figure class="founder-media reveal"><img src="/assets/images/founder/aryan-portrait.webp" width="820" height="887" loading="lazy" alt="Aryan, Founder &amp; CEO of OmiiPulse"><figcaption>OmiiPulse is independently built with a student-first purpose.</figcaption></figure></div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Get started with OmiiPulse Android v1.1.2',text:'Download the official APK file or check out the installation guide.',primary:['Download APK','https://drive.google.com/file/d/1YlKTKLWBTFH-D0iIe9kh66xvH9UV6nAm/view?usp=drive_link'],secondary:['Contact OmiiPulse','/contact/']})}</div></section>`
  },
  {
    slug: 'features', navKey: 'features', title: 'OmiiPulse Features — Practice, PYQs, Analytics and Progress', description: 'Explore OmiiPulse features: topic-wise NEET practice, PYQs, mistake vault, bookmarks, analytics, goals, XP, leaderboards and cloud sync.',
    render: (h) => `
      ${h.pageHero('Product features','A calmer system for serious preparation.','OmiiPulse connects topic-wise practice, previous-year questions, mistake review, bookmarks and progress signals in one focused experience.')}
      <section class="section"><div class="site-shell">
        ${[
          ['01','target','Topic-wise practice','Choose a subject, chapter, topic and question count to create a focused practice session.','Included in Free tier; Pro expands practice limits and question access.'],
          ['02','book','Previous-year questions','Practise with a structured PYQ library instead of searching across disconnected sources.','Free includes core PYQs. Pro Annual includes full available PYQ library during access period.'],
          ['03','brain','Mistake Vault and Smart Bookmarks','Return to incorrect or saved questions and generate custom practice from material that deserves another look.','Mistake Vault, bookmarks and expanded custom-test capability are included.'],
          ['04','chart','Progress and analytics','Review completion, accuracy, score, correct and incorrect responses, streaks and broader learning activity.','Progress indicators reflect activity captured by OmiiPulse and do not predict exam results.'],
          ['05','sparkles','Goals, XP and levels','Use daily goals, experience points, levels and leaderboard participation to make consistency more visible.','Gamified signals are motivational tools.'],
          ['06','shield','Cloud account controls','Use Firebase Authentication, Google Sign-In and cloud synchronization across supported devices.','OmiiPulse does not receive your Google password. Account deletion and notification choices remain available.']
        ].map(([n,i,t,d,note])=>`<article class="feature-band reveal"><div><span class="feature-number">${n}</span><h2>${t}</h2><p>${d}</p><div class="legal-note"><p class="m-0 text-sm"><strong>Feature note:</strong> ${note}</p></div></div><div class="mini-ui">${h.featureVisual(i,t)}</div></article>`).join('')}
      </div></section>
      <section class="section dark-section"><div class="site-shell-wide"><div class="section-head center"><span class="eyebrow">Inside OmiiPulse Android</span><h2 class="title-lg">Real product screens. <span class="gradient-text">Real learning flows.</span></h2><p class="lede">These screenshots show the actual interface of OmiiPulse Android v1.1.2.</p></div>${h.screenshotGallery()}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Try OmiiPulse on your Android phone.',text:'Download the official APK file and start your topic-wise practice today.',primary:['Download APK (v1.1.2)','https://drive.google.com/file/d/1YlKTKLWBTFH-D0iIe9kh66xvH9UV6nAm/view?usp=drive_link'],secondary:['View Pricing','/pricing/']})}</div></section>`
  },
  {
    slug: 'pricing', navKey: 'pricing', title: 'OmiiPulse Pricing — Free and Pro Annual ₹99', description: 'Compare OmiiPulse Free with OmiiPulse Pro Annual at ₹99 for 365 days during early access. Fixed-term access with manual renewal and Cashfree payment processing.',
    render: (h) => `
      ${h.pageHero('Pricing','Clear before checkout. Fair after purchase.','Choose ongoing Free access or OmiiPulse Pro Annual at the current early-access price of ₹99 for 365 days.',`<span class="badge badge-cyan"><span class="status-dot"></span> Fixed term • Manual renewal • No auto-renewal</span>`)}
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Access model</span><h2 class="title-lg">Start free. Unlock more for <span class="gradient-text">₹99 a year.</span></h2><p class="lede">The amount shown for Pro Annual is the current early-access price and includes any applicable taxes charged by OmiiPulse at checkout.</p></div>${h.pricingCards()}
      <div class="mt-12 overflow-x-auto"><table class="comparison"><thead><tr><th scope="col">Capability</th><th scope="col">OmiiPulse Free</th><th scope="col">Pro Annual</th></tr></thead><tbody>${[['Price and duration','₹0 • No fixed expiry*','₹99 • 365 days'],['Daily and topic-wise practice','Included with limits','Unlimited practice'],['Previous-year questions','Core PYQ access','Full available PYQ library'],['Progress and analytics','Basic','Advanced'],['Daily goals, XP and levels','Included','Included'],['Leaderboard participation','Included','Included'],['Mistake Vault and bookmarks','Basic','Full Mistake Vault'],['Cloud synchronization','Included','Cross-device sync'],['Future AI features','Not included','Not guaranteed; only if explicitly released'],['Renewal','Not applicable','Manual only; no auto-renewal']].map(r=>`<tr>${r.map((c,i)=>`<${i?'td':'th scope="row"'}>${c}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table><p class="text-xs text-ink-500 mt-4">* Free access has no fixed expiry while the Free tier remains offered. Features and reasonable limits may change under the Terms, with appropriate notice where required.</p></div>
      </div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head"><span class="eyebrow">Billing transparency</span><h2 class="title-lg">What applies to Pro Annual.</h2></div><div class="grid-3">${[['file','₹99 total','Current early-access price for one 365-day access period, inclusive of applicable taxes charged at checkout.'],['calendar','Manual renewal','The plan is fixed-term and does not renew automatically. Buy a new term only if you choose.'],['shield','Cashfree processing','Eligible payments are processed through Cashfree. OmiiPulse never needs your UPI PIN, CVV or OTP.'],['clock','Fast activation','Access is usually activated within 1–5 minutes after successful server-side payment verification.'],['message','Payment support','Keep the order ID and Cashfree reference if you need transaction help.'],['trash','Separate account choices','Plan expiry, refund review and account deletion are different processes explained in policy.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Pricing FAQ</span><h2 class="title-lg">No hidden assumptions.</h2></div>${h.faqList(commonFaqs.filter((_,i)=>[6,7,8,11].includes(i)))}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Review the terms before upgrading.',text:'Pro Annual is a 365-day fixed-term digital subscription with manual renewal. Refund requests are reviewed under the published Refund Policy.',primary:['Read refund policy','/refund-policy/'],secondary:['Contact support','/support/']})}</div></section>`
  },
  {
    slug: 'roadmap', navKey: 'roadmap', title: 'OmiiPulse Product Roadmap — Building in Clear Stages', description: 'See the directional OmiiPulse roadmap across product foundation, learning workflows, intelligent study tools, community and additional exam categories.',
    render: (h) => `
      ${h.pageHero('Public roadmap','Build the foundation. Validate the value. Expand responsibly.','This roadmap communicates product direction, not fixed delivery dates. Priorities may change after learner feedback, safety review, technical validation or regulatory requirements.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Direction, not hype</span><h2 class="title-lg">A staged path to a <span class="gradient-text">mature learning platform.</span></h2><p class="lede">OmiiPulse will earn complexity. Android APK v1.1.2 already includes core practice, PYQs, progress, gamification, saved questions and cloud account capabilities.</p><div class="legal-note"><p class="m-0 text-sm"><strong>Current Status:</strong> Official Android APK version <code>v1.1.2</code> is live for direct web download.</p></div></div>${h.roadmap(true)}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Product horizons</span><h2 class="title-lg">What each stage is intended to prove.</h2></div><div class="grid-4">${[['01','Official APK Release','Core practice, PYQs, analytics, gamification, saved questions, accounts and pricing validation via APK v1.1.2.'],['02','Platform Polish','Verified distribution, stability, support operations, content review and broader learner onboarding.'],['03','Responsible Intelligence','AI-assisted study features only after quality, safety and disclosure controls.'],['04','Platform Expansion','Deeper community, partners and new exams after the core system is stable.']].map(([n,t,d])=>`<article class="card reveal"><span class="feature-number">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Roadmap questions</span><h2 class="title-lg">What “planned” really means.</h2></div>${h.faqList([commonFaqs[1],commonFaqs[7],commonFaqs[11],{q:'Can I rely on a roadmap item for a purchase decision?',a:'No. Purchase only for features and access explicitly included at checkout. Future roadmap items are not part of a paid entitlement unless the offer states otherwise in writing.'}])}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Download OmiiPulse Android v1.1.2',text:'Start using OmiiPulse on your Android phone today.',primary:['Download APK (v1.1.2)','https://drive.google.com/file/d/1YlKTKLWBTFH-D0iIe9kh66xvH9UV6nAm/view?usp=drive_link'],secondary:['Contact support','/support/']})}</div></section>`
  },
  {
    slug: 'download', navKey: 'download', title: 'Download OmiiPulse Android APK v1.1.2 — Official Release', description: 'Download official OmiiPulse Android APK v1.1.2 directly. Step-by-step installation guide, Play Protect guidance, and APK troubleshooting for NEET aspirants.',
    render: (h) => `
      ${h.pageHero('Download OmiiPulse Android','Official v1.1.2 APK Direct Release.','Download the official OmiiPulse Android application directly from our verified Google Drive source. Includes topic-wise practice, PYQs, mistake vault, daily goals, and cloud sync.',`<span class="badge badge-cyan"><span class="status-dot"></span> v1.1.2 Stable Release • Android 7.0+</span>`)}
      
      <section class="section"><div class="site-shell">${h.downloadCard()}</div></section>
      <section class="section dark-section"><div class="site-shell">${h.installGuide()}</div></section>
      
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Download safely</span><h2 class="title-lg">Official Distribution Guidelines</h2></div><div class="grid-3">${[['map','Official Source','Use this official website (omiipulse.netlify.app) as the sole verified source for OmiiPulse APK downloads.'],['shield','Avoid Modded APKs','Never install modified, "unlocked", or repackaged APK files from unknown Telegram channels or file hosts.'],['lock','Account Security','OmiiPulse support will never ask for your Google password, UPI PIN, OTP, or CVV.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Installation &amp; Security FAQ</span><h2 class="title-lg">Common Installation Questions</h2></div>${h.faqList([commonFaqs[1],commonFaqs[2],commonFaqs[3],commonFaqs[4],commonFaqs[5]])}</div></section>`
  },
  {
    slug: 'support', navKey: 'support', title: 'OmiiPulse Support — APK Installation, Account & Payment Help', description: 'Get official help with OmiiPulse APK installation, accounts, learning features, and Cashfree payment references.',
    render: (h) => `
      ${h.pageHero('OmiiPulse Support','Start with the right support path.','Find guidance for APK download, installation, account setup, learning questions, and Cashfree payment references. Email mail@renomerx.is-a.dev or use the form.')}
      <section class="section"><div class="site-shell"><div class="support-grid">${[['download','APK Installation','Troubleshooting OmiiPulse_v1.1.2.apk download, Play Protect, or Android permission settings.','APK Help'],['users','Account & Sign-In','Google Sign-In, profile management, and cloud account synchronization.','Account Help'],['file','Billing & Policies','Order references, Pro Annual activation, refunds, and Cashfree queries.','Billing Guidance']].map(([i,t,d,l])=>`<article class="card reveal"><div class="card-icon">${h.icon(i,'icon icon-lg')}</div><h3>${t}</h3><p>${d}</p><a class="card-link" href="#support-form">${l} ${h.icon('arrow-right')}</a></article>`).join('')}</div></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div><span class="eyebrow">Quick Guidance</span><h2 class="title-lg">Resolve common issues safely.</h2><ul class="list-check"><li><span class="check-bullet">${h.icon('check')}</span><span>Confirm your APK was downloaded directly from our official Google Drive link.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For "Install unknown apps" blocks, enable Chrome / Files permission under Android Settings.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For payment queries, keep your Cashfree reference ID handy—never share passwords or OTPs.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For account deletion, use the Data Deletion request form.</span></li></ul></div><div id="support-form" class="form-card">${h.contactForm('support-request','Send a Support Request',true)}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Common Questions</span><h2 class="title-lg">Support FAQs</h2></div>${h.faqList(commonFaqs.slice(3,11))}</div></section>`
  },
  {
    slug: 'contact', navKey: 'contact', title: 'Contact OmiiPulse — Support, Partnerships and Feedback', description: 'Contact OmiiPulse for support, privacy requests, accessibility feedback, partnerships and product questions through the official website.',
    render: (h) => `
      ${h.pageHero('Contact OmiiPulse','Let’s start with the right context.','Use the official form or email mail@renomerx.is-a.dev for support. Privacy and grievance requests may be sent to mail@renomerx.is-a.dev. Requests may be submitted 24/7.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Contact Channels</span><h2 class="title-lg">Official Routes. <span class="gradient-text">Clear Responsibility.</span></h2><p class="lede"><strong>Operator:</strong> Aryan (Renomerx)<br><strong>Business Location:</strong> Prayagraj, Uttar Pradesh 211002, India<br><strong>Support Email:</strong> <a href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a><br><strong>Privacy &amp; Grievances:</strong> <a href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a></p><p class="text-sm text-ink-500">Select the request type so it can be reviewed with the right context.</p><div class="grid-2 mt-8">${[['message','General & Support','Product, account and learning questions.'],['shield','Privacy & Deletion','Privacy rights and verified account deletion requests.'],['eye','Accessibility','Barriers, assistive technology feedback and format requests.'],['users','Business Enquiries','Partnership and institutional conversations.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div><div class="form-card">${h.contactForm('contact-request','Send a Message')}</div></div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Safe Communication</span><h2 class="title-lg">Please do not send secrets.</h2></div><div class="grid-3">${[['lock','No Credentials','Never submit passwords, OTPs, UPI PINs or account recovery codes.'],['file','Use References','For transaction issues, provide an order or Cashfree reference.'],['clock','Keep Context','Include your Android OS version, device model, and concise details.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>`
  },
  {
    slug: 'faq', navKey: 'faq', title: 'OmiiPulse FAQ — Product, APK, Access, Privacy and Payments', description: 'Answers to common questions about OmiiPulse, Android APK v1.1.2 download & installation, NEET practice, subscriptions, privacy and support.',
    faqSchema: true,
    render: (h) => `${h.pageHero('Frequently Asked Questions','Straight answers about OmiiPulse.','Understand APK download & installation, Free and Pro Annual access, Cashfree payments, account controls, and privacy choices.')}
      <section class="section"><div class="site-shell">${h.faqList(commonFaqs)}<div class="text-center mt-10"><p class="text-sm text-ink-500">Still need help?</p><a class="btn btn-primary mt-3" href="/support/">Visit Support ${h.icon('arrow-right')}</a></div></div></section>`
  }
];

