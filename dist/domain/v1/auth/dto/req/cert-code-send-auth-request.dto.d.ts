import { AuthCertCodeEnum } from '../../enum/auth-cert-code.enum';
import { AuthCertCode } from '../../entities/auth-cert-code.entity';
export declare class CertCodeSendAuthRequestDto {
    tel: string;
    type: AuthCertCodeEnum;
    toEntity(val: {
        code: string;
    }): Promise<AuthCertCode>;
}
