import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';

type KakaoAddress = {
  address_name?: string;
};

type KakaoRoadAddress = {
  address_name?: string;
};

type KakaoGeocodeItem = {
  address?: KakaoAddress;
  road_address?: KakaoRoadAddress;
  x?: string;
  y?: string;
};

type KakaoGeocodeResponse = {
  documents?: KakaoGeocodeItem[];
};

@Injectable()
export class MapService {
  async resolveGeocode(query: string): Promise<GeocodeResponseDto> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new NotFoundException('검색어를 입력해주세요.');
    }

    const key = process.env.KAKAO_REST_API_KEY;

    if (!key) {
      throw new InternalServerErrorException(
        'KAKAO_REST_API_KEY가 설정되지 않았습니다.',
      );
    }

    const url = new URL('https://dapi.kakao.com/v2/local/search/address.json');
    url.searchParams.set('query', normalizedQuery);

    const response = await fetch(url, {
      headers: {
        Authorization: `KakaoAK ${key}`,
      },
    });

    if (!response.ok) {
      throw new BadGatewayException('카카오 지오코드 API 호출에 실패했습니다.');
    }

    const data = (await response.json()) as KakaoGeocodeResponse;
    const first =
      data.documents?.find(
        (item) => Boolean(item.x?.length) && Boolean(item.y?.length),
      ) ?? data.documents?.[0];

    if (first == null || first.x == null || first.y == null) {
      throw new NotFoundException('검색 결과를 찾을 수 없습니다.');
    }

    return {
      query: normalizedQuery,
      address:
        first.road_address?.address_name ||
        first.address?.address_name ||
        normalizedQuery,
      latitude: Number(first.y),
      longitude: Number(first.x),
    };
  }

  async geocode(query: string) {
    const result = await this.resolveGeocode(query);
    return new ResponseDto(result);
  }
}
