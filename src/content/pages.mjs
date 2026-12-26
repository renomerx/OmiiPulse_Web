export const commonFaqs = [
  {
    q: 'What is OmiiPulse?',
    a: 'OmiiPulse is an Indian digital learning engine built for serious NEET preparation. It combines topic-wise practice, previous-year questions (PYQs), mistake analytics, daily goals, XP, leaderboards, and cloud synchronization into one focused, distraction-free environment.'
  },
  {
    q: 'Where can I download the official OmiiPulse Android app?',
    a: 'You can download the official OmiiPulse Android APK directly from our Download & Release Center (/download/). Every official release is published and checksum-verified through our public GitHub Releases repository (renomerx/omiipulse-releases).'
  },
  {
    q: 'Why is OmiiPulse distributed directly as an APK instead of Google Play?',
    a: 'OmiiPulse is currently distributed directly through its official website and verified GitHub Releases to deliver direct updates and early access to NEET aspirants without store delays. Every release includes a verifiable SHA-256 checksum.'
  },
  {
    q: 'What is the difference between the Stable and Beta / Early Access channels?',
    a: 'The Beta / Early Access channel delivers newer builds for early testing before they are promoted to Stable. When a Stable release is activated in our release manifest, the website and in-app updater automatically prioritize it.'
  },
  {
    q: 'What should I do if Android says "Installation from unknown sources is blocked"?',
    a: 'This is a standard Android security prompt when installing an app outside Google Play. Tap Settings on the prompt, open "Install unknown apps", select your browser or Files app, and enable "Allow from this source". Then return to the APK file and tap Install.'
  },
  {
    q: 'How does Google Play Protect handle the OmiiPulse APK?',
    a: 'Android or Play Protect may scan applications installed outside Google Play. Always verify that your download came from omiipulse.netlify.app/download/ and resolves to github.com/renomerx/omiipulse-releases, and optionally verify the SHA-256 checksum.'
  },
  {
    q: 'What should I do if I get a "Parse error" or "App not installed"?',
    a: 'A parse error usually means the APK download was interrupted or incomplete. Delete the partial file, check your connection, and redownload the latest verified APK from /download/. If updating an existing copy, ensure your installed app came from an official OmiiPulse release.'
  },
  {
    q: 'How do updates work once OmiiPulse is installed?',
    a: 'OmiiPulse includes an in-app updater that reads the exact same Stable and Beta channel manifests as this website. When a newer build is activated, you can update from inside the app or download the latest APK from /download/.'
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
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'OmiiPulse — Study with clarity. Progress with purpose. Official NEET preparation Android app.',
    title: 'OmiiPulse — NEET Preparation App | Official Android APK Download',
    description: 'OmiiPulse is a focused NEET preparation app for Android with topic-wise practice, previous-year NEET questions (PYQs), mock tests, mistake vault, and study analytics.',
    keywords: 'OmiiPulse, OmiiPulse APK download, NEET preparation app, NEET practice questions, previous-year NEET questions, NEET mock tests, NEET study analytics',
    render: (h) => {
      const versionTag = h.versionTag();
      const channelBadge = h.channelBadge();
      const downloadUrl = h.downloadUrl();
      const ctaText = h.ctaLabel();
      return `
      <section class="hero" aria-labelledby="home-title">
        <div class="site-shell-wide hero-grid">
          <div class="hero-copy">
            <span class="badge badge-cyan"><span class="status-dot"></span> <span data-release-field="badgeText">${channelBadge}</span> • Verified Android APK</span>
            <h1 id="home-title" class="title-xl">Your preparation. <span class="gradient-text">Finally in sync.</span></h1>
            <p class="lede">OmiiPulse is a modern, focused learning engine for serious NEET aspirants. Topic-wise practice, previous-year questions, mistake vault, performance analytics, and gamified progress—built for real results.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="${downloadUrl}" data-release-href="primary" target="_blank" rel="noopener noreferrer">
                <span data-release-field="ctaLabel">${ctaText}</span> ${h.icon('download')}
              </a>
              <a class="btn btn-secondary" href="/download/">
                Release Center &amp; Install Guide ${h.icon('arrow-right')}
              </a>
            </div>
            <div class="hero-note" aria-label="Product status">
              <span>${h.icon('check')} Free tier included in APK</span>
              <span>${h.icon('check')} SHA-256 verified GitHub Release</span>
              <span>${h.icon('check')} In-app updater included</span>
            </div>
          </div>
          <div class="hero-visual" data-parallax="0.05" aria-label="OmiiPulse Android Application Interactive Preview">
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
          <div class="trust-item"><span class="trust-icon">${h.icon('shield')}</span><span><strong>Verified Release</strong><span data-release-field="channelLabel">${h.primary ? `${h.primary.channelLabel} (${versionTag})` : 'Official GitHub Releases'}</span></span></div>
          <div class="trust-item"><span class="trust-icon">${h.icon('lock')}</span><span><strong>Secure Sign-In</strong><span>Firebase Authentication</span></span></div>
          <div class="trust-item"><span class="trust-icon">${h.icon('file')}</span><span><strong>Transparent Access</strong><span>Free &amp; Pro ₹99 options</span></span></div>
          <div class="trust-item"><span class="trust-icon">${h.icon('map')}</span><span><strong>NEET Aspirant Focus</strong><span>Built for Physics, Chem &amp; Bio</span></span></div>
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
            <p class="lede">Synchronized directly with our verified GitHub Release manifests (<code class="text-brand-600">renomerx/omiipulse-releases</code>) with SHA-256 verification.</p>
          </div>
          ${h.downloadSummaryCard()}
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

      <section class="section" aria-labelledby="community-home-title">
        <div class="site-shell">
          <div class="section-head center reveal">
            <span class="eyebrow">Official Community &amp; Support</span>
            <h2 id="community-home-title" class="title-lg">Stay in sync beyond the app.</h2>
            <p class="lede">Join our Telegram channel for verified APK releases and discussions, follow WhatsApp for broadcast updates, or reach our Helpdesk Bot anytime.</p>
          </div>
          ${h.communitySection()}
          <div class="text-center mt-8"><a class="btn btn-secondary" href="/community/">Explore Community Hub ${h.icon('arrow-right')}</a></div>
        </div>
      </section>

      <section class="section-sm" aria-labelledby="download-home-cta">
        <div class="site-shell">
          ${h.cta({title:'Ready to elevate your NEET preparation?', text:'Download the verified OmiiPulse Android APK and start your focused topic practice today.', primary:[ctaText, downloadUrl, true], secondary:['Release Center & Guide','/download/'], id:'download-home-cta'})}
        </div>
      </section>
    `;
    }
  },
  {
    slug: 'about', navKey: 'about',
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'About OmiiPulse — A learner-first Indian EdTech platform for NEET preparation.',
    title: 'About OmiiPulse — A Learner-First Indian EdTech Platform',
    description: 'Learn why OmiiPulse is being built, the principles behind the product, and its mission to make focused NEET preparation clearer and more sustainable.',
    render: (h) => `
      ${h.pageHero('About OmiiPulse','A learning platform built for clarity—not clutter.','OmiiPulse is an Indian EdTech product helping NEET aspirants practise by topic, work with previous-year questions, review mistakes and understand progress without hype or unnecessary complexity.')}
      <section class="section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Why we started</span><h2 class="title-lg">Preparation is hard. <span class="gradient-text">The product should be empowering.</span></h2><p class="lede">Learners often move between scattered notes, videos, test tools, reminders and spreadsheets. OmiiPulse is designed as a coherent study environment where each action has a clear purpose.</p><p class="lede">We started with NEET preparation because the journey demands depth, consistency and thoughtful revision.</p></div>${h.studyDashboard()}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">How we build</span><h2 class="title-lg">Principles before features.</h2></div><div class="grid-4">${[['eye','Clarity','Explain product status, data use, pricing and limitations in plain language.'],['target','Focus','Prioritise tools that support real study actions over vanity features.'],['shield','Responsibility','Treat learner trust, privacy and accurate claims as product requirements.'],['sparkles','Craft','Make a polished experience that feels calm, fast and accessible.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell mission-grid"><article class="mission-card violet reveal"><span class="badge badge-dark">Our Mission</span><h3 class="mt-6">Make focused preparation easier to sustain.</h3><p>Unify structured resources, purposeful practice, revision cues and progress visibility in a trustworthy digital experience.</p></article><article class="mission-card navy reveal"><span class="badge badge-dark">Our Vision</span><h3 class="mt-6">A dependable learning layer for ambitious students.</h3><p>Expand responsibly into intelligent study tools, community, documentation and additional exam categories without compromising clarity.</p></article></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Founder’s story</span><h2 class="title-lg">Trust is earned in the details.</h2><p class="lede">Aryan founded OmiiPulse after experiencing competitive-exam pressure firsthand. As a solo developer and entrepreneur, he designed and built the product around consistent practice, PYQs, mistake review, progress analytics, cloud synchronization and motivation that does not depend on fabricated result claims.</p><p class="text-sm font-bold mt-6">Aryan</p><p class="text-xs text-ink-500 mt-1">Founder &amp; CEO, OmiiPulse</p><div class="hero-actions"><a class="card-link" href="https://github.com/renomerx" target="_blank" rel="noopener noreferrer">GitHub ${h.icon('external')}</a><a class="card-link" href="https://renomerx.is-a.dev" target="_blank" rel="noopener noreferrer">Portfolio ${h.icon('external')}</a></div></div><figure class="founder-media reveal"><img src="/assets/images/founder/aryan-portrait.webp" width="820" height="887" loading="lazy" alt="Aryan, Founder &amp; CEO of OmiiPulse"><figcaption>OmiiPulse is independently built with a student-first purpose.</figcaption></figure></div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Get started with OmiiPulse Android',text:'Download the latest verified APK or review the installation guide.',primary:[h.ctaLabel(), h.downloadUrl(), true],secondary:['Contact OmiiPulse','/contact/']})}</div></section>`
  },
  {
    slug: 'features', navKey: 'features',
    ogImage: '/assets/images/og-features.jpg',
    ogAlt: 'OmiiPulse Features — Topic-wise NEET practice, PYQs, Mistake Vault, and study analytics.',
    title: 'OmiiPulse Features — NEET Practice, PYQs, Mock Tests & Study Analytics',
    description: 'Explore OmiiPulse features: topic-wise NEET practice questions, previous-year NEET questions (PYQs), custom mock tests, mistake vault, analytics, goals, XP and cloud sync.',
    keywords: 'NEET practice questions, previous-year NEET questions, NEET mock tests, NEET study analytics, OmiiPulse features, mistake vault',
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
      <section class="section dark-section"><div class="site-shell-wide"><div class="section-head center"><span class="eyebrow">Inside OmiiPulse Android</span><h2 class="title-lg">Real product screens. <span class="gradient-text">Real learning flows.</span></h2><p class="lede">These screenshots show the actual interface of the OmiiPulse Android application.</p></div>${h.screenshotGallery()}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Try OmiiPulse on your Android phone.',text:'Download the verified APK directly from our Release Center and start your topic-wise practice today.',primary:[h.ctaLabel(), h.downloadUrl(), true],secondary:['View Pricing','/pricing/']})}</div></section>`
  },
  {
    slug: 'pricing', navKey: 'pricing',
    ogImage: '/assets/images/og-pricing.jpg',
    ogAlt: 'OmiiPulse Pricing — Free Tier and Pro Annual ₹99 for 365 days.',
    title: 'OmiiPulse Pricing — Free and Pro Annual ₹99',
    description: 'Compare OmiiPulse Free with OmiiPulse Pro Annual at ₹99 for 365 days during early access. Fixed-term access with manual renewal and Cashfree payment processing.',
    render: (h) => `
      ${h.pageHero('Pricing','Clear before checkout. Fair after purchase.','Choose ongoing Free access or OmiiPulse Pro Annual at the current early-access price of ₹99 for 365 days.',`<span class="badge badge-cyan"><span class="status-dot"></span> Fixed term • Manual renewal • No auto-renewal</span>`)}
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Access model</span><h2 class="title-lg">Start free. Unlock more for <span class="gradient-text">₹99 a year.</span></h2><p class="lede">The amount shown for Pro Annual is the current early-access price and includes any applicable taxes charged by OmiiPulse at checkout.</p></div>${h.pricingCards()}
      <div class="mt-12 overflow-x-auto"><table class="comparison"><thead><tr><th scope="col">Capability</th><th scope="col">OmiiPulse Free</th><th scope="col">Pro Annual</th></tr></thead><tbody>${[['Price and duration','₹0 • No fixed expiry*','₹99 • 365 days'],['Daily and topic-wise practice','Included with limits','Unlimited practice'],['Previous-year questions','Core PYQ access','Full available PYQ library'],['Progress and analytics','Basic','Advanced'],['Daily goals, XP and levels','Included','Included'],['Leaderboard participation','Included','Included'],['Mistake Vault and bookmarks','Basic','Full Mistake Vault'],['Cloud synchronization','Included','Cross-device sync'],['Future AI features','Not included','Not guaranteed; only if explicitly released'],['Renewal','Not applicable','Manual only; no auto-renewal']].map(r=>`<tr>${r.map((c,i)=>`<${i?'td':'th scope="row"'}>${c}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table><p class="text-xs text-ink-500 mt-4">* Free access has no fixed expiry while the Free tier remains offered. Features and reasonable limits may change under the Terms, with appropriate notice where required.</p></div>
      </div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head"><span class="eyebrow">Billing transparency</span><h2 class="title-lg">What applies to Pro Annual.</h2></div><div class="grid-3">${[['file','₹99 total','Current early-access price for one 365-day access period, inclusive of applicable taxes charged at checkout.'],['calendar','Manual renewal','The plan is fixed-term and does not renew automatically. Buy a new term only if you choose.'],['shield','Cashfree processing','Eligible payments are processed through Cashfree. OmiiPulse never needs your UPI PIN, CVV or OTP.'],['clock','Fast activation','Access is usually activated within 1–5 minutes after successful server-side payment verification.'],['message','Payment support','Keep the order ID and Cashfree reference if you need transaction help.'],['trash','Separate account choices','Plan expiry, refund review and account deletion are different processes explained in policy.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Pricing FAQ</span><h2 class="title-lg">No hidden assumptions.</h2></div>${h.faqList(commonFaqs.filter((_,i)=>[8,9,10,13].includes(i)))}<div class="mt-10">${h.contextualCommunityBanner({ eyebrow: 'Transparent Offer Updates', title: 'Get official pricing & early-access announcements.', text: 'Follow our official channels for honest updates on plans, releases, and platform improvements—zero spam or deceptive countdowns.' })}</div></div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Review the terms before upgrading.',text:'Pro Annual is a 365-day fixed-term digital subscription with manual renewal. Refund requests are reviewed under the published Refund Policy.',primary:['Read refund policy','/refund-policy/'],secondary:['Contact support','/support/']})}</div></section>`
  },
  {
    slug: 'roadmap', navKey: 'roadmap',
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'OmiiPulse Product Roadmap — Building NEET preparation tools in clear stages.',
    title: 'OmiiPulse Product Roadmap — Building in Clear Stages',
    description: 'See the directional OmiiPulse roadmap across product foundation, learning workflows, intelligent study tools, community and additional exam categories.',
    render: (h) => `
      ${h.pageHero('Public roadmap','Build the foundation. Validate the value. Expand responsibly.','This roadmap communicates product direction, not fixed delivery dates. Priorities may change after learner feedback, safety review, technical validation or regulatory requirements.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Direction, not hype</span><h2 class="title-lg">A staged path to a <span class="gradient-text">mature learning platform.</span></h2><p class="lede">OmiiPulse will earn complexity. Current Android builds already include core practice, PYQs, progress, gamification, saved questions, in-app updates, and cloud account capabilities.</p><div class="legal-note"><p class="m-0 text-sm"><strong>Current Status:</strong> <span data-release-field="topbarText">${h.primary ? `${h.primary.channelLabel} ${h.primary.versionTag} (build ${h.primary.versionCode})` : 'Check /download/ for live channel status'}</span></p></div></div>${h.roadmap(true)}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Product horizons</span><h2 class="title-lg">What each stage is intended to prove.</h2></div><div class="grid-4">${[['01','Verified APK & Updater','Core practice, PYQs, analytics, gamification, saved questions, and automated GitHub Releases distribution.'],['02','Platform Polish','Stable channel graduation, support operations, content review and broader learner onboarding.'],['03','Responsible Intelligence','AI-assisted study features only after quality, safety and disclosure controls.'],['04','Platform Expansion','Deeper community, partners and new exams after the core system is stable.']].map(([n,t,d])=>`<article class="card reveal"><span class="feature-number">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Roadmap questions</span><h2 class="title-lg">What “planned” really means.</h2></div>${h.faqList([commonFaqs[1],commonFaqs[9],commonFaqs[13],{q:'Can I rely on a roadmap item for a purchase decision?',a:'No. Purchase only for features and access explicitly included at checkout. Future roadmap items are not part of a paid entitlement unless the offer states otherwise in writing.'}])}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Download OmiiPulse Android',text:'Start using OmiiPulse on your Android phone today.',primary:[h.ctaLabel(), h.downloadUrl(), true],secondary:['Release Center','/download/']})}</div></section>`
  },
  {
    slug: 'download', navKey: 'download',
    ogImage: '/assets/images/og-download.jpg',
    ogAlt: 'Download OmiiPulse Android APK — Official Release Center with SHA-256 verification.',
    title: 'Download OmiiPulse Android APK — Official Release Center',
    description: 'Download the official OmiiPulse Android APK directly from verified GitHub Releases. View Stable & Beta channels, SHA-256 checksums, release notes, and Android install steps.',
    keywords: 'OmiiPulse APK download, OmiiPulse Android download, OmiiPulse beta APK, NEET preparation app APK, OmiiPulse release notes',
    render: (h) => `
      ${h.pageHero('Official Download & Release Center','Download OmiiPulse for Android.','Every APK is synchronized with our official channel manifests and served directly from verified GitHub Releases with SHA-256 integrity verification.',`<span class="badge badge-cyan"><span class="status-dot"></span> <span data-release-field="badgeText">${h.channelBadge()}</span> • Direct Verified APK</span>`)}
      
      <section class="section" aria-labelledby="release-center-heading">
        <div class="site-shell">
          <h2 id="release-center-heading" class="sr-only">Active Release Channels and Downloads</h2>
          ${h.deviceBanner()}
          ${h.releaseCenter()}
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="history-heading">
        <div class="site-shell">
          <div class="section-head reveal">
            <span class="eyebrow">Version Archive</span>
            <h2 id="history-heading" class="title-lg">Release History &amp; In-App Updater</h2>
            <p class="lede">Review verified past releases from <code>renomerx/omiipulse-releases</code> and learn how OmiiPulse keeps returning learners updated automatically.</p>
          </div>
          ${h.releaseHistorySection()}
          <div class="mt-8">${h.contextualCommunityBanner({ eyebrow: 'Release Alerts', title: 'Never miss a verified APK update.', text: 'Get notified the moment a new Beta or Stable build is published on Telegram (primary) or WhatsApp.' })}</div>
        </div>
      </section>

      <section class="section dark-section"><div class="site-shell">${h.installGuide()}</div></section>
      
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Download safely</span><h2 class="title-lg">Official Distribution Guidelines</h2></div><div class="grid-3">${[['map','Official Source','Use omiipulse.netlify.app/download/ and github.com/renomerx/omiipulse-releases as the sole verified sources for OmiiPulse APKs.'],['shield','Verify SHA-256','Compare the SHA-256 checksum shown in our Release Center against your downloaded file before installing.'],['lock','Account Security','OmiiPulse support will never ask for your Google password, UPI PIN, OTP, or CVV.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Installation &amp; Security FAQ</span><h2 class="title-lg">Common Installation Questions</h2></div>${h.faqList([commonFaqs[1],commonFaqs[2],commonFaqs[3],commonFaqs[4],commonFaqs[5],commonFaqs[6],commonFaqs[7]])}</div></section>`
  },
  {
    slug: 'support', navKey: 'support',
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'OmiiPulse Support — APK installation, account, and Cashfree payment help.',
    title: 'OmiiPulse Support — APK Installation, Account & Payment Help',
    description: 'Get official help with OmiiPulse APK installation, accounts, learning features, and Cashfree payment references.',
    render: (h) => `
      ${h.pageHero('OmiiPulse Support','Start with the right support path.','Find guidance for APK download, installation, account setup, learning questions, and Cashfree payment references. Email mail@renomerx.is-a.dev or use the form.')}
      <section class="section"><div class="site-shell"><div class="support-grid">${[['download','APK Installation','Troubleshooting APK downloads, SHA-256 verification, Play Protect, or Android permission settings.','APK Help'],['users','Account & Sign-In','Google Sign-In, profile management, and cloud account synchronization.','Account Help'],['file','Billing & Policies','Order references, Pro Annual activation, refunds, and Cashfree queries.','Billing Guidance']].map(([i,t,d,l])=>`<article class="card reveal"><div class="card-icon">${h.icon(i,'icon icon-lg')}</div><h3>${t}</h3><p>${d}</p><a class="card-link" href="#support-form">${l} ${h.icon('arrow-right')}</a></article>`).join('')}</div><div class="mt-8">${h.contextualCommunityBanner({ eyebrow: 'Instant Telegram Helpdesk', title: 'Need quick guidance on APK install or common issues?', text: 'Message @OmiipulseBot on Telegram for fast self-service support. For formal grievances or payment references, keep using email or the form below.', showHelpdesk: true })}</div></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div><span class="eyebrow">Quick Guidance</span><h2 class="title-lg">Resolve common issues safely.</h2><ul class="list-check"><li><span class="check-bullet">${h.icon('check')}</span><span>Confirm your APK was downloaded from our official <a href="/download/">Download Center</a> (<code>renomerx/omiipulse-releases</code>).</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For "Install unknown apps" blocks, enable Chrome / Files permission under Android Settings.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For payment queries, keep your Cashfree reference ID handy—never share passwords or OTPs.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For account deletion, use the Data Deletion request form.</span></li></ul></div><div id="support-form" class="form-card">${h.contactForm('support-request','Send a Support Request',true)}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Common Questions</span><h2 class="title-lg">Support FAQs</h2></div>${h.faqList(commonFaqs.slice(4,12))}</div></section>`
  },
  {
    slug: 'contact', navKey: 'contact',
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'Contact OmiiPulse — Support, privacy, accessibility, and feedback.',
    title: 'Contact OmiiPulse — Support, Partnerships and Feedback',
    description: 'Contact OmiiPulse for support, privacy requests, accessibility feedback, partnerships and product questions through the official website.',
    render: (h) => `
      ${h.pageHero('Contact OmiiPulse','Let’s start with the right context.','Use the official form or email mail@renomerx.is-a.dev for support. Privacy and grievance requests may be sent to mail@renomerx.is-a.dev. Requests may be submitted 24/7.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Contact Channels</span><h2 class="title-lg">Official Routes. <span class="gradient-text">Clear Responsibility.</span></h2><p class="lede"><strong>Operator:</strong> Aryan (Renomerx)<br><strong>Business Location:</strong> Prayagraj, Uttar Pradesh 211002, India<br><strong>Support Email:</strong> <a href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a><br><strong>Privacy &amp; Grievances:</strong> <a href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a></p><p class="text-sm text-ink-500">Select the request type so it can be reviewed with the right context.</p><div class="mt-6">${h.contextualCommunityBanner({ eyebrow: 'Quick Support Bot', title: 'Try the official Telegram Helpdesk Bot', text: 'For quick app or install guidance, reach @OmiipulseBot on Telegram. Use email or this form for formal requests.', showHelpdesk: true })}</div><div class="grid-2 mt-8">${[['message','General & Support','Product, account and learning questions.'],['shield','Privacy & Deletion','Privacy rights and verified account deletion requests.'],['eye','Accessibility','Barriers, assistive technology feedback and format requests.'],['users','Business Enquiries','Partnership and institutional conversations.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div><div class="form-card">${h.contactForm('contact-request','Send a Message')}</div></div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Safe Communication</span><h2 class="title-lg">Please do not send secrets.</h2></div><div class="grid-3">${[['lock','No Credentials','Never submit passwords, OTPs, UPI PINs or account recovery codes.'],['file','Use References','For transaction issues, provide an order or Cashfree reference.'],['clock','Keep Context','Include your Android OS version, device model, and concise details.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>`
  },
  {
    slug: 'community', navKey: 'community',
    ogImage: '/assets/images/og-community.jpg',
    ogAlt: 'OmiiPulse Community Hub — Official Telegram Channel, WhatsApp Channel, and Helpdesk Bot.',
    title: 'OmiiPulse Community — Official Telegram, WhatsApp & Helpdesk Bot',
    description: 'Join the official OmiiPulse Telegram channel (@OmiiPulse) for release alerts and learner discussions, follow our WhatsApp Channel, or get help from @OmiipulseBot.',
    keywords: 'OmiiPulse community, OmiiPulse Telegram channel, OmiiPulse WhatsApp channel, OmiiPulse Helpdesk Bot, NEET study community',
    render: (h) => {
      const shareUrl = 'https://omiipulse.netlify.app/community/';
      const shareTitle = 'OmiiPulse Official Community & Support Hub';
      const shareText = 'Join the official OmiiPulse Telegram channel, WhatsApp Channel, or Helpdesk Bot for verified NEET app updates.';
      return `
      ${h.pageHero('Official Community & Growth Network','One verified hub for updates, discussion, and help.','OmiiPulse communicates exclusively through three official channels—Telegram (primary), WhatsApp (broadcast), and our Telegram Helpdesk Bot—plus email support. No forced membership, no spam, no fake subscriber counts.')}
      <section class="section" aria-labelledby="official-channels-heading">
        <div class="site-shell">
          <div class="section-head reveal">
            <span class="eyebrow">Verified Destinations Only</span>
            <h2 id="official-channels-heading" class="title-lg">Choose your preferred channel.</h2>
            <p class="lede">We do not run unverified groups on Instagram, Facebook, or YouTube. Always confirm links start with one of the three official destinations below.</p>
          </div>
          ${h.communitySection()}
        </div>
      </section>
      <section class="section soft-section" aria-labelledby="share-community-heading">
        <div class="site-shell">
          <div class="community-share-panel reveal">
            <div>
              <span class="eyebrow">Share Organically</span>
              <h2 id="share-community-heading" class="title-md">Know a NEET aspirant who values clarity?</h2>
              <p class="lede mt-3">Sharing is always optional. If OmiiPulse helps your preparation, share our official community hub or download page with classmates.</p>
            </div>
            <div class="community-share-actions">
              <button type="button" class="btn btn-primary" data-share-native data-share-url="${shareUrl}" data-share-title="${shareTitle}" data-share-text="${shareText}">${h.icon('share')} Share Hub</button>
              <button type="button" class="btn btn-secondary" data-copy-value="${shareUrl}" data-copy-status="#community-copy-status">${h.icon('copy')} Copy Link</button>
              <a class="btn btn-secondary" href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}" target="_blank" rel="noopener noreferrer">${h.icon('telegram')} Share on Telegram</a>
              <a class="btn btn-secondary" href="https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}" target="_blank" rel="noopener noreferrer">${h.icon('whatsapp')} Share on WhatsApp</a>
              <span id="community-copy-status" class="text-xs text-brand-700 font-semibold" aria-live="polite"></span>
              <span class="text-xs text-brand-700 font-semibold" data-share-feedback aria-live="polite"></span>
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="site-shell">
          <div class="section-head center reveal">
            <span class="eyebrow">Community Guidelines</span>
            <h2 class="title-lg">Built on trust, not noise.</h2>
          </div>
          ${h.faqList([
            { q: 'Is there a separate Telegram discussion group link?', a: 'No separate invitation URL is published. Our official Telegram announcement channel (t.me/OmiiPulse) has an associated discussion group accessible natively inside Telegram from the channel itself.' },
            { q: 'Do I need to join Telegram or WhatsApp to download OmiiPulse?', a: 'No. Channel membership is completely optional. You can always download verified OmiiPulse APKs directly from /download/.' },
            { q: 'When should I use the Helpdesk Bot vs email support?', a: 'Use @OmiipulseBot on Telegram for quick automated guidance on APK installation and common app questions. For payment references, privacy requests, account deletion, or formal grievances, email mail@renomerx.is-a.dev or use /support/.' },
            { q: 'Does OmiiPulse have official Instagram, Facebook, or YouTube accounts?', a: 'No. Only our Telegram channel (t.me/OmiiPulse), WhatsApp Channel, and Telegram Helpdesk Bot (@OmiipulseBot) are configured as official social/community channels on this website.' },
          ])}
        </div>
      </section>`;
    }
  },
  {
    slug: 'faq', navKey: 'faq',
    ogImage: '/assets/images/og-cover.jpg',
    ogAlt: 'OmiiPulse FAQ — Answers on APK downloads, NEET practice, pricing, and privacy.',
    title: 'OmiiPulse FAQ — Product, APK, Access, Privacy and Payments',
    description: 'Answers to common questions about OmiiPulse, official Android APK download & installation, Stable vs Beta channels, NEET practice, subscriptions, privacy and support.',
    faqSchema: true,
    render: (h) => `${h.pageHero('Frequently Asked Questions','Straight answers about OmiiPulse.','Understand official APK download & installation, Stable vs Beta channels, Free and Pro Annual access, Cashfree payments, account controls, and privacy choices.')}
      <section class="section"><div class="site-shell">${h.faqList(commonFaqs)}<div class="text-center mt-10"><p class="text-sm text-ink-500">Still need help?</p><a class="btn btn-primary mt-3" href="/support/">Visit Support ${h.icon('arrow-right')}</a></div></div></section>`
  }
];
