import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  input,
  output,
  viewChild,
} from '@angular/core';

let nextId = 0;

// Modal drawer built on the native <dialog> element. showModal() gives focus containment,
// an inert background and focus restore on close. This component adds the parts the browser
// does not: body scroll lock, backdrop click dismissal and a title id for the dialog.
// Escape is intercepted (cancel event) so the parent decides whether the panel closes.
@Component({
  selector: 'app-side-panel',
  templateUrl: './side-panel.html',
  styleUrl: './side-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanel implements AfterViewInit, OnDestroy {
  readonly title = input.required<string>();
  readonly dismissed = output<void>();

  protected readonly titleId = `side-panel-title-${nextId++}`;

  private readonly dialogRef = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private dialog: HTMLDialogElement | null = null;
  private previousBodyOverflow = '';

  ngAfterViewInit(): void {
    this.dialog = this.dialogRef().nativeElement;
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.dialog.showModal();
  }

  ngOnDestroy(): void {
    // Closing the dialog returns focus to the element that opened the panel.
    if (this.dialog?.open) {
      this.dialog.close();
    }
    document.body.style.overflow = this.previousBodyOverflow;
  }

  protected onCancel(event: Event): void {
    // Escape: stop the browser from closing the dialog itself; the parent removes the panel.
    event.preventDefault();
    this.dismissed.emit();
  }

  protected onDialogClick(event: MouseEvent): void {
    // The dialog has no padding, so a click whose target is the dialog itself is on the backdrop.
    if (event.target === event.currentTarget) {
      this.dismissed.emit();
    }
  }
}
