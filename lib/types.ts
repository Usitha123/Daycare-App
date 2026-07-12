export type UserRole = 'admin' | 'manager' | 'teacher' | 'caregiver' | 'parent';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type ActivityType = 'meal' | 'nap' | 'potty' | 'mood' | 'health' | 'curriculum';
export type ExpenseCategory = 'supplies' | 'food' | 'maintenance' | 'utilities' | 'rent' | 'salaries' | 'other';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';
export type PaymentStatus = 'completed' | 'pending' | 'failed';
export type PaymentMethod = 'bank_transfer' | 'credit_card' | 'cash' | 'cheque' | 'online';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskCategory = 'cleaning' | 'meals' | 'health' | 'education' | 'play' | 'other';
export type RegistrationStatus = 'pending' | 'approved' | 'rejected';
export type StaffStatus = 'on_duty' | 'off' | 'break';
export type ChildStatus = 'checked_in' | 'checked_out';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Child {
  id: string;
  full_name: string;
  date_of_birth: string;
  parent_id: string | null;
  class_id: string | null;
  monthly_fee: number;
  enrolled_at: string;
  status: ChildStatus;
  notes: string | null;
  created_at: string;
  parent?: Profile | null;
  class?: Class | null;
}

export interface Class {
  id: string;
  name: string;
  min_age_months: number;
  max_age_months: number;
  teacher_id: string | null;
  capacity: number;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  child_id: string;
  date: string;
  status: AttendanceStatus;
  checked_in_by: string | null;
  notes: string | null;
  created_at: string;
  child?: Child | null;
}

export interface ActivityLog {
  id: string;
  child_id: string;
  type: ActivityType;
  detail: string | null;
  logged_by: string | null;
  logged_at: string;
  child?: Child | null;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string | null;
  amount: number;
  expense_date: string;
  created_by: string | null;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_no: string;
  child_id: string;
  parent_id: string;
  amount: number;
  due_date: string;
  status: InvoiceStatus;
  created_at: string;
  child?: Child | null;
  parent?: Profile | null;
}

export interface Payment {
  id: string;
  invoice_id: string | null;
  child_id: string;
  parent_id: string;
  amount: number;
  method: PaymentMethod;
  payment_date: string;
  status: PaymentStatus;
  created_at: string;
  child?: Child | null;
  parent?: Profile | null;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  category: TaskCategory;
  assigned_to: string | null;
  due_date: string;
  due_time: string | null;
  done: boolean;
  created_by: string | null;
  created_at: string;
}

export interface Staff {
  id: string;
  profile_id: string;
  role: string;
  shift_start: string;
  shift_end: string;
  status: StaffStatus;
  created_at: string;
  profile?: Profile | null;
}

export interface Registration {
  id: string;
  child_name: string;
  parent_name: string;
  parent_id: string | null;
  age: string;
  status: RegistrationStatus;
  applied_date: string;
  created_at: string;
}

export interface AdditionalPayment {
  id: string;
  child_id: string;
  activity_name: string;
  amount: number;
  payment_date: string;
  method: PaymentMethod;
  status: PaymentStatus;
  notes: string | null;
  created_at: string;
  child?: Child | null;
}
