import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ReportService } from '../../services/report.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user';
import {
  Report, SEVERITY_BADGES, SEVERITY_LABELS,
  STATUSES, STATUS_BADGES, STATUS_LABELS, Status,
} from '../../models/report';

@Component({
  imports: [RouterLink, DatePipe, FormsModule],
  selector: 'app-report-detail',
  styleUrl: './report-detail.css',
  templateUrl: './report-detail.html',
})
export class ReportDetail implements OnInit {
  private reportService = inject(ReportService);
  private userService = inject(UserService);
  private router = inject(Router);
  protected auth = inject(AuthService);

  protected readonly statuses = STATUSES;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly statusBadges = STATUS_BADGES;
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly severityBadges = SEVERITY_BADGES;

  id = input.required<string>(); // paramètre :id de la route
  report = signal<Report | null>(null);
  members = signal<User[]>([]);
  error = signal('');
  message = signal('');

  // panneau admin
  newStatus: Status = 'open';
  newAssignee = '';
  // nouveau commentaire
  commentText = '';
  sending = signal(false);

  // le rapporteur peut modifier tant que le rapport est "open" ; l'admin toujours
  canEdit = computed(() => {
    const r = this.report();
    if (!r) return false;
    return this.auth.isAdmin() ||
      (r.reporter.id === this.auth.currentUser()?.id && r.status === 'open');
  });

  ngOnInit() {
    this.reportService.getById(this.id()).subscribe({
      next: (r) => this.setReport(r),
      error: () => this.error.set('Rapport introuvable ou accès refusé'),
    });
    if (this.auth.isAdmin()) {
      this.userService.getAll().subscribe((users) => this.members.set(users));
    }
  }

  private setReport(r: Report) {
    this.report.set(r);
    this.newStatus = r.status;
    this.newAssignee = r.assignee?.id ?? '';
  }

  saveTriage() {
    this.error.set('');
    this.message.set('');
    this.reportService
      .update(this.id(), { status: this.newStatus, assignee: this.newAssignee || null })
      .subscribe({
        next: (r) => {
          this.setReport(r);
          this.message.set('Rapport mis à jour');
        },
        error: (err) => this.error.set(err.error?.message ?? 'Mise à jour impossible'),
      });
  }

  addComment() {
    const text = this.commentText.trim();
    if (!text) return;
    this.sending.set(true);
    this.reportService.addComment(this.id(), text).subscribe({
      next: (r) => {
        this.setReport(r);
        this.commentText = '';
        this.sending.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Commentaire impossible');
        this.sending.set(false);
      },
    });
  }

  remove() {
    if (!confirm('Supprimer définitivement ce rapport ?')) return;
    this.reportService.delete(this.id()).subscribe({
      next: () => this.router.navigate(['/reports']),
      error: (err) => this.error.set(err.error?.message ?? 'Suppression impossible'),
    });
  }
}
