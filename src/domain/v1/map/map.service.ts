import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

type NaverGeocodeItem = {
  roadAddress?: string;
  jibunAddress?: string;
  x?: string;
  y?: string;
};

type NaverGeocodeResponse = {
  addresses?: NaverGeocodeItem[];
};

@Injectable()
export class MapService {
  async resolveGeocode(query: string): Promise<GeocodeResponseDto> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new NotFoundException('검색어를 입력해주세요.');
    }

    const keyId = process.env.NAVER_MAP_GEOCODE_KEY_ID;
    const key = process.env.NAVER_MAP_GEOCODE_KEY;

    if (!keyId || !key) {
      throw new InternalServerErrorException(
        'NAVER_MAP_GEOCODE_KEY_ID 또는 NAVER_MAP_GEOCODE_KEY가 설정되지 않았습니다.',
      );
    }

    const url = new URL('https://maps.apigw.ntruss.com/map-geocode/v2/geocode');
    url.searchParams.set('query', normalizedQuery);

    const response = await fetch(url, {
      headers: {
        'X-NCP-APIGW-API-KEY-ID': keyId,
        'X-NCP-APIGW-API-KEY': key,
      },
    });

    if (!response.ok) {
      throw new BadGatewayException('네이버 지오코드 API 호출에 실패했습니다.');
    }

    const data = (await response.json()) as NaverGeocodeResponse;
    const first =
      data.addresses?.find(
        (item) => Boolean(item.x?.length) && Boolean(item.y?.length),
      ) ?? data.addresses?.[0];

    if (first == null || first.x == null || first.y == null) {
      throw new NotFoundException('검색 결과를 찾을 수 없습니다.');
    }

    return {
      query: normalizedQuery,
      address: first.roadAddress || first.jibunAddress || normalizedQuery,
      latitude: Number(first.y),
      longitude: Number(first.x),
    };
  }

  async geocode(query: string) {
    const result = await this.resolveGeocode(query);
    return new ResponseDto(result);
  }
}
