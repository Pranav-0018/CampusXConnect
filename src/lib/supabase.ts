import { createClient } from '@supabase/supabase-js';
import { mockSupabase } from './mockSupabase';
import type { Profile, Post, Comment, Event, Query, QueryAnswer, Project, Notification } from './mockSupabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Detect if we have real Supabase variables configured
const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'https://your-project-ref.supabase.co' && 
  supabaseAnonKey && 
  supabaseAnonKey !== 'your-anon-key-string';

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

if (isSupabaseConfigured) {
  console.log('%c🔌 CampusXConnect Database: CONNECTED to live Supabase Cloud', 'color: #10b981; font-weight: bold; font-size: 11px;');
} else {
  console.log('%c📦 CampusXConnect Database: running in OFFLINE Mock Mode (localStorage)', 'color: #f59e0b; font-weight: bold; font-size: 11px;');
}

// Unified database interface wrapper
export const db = {
  isMock: !isSupabaseConfigured,

  // Auth Operations
  async getCurrentUser(): Promise<Profile | null> {
    if (!supabase) return mockSupabase.getCurrentUser();
    
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();
      
    if (error || !data) return null;
    return data as Profile;
  },

  async signup(email: string, password: string, role: 'student' | 'teacher'): Promise<{ user: Profile | null; error: string | null; emailConfirmationRequired?: boolean }> {
    const cleanEmail = email.toLowerCase().trim();
    if (!supabase) return mockSupabase.signup(cleanEmail, role, password);

    try {
      // Proactive check if email already exists in profiles table
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existingProfile) {
        return { user: null, error: 'This email is already registered. Please sign in or use a different email.' };
      }
    } catch (checkErr) {
      console.warn('Pre-signup email check skipped:', checkErr);
    }

    // Supabase Auth SignUp
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { role }
      }
    });

    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'Sign up failed.' };

    const emailConfirmationRequired = !data.session;

    // Create profile
    const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(cleanEmail)}`;
    const newProfile: Partial<Profile> = {
      id: data.user.id,
      email: cleanEmail,
      role,
      full_name: '',
      avatar_url: avatarUrl,
      points: 50
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert([newProfile], { onConflict: 'id' });

    if (profileError) return { user: null, error: profileError.message };
    return { user: newProfile as Profile, error: null, emailConfirmationRequired };
  },

  async login(email: string, password: string): Promise<{ user: Profile | null; error: string | null }> {
    const cleanEmail = email.toLowerCase().trim();
    if (!supabase) return mockSupabase.login(cleanEmail, password);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: 'User session not found.' };

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) return { user: null, error: 'Profile not found.' };
    return { user: profile as Profile, error: null };
  },

  async logout(): Promise<void> {
    if (!supabase) return mockSupabase.logout();
    await supabase.auth.signOut();
  },

  async updateProfile(profileUpdates: Partial<Profile>): Promise<Profile> {
    if (!supabase) return mockSupabase.updateProfile(profileUpdates);
    
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const { data, error } = await supabase
      .from('profiles')
      .update(profileUpdates)
      .eq('id', user.id)
      .select('*')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to update profile');
    return data as Profile;
  },

  async getProfileById(id: string): Promise<Profile | null> {
    if (!supabase) return mockSupabase.getProfileById(id);

    // Validate UUID format to prevent database 400 Bad Request errors for mock IDs like "user-stud-1"
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return data as Profile;
  },

  async addPoints(userId: string, points: number, reason: string): Promise<void> {
    if (!supabase) return mockSupabase.addPoints(userId, points, reason);
    
    // Call Supabase RPC
    const { error } = await supabase.rpc('add_user_points', {
      target_user_id: userId,
      points_to_add: points,
      point_reason: reason
    });

    if (error) console.error('Error adding points:', error.message);
  },

  // Feed Operations
  async getPosts(): Promise<Post[]> {
    if (!supabase) return mockSupabase.getPosts();

    const { data, error } = await supabase
      .from('posts')
      .select('*, user:profiles(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data as Post[];
  },

  async createPost(content: string, imageUrl?: string): Promise<Post> {
    if (!supabase) return mockSupabase.createPost(content, imageUrl);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const newPost = {
      user_id: user.id,
      content,
      image_url: imageUrl,
      created_at: new Date().toISOString(),
      likes_count: 0,
      comments_count: 0,
      bookmarks_count: 0
    };

    const { data, error } = await supabase
      .from('posts')
      .insert([newPost])
      .select('*, user:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to create post');
    
    // Increment points
    await this.addPoints(user.id, 10, 'Creating a feed post');
    
    return data as Post;
  },

  async toggleLikePost(postId: string): Promise<{ likesCount: number; isLiked: boolean }> {
    if (!supabase) return mockSupabase.toggleLikePost(postId);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    // Check if liked
    const { data: existingLike } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingLike) {
      // Unlike
      await supabase.from('likes').delete().eq('id', existingLike.id);
      
      const { data: updatedPost } = await supabase.rpc('decrement_post_likes', { target_post_id: postId });
      return { likesCount: updatedPost || 0, isLiked: false };
    } else {
      // Like
      await supabase.from('likes').insert([{ post_id: postId, user_id: user.id }]);
      
      const { data: updatedPost } = await supabase.rpc('increment_post_likes', { target_post_id: postId });
      
      // Get post to find author
      const { data: post } = await supabase.from('posts').select('user_id').eq('id', postId).single();
      if (post && post.user_id !== user.id) {
        await this.sendNotification(post.user_id, 'like', `${user.full_name || 'Someone'} liked your post.`);
        await this.addPoints(post.user_id, 2, 'Receiving a like');
      }

      return { likesCount: updatedPost || 0, isLiked: true };
    }
  },

  async isPostLiked(postId: string): Promise<boolean> {
    if (!supabase) return mockSupabase.isPostLiked(postId);

    const user = await this.getCurrentUser();
    if (!user) return false;

    const { data } = await supabase
      .from('likes')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    return !!data;
  },

  async getComments(postId: string): Promise<Comment[]> {
    if (!supabase) return mockSupabase.getComments(postId);

    const { data, error } = await supabase
      .from('comments')
      .select('*, user:profiles(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return data as Comment[];
  },

  async addComment(postId: string, content: string): Promise<Comment> {
    if (!supabase) return mockSupabase.addComment(postId, content);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const newComment = {
      post_id: postId,
      user_id: user.id,
      content,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('comments')
      .insert([newComment])
      .select('*, user:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to add comment');

    // Get post owner to notify
    const { data: post } = await supabase.from('posts').select('user_id').eq('id', postId).single();
    if (post && post.user_id !== user.id) {
      await this.sendNotification(post.user_id, 'comment', `${user.full_name || 'Someone'} commented on your post.`);
      await this.addPoints(post.user_id, 5, 'Receiving a comment');
    }

    return data as Comment;
  },

  async toggleBookmark(postId: string): Promise<boolean> {
    if (!supabase) return mockSupabase.toggleBookmark(postId);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const { data: existingBookmark } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingBookmark) {
      await supabase.from('bookmarks').delete().eq('id', existingBookmark.id);
      return false;
    } else {
      await supabase.from('bookmarks').insert([{ post_id: postId, user_id: user.id }]);
      return true;
    }
  },

  async isPostBookmarked(postId: string): Promise<boolean> {
    if (!supabase) return mockSupabase.isPostBookmarked(postId);

    const user = await this.getCurrentUser();
    if (!user) return false;

    const { data } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .maybeSingle();

    return !!data;
  },

  async getBookmarkedPosts(): Promise<Post[]> {
    if (!supabase) return mockSupabase.getBookmarkedPosts();

    const user = await this.getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', user.id);

    if (error || !data || data.length === 0) return [];
    
    const postIds = data.map(b => b.post_id);
    const { data: posts } = await supabase
      .from('posts')
      .select('*, user:profiles(*)')
      .in('id', postIds)
      .order('created_at', { ascending: false });

    return (posts as Post[]) || [];
  },

  // Events Operations
  async getEvents(): Promise<Event[]> {
    if (!supabase) return mockSupabase.getEvents();

    const { data, error } = await supabase
      .from('events')
      .select('*, organizer:profiles(*)')
      .order('date', { ascending: true });

    if (error) throw new Error(error.message);
    return data as Event[];
  },

  async createEvent(eventData: Omit<Event, 'id' | 'organizer_id' | 'seats_remaining' | 'created_at' | 'organizer'>): Promise<Event> {
    if (!supabase) return mockSupabase.createEvent(eventData);

    const user = await this.getCurrentUser();
    if (!user || user.role !== 'teacher') throw new Error('Unauthorized');

    const newEvent = {
      ...eventData,
      organizer_id: user.id,
      seats_remaining: eventData.seats_limit,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('events')
      .insert([newEvent])
      .select('*, organizer:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to create event');

    // Notify all students
    const { data: students } = await supabase.from('profiles').select('id').eq('role', 'student');
    if (students) {
      for (const student of students) {
        await this.sendNotification(student.id, 'event', `New campus event: "${newEvent.title}" organized by ${user.full_name}.`);
      }
    }

    return data as Event;
  },

  async deleteEvent(eventId: string): Promise<void> {
    if (!supabase) return mockSupabase.deleteEvent(eventId);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId)
      .eq('organizer_id', user.id);

    if (error) throw new Error(error.message);
  },

  async registerForEvent(eventId: string): Promise<{ success: boolean; seatsRemaining: number }> {
    if (!supabase) return mockSupabase.registerForEvent(eventId);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const { data, error } = await supabase.rpc('register_event_rsvp', {
      target_event_id: eventId,
      target_user_id: user.id
    });

    if (error) throw new Error(error.message);

    if (data && data.success) {
      await this.addPoints(user.id, 15, 'Registering for an event');
    }

    return { 
      success: data ? data.success : false, 
      seatsRemaining: data ? data.seats_remaining : 0 
    };
  },

  async getEventRegistrants(eventId: string): Promise<Profile[]> {
    if (!supabase) return mockSupabase.getEventRegistrants(eventId);

    const { data, error } = await supabase
      .from('event_registrations')
      .select('user_id')
      .eq('event_id', eventId);

    if (error || !data || data.length === 0) return [];
    
    const userIds = data.map(r => r.user_id);
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .in('id', userIds);

    return (profiles as Profile[]) || [];
  },

  async isRegisteredForEvent(eventId: string): Promise<boolean> {
    if (!supabase) return mockSupabase.isRegisteredForEvent(eventId);

    const user = await this.getCurrentUser();
    if (!user) return false;

    const { data } = await supabase
      .from('event_registrations')
      .select('*')
      .eq('event_id', eventId)
      .eq('user_id', user.id)
      .maybeSingle();

    return !!data;
  },

  // Queries Operations
  async getQueries(): Promise<Query[]> {
    if (!supabase) return mockSupabase.getQueries();

    const { data, error } = await supabase
      .from('queries')
      .select('*, student:profiles(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data as Query[];
  },

  async askQuery(subject: string, content: string): Promise<Query> {
    if (!supabase) return mockSupabase.askQuery(subject, content);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const newQuery = {
      student_id: user.id,
      subject,
      content,
      status: 'unanswered',
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('queries')
      .insert([newQuery])
      .select('*, student:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to post query');
    return data as Query;
  },

  async getQueryAnswers(queryId: string): Promise<QueryAnswer[]> {
    if (!supabase) return mockSupabase.getQueryAnswers(queryId);

    const { data, error } = await supabase
      .from('query_answers')
      .select('*, author:profiles(*)')
      .eq('query_id', queryId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);
    return data as QueryAnswer[];
  },

  async answerQuery(queryId: string, content: string): Promise<QueryAnswer> {
    if (!supabase) return mockSupabase.answerQuery(queryId, content);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const newAnswer = {
      query_id: queryId,
      author_id: user.id,
      content,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('query_answers')
      .insert([newAnswer])
      .select('*, author:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to submit answer');

    // Update query status to answered
    await supabase.from('queries').update({ status: 'answered' }).eq('id', queryId);

    // Get student ID to notify
    const { data: query } = await supabase.from('queries').select('student_id').eq('id', queryId).single();
    if (query) {
      await this.sendNotification(query.student_id, 'answer', `${user.full_name || 'A teacher'} answered your question.`);
      await this.addPoints(user.id, 30, 'Answering a student query');
    }

    return data as QueryAnswer;
  },

  // Projects Operations
  async getProjects(): Promise<Project[]> {
    if (!supabase) return mockSupabase.getProjects();

    const { data, error } = await supabase
      .from('projects')
      .select('*, creator:profiles(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data as Project[];
  },

  async addProject(projectData: Omit<Project, 'id' | 'user_id' | 'likes_count' | 'comments_count' | 'created_at' | 'creator'>): Promise<Project> {
    if (!supabase) return mockSupabase.addProject(projectData);

    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthorized');

    const newProject = {
      ...projectData,
      user_id: user.id,
      likes_count: 0,
      comments_count: 0,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('projects')
      .insert([newProject])
      .select('*, creator:profiles(*)')
      .single();

    if (error || !data) throw new Error(error?.message || 'Failed to post project');
    
    await this.addPoints(user.id, 50, 'Showcasing a new project');
    return data as Project;
  },

  // Notifications Operations
  async getNotifications(): Promise<Notification[]> {
    if (!supabase) return mockSupabase.getNotifications();

    const user = await this.getCurrentUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('notifications')
      .select('*, actor:profiles(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data as Notification[];
  },

  async sendNotification(userId: string, actionType: Notification['action_type'], content: string): Promise<void> {
    if (!supabase) return mockSupabase.sendNotification(userId, actionType, content);

    const currentUser = await this.getCurrentUser();
    const newNotif = {
      user_id: userId,
      actor_id: currentUser?.id || null,
      action_type: actionType,
      content,
      read: false,
      created_at: new Date().toISOString()
    };

    await supabase.from('notifications').insert([newNotif]);
  },

  async markAllNotificationsRead(): Promise<void> {
    if (!supabase) return mockSupabase.markAllNotificationsRead();

    const user = await this.getCurrentUser();
    if (!user) return;

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id);
  },

  async getUnreadNotificationsCount(): Promise<number> {
    if (!supabase) return mockSupabase.getUnreadNotificationsCount();

    const user = await this.getCurrentUser();
    if (!user) return 0;

    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('read', false);

    if (error) return 0;
    return count || 0;
  },

  async uploadImage(file: File): Promise<string> {
    if (!supabase) {
      // Mock local Base64 upload
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    // Live Supabase upload
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    // Try to ensure bucket exists (ignores error if client has no permission)
    try {
      await supabase.storage.createBucket('posts', { public: true });
    } catch (e) {
      // Ignore permission errors
    }

    const { error: uploadError } = await supabase.storage
      .from('posts')
      .upload(filePath, file);

    if (uploadError) {
      if (uploadError.message.includes('bucket') || uploadError.message.includes('not found')) {
        throw new Error('Supabase Storage: Bucket "posts" not found. Please create a public bucket named "posts" in your Supabase Dashboard -> Storage panel.');
      }
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from('posts')
      .getPublicUrl(filePath);

    if (!data || !data.publicUrl) {
      throw new Error('Failed to retrieve public URL for uploaded file.');
    }

    return data.publicUrl;
  },

  // Real-time Event Subscription Simulation
  subscribe(channel: string, callback: (data: any) => void) {
    if (!supabase) return mockSupabase.subscribe(channel, callback);

    // Generate a unique channel name to prevent "cannot add postgres_changes callbacks... after subscribe()" error
    const uniqueChannel = `${channel}_realtime_${Math.random().toString(36).substring(2, 9)}`;

    // Dynamic subscription router using Supabase channels
    const sub = supabase
      .channel(uniqueChannel)
      .on('postgres_changes', { event: '*', schema: 'public', table: channel }, (payload) => {
        callback(payload.new);
      })
      .subscribe();

    return {
      unsubscribe: () => {
        supabase.removeChannel(sub);
      }
    };
  }
};
