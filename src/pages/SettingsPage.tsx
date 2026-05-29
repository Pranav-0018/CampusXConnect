import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  User, Shield, Bell, Moon, Sun, Loader, Save, Trash2, Key 
} from 'lucide-react';
import { motion } from 'framer-motion';

export const SettingsPage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  // Profile Details Edit State
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [skillsString, setSkillsString] = useState('');
  const [subjectsTaught, setSubjectsTaught] = useState('');
  const [experience, setExperience] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1st Year');
  const [section, setSection] = useState('');
  const [loading, setLoading] = useState(false);

  // Mock Password reset state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setBio(user.bio || '');
      setLinkedinUrl(user.linkedin_url || '');
      setGithubUrl(user.github_url || '');
      setSkillsString(user.skills ? (Array.isArray(user.skills) ? user.skills.join(', ') : '') : '');
      setSubjectsTaught(user.subjects_taught || '');
      setExperience(user.experience || '');
      setCollegeName(user.college_name || '');
      setDepartment(user.department || '');
      setYear(user.year || '1st Year');
      setSection(user.section || '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Name is required!', 'error');
      return;
    }

    setLoading(true);
    try {
      const updates: any = {
        full_name: fullName,
        bio,
        linkedin_url: linkedinUrl,
        department,
      };

      if (user?.role === 'student') {
        const skillsArray = skillsString
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        updates.skills = skillsArray;
        updates.github_url = githubUrl;
        updates.college_name = collegeName;
        updates.year = year;
        updates.section = section;
      } else {
        updates.subjects_taught = subjectsTaught;
        updates.experience = experience;
      }

      await updateProfile(updates);
      showToast('Settings saved successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update settings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      showToast('Please fill out both password fields!', 'warning');
      return;
    }

    setUpdatingPassword(true);
    // Simulate API call
    setTimeout(() => {
      setUpdatingPassword(false);
      setOldPassword('');
      setNewPassword('');
      showToast('Password updated successfully! (Mocked)', 'success');
    }, 1200);
  };

  const handleDeleteAccount = () => {
    if (window.confirm('WARNING: Are you sure you want to permanently delete your account? This action is irreversible.')) {
      showToast('Account deletion initiated. (Mocked)', 'info');
    }
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="bg-white/40 border border-gray-150 rounded-2xl px-5 py-4 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <h2 className="text-lg font-bold text-gray-850 dark:text-gray-250 font-poppins">
          Account Settings
        </h2>
        <p className="text-xs text-gray-400 dark:text-gray-550">
          Modify your display name, adjust preference controls, and reset credentials
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        
        {/* Profile Settings form */}
        <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 sm:p-6 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 font-poppins border-b border-gray-100 dark:border-gray-800/50 pb-2">
            <User className="w-4.5 h-4.5 text-violet-500" />
            <span>Profile Details</span>
          </h3>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4 text-xs font-inter">
            {/* Row 1: Full Name & Major/Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                  {user.role === 'teacher' ? 'Department' : 'Major / Department'}
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Row 2: Student academic info OR Teacher professional info */}
            {user.role === 'student' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Campus
                  </label>
                  <select
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  >
                    <option value="" disabled>Select your campus</option>
                    <option value="Kattankulathur – Chennai">Kattankulathur – Chennai</option>
                    <option value="Ramapuram – Chennai">Ramapuram – Chennai</option>
                    <option value="Vadapalani – Chennai">Vadapalani – Chennai</option>
                    <option value="Tiruchirappalli">Tiruchirappalli</option>
                    <option value="Delhi – NCR">Delhi – NCR</option>
                    <option value="Baburayanpettai, Acharapakkam – Chengalpattu">Baburayanpettai, Acharapakkam – Chengalpattu</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Academic Year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-250 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Subjects Taught (comma separated)
                  </label>
                  <input
                    type="text"
                    value={subjectsTaught}
                    onChange={(e) => setSubjectsTaught(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Years of Experience / Designation
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Row 3: Section & GitHub URL (Student-only) */}
            {user.role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Section
                  </label>
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    placeholder="e.g. A, B, C"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    GitHub Profile URL
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            {/* Row 4: LinkedIn URL & Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  disabled={loading}
                />
              </div>

              {user.role === 'student' && (
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                    Skills (comma separated)
                  </label>
                  <input
                    type="text"
                    value={skillsString}
                    onChange={(e) => setSkillsString(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    disabled={loading}
                  />
                </div>
              )}
            </div>

            {/* Row 5: Profile Bio */}
            <div>
              <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                Profile Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-955/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-4.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-all self-end flex items-center gap-1.5 active:scale-98"
            >
              {loading ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="w-4.5 h-4.5" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Preferences Settings Widget */}
        <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 font-poppins border-b border-gray-100 dark:border-gray-800/50 pb-2">
            <Bell className="w-4.5 h-4.5 text-violet-500" />
            <span>Preferences</span>
          </h3>

          <div className="flex flex-col gap-4 text-xs font-inter">
            <div className="flex justify-between items-center p-3 rounded-xl border border-gray-50 bg-gray-50/10 dark:border-gray-800/20">
              <div>
                <h4 className="font-semibold text-gray-750 dark:text-gray-300">Display Theme</h4>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">Switch between light and dark interface styles</p>
              </div>
              <button
                onClick={toggleTheme}
                className="px-3.5 py-1.8 rounded-xl border border-gray-200 dark:border-gray-800 dark:hover:bg-gray-950 text-gray-600 dark:text-gray-400 font-bold transition-all flex items-center gap-1.5"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-violet-400" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security Reset credentials block */}
        <div className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 font-poppins border-b border-gray-100 dark:border-gray-800/50 pb-2">
            <Shield className="w-4.5 h-4.5 text-violet-500" />
            <span>Security & Authentication</span>
          </h3>

          <form onSubmit={handlePasswordReset} className="flex flex-col gap-4 text-xs font-inter">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                  Old Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  disabled={updatingPassword}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider text-[10px]">
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  disabled={updatingPassword}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="px-4.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-all self-end flex items-center gap-1.5 active:scale-98"
            >
              {updatingPassword ? (
                <span>Updating...</span>
              ) : (
                <>
                  <Key className="w-4.5 h-4.5" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Danger zone delete button */}
        <div className="bg-rose-50/20 border border-rose-200 rounded-2xl p-5 dark:bg-rose-950/5 dark:border-rose-950/40">
          <h3 className="text-sm font-bold text-rose-700 dark:text-rose-500 mb-2 font-poppins">
            Danger Zone
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">
            Deleting your account will purge all associated posts, query questions, and event RSVP registries. This is permanent.
          </p>
          <button
            onClick={handleDeleteAccount}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm active:scale-98 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Account</span>
          </button>
        </div>

      </div>

    </div>
  );
};
