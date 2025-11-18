import { PartialType } from '@nestjs/swagger';
import { CreateInquiryRequestDto } from './create-inquiry-request.dto';

export class UpdateInquiryRequestDto extends PartialType(
  CreateInquiryRequestDto,
) {}
