import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ExampleService } from './example.service';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { S3Utils } from '../../../shared/utils/s3.utils';
import { ApiFile } from '../../../shared/decorator/api-file.decorator';
import { CustomApiFileRequest } from '../../../shared/decorator/custom-api-file-request.decorator';
import { AuthPublic } from '../../../shared/decorator/auth.decorator';

// import { multerConfig } from '../../../shared/utils/s3.utils';

@ApiTags('Example - 예제')
@Controller('example')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Post()
  create(@Body() createExampleDto: CreateExampleDto) {
    return this.exampleService.create(createExampleDto);
  }

  @Get()
  @AuthPublic()
  findAll() {
    return this.exampleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.exampleService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateExampleDto: UpdateExampleDto) {
    return this.exampleService.update(+id, updateExampleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exampleService.remove(+id);
  }

  @ApiOperation({
    summary: '[USER, ADMIN] 예제 사진 등록',
  })
  @CustomApiFileRequest({
    isArray: false,
  })
  @Post('file')
  @UseInterceptors(
    FilesInterceptor('image', 3, S3Utils.multerConfig('example/')),
  )
  async fileCreate(@UploadedFile() file: Express.MulterS3.File[]) {
    return 'test';
  }
}
