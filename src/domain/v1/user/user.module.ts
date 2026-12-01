import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthCertCode } from '../auth/entities/auth-cert-code.entity';
import { CertCodeService } from '../auth/cert-code.service';
import { QuestionModule } from '../question/question.module';
import { User } from './entities/user.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, AuthCertCode]), QuestionModule],
  controllers: [UserController],
  providers: [UserService, CertCodeService],
  exports: [UserService],
})
export class UserModule {}
