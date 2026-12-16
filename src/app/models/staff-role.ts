export type StaffRole = 'staff' | 'manager' | 'director';
export interface StaffMember {
  uid: string;
  name?: string;
  email?: string;
  role: StaffRole;
}
