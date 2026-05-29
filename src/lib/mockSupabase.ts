// Mock Supabase Database & Auth Service with LocalStorage persistence and Real-time PubSub simulation.

export interface Profile {
  id: string;
  email: string;
  role: 'student' | 'teacher';
  full_name: string;
  avatar_url: string;
  college_name?: string;
  department?: string;
  year?: string;
  section?: string;
  bio?: string;
  skills?: string[];
  linkedin_url?: string;
  github_url?: string;
  subjects_taught?: string;
  experience?: string;
  points: number;
  password?: string;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  image_url?: string;
  created_at: string;
  likes_count: number;
  comments_count: number;
  bookmarks_count: number;
  user?: Profile;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: Profile;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  category: 'hackathon' | 'workshop' | 'seminar' | 'other';
  organizer_id: string;
  banner_url: string;
  seats_limit: number;
  seats_remaining: number;
  created_at: string;
  organizer?: Profile;
}

export interface Query {
  id: string;
  student_id: string;
  subject: string;
  content: string;
  status: 'unanswered' | 'answered';
  created_at: string;
  student?: Profile;
}

export interface QueryAnswer {
  id: string;
  query_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: Profile;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string;
  tech_stack: string[];
  github_url?: string;
  live_url?: string;
  thumbnail_url: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  creator?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string;
  action_type: 'like' | 'comment' | 'rsvp' | 'answer' | 'event' | 'system';
  content: string;
  read: boolean;
  created_at: string;
  actor?: Profile;
}

// Initial seed data
const SEED_PROFILES: Profile[] = [
  {
    id: 'user-prof-1',
    email: 'alok.mishra@college.edu',
    role: 'teacher',
    full_name: 'Prof. Alok Mishra',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    department: 'Computer Science',
    subjects_taught: 'Web Architectures, Artificial Intelligence',
    experience: '12 Years',
    bio: 'Academic researcher and open-source enthusiast. Always keen to help students build production-ready projects.',
    linkedin_url: 'https://linkedin.com/in/mock-prof-alok',
    points: 150
  },
  {
    id: 'user-stud-1',
    email: 'rahul.verma@student.edu',
    role: 'student',
    full_name: 'Rahul Verma',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    college_name: 'Kattankulathur – Chennai',
    department: 'Computer Science & Engineering',
    year: '3rd Year',
    section: 'A',
    bio: 'React developer | UI Designer. Building Next-Gen tools for students.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Framer Motion'],
    github_url: 'https://github.com/mock-rahul',
    linkedin_url: 'https://linkedin.com/in/mock-rahul',
    points: 480
  },
  {
    id: 'user-stud-2',
    email: 'priya.sharma@student.edu',
    role: 'student',
    full_name: 'Priya Sharma',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    college_name: 'Ramapuram – Chennai',
    department: 'Electronics & Communication',
    year: '2nd Year',
    section: 'B',
    bio: 'IoT explorer and programming hobbyist. Loves Python and hardware hacking.',
    skills: ['Python', 'Arduino', 'Raspberry Pi', 'C++'],
    github_url: 'https://github.com/mock-priya',
    points: 320
  }
];

const SEED_POSTS: Post[] = [
  {
    id: 'post-1',
    user_id: 'user-stud-1',
    content: 'Just launched the preview of CampusXConnect! 🚀 It uses React, Vite, Framer Motion, and Tailwind CSS. Feel free to try it out and leave your feedback on the project tab. Special thanks to Prof. Alok Mishra for guiding me on the backend architecture!',
    image_url: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    likes_count: 24,
    comments_count: 3,
    bookmarks_count: 5
  },
  {
    id: 'post-2',
    user_id: 'user-prof-1',
    content: 'Academic Notice: Reminding all CSE 3rd Year students that the final proposal submission for Capstone Projects is scheduled for this Friday. Ensure you specify your team members and tech stacks in details. Reach out in the queries section if you have doubts.',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    likes_count: 15,
    comments_count: 1,
    bookmarks_count: 2
  }
];

const SEED_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    post_id: 'post-1',
    user_id: 'user-prof-1',
    content: 'Excellent work Rahul! The interface looks clean and highly intuitive. Let’s integrate real-time chats next.',
    created_at: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'comment-2',
    post_id: 'post-1',
    user_id: 'user-stud-2',
    content: 'This looks so awesome! Is the repository open for contributions? I would love to add some IoT tracking features for events.',
    created_at: new Date(Date.now() - 1 * 60 * 65 * 1000).toISOString()
  },
  {
    id: 'comment-3',
    post_id: 'post-1',
    user_id: 'user-stud-1',
    content: 'Thank you Professor! @Priya yes, the repo is open. I’ve linked it in the projects page!',
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  }
];

const SEED_EVENTS: Event[] = [
  {
    id: 'event-1',
    title: 'SRM GenAI Hackathon 2026',
    description: 'A 24-hour hackathon focused on building intelligent agents and AI assistants using large language models. Prizes worth Rs. 50,000 up for grabs!',
    date: '2026-06-12',
    time: '09:00 AM',
    venue: 'Main Seminar Hall, CSE Block',
    category: 'hackathon',
    organizer_id: 'user-prof-1',
    banner_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
    seats_limit: 100,
    seats_remaining: 42,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'event-2',
    title: 'Modern Web Architectures Workshop',
    description: 'Learn single page application best practices, state management with Jotai/Zustand, and edge rendering with Professor Alok Mishra.',
    date: '2026-06-18',
    time: '02:00 PM',
    venue: 'CS Lab 3, 2nd Floor',
    category: 'workshop',
    organizer_id: 'user-prof-1',
    banner_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800',
    seats_limit: 50,
    seats_remaining: 12,
    created_at: new Date().toISOString()
  }
];

const SEED_QUERIES: Query[] = [
  {
    id: 'query-1',
    student_id: 'user-stud-2',
    subject: 'Python',
    content: 'What is the most memory-efficient way to parse large JSON feeds in Python? Standard `json.load()` overflows on my 500MB telemetry logs.',
    status: 'answered',
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'query-2',
    student_id: 'user-stud-1',
    subject: 'React & Vite',
    content: 'Is there a way to force Vite to load certain modules statically instead of code-splitting them, without manually changing webpack chunks? I need it for some offline loading pages.',
    status: 'unanswered',
    created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_QUERY_ANSWERS: QueryAnswer[] = [
  {
    id: 'answer-1',
    query_id: 'query-1',
    author_id: 'user-prof-1',
    content: 'For large datasets, you should avoid loading the entire file in memory at once. Use a streaming parser like `ijson` which works in a lazy fashion, yielding tokens iteratively. Or look into Python`s `json.JSONDecoder.raw_decode` combined with line-delimited JSON (JSON Lines).',
    created_at: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    user_id: 'user-stud-1',
    title: 'CampusXConnect Web App',
    description: 'A professional platform designed using Vite, React, Framer Motion, and Tailwind CSS. Features profiles, social posting, events registration, and direct queries to faculty.',
    tech_stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Framer Motion'],
    github_url: 'https://github.com/mock-rahul/campus-connect',
    live_url: 'https://campus-connect.vercel.app',
    thumbnail_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    likes_count: 32,
    comments_count: 3,
    created_at: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'proj-2',
    user_id: 'user-stud-2',
    title: 'Smart Lab Humidity Controller',
    description: 'IoT NodeMCU ESP8266 controller that queries local weather forecasts and dynamically regulates humidity levels in the biology lab using PID loops.',
    tech_stack: ['Python', 'C++', 'Arduino', 'ESP8266', 'IoT'],
    github_url: 'https://github.com/mock-priya/smart-lab',
    thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    likes_count: 18,
    comments_count: 0,
    created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    user_id: 'user-stud-1',
    actor_id: 'user-prof-1',
    action_type: 'comment',
    content: 'Prof. Alok Mishra commented on your post.',
    read: false,
    created_at: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'notif-2',
    user_id: 'user-stud-2',
    actor_id: 'user-prof-1',
    action_type: 'answer',
    content: 'Prof. Alok Mishra answered your question about Python parsing.',
    read: true,
    created_at: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString()
  }
];

type Subscriber = (data: any) => void;
const subscribers: Record<string, Set<Subscriber>> = {};

class MockSupabaseService {
  public getStorageItem<T>(key: string, initial: T): T {
    const val = localStorage.getItem(`cc_${key}`);
    if (!val) {
      localStorage.setItem(`cc_${key}`, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(val);
  }

  public setStorageItem<T>(key: string, data: T) {
    localStorage.setItem(`cc_${key}`, JSON.stringify(data));
    this.notifySubscribers(key, data);
  }

  public subscribe(channel: string, callback: Subscriber) {
    if (!subscribers[channel]) {
      subscribers[channel] = new Set();
    }
    subscribers[channel].add(callback);
    return {
      unsubscribe: () => {
        subscribers[channel].delete(callback);
      }
    };
  }

  private notifySubscribers(channel: string, data: any) {
    if (subscribers[channel]) {
      subscribers[channel].forEach(cb => cb(data));
    }
  }

  public getCurrentUser(): Profile | null {
    const session = localStorage.getItem('cc_session');
    if (!session) return null;
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return profiles.find(p => p.id === session) || null;
  }

  public signup(email: string, role: 'student' | 'teacher', password?: string): { user: Profile | null; error: string | null } {
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    if (profiles.some(p => p.email === email)) {
      return { user: null, error: 'This email is already registered. Please sign in or use a different email.' };
    }
    const newId = `user-${Math.random().toString(36).substring(2, 9)}`;
    const newProfile: Profile = {
      id: newId,
      email,
      role,
      full_name: '',
      avatar_url: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`,
      points: 50,
      password: password
    };
    profiles.push(newProfile);
    this.setStorageItem('profiles', profiles);
    localStorage.setItem('cc_session', newId);
    return { user: newProfile, error: null };
  }

  public login(email: string, password?: string): { user: Profile | null; error: string | null } {
    const cleanEmail = email.toLowerCase().trim();
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    const user = profiles.find(p => p.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { user: null, error: 'User not found. Please sign up.' };
    }
    const expectedPassword = user.password || 'password';
    if (password && expectedPassword !== password) {
      return { user: null, error: 'Invalid password. Hint: Try "password" for seeded profiles.' };
    }
    localStorage.setItem('cc_session', user.id);
    return { user, error: null };
  }

  public logout() {
    localStorage.removeItem('cc_session');
  }

  public updateProfile(profileUpdates: Partial<Profile>): Profile {
    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('Not logged in');
    
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    const updatedProfiles = profiles.map(p => {
      if (p.id === currentUser.id) {
        return { ...p, ...profileUpdates };
      }
      return p;
    });
    this.setStorageItem('profiles', updatedProfiles);
    return updatedProfiles.find(p => p.id === currentUser.id)!;
  }

  public getProfileById(id: string): Profile | null {
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return profiles.find(p => p.id === id) || null;
  }

  public addPoints(userId: string, points: number, reason: string) {
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    const updatedProfiles = profiles.map(p => {
      if (p.id === userId) {
        return { ...p, points: (p.points || 0) + points };
      }
      return p;
    });
    this.setStorageItem('profiles', updatedProfiles);
    
    if (userId !== this.getCurrentUser()?.id) {
      this.sendNotification(userId, 'system', `You received ${points} points for: ${reason}`);
    }
  }

  public getPosts(): Post[] {
    const posts = this.getStorageItem<Post[]>('posts', SEED_POSTS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return posts.map(post => ({
      ...post,
      user: profiles.find(p => p.id === post.user_id)
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createPost(content: string, imageUrl?: string): Post {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const posts = this.getStorageItem<Post[]>('posts', SEED_POSTS);
    const newPost: Post = {
      id: `post-${Math.random().toString(36).substring(2, 9)}`,
      user_id: user.id,
      content,
      image_url: imageUrl,
      created_at: new Date().toISOString(),
      likes_count: 0,
      comments_count: 0,
      bookmarks_count: 0
    };
    posts.push(newPost);
    this.setStorageItem('posts', posts);
    this.addPoints(user.id, 10, 'Creating a feed post');
    return { ...newPost, user };
  }

  public toggleLikePost(postId: string): { likesCount: number; isLiked: boolean } {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const likes = this.getStorageItem<string[]>(`likes_${postId}`, []);
    const posts = this.getStorageItem<Post[]>('posts', SEED_POSTS);
    
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) throw new Error('Post not found');
    
    const index = likes.indexOf(user.id);
    let isLiked = false;
    if (index === -1) {
      likes.push(user.id);
      isLiked = true;
      posts[postIndex].likes_count += 1;
      
      const postAuthorId = posts[postIndex].user_id;
      if (postAuthorId !== user.id) {
        this.sendNotification(postAuthorId, 'like', `${user.full_name || 'Someone'} liked your post.`);
        this.addPoints(postAuthorId, 2, 'Receiving a like');
      }
    } else {
      likes.splice(index, 1);
      posts[postIndex].likes_count = Math.max(0, posts[postIndex].likes_count - 1);
    }
    
    this.setStorageItem(`likes_${postId}`, likes);
    this.setStorageItem('posts', posts);
    return { likesCount: posts[postIndex].likes_count, isLiked };
  }

  public isPostLiked(postId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    const likes = this.getStorageItem<string[]>(`likes_${postId}`, []);
    return likes.includes(user.id);
  }

  public getComments(postId: string): Comment[] {
    const comments = this.getStorageItem<Comment[]>('comments', SEED_COMMENTS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return comments
      .filter(c => c.post_id === postId)
      .map(c => ({
        ...c,
        user: profiles.find(p => p.id === c.user_id)
      }))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  public addComment(postId: string, content: string): Comment {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const comments = this.getStorageItem<Comment[]>('comments', SEED_COMMENTS);
    const posts = this.getStorageItem<Post[]>('posts', SEED_POSTS);
    
    const newComment: Comment = {
      id: `comment-${Math.random().toString(36).substring(2, 9)}`,
      post_id: postId,
      user_id: user.id,
      content,
      created_at: new Date().toISOString()
    };
    
    comments.push(newComment);
    this.setStorageItem('comments', comments);
    
    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex !== -1) {
      posts[postIndex].comments_count += 1;
      this.setStorageItem('posts', posts);
      
      const postAuthorId = posts[postIndex].user_id;
      if (postAuthorId !== user.id) {
        this.sendNotification(postAuthorId, 'comment', `${user.full_name || 'Someone'} commented on your post.`);
        this.addPoints(postAuthorId, 5, 'Receiving a comment');
      }
    }
    return { ...newComment, user };
  }

  public toggleBookmark(postId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const bookmarks = this.getStorageItem<string[]>(`bookmarks_${user.id}`, []);
    const index = bookmarks.indexOf(postId);
    let isBookmarked = false;
    
    if (index === -1) {
      bookmarks.push(postId);
      isBookmarked = true;
    } else {
      bookmarks.splice(index, 1);
    }
    
    this.setStorageItem(`bookmarks_${user.id}`, bookmarks);
    return isBookmarked;
  }

  public isPostBookmarked(postId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    const bookmarks = this.getStorageItem<string[]>(`bookmarks_${user.id}`, []);
    return bookmarks.includes(postId);
  }

  public getBookmarkedPosts(): Post[] {
    const user = this.getCurrentUser();
    if (!user) return [];
    const bookmarks = this.getStorageItem<string[]>(`bookmarks_${user.id}`, []);
    const posts = this.getPosts();
    return posts.filter(p => bookmarks.includes(p.id));
  }

  public getEvents(): Event[] {
    const events = this.getStorageItem<Event[]>('events', SEED_EVENTS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return events.map(event => ({
      ...event,
      organizer: profiles.find(p => p.id === event.organizer_id)
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  public createEvent(eventData: Omit<Event, 'id' | 'organizer_id' | 'seats_remaining' | 'created_at' | 'organizer'>): Event {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'teacher') throw new Error('Unauthorized');
    
    const events = this.getStorageItem<Event[]>('events', SEED_EVENTS);
    const newEvent: Event = {
      ...eventData,
      id: `event-${Math.random().toString(36).substring(2, 9)}`,
      organizer_id: user.id,
      seats_remaining: eventData.seats_limit,
      created_at: new Date().toISOString()
    };
    events.push(newEvent);
    this.setStorageItem('events', events);
    
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    profiles.filter(p => p.role === 'student').forEach(student => {
      this.sendNotification(student.id, 'event', `New campus event: "${newEvent.title}" organized by ${user.full_name}.`);
    });
    return { ...newEvent, organizer: user };
  }

  public deleteEvent(eventId: string) {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const events = this.getStorageItem<Event[]>('events', SEED_EVENTS);
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) throw new Error('Event not found');
    if (events[index].organizer_id !== user.id) throw new Error('Unauthorized');
    
    events.splice(index, 1);
    this.setStorageItem('events', events);
  }

  public registerForEvent(eventId: string): { success: boolean; seatsRemaining: number } {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const registrants = this.getStorageItem<string[]>(`rsvps_${eventId}`, []);
    const events = this.getStorageItem<Event[]>('events', SEED_EVENTS);
    const eventIndex = events.findIndex(e => e.id === eventId);
    
    if (eventIndex === -1) throw new Error('Event not found');
    const event = events[eventIndex];
    
    if (registrants.includes(user.id)) {
      const userIndex = registrants.indexOf(user.id);
      registrants.splice(userIndex, 1);
      event.seats_remaining = Math.min(event.seats_limit, event.seats_remaining + 1);
    } else {
      if (event.seats_remaining <= 0) {
        return { success: false, seatsRemaining: 0 };
      }
      registrants.push(user.id);
      event.seats_remaining = Math.max(0, event.seats_remaining - 1);
      this.addPoints(user.id, 15, 'Registering for an event');
    }
    
    this.setStorageItem(`rsvps_${eventId}`, registrants);
    this.setStorageItem('events', events);
    return { success: true, seatsRemaining: event.seats_remaining };
  }

  public getEventRegistrants(eventId: string): Profile[] {
    const registrants = this.getStorageItem<string[]>(`rsvps_${eventId}`, []);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return profiles.filter(p => registrants.includes(p.id));
  }

  public isRegisteredForEvent(eventId: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    const registrants = this.getStorageItem<string[]>(`rsvps_${eventId}`, []);
    return registrants.includes(user.id);
  }

  public getQueries(): Query[] {
    const queries = this.getStorageItem<Query[]>('queries', SEED_QUERIES);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return queries.map(q => ({
      ...q,
      student: profiles.find(p => p.id === q.student_id)
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public askQuery(subject: string, content: string): Query {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const queries = this.getStorageItem<Query[]>('queries', SEED_QUERIES);
    const newQuery: Query = {
      id: `query-${Math.random().toString(36).substring(2, 9)}`,
      student_id: user.id,
      subject,
      content,
      status: 'unanswered',
      created_at: new Date().toISOString()
    };
    
    queries.push(newQuery);
    this.setStorageItem('queries', queries);
    return { ...newQuery, student: user };
  }

  public getQueryAnswers(queryId: string): QueryAnswer[] {
    const answers = this.getStorageItem<QueryAnswer[]>('query_answers', SEED_QUERY_ANSWERS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return answers
      .filter(a => a.query_id === queryId)
      .map(a => ({
        ...a,
        author: profiles.find(p => p.id === a.author_id)
      }))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  public answerQuery(queryId: string, content: string): QueryAnswer {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const answers = this.getStorageItem<QueryAnswer[]>('query_answers', SEED_QUERY_ANSWERS);
    const queries = this.getStorageItem<Query[]>('queries', SEED_QUERIES);
    
    const newAnswer: QueryAnswer = {
      id: `answer-${Math.random().toString(36).substring(2, 9)}`,
      query_id: queryId,
      author_id: user.id,
      content,
      created_at: new Date().toISOString()
    };
    
    answers.push(newAnswer);
    this.setStorageItem('query_answers', answers);
    
    const qIndex = queries.findIndex(q => q.id === queryId);
    if (qIndex !== -1) {
      queries[qIndex].status = 'answered';
      this.setStorageItem('queries', queries);
      
      const studentId = queries[qIndex].student_id;
      this.sendNotification(studentId, 'answer', `${user.full_name || 'A teacher'} answered your question.`);
      this.addPoints(user.id, 30, 'Answering a student query');
    }
    return { ...newAnswer, author: user };
  }

  public getProjects(): Project[] {
    const projects = this.getStorageItem<Project[]>('projects', SEED_PROJECTS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return projects.map(p => ({
      ...p,
      creator: profiles.find(pr => pr.id === p.user_id)
    })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public addProject(projectData: Omit<Project, 'id' | 'user_id' | 'likes_count' | 'comments_count' | 'created_at' | 'creator'>): Project {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');
    
    const projects = this.getStorageItem<Project[]>('projects', SEED_PROJECTS);
    const newProject: Project = {
      ...projectData,
      id: `proj-${Math.random().toString(36).substring(2, 9)}`,
      user_id: user.id,
      likes_count: 0,
      comments_count: 0,
      created_at: new Date().toISOString()
    };
    
    projects.push(newProject);
    this.setStorageItem('projects', projects);
    this.addPoints(user.id, 50, 'Showcasing a new project');
    return { ...newProject, creator: user };
  }

  public getNotifications(): Notification[] {
    const user = this.getCurrentUser();
    if (!user) return [];
    const notifications = this.getStorageItem<Notification[]>('notifications', SEED_NOTIFICATIONS);
    const profiles = this.getStorageItem<Profile[]>('profiles', SEED_PROFILES);
    return notifications
      .filter(n => n.user_id === user.id)
      .map(n => ({
        ...n,
        actor: profiles.find(p => p.id === n.actor_id)
      }))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public sendNotification(userId: string, actionType: Notification['action_type'], content: string) {
    const notifications = this.getStorageItem<Notification[]>('notifications', SEED_NOTIFICATIONS);
    const currentUser = this.getCurrentUser();
    const newNotif: Notification = {
      id: `notif-${Math.random().toString(36).substring(2, 9)}`,
      user_id: userId,
      actor_id: currentUser?.id || 'system',
      action_type: actionType,
      content,
      read: false,
      created_at: new Date().toISOString()
    };
    notifications.push(newNotif);
    this.setStorageItem('notifications', notifications);
  }

  public markAllNotificationsRead() {
    const user = this.getCurrentUser();
    if (!user) return;
    const notifications = this.getStorageItem<Notification[]>('notifications', SEED_NOTIFICATIONS);
    const updated = notifications.map(n => {
      if (n.user_id === user.id) return { ...n, read: true };
      return n;
    });
    this.setStorageItem('notifications', updated);
  }

  public getUnreadNotificationsCount(): number {
    const user = this.getCurrentUser();
    if (!user) return 0;
    const notifications = this.getStorageItem<Notification[]>('notifications', SEED_NOTIFICATIONS);
    return notifications.filter(n => n.user_id === user.id && !n.read).length;
  }
}

export const mockSupabase = new MockSupabaseService();
export default mockSupabase;
