import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-modal.component.html',
  styleUrl: './task-modal.component.css'
})
export class TaskModalComponent implements OnInit {
  @Input() projectId!: number;
  @Input() task: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  formData: any = {
    titre: '',
    description: '',
    date_limite: '',
    statut: 'a_faire',
    assigne_a: null
  };
  
  users: any[] = [];
  error: string = '';
  loading = false;

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    this.loadUsers();
    if (this.task) {
      this.formData = { ...this.task };
    }
  }

  loadUsers() {
    this.api.getUsers(this.projectId).subscribe({
      next: (res) => {
        if (this.auth.currentUser()?.profile?.type_utilisateur === 'etudiant') {
          this.users = res.filter(u => u.profile.type_utilisateur !== 'professeur');
        } else {
          this.users = res;
        }
      }
    });
  }

  submit() {
    this.loading = true;
    this.error = '';
    const payload = { ...this.formData, projet: this.projectId };
    
    const request = this.task 
      ? this.api.updateTask(this.task.id, payload)
      : this.api.createTask(payload);

    request.subscribe({
      next: (res) => {
        this.loading = false;
        this.save.emit(res);
      },
      error: (err) => {
        this.loading = false;
        if (err.error && err.error.assigne_a) {
          this.error = err.error.assigne_a[0] || 'Erreur d\'assignation';
        } else if (err.error && err.error.detail) {
          this.error = err.error.detail;
        } else {
          this.error = 'Une erreur est survenue.';
        }
      }
    });
  }
}
