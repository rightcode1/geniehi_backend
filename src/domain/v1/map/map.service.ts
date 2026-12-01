import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
import { ResponseDto } from '../../../shared/dto/response.dto';
import {
  PlaceResponseDto,
  ReverseGeocodeResponseDto,
} from './dto/res/place-response.dto';

type KakaoKeywordItem = {
  place_name?: string;
  address_name?: string;
  road_address_name?: string;
  x?: string;
  y?: string;
};

type KakaoCoord2AddressItem = {
  address?: {
    region_1depth_name?: string;
    region_2depth_name?: string;
    region_3depth_name?: string;
  };
};

const SEARCH_LIMIT = 15;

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

  /** 주소·장소 검색. 주소 검색 결과를 먼저, 그다음 장소(키워드) 결과를 붙인다. */
  async search(query: string) {
    const q = query?.trim();
    if (!q) return new ResponseDto<PlaceResponseDto[]>([]);

    const [addressData, keywordData] = await Promise.all([
      this.kakaoGet<{ documents?: KakaoGeocodeItem[] }>(
        '/v2/local/search/address.json',
        { query: q, size: String(SEARCH_LIMIT) },
      ),
      this.kakaoGet<{ documents?: KakaoKeywordItem[] }>(
        '/v2/local/search/keyword.json',
        { query: q, size: String(SEARCH_LIMIT) },
      ),
    ]);

    const results: PlaceResponseDto[] = [];
    for (const item of addressData.documents ?? []) {
      if (!item.x || !item.y) continue;
      const address =
        item.address?.address_name || item.road_address?.address_name || q;
      results.push({
        name: address,
        address,
        latitude: Number(item.y),
        longitude: Number(item.x),
      });
    }
    for (const item of keywordData.documents ?? []) {
      if (!item.x || !item.y) continue;
      results.push({
        name: item.place_name || item.address_name || q,
        address: item.address_name || item.road_address_name || '',
        latitude: Number(item.y),
        longitude: Number(item.x),
      });
    }

    return new ResponseDto(results.slice(0, SEARCH_LIMIT));
  }

  /** 좌표 → '시도 시군구 동' */
  async reverseGeocode(latitude: number, longitude: number) {
    const data = await this.kakaoGet<{ documents?: KakaoCoord2AddressItem[] }>(
      '/v2/local/geo/coord2address.json',
      { x: String(longitude), y: String(latitude) },
    );
    const region = data.documents?.[0]?.address;
    if (!region) {
      throw new NotFoundException('주소를 찾을 수 없어요.');
    }
    const address = [
      region.region_1depth_name,
      region.region_2depth_name,
      region.region_3depth_name,
    ]
      .filter((v) => !!v)
      .join(' ');
    const response: ReverseGeocodeResponseDto = { address };
    return new ResponseDto(response);
  }

  private async kakaoGet<T>(path: string, params: Record<string, string>) {
    const key = process.env.KAKAO_REST_API_KEY;
    if (!key) {
      throw new InternalServerErrorException(
        'KAKAO_REST_API_KEY가 설정되지 않았습니다.',
      );
    }
    const url = new URL(`https://dapi.kakao.com${path}`);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    const response = await fetch(url, {
      headers: { Authorization: `KakaoAK ${key}` },
    });
    if (!response.ok) {
      throw new BadGatewayException('카카오 지도 API 호출에 실패했습니다.');
    }
    return (await response.json()) as T;
  }
}
