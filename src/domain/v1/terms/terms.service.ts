import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { Terms, TERMS_TITLES, TermsTypeEnum } from './entities/terms.entity';
import { UpdateTermsRequestDto } from './dto/req/update-terms-request.dto';
import { TermsResponseDto } from './dto/res/terms-response.dto';

@Injectable()
export class TermsService {
  constructor(
    @InjectRepository(Terms)
    private readonly termsRepository: Repository<Terms>,
  ) {}

  async get(type: TermsTypeEnum) {
    return new ResponseDto(await this.build(type));
  }

  /** 약관을 브라우저(웹뷰)에서 볼 수 있는 HTML 로 만든다. */
  async getPageHtml(type: TermsTypeEnum) {
    const { title, content } = await this.build(type);
    const body = content.trim() || `등록된 ${title}이 없습니다.`;

    return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>지니 HI ${escapeHtml(title)}</title>
<style>
  body { margin: 0; background: #FBFAFE; color: #1E1A2B;
    font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
  h1 { font-size: 22px; margin: 0 0 24px; }
  .content { font-size: 15px; line-height: 1.75; white-space: pre-wrap; word-break: keep-all; overflow-wrap: anywhere; }
</style>
</head>
<body>
<main>
  <h1>${escapeHtml(title)}</h1>
  <div class="content">${escapeHtml(body)}</div>
</main>
</body>
</html>`;
  }

  async update(dto: UpdateTermsRequestDto) {
    await this.termsRepository.upsert(
      { type: dto.type, content: dto.content },
      { conflictPaths: ['type'] },
    );
    return new ResponseDto(await this.build(dto.type));
  }

  private async build(type: TermsTypeEnum): Promise<TermsResponseDto> {
    const entity = await this.termsRepository.findOneBy({ type });
    return { type, title: TERMS_TITLES[type], content: entity?.content ?? '' };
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
