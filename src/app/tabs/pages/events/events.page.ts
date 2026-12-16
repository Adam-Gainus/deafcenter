import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { CenterEvent, EventCategory } from '../../../models/center-event';
import { EventService } from '../../../services/events.service';

@Component({
  selector: 'app-events',
  templateUrl: './events.page.html',
  styleUrls: ['./events.page.scss'],
  imports: [
    DatePipe,
    FormsModule,
    IonBadge,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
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

  private readonly eventService = inject(EventService);

  async ionViewWillEnter(): Promise<void> {
    this.events.set(await this.eventService.getUpcoming());
  }
}
