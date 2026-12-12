import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { StaffRole } from '../../../models/staff-role';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-invite-staff',
  templateUrl: './invite-staff.page.html',
  styleUrls: ['./invite-staff.page.scss'],
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonList,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
    FormsModule,
  ],
})
export class InviteStaffPage {
  protected readonly auth = inject(AuthService);
  protected readonly email = signal('');
  protected readonly role = signal<StaffRole>('staff');
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected async invite(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    const email = this.email().trim();
    if (!email.includes('@')) {
      this.errorMessage.set('Please type a real email address.');
      return;
    }

    try {
      await this.auth.inviteStaff(email, this.role());
      this.successMessage.set(`Invite saved for ${email}. Tell them to sign up with this email.`);
      this.email.set('');
    } catch {
      this.errorMessage.set('Could not save the invite. Please try again.');
    }
  }
}
