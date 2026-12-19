import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Calendar } from '@capacitor/calendar';
import { Capacitor } from '@capacitor/core';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  AlertController,
  IonCard,
  IonCardContent,
  IonButton,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendar } from 'ionicons/icons';

import type { CenterEvent, EventCategory } from '../../../models/center-event';
import { EventService } from '../../../services/events.service';

@Component({
  selector: 'app-events',
  templateUrl: './events.page.html',
  styleUrls: ['./events.page.scss'],
  imports: [
    DatePipe,
    FormsModule,
    IonButton,
    IonBadge,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonIcon,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
  ],
})
export class EventsPage implements ViewWillEnter {
  protected readonly events = signal<CenterEvent[]>([]);
  protected readonly category = signal<EventCategory | 'all'>('all');
  protected readonly shownEvents = computed(() =>
    this.category() === 'all' ? this.events() : this.events().filter((event) => event.category === this.category()),
  );
  protected readonly canAddToCalendar = Capacitor.isNativePlatform();

  private readonly eventService = inject(EventService);
  private readonly alertController = inject(AlertController);

  constructor() {
    addIcons({ calendar });
  }

  async ionViewWillEnter(): Promise<void> {
    this.events.set(await this.eventService.getUpcoming());
  }
  protected async addToCalendar(event: CenterEvent): Promise<void> {
    const permission = await Calendar.requestPermissions({ permissions: ['writeCalendar'] });
    if (permission.writeCalendar !== 'granted') {
      const alert = await this.alertController.create({
        header: 'Calendar access is off',
        message: 'To add events, open Settings, tap Sanderson Center, then Calendars, and allow access.',
        buttons: ['OK'],
      });
      await alert.present();
      return;
    }
    try {
      await Calendar.createEventInteractively({
        title: event.title,
        location: event.place,
        notes: event.details,
        startDate: event.start.getTime(),
        endDate: event.end.getTime(),
      });
    } catch {
      //the user closed the calendar screen without saving, nothing to do.
    }
  }
}
