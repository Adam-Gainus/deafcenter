import { computed, Injectable, signal } from '@angular/core';
import type { User } from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';

import { auth, db } from '../firebase';
import type { StaffMember, StaffRole } from '../models/staff-role';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);
  readonly role = signal<StaffRole | null>(null);
  readonly isStaff = computed(() => this.role() !== null);
  readonly isApprover = computed(() => this.role() === 'manager' || this.role() === 'director');

  constructor() {
    onAuthStateChanged(auth, async (user) => {
      this.user.set(user);
      this.role.set(user ? await this.loadRole(user) : null);
    });
  }

  async logIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async logOut(): Promise<void> {
    await signOut(auth);
  }

  async signUp(email: string, password: string): Promise<void> {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await sendEmailVerification(user);
    await signOut(auth);
  }

  async inviteStaff(email: string, role: StaffRole): Promise<void> {
    const cleanEmail = email.trim().toLowerCase();
    await setDoc(doc(db, 'invites', cleanEmail), { role });
  }

  async getStaff(): Promise<StaffMember[]> {
    const snapshot = await getDocs(collection(db, 'staff'));
    return snapshot.docs.map((staffDoc) => ({
      uid: staffDoc.id,
      name: staffDoc.data()['name'],
      email: staffDoc.data()['email'],
      role: staffDoc.data()['role'] ?? 'staff',
    }));
  }

  async removeStaff(uid: string): Promise<void> {
    await deleteDoc(doc(db, 'staff', uid));
  }

  private async loadRole(user: User): Promise<StaffRole | null> {
    const staffDoc = await getDoc(doc(db, 'staff', user.uid));
    if (!staffDoc.exists()) {
      return this.joinFromInvite(user);
    }
    return staffDoc.data()['role'] ?? 'staff';
  }

  private async joinFromInvite(user: User): Promise<StaffRole | null> {
    if (!user.emailVerified || !user.email) {
      return null;
    }
    const inviteRef = doc(db, 'invites', user.email.toLowerCase());
    const invite = await getDoc(inviteRef);
    if (!invite.exists()) {
      return null;
    }
    const role: StaffRole = invite.data()['role'];
    await setDoc(doc(db, 'staff', user.uid), { role, email: user.email });
    await deleteDoc(inviteRef);
    return role;
  }
}
