import { ApiProperty } from '@nestjs/swagger';
import { Inquiry } from '../../entities/inquiry.entity';

export class InquiryResponseDto {
  @ApiProperty() id: number;
  @ApiProperty() content: string;
  @ApiProperty({ type: [String] }) imageUrls: string[];
  @ApiProperty({ enum: ['WAITING', 'DONE'] }) status: 'WAITING' | 'DONE';
  @ApiProperty({ nullable: true }) replyContent: string | null;
  @ApiProperty({ nullable: true }) repliedAt: Date | null;
  @ApiProperty() createdAt: Date;

  static from(entity: Inquiry): InquiryResponseDto {
    return {
      id: entity.id,
      content: entity.content,
      imageUrls: entity.imageUrls ?? [],
      status: entity.repliedAt ? 'DONE' : 'WAITING',
      replyContent: entity.replyContent,
      repliedAt: entity.repliedAt,
      createdAt: entity.createdAt,
    };
  }
}
