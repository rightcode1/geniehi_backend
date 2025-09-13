import { PartialType } from '@nestjs/swagger';
import { CreateDiscountRequestDto } from './create-discount-request.dto';

export class UpdateDiscountRequestDto extends PartialType(
  CreateDiscountRequestDto,
) {}
