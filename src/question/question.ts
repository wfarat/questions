import {Component, inject, OnInit} from '@angular/core';
import {FormControl, ReactiveFormsModule, Validators} from '@angular/forms';
import {WebLLM} from '../webllm/webllm';
import {QuestionType} from './question.model';
import {QuestionService} from './question.service';
import {Router} from '@angular/router';
import {TitleCasePipe} from '@angular/common';
import { parse } from 'partial-json';

@Component({
  selector: 'app-question',
  imports: [
    ReactiveFormsModule,
    TitleCasePipe
  ],
  templateUrl: './question.html',
  styleUrl: './question.css',
})
export class Question implements OnInit {

  questionTypes = ['multiple-choice', 'moral-dilemma', 'open-ended'];
  lengths = ['short', 'medium', 'long'];
  complexityLevels = ['easy', 'medium', 'hard'];

  questionTypeControl = new FormControl<QuestionType>('open-ended', Validators.required);
  lengthControl = new FormControl('', Validators.required);
  complexityControl = new FormControl('', Validators.required);
  topicControl = new FormControl('');

  get formInvalid() {
    return (
      this.questionTypeControl.invalid ||
      this.lengthControl.invalid ||
      this.complexityControl.invalid
    );
  }
  private readonly questionService = inject(QuestionService);
  private readonly router = inject(Router);
  private readonly webLLM = inject(WebLLM);
  progress = this.webLLM.progress;
  question = this.questionService.question;

  ngOnInit(): void {
    this.question.set(null);
  }

  async start() {
    const config = {
      type: this.questionTypeControl.value || 'multiple-choice',
      length: this.lengthControl.value || 'short',
      complexity: this.complexityControl.value || 'easy',
      topic: this.topicControl.value || ''
    };

    // Initialize a placeholder object so the UI has something to bind to
    this.questionService.question.set({
      question: '',
      text: '',
      options: [],
      questionType: config.type
    });

    try {
      const stream = this.webLLM.generateStream(config);

      for await (const partialString of stream) {
        const partialData = parse(partialString);

        this.questionService.question.update(current => ({
          ...current,
          ...partialData
        }));
      }

      const finalQuestion = this.questionService.question();
      if (!finalQuestion)  {
        throw new Error("No final question");
      }
      const id = await this.questionService.createQuestion(finalQuestion);
      this.router.navigate(['/questions', id]);

    } catch (e) {
      console.error("Streaming failed", e);
    }
  }
}
