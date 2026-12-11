import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SideNav } from './side-nav';

describe('SideNav', () => {
  let fixture: ComponentFixture<SideNav>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SideNav],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SideNav);
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
  });

  const nav = (): HTMLElement => fixture.nativeElement.querySelector('nav.frame-sidenav');

  it('shows the four navigation links', () => {
    const links = fixture.nativeElement.querySelectorAll('a');
    expect(links.length).toBe(4);
  });

  it('collapses to the icon rail when closed', () => {
    expect(nav().classList).toContain('is-collapsed');
  });

  it('expands when opened and emits toggle on the button', () => {
    const emitted: void[] = [];
    fixture.componentInstance.toggleRequested.subscribe(() => emitted.push(undefined));

    const button = fixture.nativeElement.querySelector('button.frame-toggle') as HTMLButtonElement;
    button.click();
    expect(emitted.length).toBe(1);

    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
    expect(nav().classList).not.toContain('is-collapsed');
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });
});
