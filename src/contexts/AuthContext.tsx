import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../lib/supabase';
import type { Profile } from '../lib/mockSupabase';

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error: string | null }>;
  signUp: (email: string, password: string, role: 'student' | 'teacher') => Promise<{ success: boolean; error: string | null; emailConfirmationRequired?: boolean }>;
  signOut: () => Promise<void>;
  updateProfile: (profileUpdates: Partial<Profile>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const currentUser = await db.getCurrentUser();
      setUser(currentUser);
    } catch (err) {
      console.error('Error refreshing session:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await db.login(email, password);
      if (res.user) {
        setUser(res.user);
        return { success: true, error: null };
      }
      return { success: false, error: res.error };
    } catch (err: any) {
      return { success: false, error: err.message || 'An error occurred during sign in.' };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, role: 'student' | 'teacher') => {
    setLoading(true);
    try {
      const res = await db.signup(email, password, role);
      if (res.user) {
        // If email confirmation is required, don't set the user in local state immediately
        setUser(res.emailConfirmationRequired ? null : res.user);
        return { success: true, error: null, emailConfirmationRequired: res.emailConfirmationRequired };
      }
      return { success: false, error: res.error, emailConfirmationRequired: false };
    } catch (err: any) {
      return { success: false, error: err.message || 'An error occurred during registration.', emailConfirmationRequired: false };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await db.logout();
      setUser(null);
    } catch (err) {
      console.error('Error signing out:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileUpdates: Partial<Profile>) => {
    try {
      const updatedUser = await db.updateProfile(profileUpdates);
      setUser(updatedUser);
    } catch (err) {
      console.error('Failed to update profile:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
