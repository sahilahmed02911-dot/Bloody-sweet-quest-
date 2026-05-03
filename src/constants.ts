
export interface GeneratorConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  promptTemplate: string;
  examplePrompt: string;
  inputLabels: string[];
}

export const GENERATORS: GeneratorConfig[] = [
  {
    id: 'backstory',
    name: 'Character Backstory',
    description: 'Create a detailed history for your RPG avatar.',
    icon: 'User',
    promptTemplate: 'Create a detailed backstory for a {1} character in a {2} setting. They {3}. Include their motivations, fears, and a significant past event.',
    examplePrompt: 'A rogue character; fantasy; grew up in the slums and was betrayed by a mentor',
    inputLabels: ['Character Class/Type', 'Setting (e.g. Fantasy, Sci-Fi)', 'Key Plot Points (Mentor, Slums, etc.)']
  },
  {
    id: 'quest',
    name: 'In-Game Quest Designer',
    description: 'Brainstorm adventure hooks and objective lists.',
    icon: 'Sword',
    promptTemplate: 'Design a side quest for a player in a {1} game. The player is {2} and needs to {3}. The quest should involve {4}. Give me a few possible objectives and rewards.',
    examplePrompt: 'Sci-fi exploration; on a desert planet; find a rare mineral; local wildlife and rivals',
    inputLabels: ['Game Genre', 'Player Situation', 'Goal', 'Challenges/Antagonists']
  },
  {
    id: 'lore',
    name: 'Lore Expander',
    description: 'Dig deeper into a game universe specifically.',
    icon: 'BookOpen',
    promptTemplate: 'Explain the {1} of {2}, focusing on {3}. What are the main {4}?',
    examplePrompt: 'Political structure; Elven kingdoms in Elder Scrolls; the period before the Oblivion Crisis; alliances and rivalries',
    inputLabels: ['Topic (Politics, History, etc.)', 'Entity/Faction/World', 'Specific Time/Context', 'Focus (Alliances, Rivalries, Secrets)']
  },
  {
    id: 'strategy',
    name: 'Strategy Advisor',
    description: 'Figure out a game plan for tough bosses.',
    icon: 'Target',
    promptTemplate: "I'm playing {1} and struggling with the {2}. My character/build is {3}. What are the patterns I should watch out for, and what are some effective strategies to defeat them?",
    examplePrompt: 'Dark Souls 3; Pontiff Sulyvahn; strength-based greatsword build',
    inputLabels: ['Game Name', 'Enemy/Boss/Obstacle', 'Your Build/Loadout']
  },
  {
    id: 'dialogue',
    name: 'Dialogue Writer',
    description: 'Craft conversations that fit personality types.',
    icon: 'MessageSquare',
    promptTemplate: 'Write a dialogue between {1} and {2} who just {3}. The topic is {4}. Make character A sound {5} and character B sound {6}.',
    examplePrompt: 'A space captain; naive recruit; joined the crew; the harsh reality of their mission; weary but firm; eager but clueless',
    inputLabels: ['Character A Description', 'Character B Description', 'Context/Action', 'Conversation Topic', 'Tone for A', 'Tone for B']
  },
  {
    id: 'world',
    name: 'World-Building Assistant',
    description: 'Flesh out geography, culture, and magic.',
    icon: 'Globe',
    promptTemplate: 'Help me brainstorm unique features for {1} that is {2}. What kind of {3} might adapt to such an environment? What are some potential challenges for {4}?',
    examplePrompt: 'a continent; constantly shrouded in magical fog; flora and fauna; explorers',
    inputLabels: ['Location/Scale', 'Condition (Magic, Climate)', 'Systems (Life, Tech, Magic)', 'Target Audience (Explorers, Settlers)']
  },
  {
    id: 'mechanic',
    name: 'Game Mechanic Innovator',
    description: 'Suggest new twists for gameplay systems.',
    icon: 'Cpu',
    promptTemplate: 'Suggest three innovative gameplay mechanics for a {1} game that aren\'t commonly seen. Focus on how these mechanics could interact with the {2} to create unique challenges.',
    examplePrompt: 'stealth; environment and enemy AI',
    inputLabels: ['Game Genre', 'Interacting Systems (AI, Gravity, etc.)']
  },
  {
    id: 'problem',
    name: 'Creative Problem Solver',
    description: 'Get past creative blocks or stuck puzzles.',
    icon: 'Lightbulb',
    promptTemplate: 'I need to find a creative way to {1} in a {2} game without {3}. My character has {4}. What are some unconventional approaches I could take?',
    examplePrompt: 'bypass a heavily guarded checkpoint; post-apocalyptic survival; direct combat; basic crafting skills and limited resources',
    inputLabels: ['Goal/Obstacle', 'Setting/Context', 'Restriction (e.g. no killing)', 'Available Resources/Skills']
  }
];
