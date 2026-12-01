import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ResponseDto } from '../../../shared/dto/response.dto';
import { User } from '../user/entities/user.entity';
import { Contact } from './entities/contact.entity';
import { ContactBlock } from './entities/contact-block.entity';
import { SyncContactRequestDto } from './dto/req/sync-contact-request.dto';
import { CreateBlockRequestDto } from './dto/req/create-block-request.dto';
import {
  ContactBlockResponseDto,
  ContactSummaryResponseDto,
} from './dto/res/contact-response.dto';
import { NetworkService } from './network.service';

const INSERT_CHUNK = 1000;

@Injectable()
export class ContactService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(ContactBlock)
    private readonly blockRepository: Repository<ContactBlock>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly networkService: NetworkService,
  ) {}

  /** 내 연락처 해시 목록을 통째로 바꾼다. */
  async sync(userId: number, requestDto: SyncContactRequestDto) {
    const user = await this.userRepository.findOneByOrFail({ id: userId });
    const hashes = [...new Set(requestDto.telHashes)].filter(
      (h) => h !== user.telHash,
    );

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(Contact, { userId });
      for (let i = 0; i < hashes.length; i += INSERT_CHUNK) {
        await manager.insert(
          Contact,
          hashes
            .slice(i, i + INSERT_CHUNK)
            .map((telHash) => ({ userId, telHash })),
        );
      }
      await manager.update(
        User,
        { id: userId },
        { contactsSyncedAt: new Date() },
      );
    });

    return new ResponseDto(await this.buildSummary(userId));
  }

  async summary(userId: number) {
    return new ResponseDto(await this.buildSummary(userId));
  }

  private async buildSummary(
    userId: number,
  ): Promise<ContactSummaryResponseDto> {
    const [user, contactCount, members] = await Promise.all([
      this.userRepository.findOneByOrFail({ id: userId }),
      this.contactRepository.countBy({ userId }),
      this.networkService.findMembers(userId, 2),
    ]);
    return {
      syncedAt: user.contactsSyncedAt,
      contactCount,
      firstDegreeCount: members.filter((m) => m.degree === 1).length,
      secondDegreeCount: members.filter((m) => m.degree === 2).length,
    };
  }

  async findBlocks(userId: number) {
    const entities = await this.blockRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return new ResponseDto(
      entities.map((e) => ContactBlockResponseDto.from(e)),
    );
  }

  async createBlock(userId: number, requestDto: CreateBlockRequestDto) {
    const exists = await this.blockRepository.existsBy({
      userId,
      telHash: requestDto.telHash,
    });
    if (exists) {
      throw new ConflictException('이미 차단한 연락처예요.');
    }
    const entity = await this.blockRepository.save(
      this.blockRepository.create({ userId, ...requestDto }),
    );
    return new ResponseDto(ContactBlockResponseDto.from(entity));
  }

  async removeBlock(userId: number, id: number) {
    const result = await this.blockRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('차단 정보를 찾을 수 없어요.');
    }
    return new ResponseDto();
  }
}
