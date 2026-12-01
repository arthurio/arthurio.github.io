/** Hand-authored ASCII art catalogue. Swap or add entries here; no code changes needed. */

export const ASCII_CATEGORIES = ['company', 'software', 'devops', 'security'] as const;

export type AsciiCategory = (typeof ASCII_CATEGORIES)[number];

export interface AsciiArt {
  readonly name: string;
  readonly category: AsciiCategory;
  readonly lines: readonly string[];
}

/** Maximum width, in columns, of any art line. */
export const ASCII_MAX_WIDTH = 60;

export const ASCII_ART: readonly AsciiArt[] = [
  // --- company (simplified text art; the logos are trademarks) ---
  {
    name: 'modelcode',
    category: 'company',
    lines: [
      ' __  __           _      _  ____          _      ',
      '|  \\/  | ___   __| | ___| |/ ___|___   __| | ___ ',
      '| |\\/| |/ _ \\ / _` |/ _ \\ | |   / _ \\ / _` |/ _ \\',
      '| |  | | (_) | (_| |  __/ | |__| (_) | (_| |  __/',
      '|_|  |_|\\___/ \\__,_|\\___|_|\\____\\___/ \\__,_|\\___|',
      '                                        .ai       ',
    ],
  },
  {
    name: 'notivize',
    category: 'company',
    lines: [
      ' _   _       _   _       _ _',
      '| \\ | | ___ | |_(_)_   _(_) |_ ___ ___',
      '|  \\| |/ _ \\| __| \\ \\ / / | __/ _ \\_  /',
      '| |\\  | (_) | |_| |\\ V /| | ||  __// /',
      '|_| \\_|\\___/ \\__|_| \\_/ |_|\\__\\___/___|',
    ],
  },
  // --- software ---
  {
    name: 'terminal',
    category: 'software',
    lines: [
      '+----------------------------------+',
      '| o o o                            |',
      '+----------------------------------+',
      '| $ ascii list                     |',
      '| $ git commit -m "ship it"        |',
      '| $ _                              |',
      '+----------------------------------+',
    ],
  },
  {
    name: 'python',
    category: 'software',
    lines: [
      '     ____      ',
      '    / __ \\___  ',
      '   | |  | _ \\ ',
      '  _| |__| | | |',
      ' |_   ___/ | | ',
      '   |_|  \\___/  ',
      '  python       ',
    ],
  },
  {
    name: 'typescript',
    category: 'software',
    lines: [
      ' _____ ____  ',
      '|_   _/ ___| ',
      '  | | \\___ \\ ',
      '  | |  ___) |',
      '  |_| |____/ ',
      ' typescript   ',
    ],
  },
  {
    name: 'git',
    category: 'software',
    lines: [
      '  *   feature',
      '  |\\',
      '  | *  commit',
      '  | |',
      '  |/',
      '  *   main',
      '  |',
      '  *   init',
    ],
  },
  // --- devops ---
  {
    name: 'docker',
    category: 'devops',
    lines: [
      '            ##        .',
      '      ## ## ##       ==',
      '   ## ## ## ##      ===',
      '/"""""""""""""""""\\___/ ===',
      '{                      /  ===-',
      ' \\______ o          __/',
      '   \\    \\        __/',
      '    \\____\\______/',
    ],
  },
  {
    name: 'kubernetes',
    category: 'devops',
    lines: [
      '        /\\',
      '       /  \\',
      '      / () \\',
      '     /  ||  \\',
      '    / --  -- \\',
      '   /__________\\',
      '    kubernetes',
    ],
  },
  {
    name: 'pipeline',
    category: 'devops',
    lines: [
      '[ commit ]--->[ build ]--->[ test ]--->[ deploy ]',
      '                              |             |',
      '                              v             v',
      '                           [ fail ]     [ prod ]',
    ],
  },
  // --- security ---
  {
    name: 'lock',
    category: 'security',
    lines: [
      '     .--------.',
      '    / .------. \\',
      '   / /        \\ \\',
      '   | |        | |',
      '  _| |________| |_',
      '.\' |_|        |_| \'.',
      "'._____ ____ _____.'",
      '|     .\'____\'.     |',
      "'.__.'.'    '.'.__.'",
      '|   | |  []  | |   |',
      "'.__.'.'____.'.'__.'",
    ],
  },
  {
    name: 'shield',
    category: 'security',
    lines: [
      ' .------------.',
      ' |  \\      /  |',
      ' |   \\    /   |',
      ' |    \\  /    |',
      '  \\    \\/    /',
      '   \\        /',
      '    \\      /',
      "     '.__.'",
    ],
  },
  {
    name: 'skull',
    category: 'security',
    lines: [
      '    .-"""""-.',
      '   /         \\',
      '  |  O     O  |',
      '  |     ^     |',
      '   \\  \\___/  /',
      "    '-.|_|.-'",
      '   pwned? no.',
    ],
  },
];

export function findArt(name: string): AsciiArt | undefined {
  const key = name.toLowerCase();
  return ASCII_ART.find((a) => a.name === key);
}

export function isAsciiCategory(value: string): value is AsciiCategory {
  return (ASCII_CATEGORIES as readonly string[]).includes(value);
}

export function artByCategory(category: AsciiCategory): AsciiArt[] {
  return ASCII_ART.filter((a) => a.category === category);
}
