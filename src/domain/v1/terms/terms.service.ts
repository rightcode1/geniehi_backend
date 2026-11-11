import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { plainToInstance } from 'class-transformer';

import { Terms } from './entities/terms.entity';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

@Injectable()
export class TermsService {
  constructor(
    @InjectRepository(Terms)
    private readonly termsRepository: Repository<Terms>,
  ) {}

  async get() {
    const list = await this.termsRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    const entity = list[0];

    if (!entity) {
      return new ResponseDto(
        plainToInstance(TermsResponseDto, { id: 0, content: '' }, {
          excludeExtraneousValues: true,
        }),
      );
    }

    return new ResponseDto(
      plainToInstance(TermsResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  /**
   * 이용약관을 브라우저에서 볼 수 있는 HTML 페이지로 만든다.
   * 스토어 심사 등 외부에 제출하는 이용약관 URL 용도이다.
   */
  async getPageHtml() {
    const list = await this.termsRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    const content = list[0]?.content?.trim() || '등록된 이용약관이 없습니다.';

    return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>직할시 이용약관</title>
<style>
  body { margin: 0; background: #fff; color: #222;
    font-family: -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
  h1 { font-size: 22px; margin: 0 0 24px; }
  .content { font-size: 15px; line-height: 1.75; white-space: pre-wrap; word-break: keep-all; overflow-wrap: anywhere; }
</style>
</head>
<body>
<main>
  <h1>직할시 이용약관</h1>
  <div class="content">${escapeHtml(content)}</div>
</main>
</body>
</html>`;
  }

  async update(dto: UpdateTermsRequestDto) {
    const list = await this.termsRepository.find({
      order: { id: 'DESC' },
      take: 1,
    });
    let entity = list[0];

    if (!entity) {
      entity = this.termsRepository.create({ content: dto.content });
      const saved = await this.termsRepository.save(entity);
      return new ResponseDto(
        plainToInstance(TermsResponseDto, saved, {
          excludeExtraneousValues: true,
        }),
      );
    }

    entity.content = dto.content;
    await this.termsRepository.save(entity);

    return new ResponseDto(
      plainToInstance(TermsResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
