import { TestBed } from '@angular/core/testing';
import { LayoutService } from './layout.service';

describe('LayoutService', () => {
  let service: LayoutService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LayoutService);
  });

  it('starts with the side navigation collapsed', () => {
    expect(service.isSideNavOpen()).toBe(false);
  });

  it('toggles the side navigation on each call', () => {
    service.toggleSideNav();
    expect(service.isSideNavOpen()).toBe(true);
    service.toggleSideNav();
    expect(service.isSideNavOpen()).toBe(false);
  });
});
