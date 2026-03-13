import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  profileData = { username: '', email: '', type: '' };
  passwordData = { old_password: '', new_password: '', confirm_password: '' };
  
  loadingProfile = false;
  loadingPassword = false;
  
  profileSuccess = '';
  profileError = '';
  
  passwordSuccess = '';
  passwordError = '';

  get userType() { return this.auth.currentUser()?.profile?.type_utilisateur; }

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit() {
    this.refreshProfileData();
  }

  refreshProfileData() {
    const user = this.auth.currentUser();
    if (user) {
      this.profileData = {
        username: user.username,
        email: user.email,
        type: user.profile?.type_utilisateur || ''
      };
    }
  }

  updateProfile() {
    this.loadingProfile = true;
    this.profileSuccess = '';
    this.profileError = '';

    this.api.updateProfile({
      username: this.profileData.username,
      email: this.profileData.email
    }).subscribe({
      next: (res) => {
        this.loadingProfile = false;
        this.profileSuccess = 'Profil mis à jour avec succès !';
        this.auth.currentUser.set(res);
      },
      error: (err) => {
        this.loadingProfile = false;
        this.profileError = err.error?.detail || 'Erreur lors de la mise à jour.';
      }
    });
  }

  changePassword() {
    if (this.passwordData.new_password !== this.passwordData.confirm_password) {
      this.passwordError = 'Les nouveaux mots de passe ne correspondent pas.';
      return;
    }
    
    this.loadingPassword = true;
    this.passwordSuccess = '';
    this.passwordError = '';

    this.api.changePassword({
      old_password: this.passwordData.old_password,
      new_password: this.passwordData.new_password
    }).subscribe({
      next: () => {
        this.loadingPassword = false;
        this.passwordSuccess = 'Mot de passe modifié avec succès !';
        this.passwordData = { old_password: '', new_password: '', confirm_password: '' };
      },
      error: (err) => {
        this.loadingPassword = false;
        if (err.error?.old_password) {
          this.passwordError = err.error.old_password[0];
        } else {
          this.passwordError = err.error?.detail || 'Erreur lors de la modification du mot de passe.';
        }
      }
    });
  }
}
