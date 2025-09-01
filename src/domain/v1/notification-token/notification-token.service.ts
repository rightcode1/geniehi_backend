import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNotificationTokenRequestDto } from './dto/req/create-notification-token-request.dto';
import { UpdateNotificationTokenRequestDto } from './dto/req/update-notification-token-request.dto';
import { CustomJwtPayload } from '../../../shared/interface/jwt-payload.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { NotificationToken } from './entities/notification-token.entity';
import { Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { NotificationTokenResponseDto } from './dto/res/notification-token-response.dto';

@Injectable()
export class NotificationTokenService {
  constructor(
    @InjectRepository(NotificationToken)
    private readonly notificationTokenRepository: Repository<NotificationToken>,
  ) {}

  async create(
    requestDto: CreateNotificationTokenRequestDto,
    user?: CustomJwtPayload,
  ) {
    /* 데이터베이스에 기존 존재하는 토큰이 있는지 확인한다. 만일, 존재할 경우 등록하지 않는다. 그러나, 요청 유저 고유키가 존재할 경우 기존 존재하는 엔티티의 유저 고유키를 업데이트한다. */
    const tokenEntity = await this.notificationTokenRepository.findOneBy({
      token: requestDto.token,
    });

    if (tokenEntity) {
      if (user?.sub) {
        console.log(
          `===> 토큰이 존재하며, 유저 고유키가 존재합니다. 해당 토큰의 유저 고유키를 업데이트합니다. userId=${user.sub}, token=${requestDto.token}`,
        );
        await tokenEntity.updateUserId(user.sub);
      } else {
        console.log('===> 토큰이 존재합니다. 등록하지 않습니다.');
      }

      return new ResponseDto(
        plainToInstance(NotificationTokenResponseDto, tokenEntity, {
          excludeExtraneousValues: true,
        }),
      );
    }
    console.log('===> 토큰이 존재하지 않습니다. 등록합니다.');

    const entity = await this.notificationTokenRepository.save(
      requestDto.toEntity(user?.sub),
    );

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async findAll(user: CustomJwtPayload) {
    const userId = user.sub;

    const entities = await this.notificationTokenRepository.findBy({ userId });

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entities, {
        excludeExtraneousValues: true,
      }),
    );
  }

  async remove(token: string) {
    const entity = await this.notificationTokenRepository.findOneBy({ token });

    if (!entity) {
      throw new NotFoundException(
        `해당하는 알림 토큰이 존재하지 않습니다. token=${token}`,
      );
    }

    await entity.remove();

    return new ResponseDto(
      plainToInstance(NotificationTokenResponseDto, entity, {
        excludeExtraneousValues: true,
      }),
    );
  }
}
