import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { InviteStaffPage } from './invite-staff.page';

describe('InviteStaffPage', () => {
  let component: InviteStaffPage;
  let fixture: ComponentFixture<InviteStaffPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InviteStaffPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
