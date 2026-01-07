import {Component, inject, input, OnInit, signal} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {QuestionService} from '../question.service';
import {Answer, QuestionData} from '../question.model';
import {Auth} from '../../auth/auth';

@Component({
  selector: 'app-details',
  imports: [
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details implements OnInit {
  id = input.required<string>();

  answerControl = new FormControl('', Validators.required);
  private readonly auth = inject(Auth);

  private readonly questionService = inject(QuestionService);

  question = this.questionService.question; // ✅ signal
  answers = this.questionService.answers;   // ✅ signal

  async ngOnInit() {
    await this.fetchDetails();
  }

  async fetchDetails() {
    const userId = this.auth.user()?.uid;
    if (this.question()?.id !== this.id()) {
      const questionDocument = await this.questionService.getQuestionById(this.id());
      if (questionDocument) {
        this.questionService.question.set({...questionDocument.question, isAnswered: (questionDocument.answers).some(el => el.userId === userId)});
        this.questionService.answers.set(questionDocument.answers);
      }
    }
  }

  async submitAnswer() {

    const answer = await this.questionService.addAnswer(
      this.id(),
      this.answerControl.value!
    );

    this.answers.update((prev): Answer[] => [...prev, answer]);
    const current = this.question();
    if (current) {
      this.question.set({...current, isAnswered: true});
    }
  }
}
