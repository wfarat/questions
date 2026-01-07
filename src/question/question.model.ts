export type QuestionType = 'multiple-choice' | 'moral-dilemma' | 'open-ended';
export type QuestionData = {
  id?: string;
  questionType: QuestionType;
  question: string;
  text: string;
  options?: string[];
  createdAt?: number;
  isAnswered?: boolean;
};
export type Answer = {
  answer: string;
  userId: string;
  userName: string;
  createdAt: number;
}
export type QuestionDocument = {
  question: QuestionData;
  answers: Answer[];
}
