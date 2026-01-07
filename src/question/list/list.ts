import {Component, OnInit, signal} from '@angular/core';
import {QuestionData} from '../question.model';
import {QuestionService} from '../question.service';
import {Router} from '@angular/router';
import {SlicePipe} from '@angular/common';

@Component({
  selector: 'app-list',
  imports: [
    SlicePipe
  ],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
  export class List implements OnInit {

  questions: QuestionData[] = [];
  loading = signal(true);
  error?: string;

  constructor(
    private questionService: QuestionService,
    private router: Router
  ) {}

  async fetchQuestions() {
    try {
      if (this.questionService.questions().length > 0) {
        this.questions = this.questionService.questions();
      } else {
        this.questions = await this.questionService.getAllQuestions();
        this.questionService.questions.set(this.questions);
      }
    } catch (err) {
      this.error = 'Failed to load questions';
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  ngOnInit(): void {
    this.fetchQuestions();
  }
  openQuestion(question: QuestionData) {
    if (!question.id) return;
    this.router.navigate(['/questions', question.id]);
  }
}
