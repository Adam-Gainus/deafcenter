import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.page.html',
  styleUrls: ['./sign-up.page.scss'],
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonList,
    IonText,
    IonTitle,
    IonToolbar,
    FormsModule,
    RouterLink,
  ],
})
export class SignUpPage {
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly errorMessage = signal('');
  protected readonly done = signal(false);

  private readonly auth = inject(AuthService);

  protected async signUp(): Promise<void> {
    this.errorMessage.set('');

    if (this.password().length < 15) {
      this.errorMessage.set('The password must have at least 15 characters.');
      return;
    }
    if (this.password() !== this.confirmPassword()) {
      this.errorMessage.set('The 2 passwords are not the same.');
      return;
    }

    try {
      await this.auth.signUp(this.email(), this.password());
      this.done.set(true);
    } catch {
      this.errorMessage.set('Could not create the account. Maybe this email already has an account.');
    }
  }
}
