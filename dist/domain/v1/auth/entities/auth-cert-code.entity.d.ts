import { CustomBaseEntity } from '../../../../shared/entity/custom-base.entity';
import { AuthCertCodeEnum } from '../enum/auth-cert-code.enum';
export declare class AuthCertCode extends CustomBaseEntity {
    constructor(val?: {
        code: string;
        type: AuthCertCodeEnum;
        tel: string;
        expireAt: Date;
    });
    tel: string;
    code: string;
    type: AuthCertCodeEnum;
    expireAt: Date;
    used: boolean;
    certComplete(): this;
}
