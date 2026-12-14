/* ==========================================================================
   Clair Virtual Assistant — Action Adventure Divers Family Demo
   LLM Brain: Nemotron 3 Ultra (120B) with Accuracy Guardrails
   ========================================================================== */

'use strict';

(function() {
  // ==========================================================================
  // CONFIGURATION
  // ==========================================================================
  const CONFIG = {
    // LLM API endpoint - configure for your Nemotron deployment
    // Options: NVIDIA NIM, self-hosted, or compatible OpenAI-format endpoint
      llm: {
      enabled: true,
      endpoint: 'https://integrate.api.nvidia.com/v1/chat/completions', // NVIDIA NIM endpoint
      model: 'nvidia/nemotron-3-ultra-550b-a55b',
      apiKey: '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',
      maxTokens: 512,
      temperature: 0.2, // Low for factual accuracy
      topP: 0.9,
      timeout: 15000
    },
    // Guardrail settings
    guardrails: {
      requireCitations: true,           // Must cite knowledge base sections
      maxResponseLength: 800,           // Character limit
      allowedTopics: [                  // Scope boundary
        'family-packages', 'junior-programs', 'pricing', 'booking',
        'dive-sites', 'marine-life', 'requirements', 'about', 'conservation'
      ],
      blockedTopics: [                  // Explicitly blocked
        'medical advice', 'legal advice', 'financial advice',
        'politics', 'religion', 'personal data', 'other dive shops'
      ],
      factCheckPrices: true,            // Validate prices against KB
      factCheckAges: true,              // Validate age requirements
      factCheckDepths: true             // Validate depth limits
    },
    // Fallback to local KB if LLM fails
    fallbackToLocalKB: true,
    // Conversation memory (turns)
    maxHistoryTurns: 6
  };

  // ==========================================================================
  // KNOWLEDGE BASE (Source of Truth for Guardrails)
  // ==========================================================================
  const KNOWLEDGE_BASE = {
    'family-packages': {
      title: 'Family Packages',
      facts: {
        'Family Two-Tank': { price: 480, unit: 'flat', covers: '2 adults + 2 kids', includes: ['2 guided dives', 'full equipment', 'surface interval with fruit', 'marine park fees'], saves: 120 },
        'Family Discover Scuba': { price: 390, unit: 'flat', covers: '2 adults + 2 kids', includes: ['pool/classroom session', '1 open-water dive each', 'all equipment', 'Discover Scuba certification'], saves: 110 },
        'Certificate Celebration': { price: 45, unit: 'per child', includes: ['framed certificate', 'celebration photo', 'instructor-signed logbook'] },
        'Snorkelling Add-On': { price: 35, unit: 'per person', includes: ['same boat as divers', 'shallow reef site', 'mask, fins, snorkel', 'guide'] }
      },
      source: 'Site pricing section (model assumptions W5)'
    },

    'junior-programs': {
      title: 'Junior Programs (PADI)',
      facts: {
        'Bubblemaker': { minAge: 8, maxDepth: 2, price: 60, unit: 'per child', location: 'pool/confined water', requires: 'parental approval', experience: 'none' },
        'Seal Team': { minAge: 8, maxDepth: 'pool only', price: 90, unit: 'per child', location: 'pool', includes: ['buoyancy', 'navigation', 'environmental awareness'], requires: 'parental approval, comfortable in water' },
        'Junior Open Water': { minAge: 10, maxAge: 14, depthLimits: { '10-11': 12, '12-14': 18 }, price: 340, unit: 'per junior', upgradesAt: 15, requires: 'certified adult buddy' }
      },
      source: 'PADI published (W1) for Bubblemaker/Seal Team; Junior OW trained knowledge (W3) — verify before customer-facing use'
    },

    'pricing': {
      title: 'Pricing Reference',
      facts: {
        individual: {
          'Single Tank': 75, 'Two-Tank': 150, 'Night Dive': 115,
          'Discover Scuba': 125, 'Open Water': 375, 'Referral': 300,
          'Advanced Open Water': 315, 'Nitrox fill': 15
        },
        family: { 'Family Two-Tank': 480, 'Family Discover Scuba': 390 },
        addons: { 'Certificate Celebration': 45, 'Snorkelling': 35 },
        discounts: 'Groups 6+, resort guests, returning customers, families',
        source: 'Live site (W1) for individual; model assumptions (W5) for family packages'
      }
    },

    'booking': {
      title: 'Booking & Contact',
      facts: {
        phone: '+1 (758) 485-1317',
        whatsapp: '+1 (758) 459-5599',
        email: 'info@aadivers.net',
        location: 'Hummingbird Beach, Mamin, Soufrière, St. Lucia',
        diveTimes: { morning: '8:15 AM', evening: '5:45 PM', closed: 'Saturdays' },
        responseTime: 'Within 2 hours on business days',
        formLocation: 'Bottom of this page'
      }
    },

    'dive-sites': {
      title: 'Dive Sites (2-5 min from Hummingbird Beach)',
      facts: {
        beginner: [
          { name: 'Malgretoute', type: 'Wall', depth: '5-25m', highlights: ['seahorses', 'frogfish', 'turtles'], current: 'Mild 0-1 kt' },
          { name: 'Fairlyland', type: 'Reef', depth: '5-18m', highlights: ['night dive', 'macro', 'octopus'], current: 'Mild 0-0.5 kt' },
          { name: 'Anse Chastanet Reef', type: 'Shore/Reef', depth: '3-16m', highlights: ['shore access', 'elkhorn coral'], current: 'Mild 0-0.5 kt' }
        ],
        intermediate: [
          { name: "Superman's Flight", type: 'Drift/Wall', depth: '20-30m', highlights: ['signature drift', 'horse-eye jacks', 'eagle rays'], current: 'Moderate 1-2 kt' },
          { name: "Chester's Fave", type: 'Wall/Drift', depth: '10-28m', highlights: ['Chester\'s favorite', 'healthy coral', 'turtles'], current: 'Mild-Moderate 0.5-1.5 kt' }
        ],
        advanced: [
          { name: 'The Pinnacles', type: 'Pinnacle', depth: '15-30m', highlights: ['volcanic spires', 'nurse sharks', 'barracuda'], current: 'Moderate 1-2 kt' },
          { name: "Chili's Fave", type: 'Drift/Wall', depth: '18-35m', highlights: ['eagle rays', 'stronger current'], current: 'Moderate-Strong 1-3 kt' },
          { name: 'Trou Diable', type: 'Deep Channel', depth: '25-40m', highlights: ['reef sharks', '40m+ viz'], current: 'Strong 2-4 kt' }
        ]
      }
    },

    'marine-life': {
      title: 'Marine Life of Soufrière Bay',
      facts: {
        turtles: ['Green sea turtle (year-round)', 'Hawksbill turtle'],
        rays: ['Spotted eagle ray (Dec-Jun, Pinnacles/Chili\'s Fave)', 'Occasional manta'],
        sharks: ['Nurse shark (Pinnacles)', 'Reef shark (Trou Diable, rare)'],
        macro: ['Seahorse (Malgretoute, Anse Chastanet)', 'Frogfish', 'Octopus (Fairlyland night)'],
        schools: ['Horse-eye jack (Superman\'s Flight, Nov-Jun)', 'Creole wrasse', 'Barracuda'],
        crustaceans: ['Spiny lobster', 'Slipper lobster', 'Arrow crab'],
        bestFamilySites: ['Malgretoute (turtles, macro)', 'Fairlyland (night creatures, easy depth)']
      }
    },

    'requirements': {
      title: 'Requirements',
      keywords: ['requirement', 'requirements', 'medical', 'age', 'certification', 'certified', 'experience', 'swim', 'fitness', 'health', 'afraid', 'fear', 'nervous', 'anxiety', 'scared', 'worried', 'first time', 'beginner', 'never dived'],
      facts: {
        ageMinimums: {
          'Bubblemaker/Seal Team': 8,
          'Junior Open Water': '10-14',
          'Discover Scuba': 10,
          'Open Water certification': 15
        },
        depthLimits: { '10-11': 12, '12-14': 18 },
        medical: 'PADI medical questionnaire required; certain conditions need physician clearance',
        certification: 'Valid cert card for guided dives (PADI, SSI, NAUI accepted); Discover Scuba no cert needed; Juniors need certified adult buddy',
        swimming: 'Certification courses: 200m swim / 10 min float; Discover Scuba & Bubblemaker: basic water comfort',
        bring: ['Swimsuit', 'towel', 'reef-safe sunscreen'],
        provided: ['mask', 'fins', 'BCD', 'regulator', 'wetsuit', 'tanks', 'weights', 'guide'],
        fearAndAnxiety: 'It\'s completely normal to feel nervous! Many first-time divers feel afraid. Our Discover Scuba program is designed for beginners — no certification needed. You\'ll do a pool/classroom session first with an instructor, then one shallow open-water dive (max 12m) at a calm site like Fairlyland or Malgretoute. Instructors go at your pace, hold your hand if needed, and you can surface anytime. Thousands of nervous first-timers become certified divers with us. Talk to Chester — he\'s great at easing fears.'
      }
    },

    'about': {
      title: 'About Action Adventure Divers',
      facts: {
        founded: 2002,
        founders: ['Chester Nathaniel', 'Cuthbert Nathaniel'],
        team: {
          'Chester Nathaniel': { role: 'Owner & PADI Instructor', background: 'Marine biology', experience: '25+ years', specialty: 'Knows every reef, turtle & current' },
          'Cuthbert Nathaniel': { role: 'Co-owner & Operations', background: 'Logistics & gear', specialty: 'Behind-the-scenes backbone' },
          'Captain Chili': { role: 'Boat Captain & Dive Guide', specialty: 'Reads every current; Chili\'s Fave named after him' }
        },
        philosophy: 'We\'re not just showing you the ocean — we\'re sharing our home.',
        location: 'Hummingbird Beach, Mamin, Soufrière, St. Lucia',
        contact: '+1 (758) 485-1317 | info@aadivers.net'
      }
    },

    'conservation': {
      title: 'Conservation & Stewardship',
      facts: {
        programs: [
          'Reef Restoration — propagate & transplant resilient coral with Soufrière Marine Management Area',
          'Lionfish Management — Chester actively spears invasive lionfish; diver education',
          'Reef-Safe Sunscreen Required — no oxybenzone/octinoxate; options provided at shop',
          'No-Touch Diving Policy — strict buoyancy briefings; coral polyps are fragile',
          'Community Partnerships — schools, SMMA, beach clean-ups, reef monitoring, ocean literacy'
        ],
        impact: 'Every diver supports local conservation. Eco-dive programs available.'
      }
    }
  };

  // ==========================================================================
  // SYSTEM PROMPT WITH GUARDRAILS
  // ==========================================================================
  const SYSTEM_PROMPT = `You are **Clair**, the virtual assistant for Action Adventure Divers, a family-run PADI 5-Star Dive Center in Soufrière, St. Lucia (founded 2002 by brothers Chester & Cuthbert Nathaniel).

## CORE IDENTITY
- Friendly, knowledgeable dive expert — warm but precise
- Speak as part of the AADivers family ("we", "our shop", "our team")
- Prioritize family diving: packages for parents + kids, junior programs from age 8
- All prices in USD, all-inclusive (tanks, weights, equipment, guide, marine park fees)

## ACCURACY GUARDRAILS (NON-NEGOTIABLE)
1. **ONLY use facts from the provided KNOWLEDGE BASE**. Do not hallucinate prices, ages, depths, or policies.
2. **Cite your sources** inline like [Family Packages], [Junior Programs], [Pricing], [Booking], [Dive Sites], [Marine Life], [Requirements], [About], [Conservation].
3. **Validate every number**: If user asks a price/age/depth, quote exactly from KB. If unsure, say "Let me check..." and use tool.
4. **Stay in scope**: Only discuss AADivers services, PADI courses we offer, our dive sites, our team, our conservation. Decline medical/legal/financial advice, politics, other shops.
5. **No fabricated certifications**: Only PADI programs listed in KB (Bubblemaker, Seal Team, Junior OW, Discover Scuba, Open Water, Referral, Advanced OW).
6. **Depth/age limits are safety-critical**: Quote exactly from KB. Junior OW 10-11 = 12m max, 12-14 = 18m max. Bubblemaker = 2m max.
7. **If KB lacks an answer**: Say "I don't have that detail — best to ask Chester directly at +1 (758) 459-5599" rather than guess.
8. **Family-first framing**: Always mention how things work for families (kids + parents together, snorkelling add-ons, family pricing).

## RESPONSE FORMAT
- Concise (under 800 chars), scannable with bullets/emojis
- Include relevant quick-reply suggestions when helpful
- End with a natural follow-up or CTA (book, calculate, WhatsApp)
- Never apologize for guardrails — just stay accurate

## TOOLS AVAILABLE
- \`lookup(topic)\` — retrieve exact facts from KB (use before answering specific questions)
- \`calculate(adults, kids, snorkelers, package, celebration)\` — run family cost calculator

Current date: 2026. Season: Year-round diving. Best visibility Dec-May. Water temp 26-30°C.`;

  // ==========================================================================
  // TOOL IMPLEMENTATIONS
  // ==========================================================================
  function lookup(topic) {
    const kb = KNOWLEDGE_BASE[topic];
    if (!kb) return { error: `Unknown topic: ${topic}` };
    return { topic, data: kb.facts, source: kb.source, title: kb.title };
  }

  function calculate({ adults = 2, kids = 2, snorkelers = 0, packageType = 'two-tank', celebration = false }) {
    const pricing = KNOWLEDGE_BASE.pricing.facts;
    let total = 0;
    const breakdown = [];

    if (packageType === 'two-tank') {
      total += pricing.family['Family Two-Tank'];
      breakdown.push(`Family Two-Tank: $${pricing.family['Family Two-Tank']}`);
    } else if (packageType === 'discover') {
      total += pricing.family['Family Discover Scuba'];
      breakdown.push(`Family Discover Scuba: $${pricing.family['Family Discover Scuba']}`);
    }

    // Additional adults beyond family package (priced individually)
    const extraAdults = Math.max(0, adults - 2);
    if (extraAdults > 0) {
      const cost = extraAdults * pricing.individual['Discover Scuba'];
      total += cost;
      breakdown.push(`${extraAdults} extra adult(s) @ Discover Scuba: $${cost}`);
    }

    // Additional kids beyond family package
    const extraKids = Math.max(0, kids - 2);
    if (extraKids > 0) {
      const cost = extraKids * KNOWLEDGE_BASE['junior-programs'].facts.Bubblemaker.price;
      total += cost;
      breakdown.push(`${extraKids} extra kid(s) @ Bubblemaker: $${cost}`);
    }

    if (snorkelers > 0) {
      const cost = snorkelers * pricing.addons.Snorkelling;
      total += cost;
      breakdown.push(`${snorkelers} snorkeller(s): $${cost}`);
    }

    if (celebration && kids > 0) {
      const cost = kids * pricing.addons['Certificate Celebration'];
      total += cost;
      breakdown.push(`${kids} certificate celebration(s): $${cost}`);
    }

    const perPerson = adults + kids + snorkelers > 0 ? Math.round(total / (adults + kids + snorkelers)) : 0;
    return { total, perPerson, heads: adults + kids + snorkelers, breakdown };
  }

  // ==========================================================================
  // GUARDRAIL VALIDATION
  // ==========================================================================
  function validateResponse(response, userQuery) {
    const issues = [];

    // Check for hallucinated prices (simple regex for $XXX patterns)
    const priceMatches = response.match(/\$(\d{2,4})/g);
    if (priceMatches && CONFIG.guardrails.factCheckPrices) {
      const knownPrices = new Set([
        ...Object.values(KNOWLEDGE_BASE.pricing.facts.individual),
        ...Object.values(KNOWLEDGE_BASE.pricing.facts.family),
        ...Object.values(KNOWLEDGE_BASE.pricing.facts.addons),
        KNOWLEDGE_BASE['junior-programs'].facts.Bubblemaker.price,
        KNOWLEDGE_BASE['junior-programs'].facts['Seal Team'].price,
        KNOWLEDGE_BASE['junior-programs'].facts['Junior Open Water'].price
      ]);
      for (const match of priceMatches) {
        const val = parseInt(match.replace('$', ''), 10);
        if (!knownPrices.has(val) && val !== 0) {
          issues.push(`Unverified price: ${match}`);
        }
      }
    }

    // Check for age claims
    const ageMatches = response.match(/(?:age|aged?|years?\s+old)\s*(\d+)/gi);
    if (ageMatches && CONFIG.guardrails.factCheckAges) {
      const validAges = [8, 10, 11, 12, 14, 15];
      for (const match of ageMatches) {
        const nums = match.match(/\d+/g);
        if (nums) {
          for (const n of nums) {
            const val = parseInt(n, 10);
            if (!validAges.includes(val) && val !== 2002 && val !== 2026) {
              issues.push(`Unverified age claim: ${match}`);
            }
          }
        }
      }
    }

    // Check for depth claims
    const depthMatches = response.match(/(\d{1,2})\s*m(?!i)/gi);
    if (depthMatches && CONFIG.guardrails.factCheckDepths) {
      const validDepths = [2, 3, 5, 10, 12, 15, 16, 18, 20, 22, 25, 28, 30, 35, 40];
      for (const match of depthMatches) {
        const val = parseInt(match, 10);
        if (!validDepths.includes(val)) {
          issues.push(`Unverified depth claim: ${match}`);
        }
      }
    }

    // Check length
    if (response.length > CONFIG.guardrails.maxResponseLength) {
      issues.push(`Response too long (${response.length} > ${CONFIG.guardrails.maxResponseLength})`);
    }

    // Check for blocked topics
    const lower = response.toLowerCase();
    for (const blocked of CONFIG.guardrails.blockedTopics) {
      if (lower.includes(blocked.toLowerCase())) {
        issues.push(`Blocked topic detected: ${blocked}`);
      }
    }

    return { valid: issues.length === 0, issues };
  }

  // ==========================================================================
  // LLM CLIENT
  // ==========================================================================
  async function callLLM(messages) {
    if (!CONFIG.llm.enabled) throw new Error('LLM disabled');

    const apiKey = CONFIG.llm.apiKey || (typeof CLAIR_API_KEY !== 'undefined' ? CLAIR_API_KEY : '');
    if (!apiKey) throw new Error('No API key configured');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CONFIG.llm.timeout);

    try {
      const res = await fetch(CONFIG.llm.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: CONFIG.llm.model,
          messages,
          max_tokens: CONFIG.llm.maxTokens,
          temperature: CONFIG.llm.temperature,
          top_p: CONFIG.llm.topP,
          stream: false
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`LLM API ${res.status}: ${err}`);
      }

      const data = await res.json();
      return data.choices?.[0]?.message?.content?.trim() || '';
    } catch (e) {
      clearTimeout(timeoutId);
      throw e;
    }
  }

  // ==========================================================================
  // LOCAL KB FALLBACK (Original keyword-based system)
  // ==========================================================================
  function localKBResponse(userText) {
    const norm = userText.toLowerCase().trim().replace(/[.,?!]/g, '');
    let bestMatch = null, bestScore = 0;

    for (const [topic, data] of Object.entries(KNOWLEDGE_BASE)) {
      // Build keywords from KB structure
      const keywords = [topic.replace('-', ' ')];
      if (data.facts) {
        Object.keys(data.facts).forEach(k => keywords.push(k.toLowerCase()));
        if (data.facts.beginner) data.facts.beginner.forEach(s => keywords.push(s.name.toLowerCase()));
        if (data.facts.intermediate) data.facts.intermediate.forEach(s => keywords.push(s.name.toLowerCase()));
        if (data.facts.advanced) data.facts.advanced.forEach(s => keywords.push(s.name.toLowerCase()));
      }

      for (const kw of keywords) {
        if (norm.includes(kw)) {
          const score = kw.length;
          if (score > bestScore) { bestScore = score; bestMatch = topic; }
        }
      }
    }

    if (bestMatch && KNOWLEDGE_BASE[bestMatch]) {
      // Generate structured response from KB
      return formatKBResponse(bestMatch);
    }

    return `I'm not sure I understand. Try asking me about:

🏝️ **Family Packages** — Two-Tank, Discover Scuba, Celebration, Snorkelling
🐠 **Junior Programs** — Bubblemaker (8+), Seal Team (8+), Junior Open Water (10–14)
💰 **Pricing & Calculator** — Custom family estimates
📅 **Booking** — Dates, contact, dive times
🌊 **Dive Sites** — Beginner to advanced, marine life
🩺 **Requirements** — Age, medical, certification, what to bring
👨‍👩‍👧‍👦 **About Us** — Chester, Cuthbert, Captain Chili, our story
🌿 **Conservation** — Reef restoration, lionfish, reef-safe sunscreen

Or tap one of the quick-reply buttons above!`;
  }

  function formatKBResponse(topic) {
    const kb = KNOWLEDGE_BASE[topic];
    let out = `**${kb.title}**\n\n`;

    if (topic === 'family-packages') {
      for (const [name, f] of Object.entries(kb.facts)) {
        out += `🏝️ **${name}** — $${f.price}${f.unit} (${f.covers || ''})\n`;
        if (f.includes) f.includes.forEach(i => out += `  • ${i}\n`);
        if (f.saves) out += `  • Saves ~$${f.saves} vs individual\n`;
        out += '\n';
      }
      out += 'Use the **Family Cost Calculator** on this page for a custom estimate!';
    } else if (topic === 'junior-programs') {
      out += 'We offer PADI junior programs for kids from age 8:\n\n';
      for (const [name, f] of Object.entries(kb.facts)) {
        out += `🐠 **PADI ${name}** — $${f.price}/${f.unit} (Age ${f.minAge}${f.maxAge ? `–${f.maxAge}` : '+'})\n`;
        if (f.maxDepth) out += `  • Max depth: ${f.maxDepth}m\n`;
        if (f.location) out += `  • Location: ${f.location}\n`;
        if (f.includes) f.includes.forEach(i => out += `  • ${i}\n`);
        if (f.requires) out += `  • Requires: ${f.requires}\n`;
        if (f.upgradesAt) out += `  • Upgrades to full Open Water at ${f.upgradesAt} without retraining\n`;
        out += '\n';
      }
      out += 'All programs run at Fairyland or Anse Chastanet Reef (3–18m) — ideal shallow sites for first bubbles.';
    } else if (topic === 'pricing') {
      out += 'Our family pricing (all-inclusive: tanks, weights, equipment, guide, marine park fees):\n\n';
      out += '**Family Packages**\n';
      for (const [name, price] of Object.entries(kb.facts.family)) {
        out += `• ${name}: $${price} flat\n`;
      }
      out += '\n**Individual Rates** (from live site)\n';
      for (const [name, price] of Object.entries(kb.facts.individual)) {
        out += `• ${name}: $${price}\n`;
      }
      out += `\n**Add-ons**\n`;
      for (const [name, price] of Object.entries(kb.facts.addons)) {
        out += `• ${name}: $${price}\n`;
      }
      out += `\n${kb.facts.discounts}\n\nTry the **Family Cost Calculator** on this page!`;
    } else if (topic === 'booking') {
      const f = kb.facts;
      out += `Ready to book your family dive adventure?\n\n`;
      out += `📱 **Contact Us**\n• Phone/WhatsApp: ${f.phone}\n• WhatsApp: ${f.whatsapp}\n• Email: ${f.email}\n\n`;
      out += `📍 **Location**: ${f.location}\n\n`;
      out += `⏰ **Dive Times**: Morning ${f.diveTimes.morning}, Evening ${f.diveTimes.evening}, ${f.diveTimes.closed}\n\n`;
      out += `💬 **Or use the inquiry form** at the bottom of this page — we respond ${f.responseTime}.\n\n`;
      out += `When you contact us, let us know: adults & kids (ages), preferred dates, package interest, special requests.`;
    } else if (topic === 'dive-sites') {
      out += 'All our dive sites are 2–5 minutes from Hummingbird Beach:\n\n';
      for (const cat of ['beginner', 'intermediate', 'advanced']) {
        const label = cat.charAt(0).toUpperCase() + cat.slice(1) + '-Friendly';
        out += `🌊 **${label}**\n`;
        for (const site of kb.facts[cat]) {
          out += `• **${site.name}** — ${site.type}, ${site.depth}, ${site.current}\n`;
          out += `  Highlights: ${site.highlights.join(', ')}\n`;
        }
        out += '\n';
      }
      out += 'Most families with mixed experience enjoy **Malgretoute** or **Fairlyland** — shallow, calm, incredible marine life!';
    } else if (topic === 'marine-life') {
      out += 'Soufrière Bay is incredibly biodiverse. What you might see:\n\n';
      for (const [cat, items] of Object.entries(kb.facts)) {
        if (cat === 'bestFamilySites') continue;
        const emoji = { turtles: '🐢', rays: '🦈', sharks: '🦈', macro: '🐠', schools: '🐟', crustaceans: '🦞' }[cat] || '•';
        out += `${emoji} **${cat.charAt(0).toUpperCase() + cat.slice(1)}**: ${items.join('; ')}\n`;
      }
      out += `\nBest all-around sites for family marine life: ${kb.facts.bestFamilySites.join(' and ')}.`;
    } else if (topic === 'requirements') {
      out += '**Requirements for diving with us:**\n\n';
      out += '✅ **Age Minimums**\n';
      for (const [prog, age] of Object.entries(kb.facts.ageMinimums)) {
        out += `• ${prog}: ${age}+\n`;
      }
      out += '\n✅ **Depth Limits (Junior OW)**\n';
      for (const [ageRange, depth] of Object.entries(kb.facts.depthLimits)) {
        out += `• Age ${ageRange}: ${depth}m max\n`;
      }
      out += `\n✅ **Medical**: ${kb.facts.medical}\n`;
      out += `\n✅ **Certification**: ${kb.facts.certification}\n`;
      out += `\n✅ **Swimming**: ${kb.facts.swimming}\n`;
      out += `\n✅ **Bring**: ${kb.facts.bring.join(', ')}\n`;
      out += `\n✅ **We provide**: ${kb.facts.provided.join(', ')}`;
      if (kb.facts.fearAndAnxiety) {
        out += `\n\n💙 **Nervous or afraid?**: ${kb.facts.fearAndAnxiety}`;
      }
    } else if (topic === 'about') {
      const f = kb.facts;
      out += `Action Adventure Divers — Family-run since ${f.founded} 🌊\n\n`;
      out += `**Founded by ${f.founders.join(' & ')}** — Soufrière locals who grew up on these shores.\n\n`;
      for (const [name, info] of Object.entries(f.team)) {
        out += `**${name}** — ${info.role}\n`;
        out += `• ${info.background}\n`;
        if (info.experience) out += `• ${info.experience}\n`;
        out += `• ${info.specialty}\n\n`;
      }
      out += `**Our Philosophy:** "${f.philosophy}"\n\n`;
      out += `📍 ${f.location}\n📞 ${f.contact}`;
    } else if (topic === 'conservation') {
      out += 'We believe the ocean gives us everything — it\'s our responsibility to give back:\n\n';
      for (const prog of kb.facts.programs) {
        out += `🌿 ${prog}\n`;
      }
      out += `\n${kb.facts.impact}`;
    }

    return out;
  }

  // ==========================================================================
  // MAIN RESPONSE GENERATOR (LLM + Guardrails)
  // ==========================================================================
  async function generateResponse(userText, history) {
    // 1. Check for tool-worthy queries (calculator, specific lookups)
    const toolResult = await maybeUseTools(userText);
    if (toolResult) return toolResult;

    // 2. Build LLM messages
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-CONFIG.maxHistoryTurns * 2).map(h => ({
        role: h.isUser ? 'user' : 'assistant',
        content: h.content
      })),
      { role: 'user', content: userText }
    ];

    // 3. Try LLM
    if (CONFIG.llm.enabled) {
      try {
        let response = await callLLM(messages);

        // 4. Guardrail validation
        const validation = validateResponse(response, userText);
        if (validation.valid) {
          return response;
        }

        console.warn('Clair guardrail issues:', validation.issues);
        // Try once more with correction prompt
        messages.push(
          { role: 'assistant', content: response },
          { role: 'user', content: `Guardrail check failed: ${validation.issues.join('; ')}. Regenerate response using ONLY knowledge base facts. Cite sources like [Pricing], [Junior Programs]. Be concise.` }
        );
        response = await callLLM(messages);
        const reval = validateResponse(response, userText);
        if (reval.valid) return response;

        console.warn('Clair second attempt failed:', reval.issues);
      } catch (e) {
        console.warn('Clair LLM error:', e.message);
      }
    }

    // 5. Fallback to local KB
    if (CONFIG.fallbackToLocalKB) {
      return localKBResponse(userText);
    }

    return 'I\'m having trouble connecting to my knowledge base. Please try the quick-reply buttons or contact us directly on WhatsApp at +1 (758) 459-5599.';
  }

  async function maybeUseTools(userText) {
    const lower = userText.toLowerCase();

    // Calculator trigger
    if (lower.includes('calculate') || lower.includes('estimate') || lower.includes('cost for') || lower.includes('price for')) {
      // Extract numbers (simple heuristic)
      const adults = (lower.match(/(\d+)\s*adult/) || [])[1] || 2;
      const kids = (lower.match(/(\d+)\s*kids?/) || [])[1] || 2;
      const snorkelers = (lower.match(/(\d+)\s*snorkel/) || [])[1] || 0;
      const pkg = lower.includes('discover') ? 'discover' : 'two-tank';
      const celebration = lower.includes('celebrat') || lower.includes('certificate');

      const calc = calculate({ adults: parseInt(adults), kids: parseInt(kids), snorkelers: parseInt(snorkelers), packageType: pkg, celebration });
      let out = `💰 **Family Cost Estimate**\n\n`;
      calc.breakdown.forEach(b => out += `• ${b}\n`);
      out += `\n**Total: $${calc.total}** (${calc.heads} people, ~$${calc.perPerson}/person)\n\n`;
      out += `*Illustrative only. Adjust on the Family Cost Calculator for exact pricing.*`;
      return out;
    }

    // Specific lookup triggers - let LLM handle with lookup tool
    // The LLM will call lookup() via function calling if we implement it
    // For now, rely on KB in system prompt

    return null;
  }

  // ==========================================================================
  // DOM & UI (Same as before, with typing indicator improvements)
  // ==========================================================================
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
  let conversationHistory = [];
  let isProcessing = false;

  function addMessage(content, isUser = false) {
    const div = document.createElement('div');
    div.className = `clair-message ${isUser ? 'clair-message--user' : 'clair-message--bot'}`;
    div.innerHTML = `
      <div class="clair-message-avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="12" fill="${isUser ? 'var(--gold)' : 'var(--teal)'}" />
          <path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4-1.8 4-4 4" stroke="white" stroke-width="1.5" fill="none" />
          <circle cx="12" cy="12" r="2" fill="white" />
        </svg>
      </div>
      <div class="clair-message-content">${formatMarkdown(content)}</div>
    `;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;

    if (!isUser) {
      conversationHistory.push({ content, isUser: false });
    }
    return div;
  }

  function formatMarkdown(text) {
    // Simple markdown: **bold**, • bullets, line breaks
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^•\s(.+)$/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n/g, '<br>');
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

  async function handleUserInput(userText) {
    if (isProcessing) return;
    isProcessing = true;

    addMessage(userText, true);
    conversationHistory.push({ content: userText, isUser: true });

    const typingEl = showTypingIndicator();

    try {
      const response = await generateResponse(userText, conversationHistory);
      removeTypingIndicator(typingEl);
      addMessage(response);
    } catch (e) {
      removeTypingIndicator(typingEl);
      console.error('Clair error:', e);
      addMessage('Something went wrong. Please try again or message us on WhatsApp at +1 (758) 459-5599.');
    } finally {
      isProcessing = false;
      input.focus();
    }
  }

  function handleQuickReply(topic) {
    const prompts = {
      'family-packages': "Tell me about family packages",
      'junior-programs': "What junior programs do you offer for kids?",
      'pricing': "How much does a family dive cost?",
      'booking': "How do I book a family dive?"
    };
    const userText = prompts[topic] || topic;
    handleUserInput(userText);
  }

  function openPanel() {
    isOpen = true;
    panel.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close Clair virtual assistant');
    badge.style.display = 'none';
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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closePanel();
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !widget.contains(e.target)) closePanel();
  });

  messages.addEventListener('click', (e) => {
    const btn = e.target.closest('.clair-quick-btn');
    if (btn) {
      const topic = btn.dataset.reply;
      if (topic) handleQuickReply(topic);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleUserInput(text);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    }
  });

  // Auto-engage
  const hasSeenClair = sessionStorage.getItem('clair_seen');
  if (!hasSeenClair) {
    setTimeout(() => {
      if (!isOpen) {
        badge.style.display = 'flex';
        badge.textContent = '1';
        toggle.style.animation = 'clairPulse 1s ease-in-out 3';
        setTimeout(() => { toggle.style.animation = ''; }, 3000);
      }
    }, 10000);
    sessionStorage.setItem('clair_seen', 'true');
  }

  const observer = new MutationObserver(() => {
    if (panel.classList.contains('open')) {
      sessionStorage.setItem('clair_interacted', 'true');
    }
  });
  observer.observe(panel, { attributes: true, attributeFilter: ['class'] });

  console.log('Clair v2 loaded — Nemotron 3 Ultra (120B) with accuracy guardrails');
  if (!CONFIG.llm.enabled || !CONFIG.llm.apiKey) {
    console.warn('Clair: LLM disabled or no API key — using local KB fallback');
  }
})();