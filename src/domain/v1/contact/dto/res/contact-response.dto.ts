import { ApiProperty } from '@nestjs/swagger';
import { ContactBlock } from '../../entities/contact-block.entity';

export class ContactSummaryResponseDto {
  @ApiProperty({ nullable: true }) syncedAt: Date | null;
  @ApiProperty() contactCount: number;
  @ApiProperty() firstDegreeCount: number;
  @ApiProperty() secondDegreeCount: number;
}

export class ContactBlockResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() name: string;
  @ApiProperty() maskedTel: string;
  @ApiProperty() createdAt: Date;

  static from(entity: ContactBlock): ContactBlockResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      maskedTel: entity.maskedTel,
      createdAt: entity.createdAt,
    };
  }
}
