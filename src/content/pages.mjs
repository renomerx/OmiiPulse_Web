export const commonFaqs = [
  {
    q: 'What is OmiiPulse?',
    a: 'OmiiPulse is an Indian digital learning platform being built for focused NEET preparation. It is designed to bring study resources, practice, revision and progress visibility into one calm, structured experience.'
  },
  {
    q: 'Is the OmiiPulse app available to download?',
    a: 'OmiiPulse is currently in private beta. There is no public app-store listing or official public APK. The Download page will publish verified links when public distribution begins; third-party files or listings should not be treated as official.'
  },
  {
    q: 'Is there a free plan?',
    a: 'Yes. OmiiPulse Free provides daily and topic-wise practice, limited PYQ access, progress tracking, daily goals, XP and levels, leaderboard participation, basic analytics and cloud account synchronization. Free access has no fixed expiry while the free tier remains available under the Terms.'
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
    q: 'Does OmiiPulse send notifications?',
    a: 'OmiiPulse may use Firebase Cloud Messaging for study reminders, service updates and account notices. Marketing notifications, if introduced, will be optional. You can manage notification permission in your device settings.'
  },
  {
    q: 'How is sign-in handled?',
    a: 'The application architecture supports Firebase Authentication and Google Sign-In. Never share one-time passwords, recovery codes or account credentials. OmiiPulse will not ask for your password through a support form.'
  },
  {
    q: 'Is OmiiPulse affiliated with NTA or the Government of India?',
    a: 'No. OmiiPulse is an independent educational platform and is not affiliated with, endorsed by or an official service of NTA, NEET, the Government of India, any board, university or medical college unless an explicit written partnership is published.'
  },
  {
    q: 'Where can I get support?',
    a: 'Use the Support or Contact page, or email mail@renomerx.is-a.dev. Privacy and grievance requests may be sent to renomerx@gmail.com. Requests can be submitted at any time, although response times may vary. Never send passwords, complete card numbers, CVVs, OTPs, UPI PINs or unrelated sensitive documents.'
  },
  {
    q: 'Will the roadmap change?',
    a: 'It may. The public roadmap communicates product direction rather than a binding delivery promise. Priorities can change after learner research, safety review, technical validation or regulatory requirements.'
  }
];

const featureItems = [
  ['book', 'Structured study resources', 'Organise concepts, revision material and practice around the way NEET learners actually prepare.'],
  ['target', 'Focused practice', 'Move from reading to active recall with topic-level practice and purposeful revision loops.'],
  ['chart', 'Progress visibility', 'See learning activity in a simple format that helps identify consistency, gaps and next actions.'],
  ['brain', 'Revision-first design', 'Reduce cognitive overload with a calm hierarchy, bite-sized sessions and high-signal summaries.'],
  ['bell', 'Useful reminders', 'Receive optional study and service notifications without creating noise or artificial urgency.'],
  ['shield', 'Privacy-aware foundation', 'Use modern authentication, controlled data access and transparent data choices from the start.']
];

export const pages = [
  {
    slug: '',
    navKey: 'home',
    title: 'OmiiPulse — Focused NEET Preparation, Built Around Your Progress',
    description: 'OmiiPulse is a focused digital learning platform for NEET preparation, combining structured resources, purposeful practice, revision and clear progress visibility.',
    keywords: 'OmiiPulse, NEET preparation app, NEET study resources, medical entrance preparation, Indian EdTech',
    render: (h) => `
      <section class="hero" aria-labelledby="home-title">
        <div class="site-shell-wide hero-grid">
          <div class="hero-copy">
            <span class="badge"><span class="status-dot"></span> Private beta • Built for focused NEET preparation</span>
            <h1 id="home-title" class="title-xl">Study with clarity. <span class="gradient-text">Progress with purpose.</span></h1>
            <p class="lede">OmiiPulse is shaping a calmer, more structured learning experience where NEET aspirants can revise, practise and understand what to do next—without unnecessary noise.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="/download/">Get release updates ${h.icon('arrow-right')}</a>
              <a class="btn btn-secondary" href="#product-preview">Explore the experience ${h.icon('play')}</a>
            </div>
            <div class="hero-note" aria-label="Product status">
              <span>${h.icon('check')} Free tier available in beta</span>
              <span>${h.icon('check')} Pro Annual ₹99 • 365 days</span>
              <span>${h.icon('check')} Manual renewal only</span>
            </div>
          </div>
          <div class="hero-visual" aria-label="Conceptual preview of the OmiiPulse learning dashboard">
            <div class="visual-glow"></div>
            <svg class="dna-orbit" viewBox="0 0 600 600" aria-hidden="true">
              <path d="M94 420C170 270 418 330 500 160" fill="none" stroke="#7c5cff" stroke-width="2" stroke-dasharray="6 10"/>
              <path d="M100 160C182 330 420 270 506 430" fill="none" stroke="#06b6bb" stroke-width="2" stroke-dasharray="5 12"/>
              <g fill="#fff" stroke="#b9adff"><circle cx="140" cy="342" r="7"/><circle cx="204" cy="310" r="6"/><circle cx="278" cy="306" r="7"/><circle cx="354" cy="290" r="6"/><circle cx="424" cy="244" r="7"/></g>
            </svg>
            ${h.phoneMock()}
            <div class="float-chip one"><span class="float-icon">${h.icon('target')}</span><span>Focused practice<br><small>One step at a time</small></span></div>
            <div class="float-chip two"><span class="float-icon">${h.icon('chart')}</span><span>Progress signals<br><small>Clear, not overwhelming</small></span></div>
          </div>
        </div>
      </section>

      <section class="trustbar" aria-label="OmiiPulse trust principles">
        <div class="site-shell trust-grid">
          ${[['shield','Privacy-aware','Transparent data choices'],['lock','Secure sign-in','Firebase Authentication'],['file','Clear policies','Written for this platform'],['map','Indian learner focus','NEET preparation context']].map(([i,t,s])=>`<div class="trust-item"><span class="trust-icon">${h.icon(i)}</span><span><strong>${t}</strong><span>${s}</span></span></div>`).join('')}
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
            <p class="lede">OmiiPulse is designed to connect content, practice and revision instead of leaving learners to stitch together disconnected tools.</p>
            <ul class="list-check">
              <li><span class="check-bullet">${h.icon('check')}</span><span>Understand what deserves attention now, not just what exists in the syllabus.</span></li>
              <li><span class="check-bullet">${h.icon('check')}</span><span>Use progress as guidance—not pressure, competition or a false guarantee.</span></li>
              <li><span class="check-bullet">${h.icon('check')}</span><span>Build consistent study behaviour through focused, manageable sessions.</span></li>
            </ul>
            <a class="card-link" href="/features/">See the feature foundation ${h.icon('arrow-right')}</a>
          </div>
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="features-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Product foundation</span><h2 id="features-title" class="title-lg">Purposeful tools. <span class="gradient-text">Less friction.</span></h2><p class="lede">Every capability is being shaped around clarity, repeatable study and responsible progress visibility.</p></div>
          <div class="grid-3">
            ${featureItems.map(([i,t,d])=>h.featureCard(i,t,d)).join('')}
          </div>
        </div>
      </section>

      <section id="product-preview" class="section dark-section" aria-labelledby="preview-title">
        <div class="site-shell-wide">
          <div class="section-head reveal"><span class="eyebrow">Private beta experience</span><h2 id="preview-title" class="title-lg">A learning space designed to <span class="gradient-text">reduce the noise.</span></h2><p class="lede">Explore genuine OmiiPulse private-beta screens for topic-wise practice, focused question sessions and performance review. Interface details may continue to improve before public release.</p></div>
          ${h.carousel()}
        </div>
      </section>

      <section class="section" aria-labelledby="roadmap-home-title">
        <div class="site-shell overview-grid">
          <div class="reveal">
            <span class="eyebrow">Build in public</span>
            <h2 id="roadmap-home-title" class="title-lg">A deliberate path from foundation to <span class="gradient-text">intelligent learning.</span></h2>
            <p class="lede">The roadmap is directional and intentionally honest. We will validate the core experience before layering in AI, community and competitive features.</p>
            <div class="hero-actions"><a class="btn btn-secondary" href="/roadmap/">View full roadmap ${h.icon('arrow-right')}</a></div>
          </div>
          ${h.roadmap(false)}
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="pricing-home-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Simple access</span><h2 id="pricing-home-title" class="title-lg">Start free. Upgrade for <span class="gradient-text">₹99 a year.</span></h2><p class="lede">OmiiPulse Pro Annual provides 365 days of premium access at the current early-access price. It is fixed-term, uses manual renewal and does not auto-renew.</p></div>
          ${h.pricingCards()}
        </div>
      </section>

      <section class="section" aria-labelledby="why-build-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Why we’re building OmiiPulse</span><h2 id="why-build-title" class="title-lg">Better preparation tools should be <span class="gradient-text">within reach.</span></h2><p class="lede">OmiiPulse began with first-hand experience of competitive-exam pressure and a belief that consistent practice, useful feedback and motivation should not depend entirely on expensive coaching.</p></div>
          <div class="grid-3">
            ${[['target','Practice with direction','Topic-wise sessions, PYQs and mistake review help learners spend time on purposeful actions.'],['chart','Understand progress','Analytics, daily goals, XP and levels turn activity into feedback without promising an exam result.'],['users','Build with learners','Private-beta feedback shapes the product before broader release. Authentic testimonials will be added only with permission.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}
          </div>
        </div>
      </section>

      <section class="section soft-section" aria-labelledby="founder-title">
        <div class="site-shell">
          <div class="overview-grid">
            <div class="reveal">
              <span class="eyebrow">Meet the founder</span>
              <h2 id="founder-title" class="title-lg">Built independently with a <span class="gradient-text">student-first purpose.</span></h2>
              <p class="lede">Aryan founded OmiiPulse to make high-quality NEET preparation more accessible, affordable and technology-driven. After experiencing competitive-exam pressure firsthand, he saw the need for better tools to practise consistently, analyse progress and stay motivated without relying solely on expensive coaching.</p>
              <p class="lede">As a solo developer and entrepreneur, he built OmiiPulse from the ground up around topic-wise practice, previous-year questions, analytics, cloud synchronization and gamified progress. His long-term vision is a transparent learning ecosystem that can responsibly support more competitive examinations.</p>
              <p class="text-sm font-bold text-ink-800 mt-6">Aryan</p>
              <p class="text-xs text-ink-500 mt-1">Founder &amp; CEO, OmiiPulse</p>
              <div class="hero-actions"><a class="btn btn-secondary btn-sm" href="https://github.com/renomerx" target="_blank" rel="noopener noreferrer">GitHub ${h.icon('external')}</a><a class="btn btn-secondary btn-sm" href="https://renomerx.is-a.dev" target="_blank" rel="noopener noreferrer">Portfolio ${h.icon('external')}</a></div>
            </div>
            <figure class="founder-media reveal"><img src="/assets/images/founder/aryan-portrait.webp" width="820" height="887" loading="lazy" alt="Aryan, solo developer and Founder and CEO of OmiiPulse"><figcaption>From a student’s struggle to a focused learning solution.</figcaption></figure>
          </div>
          <div class="mission-grid mt-8 reveal">
            <article class="mission-card violet"><span class="badge badge-dark">Mission</span><h3 class="mt-6">Make focused preparation easier to sustain.</h3><p>Bring structured practice, PYQs, useful feedback and understandable progress into one learner-first environment.</p></article>
            <article class="mission-card navy"><span class="badge badge-dark">Vision</span><h3 class="mt-6">Help every learner act with greater clarity.</h3><p>Grow into a trusted Indian learning platform across exams, intelligent study tools and responsible community experiences.</p></article>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="faq-home-title">
        <div class="site-shell">
          <div class="section-head center reveal"><span class="eyebrow">Straight answers</span><h2 id="faq-home-title" class="title-lg">Before you begin.</h2><p class="lede">Clear information about product status, access, data and expectations.</p></div>
          ${h.faqList(commonFaqs.slice(0,6))}
          <div class="text-center mt-8"><a class="btn btn-secondary" href="/faq/">Read all FAQs ${h.icon('arrow-right')}</a></div>
        </div>
      </section>

      <section class="section-sm" aria-labelledby="download-home-title">
        <div class="site-shell">
          ${h.cta({title:'Public release is coming soon.', text:'OmiiPulse is currently in private beta. Join product updates to learn when verified public download links and broader access become available.', primary:['Notify me','/download/'], secondary:['Read the roadmap','/roadmap/'], id:'download-home-title', newsletter:true})}
        </div>
      </section>
    `
  },
  {
    slug: 'about', navKey: 'about', title: 'About OmiiPulse — A Learner-First Indian EdTech Platform', description: 'Learn why OmiiPulse is being built, the principles behind the product, and its mission to make focused NEET preparation clearer and more sustainable.',
    eyebrow: 'About OmiiPulse', heading: 'A learning platform built for clarity—not clutter.', intro: 'OmiiPulse is an early-stage Indian EdTech initiative focused on helping NEET aspirants organise preparation, practise deliberately and understand progress without hype or unnecessary complexity.',
    render: (h) => `
      ${h.pageHero('About OmiiPulse','A learning platform built for clarity—not clutter.','OmiiPulse is a private-beta Indian EdTech product helping NEET aspirants practise by topic, work with previous-year questions, review mistakes and understand progress without hype or unnecessary complexity.')}
      <section class="section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Why we started</span><h2 class="title-lg">Preparation is already hard. <span class="gradient-text">The product should not be.</span></h2><p class="lede">Learners often move between scattered notes, videos, test tools, reminders and spreadsheets. OmiiPulse is being designed as a coherent study environment where each action has a clear purpose.</p><p class="lede">We are starting with NEET preparation because the journey demands depth, consistency and thoughtful revision. The same product foundation can later support additional competitive exam categories—only after the core experience is validated.</p></div>${h.studyDashboard()}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">How we build</span><h2 class="title-lg">Principles before features.</h2></div><div class="grid-4">${[['eye','Clarity','Explain product status, data use, pricing and limitations in plain language.'],['target','Focus','Prioritise tools that support real study actions over vanity features.'],['shield','Responsibility','Treat learner trust, privacy and accurate claims as product requirements.'],['sparkles','Craft','Make a polished experience that feels calm, fast and accessible.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell mission-grid"><article class="mission-card violet reveal"><span class="badge badge-dark">Our mission</span><h3 class="mt-6">Make focused preparation easier to sustain.</h3><p>Unify structured resources, purposeful practice, revision cues and progress visibility in a trustworthy digital experience.</p></article><article class="mission-card navy reveal"><span class="badge badge-dark">Our vision</span><h3 class="mt-6">A dependable learning layer for ambitious students.</h3><p>Expand responsibly into intelligent study tools, community, documentation and additional exam categories without compromising clarity.</p></article></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div class="reveal"><span class="eyebrow">Founder’s story</span><h2 class="title-lg">Trust is earned in the details.</h2><p class="lede">Aryan founded OmiiPulse after experiencing competitive-exam pressure firsthand. As a solo developer and entrepreneur, he designed and built the product around consistent practice, PYQs, mistake review, progress analytics, cloud synchronization and motivation that does not depend on fabricated result claims.</p><p class="text-sm font-bold mt-6">Aryan</p><p class="text-xs text-ink-500 mt-1">Founder &amp; CEO, OmiiPulse</p><div class="hero-actions"><a class="card-link" href="https://github.com/renomerx" target="_blank" rel="noopener noreferrer">GitHub ${h.icon('external')}</a><a class="card-link" href="https://renomerx.is-a.dev" target="_blank" rel="noopener noreferrer">Portfolio ${h.icon('external')}</a></div></div><figure class="founder-media reveal"><img src="/assets/images/founder/aryan-portrait.webp" width="820" height="887" loading="lazy" alt="Aryan, Founder and CEO of OmiiPulse"><figcaption>OmiiPulse is independently built with a student-first purpose.</figcaption></figure></div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Follow the product as it takes shape.',text:'See the roadmap, review our policies or join release updates—without pressure to purchase.',primary:['Explore roadmap','/roadmap/'],secondary:['Contact OmiiPulse','/contact/']})}</div></section>`
  },
  {
    slug: 'features', navKey: 'features', title: 'OmiiPulse Features — Practice, PYQs, Analytics and Progress', description: 'Explore the OmiiPulse private-beta feature set: topic-wise NEET practice, PYQs, mistake review, bookmarks, analytics, goals, XP, leaderboards and cloud sync.',
    render: (h) => `
      ${h.pageHero('Private-beta features','A calmer system for serious preparation.','OmiiPulse connects topic-wise practice, previous-year questions, mistake review, bookmarks and progress signals in one focused experience.')}
      <section class="section"><div class="site-shell">
        ${[
          ['01','target','Topic-wise practice','Choose a subject, chapter, topic and question count to create a focused practice session.','Daily and topic-wise practice are included in the Free tier; Pro expands practice limits and question access.'],
          ['02','book','Previous-year questions','Practise with a structured PYQ library instead of searching across disconnected sources.','Free includes limited PYQ access. Pro Annual includes the full available PYQ library during the access period.'],
          ['03','brain','Mistake Book and Smart Vault','Return to incorrect or saved questions and generate custom practice from material that deserves another look.','Mistake Book, bookmarks and expanded custom-test capability are included with Pro Annual.'],
          ['04','chart','Progress and analytics','Review completion, accuracy, score, correct and incorrect responses, streaks and broader learning activity.','Progress indicators reflect activity captured by OmiiPulse and do not predict marks, rank or admission.'],
          ['05','sparkles','Goals, XP and levels','Use daily goals, experience points, levels and leaderboard participation to make consistency more visible.','Gamified signals are motivational tools. They are not academic credentials or official exam measures.'],
          ['06','shield','Cloud account controls','Use Firebase Authentication, Google Sign-In and cloud synchronization across supported devices.','OmiiPulse does not receive your Google password. Account deletion and notification choices remain available.']
        ].map(([n,i,t,d,note])=>`<article class="feature-band reveal"><div><span class="feature-number">${n}</span><h2>${t}</h2><p>${d}</p><div class="legal-note"><p class="m-0 text-sm"><strong>Product note:</strong> ${note}</p></div></div><div class="mini-ui">${h.featureVisual(i,t)}</div></article>`).join('')}
      </div></section>
      <section class="section dark-section"><div class="site-shell-wide"><div class="section-head center"><span class="eyebrow">Inside the private beta</span><h2 class="title-lg">Real product screens. <span class="gradient-text">Real learning flows.</span></h2><p class="lede">These screenshots show the current beta interface. Wording and visual details may improve before public release.</p></div>${h.screenshotGallery()}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Future-compatible foundation</span><h2 class="title-lg">Designed to grow without losing coherence.</h2><p class="lede">The private-beta architecture anticipates future modules while keeping current navigation focused.</p></div><div class="grid-4">${[['sparkles','AI study tools','Future, after safety, accuracy and quality validation.'],['users','Deeper community','Future, with moderation, privacy and reporting controls.'],['book','More exam categories','Future, after the NEET experience is validated.'],['file','Docs & releases','Planned for product and change transparency.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'See the honest path from planned to released.',text:'The public roadmap separates today’s foundation from later product direction.',primary:['View roadmap','/roadmap/'],secondary:['Get release updates','/download/']})}</div></section>`
  },
  {
    slug: 'pricing', navKey: 'pricing', title: 'OmiiPulse Pricing — Free and Pro Annual ₹99', description: 'Compare OmiiPulse Free with OmiiPulse Pro Annual at ₹99 for 365 days during early access. Fixed-term access with manual renewal and Cashfree payment processing.',
    render: (h) => `
      ${h.pageHero('Pricing','Clear before checkout. Fair after purchase.','Choose ongoing Free access or OmiiPulse Pro Annual at the current early-access price of ₹99 for 365 days.',`<span class="badge badge-cyan"><span class="status-dot"></span> Fixed term • Manual renewal • No auto-renewal</span>`)}
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Access model</span><h2 class="title-lg">Start free. Unlock more for <span class="gradient-text">₹99 a year.</span></h2><p class="lede">The amount shown for Pro Annual is the current early-access price and includes any applicable taxes charged by OmiiPulse at checkout.</p></div>${h.pricingCards()}
      <div class="mt-12 overflow-x-auto"><table class="comparison"><thead><tr><th scope="col">Capability</th><th scope="col">OmiiPulse Free</th><th scope="col">Pro Annual</th></tr></thead><tbody>${[['Price and duration','₹0 • No fixed expiry*','₹99 • 365 days'],['Daily and topic-wise practice','Included with limits','Unlimited practice'],['Previous-year questions','Limited access','Full available PYQ library'],['Progress and analytics','Basic','Advanced'],['Daily goals, XP and levels','Included','Included'],['Leaderboard participation','Included','Included'],['Mistake Book and bookmarks','Limited or excluded','Included'],['Cloud synchronization','Included','Cross-device sync'],['Future AI features','Not included','Not guaranteed; only if explicitly released'],['Renewal','Not applicable','Manual only; no auto-renewal']].map(r=>`<tr>${r.map((c,i)=>`<${i?'td':'th scope="row"'}>${c}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table><p class="text-xs text-ink-500 mt-4">* Free access has no fixed expiry while the Free tier remains offered. Features and reasonable limits may change under the Terms, with appropriate notice where required.</p></div>
      </div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head"><span class="eyebrow">Billing transparency</span><h2 class="title-lg">What applies to Pro Annual.</h2></div><div class="grid-3">${[['file','₹99 total','Current early-access price for one 365-day access period, inclusive of applicable taxes charged at checkout.'],['calendar','Manual renewal','The plan is fixed-term and does not renew automatically. Buy a new term only if you choose.'],['shield','Cashfree processing','Eligible payments are processed through Cashfree. OmiiPulse never needs your UPI PIN, CVV or OTP.'],['clock','Fast activation','Access is usually activated within 1–5 minutes after successful server-side payment verification.'],['message','Payment support','Keep the order ID and Cashfree reference if you need transaction help.'],['trash','Separate account choices','Plan expiry, refund review and account deletion are different processes explained in policy.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Pricing FAQ</span><h2 class="title-lg">No hidden assumptions.</h2></div>${h.faqList(commonFaqs.filter((_,i)=>[2,3,4,11].includes(i)))}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Review the terms before upgrading.',text:'Pro Annual is a 365-day fixed-term digital subscription with manual renewal. Refund requests are reviewed under the published Refund Policy.',primary:['Read refund policy','/refund-policy/'],secondary:['Contact support','/support/']})}</div></section>`
  },
  {
    slug: 'roadmap', navKey: 'roadmap', title: 'OmiiPulse Product Roadmap — Building in Clear Stages', description: 'See the directional OmiiPulse roadmap across product foundation, learning workflows, intelligent study tools, community and additional exam categories.',
    render: (h) => `
      ${h.pageHero('Public roadmap','Build the foundation. Validate the value. Expand responsibly.','This roadmap communicates product direction, not fixed delivery dates. Priorities may change after learner feedback, safety review, technical validation or regulatory requirements.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Direction, not hype</span><h2 class="title-lg">A staged path to a <span class="gradient-text">mature learning platform.</span></h2><p class="lede">OmiiPulse will earn complexity. The private beta already includes core practice, PYQs, progress, gamification, saved questions and cloud account capabilities; the next priority is validating reliability before public release.</p><div class="legal-note"><p class="m-0 text-sm"><strong>Status language:</strong> “Private beta” means real functionality is being tested with limited access. It is not a public store release, and interface details may change.</p></div></div>${h.roadmap(true)}</div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Product horizons</span><h2 class="title-lg">What each stage is intended to prove.</h2></div><div class="grid-4">${[['01','Private beta','Core practice, PYQs, analytics, gamification, saved questions, accounts and pricing validation.'],['02','Public readiness','Verified distribution, stability, support operations, content review and broader learner onboarding.'],['03','Responsible intelligence','AI-assisted study features only after quality, safety and disclosure controls.'],['04','Platform expansion','Deeper community, partners and new exams after the core system is stable.']].map(([n,t,d])=>`<article class="card reveal"><span class="feature-number">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Roadmap questions</span><h2 class="title-lg">What “planned” really means.</h2></div>${h.faqList([commonFaqs[1],commonFaqs[3],commonFaqs[11],{q:'Can I rely on a roadmap item for a purchase decision?',a:'No. Purchase only for features and access explicitly included at checkout. Future roadmap items are not part of a paid entitlement unless the offer states otherwise in writing.'}])}</div></section>
      <section class="section-sm"><div class="site-shell">${h.cta({title:'Help shape a more useful product.',text:'Share the learning problem you want OmiiPulse to solve. Feedback informs priorities but does not create a delivery commitment.',primary:['Send product feedback','/contact/'],secondary:['Get release updates','/download/']})}</div></section>`
  },
  {
    slug: 'download', navKey: 'download', title: 'Download OmiiPulse — Official App Links Coming Soon', description: 'Official OmiiPulse app store links are coming soon. Join release updates and learn how to identify the verified OmiiPulse application.',
    render: (h) => `
      ${h.pageHero('Download OmiiPulse','Public app links are coming after private beta.','The application is currently in private beta. We will publish verified public distribution or store links here when broader access is ready.',`<span class="badge"><span class="status-dot"></span> Private beta</span>`)}
      <section class="section"><div class="site-shell"><div class="download-card"><div><span class="eyebrow">Release updates</span><h2 class="title-lg">Be first to know when the <span class="gradient-text">public release</span> is live.</h2><p class="lede">Join product updates below. This is not an app download, purchase or guarantee of a release date. Existing beta access is invitation-only.</p>${h.newsletter('download-release')}<div class="flex flex-wrap gap-3 mt-6"><span class="store-btn" aria-disabled="true">${h.icon('download','icon icon-lg')}<span><small>Public download</small><strong>Coming soon</strong></span></span><span class="store-btn" aria-disabled="true">${h.icon('shield','icon icon-lg')}<span><small>Current status</small><strong>Private beta</strong></span></span></div></div><div class="phone-stack">${h.productPhone('/assets/images/product/practice-topics.webp','OmiiPulse topic-wise practice screen in private beta')}</div></div></div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Download safely</span><h2 class="title-lg">Know the official source.</h2></div><div class="grid-3">${[['map','Start here','Use this Download page as the source of truth for future official store links.'],['shield','Avoid unofficial APKs','Do not install files shared through unknown websites, groups, direct messages or link shorteners.'],['lock','Protect credentials','OmiiPulse support will never ask for your Google password, UPI PIN or complete card details.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Release FAQ</span><h2 class="title-lg">Before installation.</h2></div>${h.faqList([commonFaqs[1],commonFaqs[2],commonFaqs[8],commonFaqs[10]])}</div></section>`
  },
  {
    slug: 'support', navKey: 'support', title: 'OmiiPulse Support — Account, Learning and Payment Help', description: 'Get help with OmiiPulse accounts, beta access, notifications, data requests, learning features and Cashfree payment references.',
    render: (h) => `
      ${h.pageHero('OmiiPulse support','Start with the right support path.','Find guidance for private-beta access, learning questions, data choices and Cashfree transaction issues. Email mail@renomerx.is-a.dev or use the form. Never include passwords, OTPs, UPI PINs, CVVs or complete card details.')}
      <section class="section"><div class="site-shell"><div class="support-grid">${[['users','Account & sign-in','Google Sign-In, beta access, account recovery and profile questions.','Account help'],['book','Learning experience','Practice, PYQs, progress, corrections and product feedback.','Learning help'],['file','Billing & policies','Order references, Pro Annual activation, refunds and access questions.','Billing guidance']].map(([i,t,d,l])=>`<article class="card reveal"><div class="card-icon">${h.icon(i,'icon icon-lg')}</div><h3>${t}</h3><p>${d}</p><a class="card-link" href="#support-form">${l} ${h.icon('arrow-right')}</a></article>`).join('')}</div></div></section>
      <section class="section soft-section"><div class="site-shell overview-grid"><div><span class="eyebrow">Quick guidance</span><h2 class="title-lg">Resolve common issues safely.</h2><ul class="list-check"><li><span class="check-bullet">${h.icon('check')}</span><span>Confirm you are using the official website and, after release, a verified store listing.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For sign-in issues, check network access and the Google account selected on your device.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>For a payment issue, keep the order ID, amount, date and Cashfree reference—never your UPI PIN, OTP or CVV.</span></li><li><span class="check-bullet">${h.icon('check')}</span><span>Use the Data Deletion Policy for account deletion, not the cancellation process.</span></li></ul></div><div id="support-form" class="form-card">${h.contactForm('support-request','Send a support request',true)}</div></div></section>
      <section class="section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Common questions</span><h2 class="title-lg">Support starts with context.</h2></div>${h.faqList(commonFaqs.slice(5,11))}</div></section>`
  },
  {
    slug: 'contact', navKey: 'contact', title: 'Contact OmiiPulse — Support, Partnerships and Product Feedback', description: 'Contact OmiiPulse for support, privacy requests, accessibility feedback, partnerships and product questions through the official website.',
    render: (h) => `
      ${h.pageHero('Contact OmiiPulse','Let’s start with the right context.','Use the official form or email mail@renomerx.is-a.dev for support. Privacy and grievance requests may be sent to renomerx@gmail.com. Requests may be submitted 24/7; response times may vary.')}
      <section class="section"><div class="site-shell overview-grid"><div><span class="eyebrow">Contact channels</span><h2 class="title-lg">Official routes. <span class="gradient-text">Clear responsibility.</span></h2><p class="lede"><strong>Operator:</strong> Aryan (Renomerx)<br><strong>Business location:</strong> Prayagraj, Uttar Pradesh 211002, India<br><strong>Support:</strong> <a href="mailto:mail@renomerx.is-a.dev">mail@renomerx.is-a.dev</a><br><strong>Privacy &amp; grievances:</strong> <a href="mailto:renomerx@gmail.com">renomerx@gmail.com</a></p><p class="text-sm text-ink-500">Select the request type so it can be reviewed with the right context. Do not submit sensitive personal data unless strictly necessary.</p><div class="grid-2 mt-8">${[['message','General & support','Product, account and learning questions.'],['shield','Privacy & deletion','Privacy rights and verified account deletion requests.'],['eye','Accessibility','Barriers, assistive technology feedback and format requests.'],['users','Business enquiries','Partnership and institutional conversations.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div><div class="form-card">${h.contactForm('contact-request','Send a message')}</div></div></section>
      <section class="section soft-section"><div class="site-shell"><div class="section-head center"><span class="eyebrow">Safe communication</span><h2 class="title-lg">Please do not send secrets.</h2></div><div class="grid-3">${[['lock','No credentials','Never submit passwords, OTPs, UPI PINs or account recovery codes.'],['file','Use references','For transaction issues, provide an order or Cashfree reference—not full financial credentials.'],['clock','Keep context','Include the device, approximate time and a concise description so the issue can be reproduced.']].map(([i,t,d])=>h.featureCard(i,t,d)).join('')}</div></div></section>`
  },
  {
    slug: 'faq', navKey: 'faq', title: 'OmiiPulse FAQ — Product, Access, Privacy and Payments', description: 'Answers to common questions about OmiiPulse, product availability, NEET preparation resources, subscriptions, Firebase services, privacy and support.',
    faqSchema: true,
    render: (h) => `${h.pageHero('Frequently asked questions','Straight answers about OmiiPulse.','Understand the private beta, Free and Pro Annual access, Cashfree payments, account controls and privacy choices.')}
      <section class="section"><div class="site-shell">${h.faqList(commonFaqs)}<div class="text-center mt-10"><p class="text-sm text-ink-500">Still need help?</p><a class="btn btn-primary mt-3" href="/support/">Visit support ${h.icon('arrow-right')}</a></div></div></section>`
  }
];
