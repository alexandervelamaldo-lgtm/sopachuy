import { User } from '../types';

const STORAGE_KEY = 'sopachuy_users';

// Seed users
const SEED_USERS: User[] = [
  { id: '1', username: 'admin', password: 'admin', name: 'Administrador', role: 'admin' },
  { id: '2', username: 'mozo', password: 'mozo123', name: 'Juan Pérez', role: 'waiter' },
  { id: '3', username: 'cajero', password: 'cajero123', name: 'Ana Gomez', role: 'cashier' },
];

const getUsers = (): User[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_USERS));
    return SEED_USERS;
  }
  return JSON.parse(stored);
};

const createUser = (user: Omit<User, 'id'>): User => {
  const users = getUsers();
  if (users.find(u => u.username === user.username)) {
    throw new Error('El nombre de usuario ya existe');
  }
  const newUser = { ...user, id: Date.now().toString() };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  return newUser;
};

const updateUser = (id: string, updates: Partial<User>): User => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) throw new Error('Usuario no encontrado');
  
  const updated = { ...users[index], ...updates };
  users[index] = updated;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  return updated;
};

const deleteUser = (id: string): void => {
  const users = getUsers();
  // Prevent deleting the last admin
  const userToDelete = users.find(u => u.id === id);
  if (userToDelete?.role === 'admin' && users.filter(u => u.role === 'admin').length <= 1) {
    throw new Error('No se puede eliminar al último administrador');
  }
  
  const filtered = users.filter(u => u.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const userService = {
  getUsers,
  createUser,
  updateUser,
  deleteUser
};
