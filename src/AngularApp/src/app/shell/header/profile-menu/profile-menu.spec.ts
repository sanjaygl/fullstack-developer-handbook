import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileMenu } from './profile-menu';

describe('ProfileMenu', () => {
  let fixture: ComponentFixture<ProfileMenu>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const toggleButton = (): HTMLButtonElement =>
    el().querySelector('button.profile-menu-button') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProfileMenu] }).compileComponents();
    fixture = TestBed.createComponent(ProfileMenu);
    fixture.detectChanges();
  });

  it('starts closed', () => {
    expect(el().querySelector('.profile-menu-popover')).toBeNull();
    expect(toggleButton().getAttribute('aria-expanded')).toBe('false');
  });

  it('opens the menu when the profile button is clicked', () => {
    toggleButton().click();
    fixture.detectChanges();
    expect(el().querySelector('.profile-menu-popover')).not.toBeNull();
    expect(toggleButton().getAttribute('aria-expanded')).toBe('true');
  });

  it('emits logout and closes when Log out is clicked', () => {
    const emitted: void[] = [];
    fixture.componentInstance.logout.subscribe(() => emitted.push(undefined));

    toggleButton().click();
    fixture.detectChanges();
    (el().querySelector('button.profile-menu-item') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(emitted.length).toBe(1);
    expect(el().querySelector('.profile-menu-popover')).toBeNull();
  });

  it('closes on Escape', () => {
    toggleButton().click();
    fixture.detectChanges();
    toggleButton().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(el().querySelector('.profile-menu-popover')).toBeNull();
  });
});
