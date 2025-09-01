import { Controller, Get } from '@nestjs/common';
import { VersionService } from './version.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';
import { VersionResponseDto } from './dto/res/version-response.dto';
import { CustomApiOkResponse } from '../../../shared/decorator/custom-api-ok-response.decorator';

@ApiTags('Version - 앱 버전')
@Controller('version')
export class VersionController {
  constructor(private readonly versionService: VersionService) {}

  // @Post()
  // create(@Body() createVersionDto: CreateVersionDto) {
  //   return this.versionService.create(createVersionDto);
  // }
  //
  // @Get()
  // findAll() {
  //   return this.versionService.findAll();
  // }

  @ApiOperation({ summary: '앱 버전 체크', description: '앱 버전을 체크한다.' })
  @CustomApiOkResponse(VersionResponseDto)
  @AuthPublic()
  @Get()
  findOne() {
    return this.versionService.findOne();
  }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateVersionDto: UpdateVersionDto) {
  //   return this.versionService.update(+id, updateVersionDto);
  // }
  //
  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.versionService.remove(+id);
  // }
}
