import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MapService } from './map.service';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import {
  PlaceResponseDto,
  ReverseGeocodeResponseDto,
} from './dto/res/place-response.dto';

class SearchMapRequestDto {
  @ApiProperty({ description: '주소 또는 장소 이름' })
  @IsString()
  @MaxLength(100)
  readonly query: string;
}

class ReverseGeocodeRequestDto {
  @ApiProperty()
  @Type(() => Number)
  @IsLatitude()
  readonly latitude: number;

  @ApiProperty()
  @Type(() => Number)
  @IsLongitude()
  readonly longitude: number;
}

@ApiTags('Map - 지도')
@Controller('map')
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @ApiOperation({ summary: '주소·장소 검색 (최대 15개)' })
  @CustomApiOkResponse(PlaceResponseDto, true)
  @Get('search')
  search(@Query() queries: SearchMapRequestDto) {
    return this.mapService.search(queries.query);
  }

  @ApiOperation({ summary: '좌표 → 행정 주소 (시도 시군구 동)' })
  @CustomApiOkResponse(ReverseGeocodeResponseDto)
  @Get('reverse-geocode')
  reverseGeocode(@Query() queries: ReverseGeocodeRequestDto) {
    return this.mapService.reverseGeocode(queries.latitude, queries.longitude);
  }
}
