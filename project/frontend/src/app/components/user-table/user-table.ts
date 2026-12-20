import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../models/user';

@Component({
  imports: [RouterLink],
  selector: 'app-user-table',
  styleUrl: './user-table.css',
  templateUrl: './user-table.html',
})
export class UserTable {
  users = input.required<User[]>(); // reçu du parent
  canDelete = input(false);         // admin : peut supprimer et modifier tout le monde
  currentUserId = input<string | null>(null); // un membre ne modifie que son profil
  remove = output<User>();          // envoyé au parent
}
