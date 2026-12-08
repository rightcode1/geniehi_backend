import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { ContactModule } from '../contact/contact.module';
import { NotificationModule } from '../notification/notification.module';
import { MapModule } from '../map/map.module';
import { Question } from './entities/question.entity';
import { QuestionRecipient } from './entities/question-recipient.entity';
import { Answer } from './entities/answer.entity';
import { AnswerHelpful } from './entities/answer-helpful.entity';
import { QuestionController } from './question.controller';
import { QuestionService } from './question.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Question,
      QuestionRecipient,
      Answer,
      AnswerHelpful,
      User,
    ]),
    ContactModule,
    NotificationModule,
    MapModule,
  ],
  controllers: [QuestionController],
  providers: [QuestionService],
  exports: [QuestionService],
})
export class QuestionModule {}
