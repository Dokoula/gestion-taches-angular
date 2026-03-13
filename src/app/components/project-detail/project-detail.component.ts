import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TaskModalComponent } from '../task-modal/task-modal.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, TaskModalComponent, FormsModule, RouterLink],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.css'
})
export class ProjectDetailComponent implements OnInit {
  project: any = null;
  tasks: any[] = [];
  projectId!: number;
  loadingProject = true;
  loadingTasks = false;
  errorMessage = '';
  
  showTaskModal = false;
  selectedTask: any = null;

  filterStatus = '';
  filterUser = '';
  today = new Date();

  get userType() { return this.auth.currentUser()?.profile?.type_utilisateur; }

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.projectId = Number(params.get('id'));
      this.project = null;
      this.tasks = [];
      this.loadingProject = true;
      this.errorMessage = '';
      this.loadProjectDetails();
    });
  }

  loadProjectDetails() {
    this.loadingProject = true;
    this.errorMessage = '';
    this.api.getProject(this.projectId).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.project = data;
          this.loadingProject = false;
          this.cdr.detectChanges();
          this.loadTasks();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.loadingProject = false;
          this.errorMessage = "Impossible de récupérer les détails de ce projet. Il a peut-être été supprimé.";
          this.cdr.detectChanges();
        });
      }
    });
  }

  loadTasks() {
    this.loadingTasks = true;
    this.api.getTasks(this.projectId).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.tasks = data;
          this.loadingTasks = false;
          this.cdr.detectChanges();
        });
      },
      error: () => this.ngZone.run(() => { this.loadingTasks = false; this.cdr.detectChanges(); })
    });
  }

  get filteredTasks() {
    return this.tasks.filter(t => {
      let matchStatus = this.filterStatus ? t.statut === this.filterStatus : true;
      let matchUser = this.filterUser ? t.assigne_a == this.filterUser : true;
      return matchStatus && matchUser;
    });
  }

  openCreateTask() {
    this.selectedTask = null;
    this.showTaskModal = true;
  }

  openEditTask(task: any) {
    this.selectedTask = task;
    this.showTaskModal = true;
  }

  onTaskModalClose() {
    this.showTaskModal = false;
  }

  onTaskSaved(refreshTask: any) {
    this.showTaskModal = false;
    this.loadTasks();
  }

  updateTaskStatus(task: any, newStatus: string) {
    this.api.updateTask(task.id, { statut: newStatus }).subscribe({
      next: () => this.ngZone.run(() => this.loadTasks())
    });
  }

  deleteTask(task: any) {
    if (!confirm(`Supprimer la tâche "${task.titre}" ?`)) return;
    this.api.deleteTask(task.id).subscribe({
      next: () => this.ngZone.run(() => this.loadTasks())
    });
  }

  deleteProject() {
    if (!confirm(`Supprimer le projet "${this.project?.nom}" et toutes ses tâches ?`)) return;
    this.api.deleteProject(this.projectId).subscribe({
      next: () => this.router.navigate(['/dashboard'])
    });
  }

  isOverdue(task: any): boolean {
    if (task.statut === 'terminee') return false;
    if (!task.date_limite) return false;
    const taskDate = new Date(task.date_limite);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < now;
  }

  getAssigneeName(userId: any): string {
    if (!userId || !this.project?.membres_details) return 'Non assigné';
    const member = this.project.membres_details.find((m: any) => m.id === userId);
    return member ? member.username : `Utilisateur #${userId}`;
  }
}
