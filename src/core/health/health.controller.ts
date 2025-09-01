import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  HttpHealthIndicator,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthPublic } from '../../shared/decorator/auth.decorator';

@ApiTags('Health - 서버 상태 체크')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly http: HttpHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
  ) {}

  @ApiOperation({
    summary: '서버 상태 체크',
  })
  @AuthPublic()
  @Get()
  @HealthCheck()
  async check() {
    return this.health.check([
      // () => this.http.pingCheck('server', 'http://localhost:5500'),
      // () => this.memory.checkHeap('memory-heap', 150 * 1024 * 1024),
      // () => this.memory.checkRSS('memory-rss', 150 * 1024 * 1024),
    ]);
  }
}
