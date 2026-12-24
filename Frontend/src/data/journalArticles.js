import catDecor from '../assets/images/cat-decor.jpg'
import catLiving from '../assets/images/cat-living.jpg'
import editorialBanner from '../assets/images/editorial-banner.jpg'
import heroImage from '../assets/images/hero.jpg'
import inspirationBedroom from '../assets/images/inspiration-bedroom.jpg'
import inspirationDining from '../assets/images/inspiration-dining.jpg'
import inspirationLiving from '../assets/images/inspiration-living.jpg'
import shopHero from '../assets/images/shop-hero.jpg'

export const JOURNAL_CATEGORIES = [
  'All Stories',
  'Interior Design',
  'Furniture Guides',
  'Styling & Decor',
  'Living Spaces',
  'Design Inspiration',
]

export const POPULAR_TOPICS = [
  { label: 'Living Room Styling', category: 'Interior Design' },
  { label: 'Bedroom Design', category: 'Living Spaces' },
  { label: 'Natural Materials', category: 'Design Inspiration' },
  { label: 'Minimalist Interiors', category: 'Design Inspiration' },
  { label: 'Furniture Selection', category: 'Furniture Guides' },
  { label: 'Lighting & Decor', category: 'Styling & Decor' },
]

export const JOURNAL_ARTICLES = [
  {
    id: 'timeless-living-room',
    slug: 'creating-a-timeless-living-room',
    title: 'Creating a Timeless Living Room: A Guide to Thoughtful Design',
    category: 'Interior Design',
    isFeatured: true,
    excerpt:
      'Discover how thoughtful furniture choices, balanced proportions, natural textures and warm tones can transform your living room into a timeless space.',
    coverImage: heroImage,
    coverAlt: 'Sunlit minimalist living room with a curved beige sofa and walnut coffee table',
    publishedAt: 'November 18, 2026',
    readingTime: '6 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'arlo-lounge-sofa',
      'nordic-oak-coffee-table',
      'haven-accent-chair',
      'milo-lounge-chair',
    ],
    content: {
      intro: [
        'A truly timeless living room rarely relies on dramatic statements or fleeting seasonal palettes. Instead, it earns its warmth through quiet decisions: how morning sunlight falls across upholstered linen, how easily people can gather around a low timber table, and how calm the room feels at the end of a long day.',
        'Whether you are furnishing an empty residence or refining an existing space, anchoring every choice in clarity and restraint will ensure your living room feels relevant for years to come.',
      ],
      sections: [
        {
          heading: '1. Begin With a Clear Vision',
          paragraphs: [
            'Before choosing a single piece, notice how the room is actually used. Is it primarily a quiet retreat for reading and conversation, a lively space for hosting friends, or a shared hub for family evenings? Function sets the rhythm for scale, seating layout, and circulation.',
          ],
          bullets: [
            'Sketch a simple walkway plan allowing at least 75–90 cm between major furniture edges.',
            'Identify your natural focal point — a sunlit window, architectural wall, or conversation table.',
            'Prioritize two or three core anchor pieces before layering smaller accents.',
          ],
        },
        {
          heading: '2. Choose Furniture With Purpose',
          paragraphs: [
            'Proportional honesty separates an enduring room from a crowded one. Low-profile sofas with recessed bases visually open the floor plane, while an oak or walnut coffee table positioned within comfortable reach invites effortless daily use.',
          ],
          image: catLiving,
          imageAlt: 'Balanced living room layout with modular beige linen sofa and solid walnut coffee table',
          imageCaption: 'Generous negative space allows natural textures and timber silhouettes to breathe.',
        },
        {
          heading: '3. Balance Textures and Materials',
          paragraphs: [
            'When a palette leans warm and minimal, texture carries the visual depth. Pairing tactile bouclé upholstery with matte oiled walnut, woven wool rugs, and smooth travertine or ceramic accents creates quiet contrast without adding visual noise.',
          ],
        },
        {
          heading: '4. Work With a Warm, Balanced Palette',
          paragraphs: [
            'Warm creams, soft beiges, walnut browns, and subtle charcoal anchors form an understated backdrop that adapts gracefully to seasonal light. Keep large upholstery and wall planes calm so wood grain and natural fibers take center stage.',
          ],
        },
        {
          heading: '5. Leave Room to Breathe',
          paragraphs: [
            'Negative space is just as important as the furniture itself. Resist filling every corner immediately; living spaces evolve naturally with books, ceramics, and memories gathered over time.',
          ],
        },
        {
          heading: 'Final Thoughts',
          paragraphs: [
            'A timeless living room is never rushed. By investing attention in proportion, natural materials, and everyday comfort, you create a space that feels unmistakably like home today — and effortlessly welcoming a decade from now.',
          ],
        },
      ],
    },
  },
  {
    id: 'choose-perfect-sofa',
    slug: 'how-to-choose-the-perfect-sofa',
    title: 'How to Choose the Perfect Sofa for Your Space',
    category: 'Furniture Guides',
    isFeatured: false,
    excerpt:
      'From seat depth and silhouette to upholstery weaves, learn what truly defines a comfortable, well-proportioned sofa.',
    coverImage: catLiving,
    coverAlt: 'Minimalist warm beige sofa styled on a woven rug',
    publishedAt: 'November 06, 2026',
    readingTime: '5 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'arlo-lounge-sofa',
      'haven-accent-chair',
      'nordic-oak-coffee-table',
    ],
    content: {
      intro: [
        'As the centerpiece of most living rooms, a sofa shapes both the visual poise of the architecture and how comfortably you unwind each evening. Looking beyond initial appearance ensures a choice that continues to serve your lifestyle gracefully.',
      ],
      sections: [
        {
          heading: 'Measure Beyond the Footprint',
          paragraphs: [
            'Always measure doorways, stair turns, and elevator openings alongside the room itself. Inside the room, use painter’s tape on the floor to visualize the sofa width and depth relative to rugs and side tables.',
          ],
          bullets: [
            'Allow 40–45 cm between the front edge of the sofa and your coffee table.',
            'Standard lounge depths of 90–100 cm support relaxed curling up without swallowing smaller rooms.',
            'A lower backrest preserves sightlines in open-plan apartments.',
          ],
        },
        {
          heading: 'Select Upholstery for Real Living',
          paragraphs: [
            'Tactile bouclé brings warmth and softness, while tightly woven linen blends offer crisp breathability in warm climates. Choose neutral mid-tones such as oatmeal or sand beige for flexibility alongside evolving cushions and artwork.',
          ],
        },
        {
          heading: 'Consider Frame & Silhouette',
          paragraphs: [
            'Recessed timber plinths lend grounded calm, while slim visible legs create a lighter Scandinavian feel. Pair a structured sofa with one curved lounge chair to introduce gentle visual dialogue.',
          ],
        },
      ],
    },
  },
  {
    id: 'beauty-of-natural-wood',
    slug: 'the-beauty-of-natural-wood-in-modern-interiors',
    title: 'The Beauty of Natural Wood in Modern Interiors',
    category: 'Design Inspiration',
    isFeatured: false,
    excerpt:
      'Why walnut and white oak remain timeless anchors in calm, contemporary homes shaped around warmth and authenticity.',
    coverImage: editorialBanner,
    coverAlt: 'Warm walnut architectural paneling and natural wood interior detailing',
    publishedAt: 'October 25, 2026',
    readingTime: '4 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'forma-dining-table',
      'elara-sideboard',
      'kova-nightstand',
    ],
    content: {
      intro: [
        'No synthetic surface quite mirrors the subtle variation of natural wood grain. Whether expressed in deep espresso-toned walnut or sun-washed European oak, timber brings immediate grounding to clean contemporary architecture.',
      ],
      sections: [
        {
          heading: 'Warmth Against Minimal Architecture',
          paragraphs: [
            'Modern plaster walls and stone floors can feel cool without organic counterpoint. Solid timber dining tables, fluted sideboards, and wooden bed platforms soften acoustics and visually warm expansive rooms.',
          ],
        },
        {
          heading: 'Mixing Wood Tones Effortlessly',
          paragraphs: [
            'Rooms feel more curated when timber finishes complement rather than identically match. Pair a pale oak floor with a richer walnut coffee table or sideboard to establish depth and calm contrast.',
          ],
          bullets: [
            'Keep undertones aligned (warm with warm, cool with cool).',
            'Repeat each wood tone at least twice in the room for cohesion.',
            'Favor matte oil finishes that showcase natural grain texture.',
          ],
        },
        {
          heading: 'Aging With Grace',
          paragraphs: [
            'Unlike coated trends that wear flatly, natural timber develops a quiet patina over years of shared meals and sunlit afternoons. Gentle dusting and occasional conditioning preserve its character effortlessly.',
          ],
        },
      ],
    },
  },
  {
    id: 'small-bedroom-big-style',
    slug: 'small-bedroom-big-style-smart-furniture-ideas',
    title: 'Small Bedroom, Big Style: Smart Furniture Ideas',
    category: 'Living Spaces',
    isFeatured: false,
    excerpt:
      'Calm proportions, streamlined bedsides, and soft layered linens turn compact bedrooms into restorative sanctuaries.',
    coverImage: inspirationBedroom,
    coverAlt: 'Minimalist bedroom featuring slatted walnut headboard and soft beige linen',
    publishedAt: 'October 14, 2026',
    readingTime: '5 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'solace-king-bed',
      'kova-nightstand',
      'haven-bedside-table',
      'camden-wardrobe',
    ],
    content: {
      intro: [
        'A smaller bedroom often invites an even greater sense of intimacy and stillness. When every piece earns its footprint, compact rooms feel deliberate, open, and deeply restful.',
      ],
      sections: [
        {
          heading: 'Keep the Bed Profile Grounded',
          paragraphs: [
            'A sleek platform bed without bulky footboards frees valuable circulation space around the mattress while making low ceilings feel noticeably taller.',
          ],
        },
        {
          heading: 'Choose Vertical Storage Quietly',
          paragraphs: [
            'Tall, flush-fronted wardrobes painted in soft cream or warm beige blend smoothly into wall planes, concealing everyday essentials without visually shrinking the room.',
          ],
          bullets: [
            'Opt for compact nightstands with one drawer plus an open shelf.',
            'Use mirrors opposite windows to amplify natural daylight.',
            'Stick to monochrome warm neutrals across bedding and curtains.',
          ],
        },
      ],
    },
  },
  {
    id: 'guide-minimalist-home',
    slug: 'a-guide-to-creating-a-minimalist-home',
    title: 'A Guide to Creating a Minimalist Home',
    category: 'Design Inspiration',
    isFeatured: false,
    excerpt:
      'Minimalism is not about empty rooms — it is about curating warmth, stillness, and pieces that genuinely support how you live.',
    coverImage: inspirationLiving,
    coverAlt: 'Plaster archway looking into a calm minimalist living room',
    publishedAt: 'September 30, 2026',
    readingTime: '5 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'siena-travertine-console',
      'nordic-oak-coffee-table',
      'siena-wall-mirror',
    ],
    content: {
      intro: [
        'At its best, minimalist design feels profoundly welcoming. Rather than stripping away personality, warm minimalism removes visual noise so light, material texture, and treasured objects can breathe.',
      ],
      sections: [
        {
          heading: 'Edit Before Adding',
          paragraphs: [
            'Begin by noticing which pieces you naturally gravitate toward and which merely fill corners. Giving a single sculptural console or armchair room to stand on its own creates far more impact than clustering accessories.',
          ],
        },
        {
          heading: 'Let Material Carry Interest',
          paragraphs: [
            'Honed travertine, unbleached linen, woven wool, and matte timber hold subtle irregularities that reward a closer look — keeping calm interiors rich and tactile rather than sterile.',
          ],
        },
      ],
    },
  },
  {
    id: 'dining-spaces-gather',
    slug: 'dining-spaces-that-bring-people-together',
    title: 'Dining Spaces That Bring People Together',
    category: 'Living Spaces',
    isFeatured: false,
    excerpt:
      'Designing a dining area balanced for both quiet weekday mornings and unhurried evenings shared around the table.',
    coverImage: inspirationDining,
    coverAlt: 'Sunlit minimalist dining room with warm wood round dining table',
    publishedAt: 'September 18, 2026',
    readingTime: '4 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'forma-dining-table',
      'vera-dining-chair',
      'luna-dining-chair',
      'elara-sideboard',
    ],
    content: {
      intro: [
        'The dining table holds a unique role in any home: part morning coffee anchor, part evening gathering place. Selecting seating and storage that prioritize ease turns even a simple weeknight dinner into a ritual.',
      ],
      sections: [
        {
          heading: 'Comfort Keeps People Lingering',
          paragraphs: [
            'Sculpted bentwood dining chairs with softly upholstered seat cushions support relaxed posture over long conversations without feeling visually heavy around a solid wood table.',
          ],
        },
        {
          heading: 'Quiet Storage Close at Hand',
          paragraphs: [
            'A slim walnut sideboard keeps tableware, linens, and candles tucked cleanly away while doubling as a warm serving surface when hosting.',
          ],
          bullets: [
            'Leave 90 cm clearance behind dining chairs for easy movement.',
            'Pair a sculptural ceramic vessel or branch with uncluttered table space.',
            'Layer warm evening lighting at eye level and above.',
          ],
        },
      ],
    },
  },
  {
    id: 'right-lighting-every-room',
    slug: 'choosing-the-right-lighting-for-every-room',
    title: 'Choosing the Right Lighting for Every Room',
    category: 'Styling & Decor',
    isFeatured: false,
    excerpt:
      'How layered ambient, task, and sculptural floor lighting transform the mood and warmth of neutral interiors after dusk.',
    coverImage: catDecor,
    coverAlt: 'Curated beige and cream ceramic objects styled in soft natural light',
    publishedAt: 'September 04, 2026',
    readingTime: '5 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: ['aura-floor-lamp', 'luna-table-lamp', 'siena-wall-mirror'],
    content: {
      intro: [
        'Even the most thoughtfully furnished room loses its warmth under harsh overhead lighting. Layering soft, directional lamps at varying heights reshapes shadows and invites calm after sunset.',
      ],
      sections: [
        {
          heading: 'Layer Three Quiet Sources',
          paragraphs: [
            'Combine soft ambient bounce, focused reading lamps beside lounge chairs, and intimate bedside glow from linen-shaded table lamps to match changing moments through the day.',
          ],
          bullets: [
            'Use warm-white bulbs (2700K) to flatter natural wood and cream textiles.',
            'Place matte floor lamps beside corners to soften room edges.',
            'Reflect evening glow softly with a clean architectural wall mirror.',
          ],
        },
      ],
    },
  },
  {
    id: 'style-with-neutral-tones',
    slug: 'how-to-style-your-home-with-neutral-tones',
    title: 'How to Style Your Home with Neutral Tones',
    category: 'Styling & Decor',
    isFeatured: false,
    excerpt:
      'Practical tips for layering cream, soft beige, walnut brown, and charcoal so neutral spaces feel rich, warm, and deeply personal.',
    coverImage: shopHero,
    coverAlt: 'Layered neutral living space with cream armchairs, oak table, and cognac sofa',
    publishedAt: 'August 21, 2026',
    readingTime: '6 min read',
    author: 'AUREVA Editorial',
    relatedProductIds: [
      'arlo-lounge-sofa',
      'terra-console-table',
      'atlas-office-desk',
      'oslo-bookshelf',
    ],
    content: {
      intro: [
        'Neutral palettes are endlessly forgiving — yet without tonal variation and texture, they can sometimes feel flat. Blending light warm creams with deeper walnut and subtle charcoal grounding creates effortless dimension.',
      ],
      sections: [
        {
          heading: 'Follow a Gentle Light-to-Dark Rhythm',
          paragraphs: [
            'Let warm cream and soft beige hold the majority of walls, rugs, and seating. Introduce mid-tone natural wood across tables and shelving, then punctuate sparingly with deep walnut or charcoal lighting accents.',
          ],
        },
        {
          heading: 'Layer Tactile Contrasts',
          paragraphs: [
            'Offset smooth plaster and stone surfaces with boucle, woven jute, ribbed timber, and soft linen-bound books. Touch adds quiet richness long after color fades into the background.',
          ],
        },
      ],
    },
  },
]

export function getFeaturedArticle() {
  return JOURNAL_ARTICLES.find((article) => article.isFeatured) || JOURNAL_ARTICLES[0]
}

export function getArticleBySlug(slug) {
  return JOURNAL_ARTICLES.find((article) => article.slug === slug) || null
}

export function getRelatedArticles(currentSlug, category, count = 3) {
  const others = JOURNAL_ARTICLES.filter((a) => a.slug !== currentSlug)
  const sameCategory = others.filter((a) => a.category === category)
  const rest = others.filter((a) => a.category !== category)
  return [...sameCategory, ...rest].slice(0, count)
}
