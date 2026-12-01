import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateFine } from './fine-calculator';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const dueDate = dto.dueDate ?? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        dueDate,
      },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Borrow request ${id} was not found`);
    }

    const dueDate = dto.dueDate ?? request.dueDate;
    const returnDate = dto.returnDate ?? (dto.status === BorrowStatus.RETURNED ? new Date() : null);
    let fineAmount = dto.fineAmount ?? request.fineAmount;

    if (dto.status === BorrowStatus.RETURNED && returnDate) {
      fineAmount = calculateFine(dueDate, returnDate, 1);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        fineAmount,
        ...(returnDate ? { returnDate } : {}),
      },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }
}
