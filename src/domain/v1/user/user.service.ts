import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { TelUtils } from '../../../shared/utils/tel.utils';
import { CertCodeService } from '../auth/cert-code.service';
import { AuthCertCodeEnum } from '../auth/enum/auth-cert-code.enum';
import { QuestionService } from '../question/question.service';
import { User } from './entities/user.entity';
import {
  QueryUserAdminRequestDto,
  UpdateNotificationRequestDto,
  UpdateRegionRequestDto,
  UpdateTelRequestDto,
  UpdateUserAdminRequestDto,
} from './dto/req/update-user-request.dto';
import {
  UserAdminResponseDto,
  UserMeResponseDto,
} from './dto/res/user-me-response.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly certCodeService: CertCodeService,
    private readonly questionService: QuestionService,
  ) {}

  async findMe(userId: number) {
    return new ResponseDto(
      await UserMeResponseDto.from(await this.getUser(userId)),
    );
  }

  async updateTel(userId: number, requestDto: UpdateTelRequestDto) {
    const user = await this.getUser(userId);
    const telHash = TelUtils.hash(requestDto.tel);

    const taken = await this.userRepository.existsBy({
      telHash,
      id: Not(userId),
    });
    if (taken) {
      throw new ConflictException('이미 다른 계정에서 쓰는 번호예요.');
    }

    await this.certCodeService.verify(
      requestDto.tel,
      AuthCertCodeEnum.CHANGE_TEL,
      requestDto.code,
    );

    user.tel = await CipherUtils.encryptWithAES256CTR(requestDto.tel);
    user.telHash = telHash;
    await this.userRepository.save(user);
    return new ResponseDto(await UserMeResponseDto.from(user));
  }

  async updateRegion(userId: number, requestDto: UpdateRegionRequestDto) {
    const user = await this.getUser(userId);
    user.regionEnabled = requestDto.enabled;
    if (requestDto.enabled) {
      user.regionAddress = requestDto.address ?? user.regionAddress;
      user.latitude = requestDto.latitude ?? user.latitude;
      user.longitude = requestDto.longitude ?? user.longitude;
      user.radiusKm = requestDto.radiusKm ?? user.radiusKm;
    }
    await this.userRepository.save(user);
    return new ResponseDto(await UserMeResponseDto.from(user));
  }

  async updateNotification(
    userId: number,
    requestDto: UpdateNotificationRequestDto,
  ) {
    const user = await this.getUser(userId);
    user.pushService = requestDto.service ?? user.pushService;
    user.pushNewQuestion = requestDto.newQuestion ?? user.pushNewQuestion;
    user.pushNewAnswer = requestDto.newAnswer ?? user.pushNewAnswer;
    await this.userRepository.save(user);
    return new ResponseDto(await UserMeResponseDto.from(user));
  }

  async dataSummary(userId: number) {
    return new ResponseDto(await this.questionService.countUserData(userId));
  }

  async deleteData(userId: number) {
    await this.questionService.deleteUserData(userId);
    return new ResponseDto(await this.questionService.countUserData(userId));
  }

  async adminFindAll(queries: QueryUserAdminRequestDto) {
    const [users, totalCount] = await this.userRepository.findAndCount({
      order: { createdAt: 'DESC' },
      ...queries.getPagingProps(),
    });
    return new ResponseDto(
      await Promise.all(users.map((u) => UserAdminResponseDto.from(u))),
      queries.getMeta(totalCount),
    );
  }

  async adminUpdate(id: number, requestDto: UpdateUserAdminRequestDto) {
    const user = await this.getUser(id);
    user.isActive = requestDto.isActive;
    await this.userRepository.save(user);
    return new ResponseDto(await UserAdminResponseDto.from(user));
  }

  private async getUser(id: number) {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('회원 정보를 찾을 수 없어요.');
    return user;
  }
}
