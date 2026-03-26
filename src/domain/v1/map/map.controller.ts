import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MapService } from './map.service';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';
import { GeocodeResponseDto } from './dto/res/geocode-response.dto';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';

@ApiTags('Map - 지도')
@Controller('map')
export class MapController {
  constructor(private readonly mapService: MapService) {}

  @ApiOperation({
    summary: '[NONE] 주소 지오코드',
    description: '텍스트 주소를 좌표로 변환한다.',
  })
  @CustomApiOkResponse(GeocodeResponseDto)
  @AuthPublic()
  @Get('geocode')
  geocode(@Query('query') query: string) {
    return this.mapService.geocode(query);
  }
}
