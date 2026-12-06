// Art direction follows archetype themes, not a modulo palette.
export const ZINE_FAMILIES = {
  "spotlight": [
    4,
    11,
    12,
    19,
    25,
    34,
    37,
    60,
    64,
    85,
    95
  ],
  "combat": [
    2,
    8,
    23,
    36,
    42,
    47,
    49,
    76,
    83
  ],
  "ghost": [
    3,
    13,
    17,
    28,
    29,
    30,
    38,
    46,
    62,
    63,
    66,
    67,
    70,
    96,
    97
  ],
  "archive": [
    1,
    6,
    9,
    21,
    24,
    40,
    51,
    52,
    74,
    82,
    86,
    100
  ],
  "heart": [
    5,
    7,
    14,
    27,
    39,
    43,
    45,
    48,
    55,
    59,
    61,
    65,
    68,
    69,
    75,
    77,
    80,
    98
  ],
  "glitch": [
    10,
    16,
    20,
    22,
    41,
    44,
    57,
    72,
    79,
    81,
    84,
    87,
    89,
    90,
    91,
    92,
    94,
    99
  ],
  "mirror": [
    15,
    18,
    26,
    31,
    32,
    33,
    35,
    50,
    53,
    54,
    56,
    58,
    71,
    73,
    78,
    88,
    93
  ]
} as const;
export type ZineFamily = keyof typeof ZINE_FAMILIES;
export function zineFamily(id: number): ZineFamily {
  for (const key of Object.keys(ZINE_FAMILIES) as ZineFamily[]) {
    if ((ZINE_FAMILIES[key] as readonly number[]).includes(id)) return key;
  }
  return 'ghost';
}
