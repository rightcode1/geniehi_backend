import { createHash } from 'crypto';

/**
 * 전화번호 정규화·해시·마스킹 유틸.
 *
 * 앱과 서버는 같은 규칙으로 번호를 해시해야 지인망이 맞물린다. (docs/geniehi-api.md 참고)
 */
export class TelUtils {
  /** 숫자만 남기고, 국가번호(+82 / 82)로 시작하면 0 으로 바꾼다. */
  static normalize(tel: string): string {
    let digits = tel.replace(/\D/g, '');
    if (digits.startsWith('82') && digits.length >= 11) {
      digits = `0${digits.slice(2)}`;
      // +82 010-... 처럼 0 을 함께 쓴 경우 (앱 PhoneUtils.normalize 와 같은 규칙)
      if (digits.startsWith('00')) digits = digits.slice(1);
    }
    return digits;
  }

  /** 휴대폰 번호 형식(010 등 01X, 10~11자리)인지 확인한다. */
  static isMobile(tel: string): boolean {
    return /^01[016789]\d{7,8}$/.test(TelUtils.normalize(tel));
  }

  /** 정규화한 번호의 SHA-256 소문자 hex. */
  static hash(tel: string): string {
    return createHash('sha256').update(TelUtils.normalize(tel)).digest('hex');
  }

  /** 010-****-5678 형식으로 가운데를 가린다. */
  static mask(tel: string): string {
    const digits = TelUtils.normalize(tel);
    if (digits.length < 7) return '****';
    const head = digits.slice(0, 3);
    const tail = digits.slice(-4);
    return `${head}-****-${tail}`;
  }
}
