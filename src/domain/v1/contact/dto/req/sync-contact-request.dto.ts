import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, Matches } from 'class-validator';

export const MAX_CONTACTS = 10000;

export class SyncContactRequestDto {
  @ApiProperty({
    description: '연락처 번호 해시 목록 (정규화 번호의 SHA-256 소문자 hex)',
    type: [String],
  })
  @IsArray()
  @ArrayMaxSize(MAX_CONTACTS)
  @Matches(/^[a-f0-9]{64}$/, {
    each: true,
    message: '잘못된 연락처 해시입니다.',
  })
  readonly telHashes: string[];
}
