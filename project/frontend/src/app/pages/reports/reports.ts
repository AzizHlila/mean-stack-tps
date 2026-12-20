import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReportService } from '../../services/report.service';
import { AuthService } from '../../services/auth.service';
import {
  Report, ReportStats, SEVERITIES, SEVERITY_BADGES, SEVERITY_LABELS,
  STATUSES, STATUS_BADGES, STATUS_LABELS,
} from '../../models/report';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-reports',
  styleUrl: './reports.css',
  templateUrl: './reports.html',
})
export class Reports implements OnInit {
  private reportService = inject(ReportService);
  protected auth = inject(AuthService);

  protected readonly severities = SEVERITIES;
  protected readonly statuses = STATUSES;
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly severityBadges = SEVERITY_BADGES;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusBadges = STATUS_BADGES;

  reports = signal<Report[]>([]);
  stats = signal<ReportStats | null>(null);
  loading = signal(true);
  error = signal('');

  search = signal('');
  status = signal('');
  severity = signal('');

  filtered = computed(() => {
    const q = this.search().toLowerCase();
    return this.reports().filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q) || r.target.toLowerCase().includes(q)) &&
        (!this.status() || r.status === this.status()) &&
        (!this.severity() || r.severity === this.severity()),
    );
  });

  ngOnInit() {
    this.reportService.getAll().subscribe({
      next: (reports) => {
        this.reports.set(reports);
        this.loading.set(false);
      },
      error: () => {
        this.error.set("Impossible de charger les rapports. L'API est-elle démarrée ?");
        this.loading.set(false);
      },
    });
    this.reportService.getStats().subscribe((s) => this.stats.set(s));
  }

  value(event: Event) {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }
}
