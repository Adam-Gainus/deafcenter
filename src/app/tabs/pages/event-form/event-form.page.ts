import { formatDate } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { EventCategory } from '../../../models/center-event';
import { AuthService } from '../../../services/auth.service';
import { EventService } from '../../../services/events.service';

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.page.html',
  styleUrls: ['./event-form.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonInput,
    IonItem,
    IonList,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTextarea,
  ],
})
export class EventFormPage implements OnInit {
  protected readonly title = signal('');
  protected readonly category = signal<EventCategory>('workshop');
  protected readonly start = signal('');
  protected readonly end = signal('');
  protected readonly place = signal('');
  protected readonly details = signal('');
  protected readonly eventId = signal<string | null>(null);
  protected readonly errorMessage = signal('');

  private readonly eventService = inject(EventService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.eventId.set(id);
    const event = await this.eventService.getEvent(id);
    if (!event) {
      this.errorMessage.set('This event was not found. Maybe it was deleted.');
      return;
    }
    this.title.set(event.title);
    this.category.set(event.category);
    this.start.set(formatDate(event.start, "yyyy-MM-dd'T'HH:mm", 'en-US'));
    this.end.set(formatDate(event.end, "yyyy-MM-dd'T'HH:mm", 'en-US'));
    this.place.set(event.place);
    this.details.set(event.details);
  }

  protected async save(): Promise<void> {
    this.errorMessage.set('');

    const start = new Date(this.start());
    const end = new Date(this.end());

    if (!this.title() || !this.start() || !this.end() || !this.place()) {
      this.errorMessage.set('Please fill in the title, start, end, and place.');
      return;
    }
    if (end <= start) {
      this.errorMessage.set('The end must be after the start.');
      return;
    }

    const changes = {
      title: this.title(),
      category: this.category(),
      start,
      end,
      place: this.place(),
      details: this.details(),
    };

    try {
      const id = this.eventId();
      if (id) {
        await this.eventService.updateEvent(id, changes);
      } else {
        await this.eventService.addEvent({ ...changes, status: this.auth.isApprover() ? 'scheduled' : 'pending' });
      }
      await this.router.navigateByUrl('/tabs/staff');
    } catch {
      this.errorMessage.set('Could not save the event. Please try again.');
    }
  }
}
