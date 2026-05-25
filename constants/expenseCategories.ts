export const expenseTypes = [
    'Pakollinen',
    'Ei pakollinen',
] as const;

export type ExpenseType = typeof expenseTypes[number];

export const expenseCategories: Record<ExpenseType, string[]> = {
    Pakollinen: [
        'Asuminen',
        'Ruoka',
        'Vakuutus',
        'Muut pakolliset',
    ],

    'Ei pakollinen': [
        'Viihde',
        'Ravintola',
        'Ostokset',
        'Muut ei pakolliset',
    ],
};