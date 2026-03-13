import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskModalComponent } from '../task-modal/task-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TaskModalComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  projects: any[] = [];
  stats: any = null;
  loading = true;
  
  showCreateModal = false;
  newProject = { nom: '', description: '', membres: [] as number[] };
  allUsers: any[] = [];
  statsLoading = false;
  projectSuccessMessage = '';
  projectErrorMessage = '';
  selectedPeriode = 30;

  showQuickTaskModal = false;
  quickTaskProjectId: number | null = null;
  
  get currentUser() { return this.auth.currentUser(); }
  get userType() { return this.currentUser?.profile?.type_utilisateur; }
  get dashboardStats() { return this.stats; }

  constructor(public api: ApiService, public auth: AuthService) {}

  openCreateModal() { 
    this.showCreateModal = true; 
    this.projectSuccessMessage = '';
    this.projectErrorMessage = '';
    if (this.userType === 'professeur') {
      this.loadAllUsers();
    }
  }

  closeCreateModal() { 
    this.showCreateModal = false; 
    this.newProject = { nom: '', description: '', membres: [] };
    this.projectSuccessMessage = '';
    this.projectErrorMessage = '';
  }

  openQuickTask(projectId: number, event: Event) {
    event.stopPropagation();
    this.quickTaskProjectId = projectId;
    this.showQuickTaskModal = true;
  }

  closeQuickTask() {
    this.showQuickTaskModal = false;
    this.quickTaskProjectId = null;
  }

  onQuickTaskSaved() {
    this.closeQuickTask();
  }

  loadAllUsers() {
    this.api.getAllUsers().subscribe({
      next: (users) => {
        let filtered = users.filter(u => u.id !== this.currentUser?.id);
        if (this.userType === 'etudiant') {
          filtered = filtered.filter(u => u.profile?.type_utilisateur !== 'professeur');
        }
        this.allUsers = filtered;
      }
    });
  }

  toggleMember(userId: number) {
    const idx = this.newProject.membres.indexOf(userId);
    if (idx === -1) {
      this.newProject.membres.push(userId);
    } else {
      this.newProject.membres.splice(idx, 1);
    }
  }

  isMemberSelected(userId: number): boolean {
    return this.newProject.membres.includes(userId);
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.api.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.loading = false;
        
        if (this.auth.currentUser()?.profile?.type_utilisateur === 'professeur') {
          this.loadStats();
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadStats() {
    this.statsLoading = true;
    this.api.getStats(this.selectedPeriode).subscribe({
      next: (s) => {
        this.stats = s;
        this.statsLoading = false;
      },
      error: () => {
        this.statsLoading = false;
      }
    });
  }

  switchPeriode(p: number) {
    this.selectedPeriode = p;
    this.loadStats();
  }

  createProject() {
    if (!this.newProject.nom) return;
    this.projectSuccessMessage = '';
    this.projectErrorMessage = '';
    
    const payload: any = {
      nom: this.newProject.nom,
      description: this.newProject.description,
      membres: this.newProject.membres
    };

    this.api.createProject(payload).subscribe({
      next: (projet) => {
        this.projectSuccessMessage = 'Projet créé avec succès !';
        this.loadData();
        setTimeout(() => {
          this.closeCreateModal();
        }, 1500);
      },
      error: (err) => {
        this.projectErrorMessage = 'Erreur lors de la création du projet.';
        console.error(err);
      }
    });
  }
}
