import { PartialType } from '@nestjs/swagger';
import { CreateBannerRequestDto } from './create-banner-request.dto';

export class UpdateBannerRequestDto extends PartialType(
  CreateBannerRequestDto,
) {}
