
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
}

export interface Project {
  id: string;
  name: string;
  userId: string; 
  color?: string; 
  createdAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string; 
  completed: boolean; 
  priority: 1 | 2 | 3 | 4; 
  dueDate?: Date | null;
  projectId?: string; 
  userId: string;
  createdAt: Date;
}
