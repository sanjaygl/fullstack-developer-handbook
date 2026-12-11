import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { installDialogPolyfill } from '../../testing/dialog-polyfill';
import { SidePanel } from './side-panel';

@Component({
  imports: [SidePanel],
  template: `
    <app-side-panel title="Edit employee" (dismissed)="closes = closes + 1">
      <p class="content">Form body</p>
    </app-side-panel>
  `,
})
class HostComponent {
  closes = 0;
}

describe('SidePanel', () => {
  let fixture: ComponentFixture<HostComponent>;
  let dialog: () => HTMLDialogElement;

  beforeAll(() => installDialogPolyfill());

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    dialog = () => fixture.nativeElement.querySelector('dialog.side-panel') as HTMLDialogElement;
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
  });

  it('shows the title and projects the body content into the dialog', () => {
    expect(dialog()).not.toBeNull();
    expect(dialog().querySelector('h3')?.textContent?.trim()).toBe('Edit employee');
    expect(dialog().querySelector('.content')?.textContent).toContain('Form body');
    expect(dialog().getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('opens as a modal dialog when created', () => {
    const spy = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    fixture.destroy();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('emits close from the close button', () => {
    (fixture.nativeElement.querySelector('button.side-panel-close') as HTMLButtonElement).click();
    expect(fixture.componentInstance.closes).toBe(1);
  });

  it('intercepts Escape (cancel) and emits close instead of closing itself', () => {
    const cancel = new Event('cancel', { cancelable: true });
    dialog().dispatchEvent(cancel);
    expect(fixture.componentInstance.closes).toBe(1);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('emits close when the backdrop is clicked, but not when content is clicked', () => {
    (fixture.nativeElement.querySelector('.content') as HTMLElement).click();
    expect(fixture.componentInstance.closes).toBe(0);

    dialog().click();
    expect(fixture.componentInstance.closes).toBe(1);
  });

  it('locks body scroll while open and restores it when destroyed', () => {
    expect(document.body.style.overflow).toBe('hidden');
    fixture.destroy();
    expect(document.body.style.overflow).not.toBe('hidden');
  });
});
