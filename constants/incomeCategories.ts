export const incomeCategories = [
    'Palkka',
    'Tuet',
    'Sijoitukset',
    'Lahjat',
    'Muu',
] as const;

export type IncomeCategory = typeof incomeCategories[number];