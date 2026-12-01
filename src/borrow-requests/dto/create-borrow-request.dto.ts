import { Type } from 'class-transformer';
import { IsInt, IsDate, IsOptional, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId!: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  dueDate?: Date;

  @IsOptional()
  @IsInt()
  @Min(1)
  readingListId?: number;
}
