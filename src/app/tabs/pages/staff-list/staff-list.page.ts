import { Component, inject, signal } from '@angular/core';
import type { ViewWillEnter } from '@ionic/angular';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { StaffMember } from '../../../models/staff-role';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-staff-list',
  templateUrl: './staff-list.page.html',
  styleUrls: ['./staff-list.page.scss'],
  imports: [
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class StaffListPage implements ViewWillEnter {
  protected readonly auth = inject(AuthService);
  protected readonly staff = signal<StaffMember[]>([]);
  protected readonly errorMessage = signal('');

  private readonly alertController = inject(AlertController);

  async ionViewWillEnter(): Promise<void> {
    await this.loadStaff();
  }

  protected canRemove(member: StaffMember): boolean {
    if (member.uid === this.auth.user()?.uid) {
      return false;
    }
    return member.role !== 'director' || this.auth.role() === 'director';
  }

  protected async remove(member: StaffMember): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Remove staff?',
      message: `${member.name ?? member.email} will lose staff access.`,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Remove', role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'confirm') {
      return;
    }

    try {
      await this.auth.removeStaff(member.uid);
      await this.loadStaff();
    } catch {
      this.errorMessage.set('Could not remove this person. Please try again.');
    }
  }

  private async loadStaff(): Promise<void> {
    this.staff.set(await this.auth.getStaff());
  }
}
