/**
 * 앱 심사(App Store / Play)용 업체회원 데모 계정을 만들거나 갱신한다.
 *
 * - 아이디는 REVIEW_ 접두어로 시작하며, SNS 연동 없이 아이디·비밀번호로 로그인한다.
 * - 단체 코드를 등록해 구독 결제 없이 사업자 기능을 쓸 수 있게 하고,
 *   활성화된 데모 업체와 손님 불러오기용 쿠폰을 준비한다.
 * - 여러 번 실행해도 된다. (비밀번호는 매번 갱신, 업체·쿠폰은 없을 때만 생성)
 *
 * 실행 (서버, 프로젝트 루트에서 npm run build 후):
 *   NODE_ENV=prod node dist/scripts/create-review-account.js <아이디> <비밀번호> [단체코드]
 *   예) NODE_ENV=prod node dist/scripts/create-review-account.js business 'Review2026!' ff321
 *       → 로그인 아이디: REVIEW_business
 */
import { NestFactory } from '@nestjs/core';
import { DataSource, IsNull } from 'typeorm';
import { AppModule } from '../app.module';
import { User } from '../domain/v1/user/entities/user.entity';
import { Company } from '../domain/v1/company/entities/company.entity';
import { Coupon } from '../domain/v1/coupon/entities/coupon.entity';
import { OrganizationService } from '../domain/v1/organization/organization.service';
import { RoleEnum } from '../shared/enum/role.enum';
import { SnsTypeEnum } from '../shared/enum/sns-type.enum';
import { UserGenderEnum } from '../domain/v1/user/enum/user-gender.enum';
import { BcryptUtils } from '../shared/utils/bcrypt.utils';
import { CipherUtils } from '../shared/utils/cipher.utils';
import { REVIEW_ACCOUNT_PREFIX } from '../domain/v1/auth/review-account.constant';

const DEMO_COMPANY = {
  name: '직할시 데모 매장',
  category: '맛집/카페',
  description: '앱 심사용 데모 업체입니다.',
  address: '서울 중구 세종대로 110',
  addressDetail: '1층',
  ownerName: '앱심사',
  latitude: 37.5663,
  longitude: 126.9779,
  tel: '0200000000',
};

/** 손님 불러오기 시연용 쿠폰 (반경 km) */
const DEMO_COUPON_KMS = [1, 3, 5];

async function main() {
  const [suffix, password, organizationCode = 'ff321'] = process.argv.slice(2);
  if (!suffix || !password || password.length < 8) {
    console.error(
      '사용법: node dist/scripts/create-review-account.js <아이디> <비밀번호(8자 이상)> [단체코드]',
    );
    process.exit(1);
  }
  const username = suffix.startsWith(REVIEW_ACCOUNT_PREFIX)
    ? suffix
    : `${REVIEW_ACCOUNT_PREFIX}${suffix}`;

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const dataSource = app.get(DataSource);
    const organizationService = app.get(OrganizationService);

    await dataSource.transaction(async (manager) => {
      // 1) 유저
      let user = await manager.findOneBy(User, { username });
      if (!user) {
        user = await manager.save(
          new User({
            username,
            password: await BcryptUtils.encrypt(password),
            role: RoleEnum.BUSINESS,
            provider: SnsTypeEnum.KAKAO,
            tel: await CipherUtils.encryptWithAES256CTR('01000000000'),
            name: '앱심사',
            gender: UserGenderEnum.M,
          }),
        );
        console.log(`유저 생성: ${username} (id=${user.id})`);
      } else {
        await manager.update(User, user.id, {
          password: await BcryptUtils.encrypt(password),
          role: RoleEnum.BUSINESS,
          isActive: true,
          isBlacked: false,
        });
        console.log(`유저 갱신: ${username} (id=${user.id})`);
      }

      // 2) 단체 코드 등록 (구독 없이 사업자 기능 이용)
      const organization = await organizationService.assignOrganization(
        manager,
        user,
        organizationCode,
      );
      console.log(`단체 등록: ${organization.name} (${organizationCode})`);

      // 3) 업체
      let company = await manager.findOneBy(Company, { userId: user.id });
      if (!company) {
        company = await manager.save(
          Object.assign(new Company(), {
            ...DEMO_COMPANY,
            userId: user.id,
            active: true,
          }),
        );
        console.log(`업체 생성: ${company.name} (id=${company.id})`);
      } else if (!company.active) {
        await manager.update(Company, company.id, { active: true });
        console.log(`업체 활성화: ${company.name} (id=${company.id})`);
      }

      // 4) 쿠폰 (사용 가능한 쿠폰이 없을 때만)
      const usable = await manager.count(Coupon, {
        where: {
          companyId: company.id,
          usedAt: IsNull(),
          refundedAt: IsNull(),
        },
      });
      if (usable === 0) {
        const startAt = new Date();
        const endAt = new Date(startAt);
        endAt.setFullYear(endAt.getFullYear() + 1);
        await manager.save(
          DEMO_COUPON_KMS.map((km) =>
            Object.assign(new Coupon(), {
              companyId: company.id,
              name: `앱 심사용 ${km}km 쿠폰`,
              type: `${km}km`,
              distanceKm: km,
              isNationwide: false,
              startAt,
              endAt,
            }),
          ),
        );
        console.log(`쿠폰 ${DEMO_COUPON_KMS.length}장 발급`);
      }
    });

    console.log(`\n완료 — 로그인 아이디: ${username}`);
  } finally {
    await app.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
