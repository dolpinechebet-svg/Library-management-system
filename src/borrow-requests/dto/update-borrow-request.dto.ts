import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsDate, IsNumber, Min } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  returnDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  fineAmount?: number;
}
