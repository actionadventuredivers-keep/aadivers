/* ==========================================================================
   Clair Virtual Assistant — Action Adventure Divers Family Demo
   ========================================================================== */

'use strict';

(function() {
  // ============ Knowledge Base ============
  const KNOWLEDGE = {
    'family-packages': {
      keywords: ['family package', 'family packages', 'package', 'families', 'family deal'],
      response: `Our family packages are designed so the whole family dives together on one boat at one price:

🏝️ **Family Two-Tank** — $480 flat (2 adults + 2 kids)
  • 2 guided dives at different sites
  • Full equipment, surface interval with fruit
  • Marine park fees included
  • Saves ~$120 vs individual dives

🏝️ **Family Discover Scuba** — $390 flat (2 adults + 2 kids)
  • Pool/classroom session + 1 open-water dive each
  • All equipment + Discover Scuba certification
  • No prior experience needed
  • Saves ~$110 vs individual

🏝️ **Certificate Celebration** — $45 per child
  • Framed certificate + celebration photo
  • Instructor-signed logbook moment
  • Inspired by the CTV News "Child, 10, celebrate Scuba diving certificate" story

🏝️ **Snorkelling Add-On** — $35/person
  • Same boat as divers, same shallow reef
  • Mask, fins, snorkel, guide included

Use the **Family Cost Calculator** on this page for a custom estimate!`
    },

    'junior-programs': {
      keywords: ['junior', 'kids', 'children', 'child', 'bubblemaker', 'seal team', 'junior open water', 'age 8', 'age 10', 'age 14'],
      response: `We offer PADI junior programs for kids from age 8:

🐠 **PADI Bubblemaker** — $60/child (Age 8+)
  • First breaths underwater in <2m / 6ft
  • Pool or confined water only
  • No experience needed; parental approval required

🐠 **PADI Seal Team** — $90/child (Age 8+)
  • Pool-based AquaMissions: buoyancy, navigation, environmental awareness
  • Action-packed fun for kids comfortable in water
  • Parental approval required

🐠 **Junior Open Water Diver** — $340/junior (Age 10–14)
  • Full junior certification (depths 12–18m by age)
  • Upgrades to full Open Water at 15 without retraining
  • Must dive with a certified adult

All programs run at Fairyland or Anse Chastanet Reef (3–18m) — ideal shallow sites for first bubbles.`
    },

    'pricing': {
      keywords: ['price', 'pricing', 'cost', 'calculator', 'estimate', 'how much', '$', 'dollar'],
      response: `Our family pricing (all-inclusive: tanks, weights, equipment, guide, marine park fees):

**Family Packages**
• Family Two-Tank (2 adults + 2 kids): $480 flat
• Family Discover Scuba (2 adults + 2 kids): $390 flat
• Certificate Celebration: $45 per certifying child
• Snorkelling Add-On: $35/person

**Individual Rates (from live site)**
• Single Tank: $75
• Two-Tank: $150 (most popular)
• Night Dive: $115
• Discover Scuba: $125
• Open Water Course: $375
• Referral Course: $300
• Advanced Open Water: $315
• Nitrox fill: $15/tank

**Group discounts** for parties of 6+. Special pricing for resort guests, returning customers, and families.

Try the **Family Cost Calculator** on this page — adjust adults, kids, snorkellers, and package choice for a custom estimate!`
    },

    'booking': {
      keywords: ['book', 'booking', 'reserve', 'reservation', 'contact', 'inquire', 'schedule', 'availability'],
      response: `Ready to book your family dive adventure? Here's how:

📱 **Contact Us**
• Phone/WhatsApp: +1 (758) 485-1317
• WhatsApp: +1 (758) 459-5599
• Email: info@aadivers.net

📍 **Location**
Hummingbird Beach, Mamin, Soufrière, St. Lucia

⏰ **Dive Times**
• Morning: 8:15 AM departure
• Evening: 5:45 PM departure
• Closed Saturdays (day of rest)

💬 **Or use the inquiry form** at the bottom of this page — we respond within 2 hours on business days.

When you contact us, let us know:
- Number of adults & kids (ages)
- Preferred dates
- Which package interests you (Two-Tank, Discover Scuba, Junior programs)
- Any special requests`
    },

    'dive-sites': {
      keywords: ['dive site', 'sites', 'where', 'reef', 'wall', 'pinnacle', 'superman', 'malgretoute', 'fairlyland', 'chili', 'chester', 'anse chastanet', 'trou diable'],
      response: `All our dive sites are 2–5 minutes from Hummingbird Beach:

🌊 **Beginner-Friendly**
• **Malgretoute** — Gentle wall, 5–25m, macro life (seahorses, frogfish)
• **Fairlyland** — Shallow coral garden, 5–18m, perfect for night dives
• **Anse Chastanet Reef** — Shore/reef, 3–16m, accessible from beach

🌊 **Intermediate**
• **Superman's Flight** — Signature drift dive along dramatic wall, 20–30m
• **Chester's Fave** — Wall/drift combo, 10–28m, Chester's personal favorite

🌊 **Advanced**
• **The Pinnacles** — Three volcanic spires, 15–30m, pelagics, nurse sharks
• **Chili's Fave** — Deep drift wall, 18–35m, eagle rays, stronger current
• **Trou Diable** — "Devil's Hole" deep channel, 25–40m, reef sharks, 40m+ visibility

Most families with mixed experience enjoy **Malgretoute** or **Fairlyland** — shallow, calm, incredible marine life!`
    },

    'marine-life': {
      keywords: ['turtle', 'turtles', 'ray', 'rays', 'shark', 'sharks', 'fish', 'marine life', 'creature', 'animal', 'eagle ray', 'seahorse', 'frogfish', 'octopus'],
      response: `Soufrière Bay is incredibly biodiverse. What you might see:

🐢 **Turtles** — Green sea turtles (year-round, most sites), Hawksbill turtles
🦈 **Rays** — Spotted eagle rays (Dec–Jun, Pinnacles/Chili's Fave), occasional manta
🦈 **Sharks** — Nurse sharks (Pinnacles), reef sharks (Trou Diable, rare)
🐠 **Macro** — Seahorses (Malgretoute, Anse Chastanet), frogfish, octopus (Fairlyland night)
🐟 **Schools** — Horse-eye jacks (Superman's Flight, Nov–Jun), Creole wrasse, barracuda
🦞 **Crustaceans** — Spiny lobster, slipper lobster, arrow crabs

Best all-around sites for family marine life encounters: **Malgretoute** (turtles, macro) and **Fairlyland** (night creatures, easy depth).`
    },

    'requirements': {
      keywords: ['requirement', 'requirements', 'medical', 'age', 'certification', 'certified', 'experience', 'swim', 'fitness', 'health'],
      response: `**Requirements for diving with us:**

✅ **Age Minimums**
• Bubblemaker / Seal Team: 8+
• Junior Open Water: 10–14 (depth limits: 12m for 10–11, 18m for 12–14)
• Discover Scuba: 10+
• Open Water certification: 15+

✅ **Medical**
• All divers complete a PADI medical questionnaire
• Certain conditions (asthma, heart, epilepsy, etc.) may require physician clearance
• Download the form from PADI or we'll provide it

✅ **Certification**
• Guided dives: Valid certification card (PADI, SSI, NAUI, etc. all accepted)
• Discover Scuba: No certification needed
• Junior divers must dive with a certified adult

✅ **Swimming**
• Comfortable in water; able to swim 200m / float 10 min (for certification courses)
• Discover Scuba & Bubblemaker: basic water comfort only

✅ **What to Bring**
• Swimsuit, towel, reef-safe sunscreen
• We provide: mask, fins, BCD, regulator, wetsuit, tanks, weights, guide`
    },

    'about': {
      keywords: ['about', 'history', 'story', 'chester', 'cuthbert', 'chili', 'captain', 'family', 'founded', '2002', 'nathaniel'],
      response: `Action Adventure Divers — Family-run since 2002 🌊

**Founded by brothers Chester & Cuthbert Nathaniel** — Soufrière locals who grew up on these shores.

**Chester Nathaniel** — Owner & PADI Instructor
• Marine biology background
• Knows every reef, turtle & current in Soufrière Bay
• 25+ years diving these same reefs

**Cuthbert Nathaniel** — Co-owner & Operations
• Behind-the-scenes backbone: gear, logistics, guest coordination
• Ensures every dive runs seamlessly

**Captain Chili** — Boat Captain & Dive Guide
• Reads every current; keeps guests smiling above & safe below
• Chili's Fave named after him!

**Our Philosophy:** "We're not just showing you the ocean — we're sharing our home. The reefs here are part of who we are."

📍 Hummingbird Beach, Mamin, Soufrière, St. Lucia
📞 +1 (758) 485-1317 | info@aadivers.net`
    },

    'conservation': {
      keywords: ['conservation', 'reef', 'protect', 'environment', 'eco', 'sustainable', 'lionfish', 'coral', 'restoration', 'sunscreen'],
      response: `We believe the ocean gives us everything — it's our responsibility to give back:

🌿 **Reef Restoration** — Propagate & transplant resilient coral species onto degraded areas; monitor with Soufrière Marine Management Area

🦁 **Lionfish Management** — Chester actively spears invasive lionfish; we educate divers on the threat

🧴 **Reef-Safe Sunscreen Required** — No oxybenzone/octinoxate (damage coral larvae). We provide reef-safe options at the shop

🤲 **No-Touch Diving Policy** — Strict briefing on buoyancy control; coral polyps are fragile

🤝 **Community Partnerships** — Local schools, Soufrière Marine Management Association, beach clean-ups, reef monitoring, ocean literacy

Every diver who chooses Action Adventure Divers supports local conservation. Ask us about our eco-dive programs!`
    }
  };

  // ============ Default / Fallback ============
  const DEFAULT_RESPONSE = `I'm not sure I understand. Try asking me about:

🏝️ **Family Packages** — Two-Tank, Discover Scuba, Celebration, Snorkelling
🐠 **Junior Programs** — Bubblemaker (8+), Seal Team (8+), Junior Open Water (10–14)
💰 **Pricing & Calculator** — Custom family estimates
📅 **Booking** — Dates, contact, dive times
🌊 **Dive Sites** — Beginner to advanced, marine life
🩺 **Requirements** — Age, medical, certification, what to bring
👨‍👩‍👧‍👦 **About Us** — Chester, Cuthbert, Captain Chili, our story
🌿 **Conservation** — Reef restoration, lionfish, reef-safe sunscreen

Or tap one of the quick-reply buttons above!`;

  // ============ DOM Elements ============
  const widget = document.getElementById('clairWidget');
  const toggle = document.getElementById('clairToggle');
  const panel = document.getElementById('clairPanel');
  const closeBtn = document.getElementById('clairClose');
  const messages = document.getElementById('clairMessages');
  const form = document.getElementById('clairForm');
  const input = document.getElementById('clairInput');
  const sendBtn = document.getElementById('clairSend');
  const badge = toggle.querySelector('.clair-badge');

  let isOpen = false;
  let unreadCount = 0;

  // ============ Helpers ============
  function normalize(text) {
    return text.toLowerCase().trim().replace(/[.,?!]/g, '');
  }

  function matchTopic(userText) {
    const norm = normalize(userText);
    let bestMatch = null;
    let bestScore = 0;

    for (const [topic, data] of Object.entries(KNOWLEDGE)) {
      for (const keyword of data.keywords) {
        if (norm.includes(keyword)) {
          // Score by keyword length (more specific = higher)
          const score = keyword.length;
          if (score > bestScore) {
            bestScore = score;
            bestMatch = topic;
          }
        }
      }
    }
    return bestMatch;
  }

  function addMessage(content, isUser = false) {
    const div = document.createElement('div');
    div.className = `clair-message ${isUser ? 'clair-message--user' : 'clair-message--bot'}`;
    div.innerHTML = `
      <div class="clair-message-avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="12" fill="${isUser ? 'var(--gold)' : 'var(--teal)'}" />
          ${isUser
            ? '<path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="white" stroke-width="1.5" fill="none" /><circle cx="12" cy="12" r="2" fill="white" />'
            : '<path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="white" stroke-width="1.5" fill="none" /><circle cx="12" cy="12" r="2" fill="white" />'}
        </svg>
      </div>
      <div class="clair-message-content">${content}</div>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showTypingIndicator() {
    const div = document.createElement('div');
    div.className = 'clair-message clair-message--bot clair-typing';
    div.innerHTML = `
      <div class="clair-message-avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="12" fill="var(--teal)" />
          <path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="white" stroke-width="1.5" fill="none" />
          <circle cx="12" cy="12" r="2" fill="white" />
        </svg>
      </div>
      <div class="clair-message-content">
        <div class="clair-typing-dots"><span></span><span></span><span></span></div>
      </div>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function removeTypingIndicator(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function respondToUser(userText) {
    const typingEl = showTypingIndicator();

    // Simulate thinking time
    setTimeout(() => {
      removeTypingIndicator(typingEl);

      const topic = matchTopic(userText);
      let response;

      if (topic && KNOWLEDGE[topic]) {
        response = KNOWLEDGE[topic].response;
      } else {
        response = DEFAULT_RESPONSE;
      }

      addMessage(response);
    }, 600 + Math.random() * 400);
  }

  function handleQuickReply(topic) {
    const responses = {
      'family-packages': "Tell me about family packages",
      'junior-programs': "What junior programs do you offer?",
      'pricing': "How much does it cost?",
      'booking': "How do I book?"
    };
    const userText = responses[topic] || topic;
    addMessage(userText, true);
    respondToUser(userText);
  }

  function openPanel() {
    isOpen = true;
    panel.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close Clair virtual assistant');
    badge.style.display = 'none';
    unreadCount = 0;
    input.focus();
  }

  function closePanel() {
    isOpen = false;
    panel.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open Clair virtual assistant');
  }

  function togglePanel() {
    if (isOpen) closePanel();
    else openPanel();
  }

  // ============ Event Listeners ============
  toggle.addEventListener('click', togglePanel);

  closeBtn.addEventListener('click', closePanel);

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closePanel();
  });

  // Close on click outside
  document.addEventListener('click', (e) => {
    if (isOpen && !widget.contains(e.target)) closePanel();
  });

  // Quick reply buttons (delegated)
  messages.addEventListener('click', (e) => {
    const btn = e.target.closest('.clair-quick-btn');
    if (btn) {
      const topic = btn.dataset.reply;
      if (topic) handleQuickReply(topic);
    }
  });

  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMessage(text, true);
    respondToUser(text);
  });

  // Send button (also handles Enter in input)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    }
  });

  // Auto-open after 10 seconds on first visit (optional engagement)
  const hasSeenClair = sessionStorage.getItem('clair_seen');
  if (!hasSeenClair) {
    setTimeout(() => {
      if (!isOpen) {
        badge.style.display = 'flex';
        badge.textContent = '1';
        // Subtle bounce animation
        toggle.style.animation = 'clairPulse 1s ease-in-out 3';
        setTimeout(() => { toggle.style.animation = ''; }, 3000);
      }
    }, 10000);
    sessionStorage.setItem('clair_seen', 'true');
  }

  // Mark as seen when panel opens
  const observer = new MutationObserver(() => {
    if (panel.classList.contains('open')) {
      sessionStorage.setItem('clair_interacted', 'true');
    }
  });
  observer.observe(panel, { attributes: true, attributeFilter: ['class'] });

  console.log('Clair virtual assistant loaded.');
})();