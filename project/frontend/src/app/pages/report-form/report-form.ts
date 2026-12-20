import { Component, OnInit, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ReportService } from '../../services/report.service';
import {
  CATEGORIES, SEVERITIES, SEVERITY_LABELS, Severity,
} from '../../models/report';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-report-form',
  styleUrl: './report-form.css',
  templateUrl: './report-form.html',
})
export class ReportForm implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private reportService = inject(ReportService);
  private router = inject(Router);

  id = input<string>(); // paramètre :id de la route (modification)
  error = signal('');
  saving = signal(false);

  protected readonly severities = SEVERITIES;
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly categories = CATEGORIES;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.maxLength(10000)]],
    severity: ['medium' as Severity],
    category: ['Web'],
    target: [''],
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.reportService.getById(id).subscribe({
      next: (r) =>
        this.form.patchValue({
          title: r.title, description: r.description, severity: r.severity,
          category: r.category, target: r.target,
        }),
      error: () => this.error.set('Rapport introuvable'),
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const id = this.id();
    const data = this.form.getRawValue();
    const request = id ? this.reportService.update(id, data) : this.reportService.create(data);
    request.subscribe({
      next: (r) => this.router.navigate(['/reports', r.id]),
      error: (err) => {
        this.error.set(err.error?.message ?? 'Enregistrement impossible');
        this.saving.set(false);
      },
    });
  }
}
