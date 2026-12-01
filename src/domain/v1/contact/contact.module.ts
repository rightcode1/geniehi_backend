import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { Contact } from './entities/contact.entity';
import { ContactBlock } from './entities/contact-block.entity';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { NetworkService } from './network.service';

@Module({
  imports: [TypeOrmModule.forFeature([Contact, ContactBlock, User])],
  controllers: [ContactController],
  providers: [ContactService, NetworkService],
  exports: [NetworkService],
})
export class ContactModule {}
