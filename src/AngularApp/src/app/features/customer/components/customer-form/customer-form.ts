import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import type { Customer, NewCustomer } from '../../model/customer.model';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALIDATION_MESSAGE = 'Enter a name and a valid email address.';

// Validators look at the trimmed value, as the React form does.
const notBlank = (control: AbstractControl): ValidationErrors | null =>
  (control.value ?? '').trim() ? null : { blank: true };

const validEmail = (control: AbstractControl): ValidationErrors | null =>
  EMAIL_PATTERN.test((control.value ?? '').trim()) ? null : { email: true };

// Add and edit form. The React version is a class with its own state; here it is a reactive form.
@Component({
  selector: 'app-customer-form',
  imports: [ReactiveFormsModule],
  templateUrl: './customer-form.html',
  styleUrl: './customer-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerForm implements OnInit {
  readonly customer = input<Customer | null>(null);
  readonly error = input<string | null>(null);
  readonly isSaving = input.required<boolean>();

  readonly submitValues = output<NewCustomer>();
  readonly cancelled = output<void>();

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [notBlank] }),
    email: new FormControl('', { nonNullable: true, validators: [validEmail] }),
    city: new FormControl('', { nonNullable: true }),
    segment: new FormControl('', { nonNullable: true }),
  });

  // Shown after a failed submit. It clears as soon as the user edits a field.
  protected readonly validation = signal<string | null>(null);
  protected readonly message = computed(() => this.validation() ?? this.error());
  protected readonly submitLabel = computed(() => {
    if (this.isSaving()) return 'Saving...';
    return this.customer() ? 'Save changes' : 'Add customer';
  });

  constructor() {
    effect(() => {
      if (this.isSaving()) {
        this.form.disable({ emitEvent: false });
      } else {
        this.form.enable({ emitEvent: false });
      }
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.validation.set(null));
  }

  ngOnInit(): void {
    const customer = this.customer();
    this.form.setValue({
      name: customer?.name ?? '',
      email: customer?.email ?? '',
      city: customer?.city ?? '',
      segment: customer?.segment ?? '',
    });
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.validation.set(VALIDATION_MESSAGE);
      return;
    }

    const values = this.form.getRawValue();
    this.validation.set(null);
    this.submitValues.emit({
      name: values.name.trim(),
      email: values.email.trim(),
      city: values.city.trim(),
      segment: values.segment.trim(),
    });
  }
}
