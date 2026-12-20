import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../models/user';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { UserTable } from '../../components/user-table/user-table';

@Component({
  imports: [RouterLink, UserTable],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private userService = inject(UserService);
  protected auth = inject(AuthService);

  users = signal<User[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');

  
  filtered = computed(() =>
    this.users().filter((u) => u.name.toLowerCase().includes(this.search().toLowerCase())),
  );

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
        this.error.set('Impossible de charger les membres. L\'API est-elle démarrée ?');
        this.loading.set(false);
      },
    });
  }

  onRemove(user: User) {
    if (!confirm(`Supprimer ${user.name} ?`)) return;
    this.userService.delete(user.id).subscribe({
      next: () => this.users.update((list) => list.filter((u) => u.id !== user.id)),
      error: (err) => this.error.set(err.error?.message ?? 'Suppression impossible'),
    });
  }

  onSearch(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
  }
}
