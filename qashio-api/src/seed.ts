import { DataSource } from 'typeorm';
import { Category } from './categories/category.entity';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
} from './transactions/transaction.entity';
import { Budget, BudgetPeriod } from './budgets/budget.entity';

const dataSource = new DataSource({
  type: 'postgres',
  url:
    process.env.DATABASE_URL ||
    'postgresql://postgres:password@localhost:5432/qashio_points',
  entities: [Category, Transaction, Budget],
  synchronize: true,
});

const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Salary',
  'Freelance',
];

const COUNTERPARTIES = [
  'Amazon',
  'Carrefour',
  'Uber',
  'Netflix',
  'DEWA',
  'Deliveroo',
  'Apple Store',
  'Noon',
  'Etisalat',
  'ADCB',
];

const NARRATIONS = [
  'Monthly grocery shopping',
  'Taxi ride to office',
  'Online subscription renewal',
  'Electricity and water bill',
  'Team lunch at restaurant',
  'Pharmacy purchase',
  'Monthly salary deposit',
  'Freelance project payment',
  'New headphones purchase',
  'Mobile phone top-up',
  'Weekend dining out',
  'Fuel refill',
];

function randomDate(daysBack: number): Date {
  const now = new Date();
  const past = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
  return new Date(
    past.getTime() + Math.random() * (now.getTime() - past.getTime()),
  );
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

async function seed() {
  await dataSource.initialize();
  console.log('Database connected');

  const categoryRepo = dataSource.getRepository(Category);
  const transactionRepo = dataSource.getRepository(Transaction);
  const budgetRepo = dataSource.getRepository(Budget);

  // Check if data already exists
  const existingCount = await transactionRepo.count();
  if (existingCount > 0) {
    console.log(
      `Database already has ${existingCount} transactions, skipping seed`,
    );
    await dataSource.destroy();
    return;
  }

  // Seed categories
  const categories: Category[] = [];
  for (const name of CATEGORIES) {
    const existing = await categoryRepo.findOne({ where: { name } });
    if (existing) {
      categories.push(existing);
    } else {
      const cat = categoryRepo.create({ name });
      categories.push(await categoryRepo.save(cat));
    }
  }
  console.log(`Seeded ${categories.length} categories`);

  // Seed transactions
  const transactions: Transaction[] = [];

  // Income transactions (salary + freelance)
  const salaryCategory = categories.find((c) => c.name === 'Salary')!;
  const freelanceCategory = categories.find((c) => c.name === 'Freelance')!;

  for (let i = 0; i < 3; i++) {
    transactions.push(
      transactionRepo.create({
        amount: randomAmount(8000, 15000),
        type: TransactionType.INCOME,
        date: randomDate(90),
        status: TransactionStatus.COMPLETED,
        reference: `SAL-2026-${String(i + 1).padStart(3, '0')}`,
        counterparty: 'ADCB',
        narration: 'Monthly salary deposit',
        categoryId: salaryCategory.id,
      }),
    );
  }

  for (let i = 0; i < 2; i++) {
    transactions.push(
      transactionRepo.create({
        amount: randomAmount(2000, 5000),
        type: TransactionType.INCOME,
        date: randomDate(60),
        status: TransactionStatus.COMPLETED,
        reference: `FRL-2026-${String(i + 1).padStart(3, '0')}`,
        counterparty: randomItem(['Upwork', 'Fiverr', 'Direct Client']),
        narration: 'Freelance project payment',
        categoryId: freelanceCategory.id,
      }),
    );
  }

  // Expense transactions
  const expenseCategories = categories.filter(
    (c) => c.name !== 'Salary' && c.name !== 'Freelance',
  );

  for (let i = 0; i < 15; i++) {
    const category = randomItem(expenseCategories);
    const status = randomItem([
      TransactionStatus.COMPLETED,
      TransactionStatus.COMPLETED,
      TransactionStatus.COMPLETED,
      TransactionStatus.PENDING,
      TransactionStatus.FAILED,
    ]);

    transactions.push(
      transactionRepo.create({
        amount: randomAmount(20, 2500),
        type: TransactionType.EXPENSE,
        date: randomDate(90),
        status,
        reference: `TXN-${String(i + 1).padStart(4, '0')}`,
        counterparty: randomItem(COUNTERPARTIES),
        narration: randomItem(NARRATIONS),
        categoryId: category.id,
      }),
    );
  }

  await transactionRepo.save(transactions);
  console.log(`Seeded ${transactions.length} transactions`);

  // Seed budgets
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const budgets = [
    budgetRepo.create({
      limitAmount: 3000,
      period: BudgetPeriod.MONTHLY,
      startDate: startOfMonth,
      categoryId: expenseCategories.find((c) => c.name === 'Food & Dining')!.id,
    }),
    budgetRepo.create({
      limitAmount: 1500,
      period: BudgetPeriod.MONTHLY,
      startDate: startOfMonth,
      categoryId: expenseCategories.find((c) => c.name === 'Shopping')!.id,
    }),
    budgetRepo.create({
      limitAmount: 1000,
      period: BudgetPeriod.MONTHLY,
      startDate: startOfMonth,
      categoryId: expenseCategories.find((c) => c.name === 'Entertainment')!.id,
    }),
    budgetRepo.create({
      limitAmount: 15000,
      period: BudgetPeriod.YEARLY,
      startDate: startOfYear,
      categoryId: expenseCategories.find((c) => c.name === 'Transportation')!
        .id,
    }),
  ];

  await budgetRepo.save(budgets);
  console.log(`Seeded ${budgets.length} budgets`);

  await dataSource.destroy();
  console.log('Seed complete');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
