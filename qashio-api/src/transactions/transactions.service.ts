import {
  Injectable,
  Inject,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  SelectQueryBuilder,
  FindOptionsWhere,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
} from 'typeorm';
import { ClientKafka } from '@nestjs/microservices';
import { Transaction, TransactionType } from './transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';

@Injectable()
export class TransactionsService implements OnModuleInit {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @Inject('KAFKA_SERVICE')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionRepo.create(dto);
    const saved = await this.transactionRepo.save(transaction);
    const result = await this.findOne(saved.id);
    this.kafkaClient.emit('transaction.created', {
      key: result.id,
      value: result,
    });
    return result;
  }

  async findAll(query: QueryTransactionDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortBy = query.sortBy ?? 'date';
    const sortOrder = query.sortOrder ?? 'DESC';
    const {
      category,
      type,
      status,
      startDate,
      endDate,
      search,
      reference,
      minAmount,
      maxAmount,
    } = query;

    const qb: SelectQueryBuilder<Transaction> = this.transactionRepo
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.category', 'category');

    if (category) {
      qb.andWhere('category.id = :category', { category });
    }

    if (type) {
      qb.andWhere('transaction.type = :type', { type });
    }

    if (startDate) {
      qb.andWhere('transaction.date >= :startDate', { startDate });
    }

    if (endDate) {
      qb.andWhere('transaction.date <= :endDate', { endDate });
    }

    if (status) {
      qb.andWhere('transaction.status = :status', { status });
    }

    if (reference) {
      qb.andWhere('transaction.reference ILIKE :reference', {
        reference: `%${reference}%`,
      });
    }

    if (minAmount !== undefined) {
      qb.andWhere('transaction.amount >= :minAmount', { minAmount });
    }

    if (maxAmount !== undefined) {
      qb.andWhere('transaction.amount <= :maxAmount', { maxAmount });
    }

    if (search) {
      qb.andWhere(
        '(transaction.reference ILIKE :search OR transaction.counterparty ILIKE :search OR transaction.narration ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const allowedSortFields = [
      'date',
      'amount',
      'createdAt',
      'updatedAt',
      'status',
      'type',
      'reference',
      'counterparty',
    ];
    const safeSort = allowedSortFields.includes(sortBy) ? sortBy : 'date';
    qb.orderBy(`transaction.${safeSort}`, sortOrder);

    const total = await qb.getCount();
    const data = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepo.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!transaction) {
      throw new NotFoundException(`Transaction with id "${id}" not found`);
    }
    return transaction;
  }

  async update(id: string, dto: UpdateTransactionDto): Promise<Transaction> {
    const transaction = await this.findOne(id);
    Object.assign(transaction, dto);
    await this.transactionRepo.save(transaction);
    const result = await this.findOne(id);
    this.kafkaClient.emit('transaction.updated', {
      key: result.id,
      value: result,
    });
    return result;
  }

  async remove(id: string): Promise<void> {
    const transaction = await this.findOne(id);
    await this.transactionRepo.remove(transaction);
  }

  async getSummary(startDate?: string, endDate?: string) {
    const where: FindOptionsWhere<Transaction> = {};

    if (startDate && endDate) {
      where.date = Between(new Date(startDate), new Date(endDate));
    } else if (startDate) {
      where.date = MoreThanOrEqual(new Date(startDate));
    } else if (endDate) {
      where.date = LessThanOrEqual(new Date(endDate));
    }

    const transactions = await this.transactionRepo.find({ where });

    const totalIncome = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
    };
  }
}
