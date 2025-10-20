import { PartialType } from '@nestjs/swagger';
import { CreateInterestRequestDto } from './create-interest-request.dto';

export class UpdateInterestRequestDto extends PartialType(
  CreateInterestRequestDto,
) {}
