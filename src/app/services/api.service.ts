import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getProjects(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/projets/`);
  }
  
  getProject(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/projets/${id}/`);
  }

  createProject(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/projets/`, data);
  }

  updateProject(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/projets/${id}/`, data);
  }
  
  deleteProject(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/projets/${id}/`);
  }

  getTasks(projectId?: number): Observable<any[]> {
    let params = new HttpParams();
    if (projectId) {
      params = params.set('projet', projectId.toString());
    }
    return this.http.get<any[]>(`${this.apiUrl}/taches/`, { params });
  }

  createTask(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/taches/`, data);
  }
  
  updateTask(id: number, data: Partial<any>): Observable<any> {
    return this.http.patch(`${this.apiUrl}/taches/${id}/`, data);
  }
  
  deleteTask(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/taches/${id}/`);
  }

  getUsers(projectId?: number): Observable<any[]> {
    let params = new HttpParams();
    if (projectId) {
      params = params.set('projet', projectId.toString());
    }
    return this.http.get<any[]>(`${this.apiUrl}/users/`, { params });
  }

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users/`);
  }

  updateProfile(data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/me/`, data);
  }

  changePassword(data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/auth/password/`, data);
  }

  getStats(periode: number = 30): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats/?periode=${periode}`);
  }
}
