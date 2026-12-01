import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { randomInt } from 'crypto';
import { CipherUtils } from '../../../shared/utils/cipher.utils';
import { SolapiUtils } from '../../../shared/utils/solapi.utils';
import { AuthCertCode } from './entities/auth-cert-code.entity';
import { AuthCertCodeEnum } from './enum/auth-cert-code.enum';

const EXPIRE_MINUTES = 3;
const MAX_FAIL = 5;
/** 같은 번호로 다시 보내기까지 기다리는 시간 (초) */
const RESEND_INTERVAL_SECONDS = 30;

/**
 * SMS 인증번호 발송·확인.
 * TEST_TEL 로 지정된 번호는 문자를 보내지 않고 TEST_CODE(기본 000000)로만 통과한다. (스토어 심사용)
 */
@Injectable()
export class CertCodeService {
  constructor(
    @InjectRepository(AuthCertCode)
    private readonly certRepository: Repository<AuthCertCode>,
  ) {}

  async send(tel: string, type: AuthCertCodeEnum) {
    const encryptedTel = await CipherUtils.encryptWithAES256CTR(tel);
    const expireAt = new Date(Date.now() + EXPIRE_MINUTES * 60 * 1000);

    if (isTestTel(tel)) {
      return { expireAt };
    }

    const latest = await this.certRepository.findOne({
      where: { tel: encryptedTel, type },
      order: { createdAt: 'DESC' },
    });
    if (
      latest &&
      Date.now() - latest.createdAt.getTime() < RESEND_INTERVAL_SECONDS * 1000
    ) {
      throw new HttpException(
        '잠시 후 다시 시도해주세요.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');

    await this.certRepository.delete({ tel: encryptedTel, type });
    await this.certRepository.save(
      this.certRepository.create({
        tel: encryptedTel,
        type,
        code: await CipherUtils.encryptWithAES256CTR(code),
        expireAt,
      }),
    );

    await SolapiUtils.sendSMS({
      to: tel,
      text: `[지니 HI] 인증번호 ${code}를 입력해주세요.`,
    });

    return { expireAt };
  }

  /** 맞으면 인증 정보를 지우고, 틀리면 예외를 던진다. */
  async verify(
    tel: string,
    type: AuthCertCodeEnum,
    code: string,
    manager: EntityManager = this.certRepository.manager,
  ) {
    if (isTestTel(tel)) {
      if (code !== (process.env.TEST_CODE ?? '000000')) {
        throw new BadRequestException('인증번호가 일치하지 않아요.');
      }
      return;
    }

    const encryptedTel = await CipherUtils.encryptWithAES256CTR(tel);
    const cert = await manager.findOne(AuthCertCode, {
      where: { tel: encryptedTel, type },
      order: { createdAt: 'DESC' },
    });

    if (!cert) {
      throw new BadRequestException('인증번호를 먼저 받아주세요.');
    }
    if (cert.expireAt.getTime() < Date.now()) {
      await manager.delete(AuthCertCode, { id: cert.id });
      throw new BadRequestException('인증 시간이 지났어요. 다시 받아주세요.');
    }
    if (cert.failCount >= MAX_FAIL) {
      await manager.delete(AuthCertCode, { id: cert.id });
      throw new BadRequestException(
        '여러 번 틀렸어요. 인증번호를 다시 받아주세요.',
      );
    }

    const decrypted = await CipherUtils.decryptWithAES256CTR(cert.code);
    if (decrypted !== code) {
      await manager.increment(AuthCertCode, { id: cert.id }, 'failCount', 1);
      throw new BadRequestException('인증번호가 일치하지 않아요.');
    }

    await manager.delete(AuthCertCode, { id: cert.id });
  }
}

function isTestTel(tel: string) {
  return !!process.env.TEST_TEL && tel === process.env.TEST_TEL;
}
