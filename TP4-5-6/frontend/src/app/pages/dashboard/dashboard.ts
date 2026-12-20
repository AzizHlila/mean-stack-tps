import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserTable } from '../../components/user-table/user-table';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';

@Component({
  imports: [RouterLink, UserTable],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private userService = inject(UserService);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.userService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les utilisateurs. L\'API est-elle démarrée ?');
        this.loading.set(false);
      },
    });
  }

  onRemove(user: User) {
    if (!confirm(`Supprimer ${user.name} ?`)) return;
    this.userService.delete(user.id).subscribe({
      next: () => this.users.update((list) => list.filter((u) => u.id !== user.id)),
      error: () => this.error.set('Suppression impossible'),
    });
  }
}
