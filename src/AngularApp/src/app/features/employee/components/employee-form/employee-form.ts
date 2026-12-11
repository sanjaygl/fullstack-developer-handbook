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
import type { Employee, NewEmployee } from '../../model/employee.model';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALIDATION_MESSAGE = 'Enter a name and a valid email address.';

// Validators look at the trimmed value, as the React form does.
const notBlank = (control: AbstractControl): ValidationErrors | null =>
  (control.value ?? '').trim() ? null : { blank: true };

const validEmail = (control: AbstractControl): ValidationErrors | null =>
  EMAIL_PATTERN.test((control.value ?? '').trim()) ? null : { email: true };

// Add and edit form using reactive forms. It reports the trimmed values; the page saves them.
@Component({
  selector: 'app-employee-form',
  imports: [ReactiveFormsModule],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeForm implements OnInit {
  readonly employee = input<Employee | null>(null);
  readonly error = input<string | null>(null);
  readonly isSaving = input.required<boolean>();

  readonly submitValues = output<NewEmployee>();
  readonly cancelled = output<void>();

  protected readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [notBlank] }),
    email: new FormControl('', { nonNullable: true, validators: [validEmail] }),
    department: new FormControl('', { nonNullable: true }),
    role: new FormControl('', { nonNullable: true }),
  });

  // Shown after a failed submit. It clears as soon as the user edits a field.
  protected readonly validation = signal<string | null>(null);
  protected readonly message = computed(() => this.validation() ?? this.error());
  protected readonly submitLabel = computed(() => {
    if (this.isSaving()) return 'Saving...';
    return this.employee() ? 'Save changes' : 'Add employee';
  });

  constructor() {
    // Disable the fields while a save is running, so a second submit cannot start.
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
    const employee = this.employee();
    this.form.setValue({
      name: employee?.name ?? '',
      email: employee?.email ?? '',
      department: employee?.department ?? '',
      role: employee?.role ?? '',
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
      department: values.department.trim(),
      role: values.role.trim(),
    });
  }
}
