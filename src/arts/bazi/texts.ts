// Interpretation texts for the in-app reading. Traditional meanings in plain English.
import type { Element, Stem, TenGod } from '../../core/ganzhi/index.ts'

export const DAY_MASTER: Record<Stem, { image: string; nature: string; strengths: string; cautions: string }> = {
  甲: { image: 'a tall tree', nature: 'Upright and principled, always reaching to grow. You like to lead from the front and you keep your word.', strengths: 'A clear sense of direction, honesty, drive and a protective streak for the people around you.', cautions: 'Can be stubborn or slow to bend. A tree needs pruning to grow well, so take advice and accept change.' },
  乙: { image: 'flowers, vines and grass', nature: 'Adaptable and graceful, and harder to break than you look. You find a way around obstacles, not through them.', strengths: 'Tact, charm, a wide circle of contacts and the patience to grow in poor soil.', cautions: 'Can lean too much on others or bend to keep the peace; decide what you will not give up.' },
  丙: { image: 'the sun', nature: 'Warm, open and generous. You light up a room and like to be seen and to help.', strengths: 'Enthusiasm, optimism, leading by example and a big heart.', cautions: 'Can burn out, promise too much or lose interest once the spotlight moves on; pace yourself.' },
  丁: { image: 'a candle or lamp', nature: 'Thoughtful, perceptive and caring. You give focused warmth to the few who matter.', strengths: 'Insight, attention to detail, inner fire and a gift for guiding and teaching.', cautions: 'Your mood can flicker with your surroundings; guard your energy and do not worry in silence.' },
  戊: { image: 'a mountain', nature: 'Solid, dependable and calm. People rely on you, and you keep your ground under pressure.', strengths: 'Reliability, loyalty, patience and the ability to hold a team together.', cautions: 'Can be set in your views or slow to act; standing still for too long turns into being stuck.' },
  己: { image: 'fertile field soil', nature: 'Nurturing, practical and resourceful. You make things grow and help others succeed.', strengths: 'Care, planning, versatility and good judgement of what people need.', cautions: 'Can take on too much or worry; set limits so your soil is not exhausted.' },
  庚: { image: 'raw metal, a sword or an axe', nature: 'Direct, decisive and courageous. You value loyalty, justice and getting things done.', strengths: 'Determination, honesty, toughness and the ability to cut through problems.', cautions: 'Can be blunt or harsh; like a blade, you are at your best when refined by challenge.' },
  辛: { image: 'jewellery and fine metal', nature: 'Refined, sensitive and self-respecting. You have high standards and a good eye for quality.', strengths: 'Precision, elegance, a persuasive manner and a confidence that shows more as you mature.', cautions: 'Sensitive to criticism and to rough treatment; avoid perfectionism and pride.' },
  壬: { image: 'the ocean or a great river', nature: 'Clever, free-spirited and far-seeing. You think big, adapt fast and like to keep moving.', strengths: 'A quick mind, resourcefulness, ease with people and a head for strategy.', cautions: 'Can be restless or scattered; clear goals give the water a channel.' },
  癸: { image: 'rain, dew or mist', nature: 'Intuitive, gentle and imaginative. You sense what others miss and influence people without fuss.', strengths: 'Insight, empathy, imagination and the kind of patience that wears down stone.', cautions: 'Can be secretive or easily discouraged; trust your instincts and speak up.' },
}

export const ELEMENT_LIFE: Record<Element, { colours: string; direction: string; numbers: string; season: string; work: string; organs: string; habits: string }> = {
  Wood: { colours: 'green and teal', direction: 'East', numbers: '3 and 8', season: 'spring', work: 'education, publishing, writing, design, fashion and textiles, plants and wellness, social work', organs: 'liver, gallbladder, eyes, tendons and nerves', habits: 'time in parks and with plants, stretching, learning something new' },
  Fire: { colours: 'red, orange, pink and purple', direction: 'South', numbers: '2 and 7', season: 'summer', work: 'media, marketing, technology and electronics, energy, food and restaurants, beauty, entertainment', organs: 'heart, small intestine, blood circulation and eyes', habits: 'sunlight, cardio exercise, social events, bright lighting' },
  Earth: { colours: 'yellow, beige and brown', direction: 'Centre, North-east and South-west', numbers: '5 and 0', season: 'the turn of each season', work: 'property and construction, agriculture, HR, consulting, insurance, storage and administration', organs: 'stomach, spleen, digestion and muscles', habits: 'regular meals, routines, gardening, pottery and grounding walks' },
  Metal: { colours: 'white, silver, gold and grey', direction: 'West and North-west', numbers: '4 and 9', season: 'autumn', work: 'finance and banking, law, engineering, machinery and cars, jewellery, IT hardware, management', organs: 'lungs, large intestine, skin and breathing', habits: 'decluttering, breathing exercises, structure and clear rules' },
  Water: { colours: 'black, navy and blue', direction: 'North', numbers: '1 and 6', season: 'winter', work: 'trading, logistics and travel, communication, sales and marketing, research, drinks and water-related trades', organs: 'kidneys, bladder, ears, bones and hormones', habits: 'swimming, rest and good sleep, reflection, travel' },
}

export const PATTERN_TEXT: Record<TenGod, string> = {
  比肩: 'A Prosperity pattern: self-made and independent. You do best running your own show or as a trusted specialist. Wealth or Influence in the chart gives your strength a direction.',
  劫财: 'A Sword pattern: fierce, competitive and brave. You work well under pressure and in roles with authority or discipline, but keep money away from impulsive moves.',
  食神: 'An Eating God pattern: talented, easy-going and expressive. Creative work, food, teaching and anything you enjoy suit you, and what you make tends to turn into income.',
  伤官: 'A Hurting Officer pattern: brilliant, outspoken and original. You do well at new ideas, performing and working on your own, but mind your words with bosses and rules.',
  偏财: 'An Indirect Wealth pattern: generous, sociable and good at spotting opportunities. Business, sales and investment suit you; money comes and goes in bigger waves.',
  正财: 'A Direct Wealth pattern: practical, hard-working and careful with money. Steady careers and step-by-step wealth building suit you best.',
  七杀: 'A Seven Killings pattern: bold, decisive and drawn to challenge. You rise through pressure and competition, and can lead in tough fields once that force is kept under control.',
  正官: 'A Direct Officer pattern: responsible, principled and respected. Structured careers, management and public roles suit you; reputation is your capital.',
  偏印: 'An Indirect Resource pattern: unconventional, intuitive and deep-thinking. Specialist knowledge, research, healing arts and metaphysics suit you.',
  正印: 'A Direct Resource pattern: learned, kind and protected by mentors. Education, credentials, advisory and caring roles suit you, and support tends to arrive when needed.',
}

export const TEN_GOD_THEME: Record<TenGod, { short: string; natal: string; period: string }> = {
  比肩: { short: 'peers and self-reliance', natal: 'A strong sense of self, loyal friends and peers, and a wish to do things your own way.', period: 'Teamwork, partners and friends come forward, along with more competition for the same resources. Good for independence, less so for sharing money.' },
  劫财: { short: 'competition and bold moves', natal: 'Competitive, persuasive and willing to take risks, sometimes with money.', period: 'Rivalry and quick decisions. Watch spending, lending and joint ventures; good for pushing hard toward a goal.' },
  食神: { short: 'creativity and enjoyment', natal: 'Talent, good taste, a relaxed outlook and the ability to turn skills into income.', period: 'Creative work, learning by doing, food, fun and health all pick up. Good for starting work you enjoy.' },
  伤官: { short: 'expression and change', natal: 'Clever, expressive and rebellious, with original ideas and little patience for rules.', period: 'Ideas, performance and breaking out of old structures. Mind conflicts with bosses, rules or contracts.' },
  偏财: { short: 'opportunity and windfall', natal: 'Generous and opportunistic, good with people and deals; money flows in waves.', period: 'Business chances, side income, travel and social life. Good for deals; do not stretch yourself too thin.' },
  正财: { short: 'steady income and duty', natal: 'Hard-working and practical with money; values security and commitment.', period: 'Stable earnings, careful saving and responsibility. For men, often relationship and marriage themes.' },
  七杀: { short: 'pressure and power', natal: 'Brave, ambitious and drawn to challenge; can feel pressure from others or from within.', period: 'Big tests, competition and chances to take charge. Good for bold moves if prepared; mind health and stress. For women, often romance themes.' },
  正官: { short: 'status and structure', natal: 'Responsible, orderly and respected; values rules, reputation and fairness.', period: 'Promotion, recognition, rules and commitments. For women, often relationship and marriage themes.' },
  偏印: { short: 'insight and specialist knowledge', natal: 'Intuitive, unconventional and independent in thinking; drawn to niche or spiritual subjects.', period: 'Study, research, spiritual interests and solitude. Good for specialist skills; can feel isolated.' },
  正印: { short: 'support and learning', natal: 'Kind, studious and protected; mentors, family or institutions support you.', period: 'Help from mentors, study, credentials, property and rest. Good for learning; avoid becoming passive.' },
}

export const VERDICT_TEXT = {
  favourable: 'brings the elements your chart needs, so effort tends to pay off and doors open more easily.',
  mixed: 'brings a mix of helpful and unhelpful energies, so results depend on timing and choices.',
  challenging: 'adds to what your chart already has too much of, or clashes with it. Move carefully, look after your health and money, and use it to build skills instead of taking big risks.',
} as const
