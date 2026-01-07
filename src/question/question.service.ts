import {inject, Injectable, signal} from '@angular/core';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  arrayUnion
} from 'firebase/firestore';

import { Firebase } from '../firebase/firebase';
import { QuestionData, QuestionDocument, Answer} from './question.model';
import {Auth} from '../auth/auth';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {

  private questionsRef;
  question = signal<QuestionData | null>(null);
  questions = signal<QuestionData[]>([]);
  answers = signal<Answer[]>([]);
  private readonly auth = inject(Auth);
  constructor(private firebase: Firebase) {
    this.questionsRef = collection(this.firebase.db, 'questions');
  }

  // ─────────────────────────────────────────────
  // Create a new question
  // ─────────────────────────────────────────────

  async createQuestion(question: QuestionData): Promise<string> {
    const docRef = doc(this.questionsRef); // generates ID

    const questionWithId: QuestionData = {
      ...question,
      id: docRef.id,
      createdAt: Date.now()
    };

    await setDoc(docRef, {
      question: questionWithId,
      answers: []
    });
    this.answers.set([]);
    this.questions.update((prev) => [...prev, questionWithId]);
    return docRef.id;
  }

  // ─────────────────────────────────────────────
  // Get all questions
  // ─────────────────────────────────────────────
  async getAllQuestions(): Promise<QuestionData[]> {
    const q = query(this.questionsRef, orderBy('question.createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const userId = this.auth.user()?.uid;
    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()["question"],
      isAnswered: (docSnap.data()["answers"] as Answer[]).some(el => el.userId === userId)
    }));
  }

  // ─────────────────────────────────────────────
  // Get single question with answers
  // ─────────────────────────────────────────────
  async getQuestionById(id: string): Promise<QuestionDocument | null> {
    const docRef = doc(this.questionsRef, id);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) return null;

    return snapshot.data() as QuestionDocument;
  }

  // ─────────────────────────────────────────────
  // Add answer to question
  // ─────────────────────────────────────────────
  async addAnswer(questionId: string, answerText: string): Promise<Answer> {
    const user = this.firebase.auth.currentUser;

    if (!user) {
      throw new Error('User not authenticated');
    }

    const answer: Answer = {
      answer: answerText,
      userId: user.uid,
      userName: user.displayName ?? 'Anonymous',
      createdAt: Date.now()
    };

    const docRef = doc(this.questionsRef, questionId);
    try {
      await updateDoc(docRef, {
        answers: arrayUnion(answer)
      });
      this.questions.update((prev) => prev.map(q => q.id === questionId ? {...q, isAnswered: true} : q));
    } catch (error) {
      console.error('Error adding answer: ', error);
    }
    return answer;
  }
}
