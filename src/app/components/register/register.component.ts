import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  userData = { username: '', email: '', password: '', type_utilisateur: 'etudiant' };
  error = '';
  successMessage = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.successMessage = '';

    this.authService.register(this.userData).subscribe({
      next: () => {
        const loginCredentials = {
          username: this.userData.username,
          password: this.userData.password
        };
        
        this.authService.login(loginCredentials).subscribe({
          next: () => {
            this.loading = false;
            this.successMessage = 'Compte créé avec succès ! Redirection en cours...';
            setTimeout(() => {
              this.router.navigate(['/dashboard']);
            }, 1500);
          },
          error: () => {
             this.loading = false;
             this.successMessage = 'Compte créé ! Veuillez vous connecter.';
             setTimeout(() => {
               this.router.navigate(['/login']);
             }, 1500);
          }
        });
      },
      error: (err) => {
        this.loading = false;
        if (err.error && typeof err.error === 'object') {
          const messages: string[] = [];
          for (const key of Object.keys(err.error)) {
            const val = err.error[key];
            const fieldLabel = key === 'username' ? 'Nom d\'utilisateur' 
                              : key === 'password' ? 'Mot de passe' 
                              : key === 'email' ? 'Email' 
                              : key;
            const errorList = Array.isArray(val) ? val : [val];
            for (const msg of errorList) {
              messages.push(`${fieldLabel} : ${msg}`);
            }
          }
          this.error = messages.join('\n');
        } else {
          this.error = 'Erreur lors de l\'inscription. Veuillez réessayer.';
        }
      }
    });
  }
}