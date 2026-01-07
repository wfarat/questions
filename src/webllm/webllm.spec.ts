import { TestBed } from '@angular/core/testing';

import { WebLLM } from './webllm';

describe('Webllm', () => {
  let service: WebLLM;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WebLLM);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
