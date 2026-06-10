import { NotificationTokenService } from './notification-token.service';

describe('NotificationTokenService', () => {
  const notificationTokenRepository = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };
  const regionSettingRepository = {
    find: jest.fn(),
    upsert: jest.fn(),
  };
  const interestQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(),
    execute: jest.fn(),
  };
  const interestRepository = {
    createQueryBuilder: jest.fn(() => interestQueryBuilder),
  };
  const notificationLogRepository = {};
  const discountRepository = {};
  const areaQueryBuilder = {
    orWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
  };
  const areaRepository = {
    createQueryBuilder: jest.fn(() => areaQueryBuilder),
  };
  const pointRepository = {};
  const firebaseAdminService = {};

  const createService = () =>
    new NotificationTokenService(
      notificationTokenRepository as any,
      regionSettingRepository as any,
      interestRepository as any,
      notificationLogRepository as any,
      discountRepository as any,
      areaRepository as any,
      pointRepository as any,
      firebaseAdminService as any,
    );

  beforeEach(() => {
    jest.clearAllMocks();
    areaQueryBuilder.orWhere.mockReturnThis();
    interestQueryBuilder.select.mockReturnThis();
    interestQueryBuilder.addSelect.mockReturnThis();
    interestQueryBuilder.update.mockReturnThis();
    interestQueryBuilder.set.mockReturnThis();
    interestQueryBuilder.where.mockReturnThis();
    interestQueryBuilder.andWhere.mockReturnThis();
    interestQueryBuilder.groupBy.mockReturnThis();
    interestQueryBuilder.orderBy.mockReturnThis();
    interestQueryBuilder.getRawMany.mockResolvedValue([]);
    interestQueryBuilder.execute.mockResolvedValue({});
  });

  it('splits comma separated regions and applies legacy region setting rows', async () => {
    const service = createService();

    notificationTokenRepository.findOneBy.mockResolvedValue({
      token: 'token-1',
      allEnabled: true,
      serviceEnabled: true,
    });
    interestQueryBuilder.getRawMany.mockResolvedValue([
      {
        region: '서울특별시 강남구 역삼동, 서울특별시 서초구 서초동',
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        region: '서울특별시 강남구 역삼동, 서울특별시 서초구 서초동',
        enabled: false,
      },
    ]);

    const result = await service.getSettings('token-1');

    expect(result.data?.regions).toEqual([
      { region: '서울특별시 강남구 역삼동', enabled: false },
      { region: '서울특별시 서초구 서초동', enabled: false },
    ]);
  });

  it('carries notification opt-out settings to a refreshed FCM token', async () => {
    const service = createService();
    const newTokenEntity = {
      id: 2,
      token: 'new-token',
      allEnabled: true,
      serviceEnabled: true,
    };
    const previousTokenEntity = {
      id: 1,
      token: 'old-token',
      allEnabled: false,
      serviceEnabled: false,
    };

    notificationTokenRepository.findOneBy
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(previousTokenEntity);
    notificationTokenRepository.save.mockResolvedValue(newTokenEntity);
    notificationTokenRepository.update.mockResolvedValue({});
    regionSettingRepository.find.mockResolvedValue([
      {
        token: 'old-token',
        region: '서울특별시 강남구 역삼동',
        enabled: false,
      },
    ]);
    regionSettingRepository.upsert.mockResolvedValue({});

    await service.create({
      token: 'new-token',
      previousToken: 'old-token',
      toEntity: () => newTokenEntity,
    } as any);

    expect(notificationTokenRepository.update).toHaveBeenCalledWith(2, {
      allEnabled: false,
      serviceEnabled: false,
    });
    expect(regionSettingRepository.upsert).toHaveBeenCalledWith(
      [
        {
          token: 'new-token',
          region: '서울특별시 강남구 역삼동',
          enabled: false,
        },
      ],
      ['token', 'region'],
    );
  });

  it('matches radius targets using an interest region stored as dong only', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '명암동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);
    areaQueryBuilder.getMany.mockResolvedValue([
      {
        si: '충청북도',
        gu: '청주시 상당구',
        dong: '명암동',
        address: '충청북도 청주시 상당구 명암동',
        latitude: 36.65,
        longitude: 127.51,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 36.651,
        centerLongitude: 127.512,
        distanceKm: 5,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });

  it('excludes radius targets when a legacy comma separated region setting is disabled', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '서울특별시 강남구 역삼동, 서울특별시 서초구 서초동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        region: '서울특별시 강남구 역삼동, 서울특별시 서초구 서초동',
        enabled: false,
      },
    ]);
    areaQueryBuilder.getMany.mockResolvedValue([
      {
        si: '서울특별시',
        gu: '강남구',
        dong: '역삼동',
        address: '서울특별시 강남구 역삼동',
        latitude: 37.5,
        longitude: 127.03,
      },
      {
        si: '서울특별시',
        gu: '서초구',
        dong: '서초동',
        address: '서울특별시 서초구 서초동',
        latitude: 37.49,
        longitude: 127.01,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 37.5,
        centerLongitude: 127.03,
        distanceKm: 10,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual([]);
    expect(result.targetCount).toBe(0);
  });

  it('does not let live location bypass disabled region notification settings', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '서울특별시 강남구 신사동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: 37.521,
        lastLongitude: 127.023,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        region: '서울특별시 강남구 신사동',
        enabled: false,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 37.52,
        centerLongitude: 127.02,
        distanceKm: 10,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual([]);
    expect(result.targetCount).toBe(0);
  });

  it('matches radius targets when the requested dong omits middle dots', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '충청북도 청주시 상당구 용담명암신성동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);
    areaQueryBuilder.getMany.mockResolvedValue([
      {
        si: '충청북도',
        gu: '청주시 상당구',
        dong: '용담·명암·신성동',
        address: '충청북도 청주시 상당구 용담·명암·신성동',
        latitude: 36.635,
        longitude: 127.504,
      },
    ]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        centerLatitude: 36.6351,
        centerLongitude: 127.5041,
        distanceKm: 3,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });

  it('matches nationwide radius targets without distance filtering', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '부산광역시 해운대구 우동',
          interest_category: '카페',
        },
        {
          interest_token: 'token-2',
          interest_region: '서울특별시 강남구 역삼동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
        lastLatitude: null,
        lastLongitude: null,
      },
      {
        token: 'token-2',
        allEnabled: true,
        serviceEnabled: false,
        lastLatitude: null,
        lastLongitude: null,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);

    const result = await (service as any)._buildRadiusRegionAdTargets(
      {
        adType: 'radius',
        isNationwide: true,
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });

  it('matches dong targets when selected regions and interests differ by middle dots', async () => {
    const service = createService();

    jest
      .spyOn(service as any, '_queryCategoryMatchedInterestRows')
      .mockResolvedValue([
        {
          interest_token: 'token-1',
          interest_region: '충청북도 청주시 상당구 용담·명암·신성동',
          interest_category: '카페',
        },
      ]);

    notificationTokenRepository.find.mockResolvedValue([
      {
        token: 'token-1',
        allEnabled: true,
        serviceEnabled: true,
      },
    ]);
    regionSettingRepository.find.mockResolvedValue([]);

    const result = await (service as any)._buildDongRegionAdTargets(
      {
        regions: ['충청북도 청주시 상당구 용담명암신성동'],
      },
      {
        category1: ['카페'],
      },
    );

    expect(result.tokens).toEqual(['token-1']);
    expect(result.targetCount).toBe(1);
  });
});
