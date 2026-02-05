// ============================================
// AUTHENTICATION SYSTEM
// Mock authentication using localStorage
// ============================================

class AuthSystem {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    // Load current session
    const session = localStorage.getItem('campusai_session');
    if (session) {
      this.currentUser = JSON.parse(session);
    }

    // Initialize mock users if not exists
    if (!localStorage.getItem('campusai_users')) {
      this.initializeMockUsers();
    }
  }

  initializeMockUsers() {
    const mockUsers = [
      {
        id: 'student1',
        email: 'student@campus.edu',
        password: 'student123',
        name: 'Rahul Kumar',
        role: 'student',
        rollNo: 'CS21B001',
        department: 'Computer Science'
      },
      {
        id: 'admin1',
        email: 'admin@campus.edu',
        password: 'admin123',
        name: 'Dr. Priya Sharma',
        role: 'admin',
        department: 'Administration'
      },
      {
        id: 'student2',
        email: 'priya@campus.edu',
        password: 'student123',
        name: 'Priya Patel',
        role: 'student',
        rollNo: 'EC21B042',
        department: 'Electronics'
      }
    ];
    localStorage.setItem('campusai_users', JSON.stringify(mockUsers));
  }

  login(email, password) {
    const users = JSON.parse(localStorage.getItem('campusai_users'));
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      // Don't store password in session
      const { password, ...userSession } = user;
      this.currentUser = userSession;
      localStorage.setItem('campusai_session', JSON.stringify(userSession));
      return { success: true, user: userSession };
    }
    
    return { success: false, message: 'Invalid email or password' };
  }

  signup(userData) {
    const users = JSON.parse(localStorage.getItem('campusai_users'));
    
    // Check if email already exists
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'Email already registered' };
    }

    // Create new user
    const newUser = {
      id: 'user_' + Date.now(),
      ...userData,
      role: userData.role || 'student'
    };

    users.push(newUser);
    localStorage.setItem('campusai_users', JSON.stringify(users));

    // Auto login
    const { password, ...userSession } = newUser;
    this.currentUser = userSession;
    localStorage.setItem('campusai_session', JSON.stringify(userSession));

    return { success: true, user: userSession };
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('campusai_session');
    window.location.href = 'index.html';
  }

  isAuthenticated() {
    return this.currentUser !== null;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  requireAuth(requiredRole = null) {
    if (!this.isAuthenticated()) {
      window.location.href = 'login.html';
      return false;
    }

    if (requiredRole && this.currentUser.role !== requiredRole) {
      window.location.href = 'index.html';
      return false;
    }

    return true;
  }

  isAdmin() {
    return this.currentUser && this.currentUser.role === 'admin';
  }

  isStudent() {
    return this.currentUser && this.currentUser.role === 'student';
  }
}

// Global auth instance
const auth = new AuthSystem();
