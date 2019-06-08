import { TestBed, inject } from '@angular/core/testing';

import { FbServiceClassService } from './fb-service-class.service';

describe('FbServiceClassService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FbServiceClassService]
    });
  });

  it('should be created', inject([FbServiceClassService], (service: FbServiceClassService) => {
    expect(service).toBeTruthy();
  }));
});
