import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { motion } from 'framer-motion';
import { User, School, Book, Award, Briefcase, Link as LinkIcon, Loader, Sparkles } from 'lucide-react';

export const ProfileSetupPage: React.FC = () => {
  const { user, updateProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast('Logged out successfully', 'info');
      navigate('/login');
    } catch (err: any) {
      showToast('Failed to sign out', 'error');
    }
  };

  const [fullName, setFullName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1st Year');
  const [section, setSection] = useState('');
  const [bio, setBio] = useState('');
  const [skillsString, setSkillsString] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [subjectsTaught, setSubjectsTaught] = useState('');
  const [experience, setExperience] = useState('');
  
  const [loading, setLoading] = useState(false);

  // Prefill profile values if they exist
  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setCollegeName(user.college_name || '');
      setDepartment(user.department || '');
      setYear(user.year || '1st Year');
      setSection(user.section || '');
      setBio(user.bio || '');
      setSkillsString(user.skills ? user.skills.join(', ') : '');
      setLinkedinUrl(user.linkedin_url || '');
      setGithubUrl(user.github_url || '');
      setSubjectsTaught(user.subjects_taught || '');
      setExperience(user.experience || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast('Name is required!', 'error');
      return;
    }

    setLoading(true);
    try {
      const skillsArray = skillsString
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const updates: any = {
        full_name: fullName,
        department,
        bio,
        linkedin_url: linkedinUrl,
      };

      if (user?.role === 'student') {
        updates.college_name = collegeName;
        updates.year = year;
        updates.section = section;
        updates.skills = skillsArray;
        updates.github_url = githubUrl;
      } else {
        updates.subjects_taught = subjectsTaught;
        updates.experience = experience;
      }

      await updateProfile(updates);
      showToast('Profile configured successfully!', 'success');
      navigate('/feed');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-12 px-4 flex items-center justify-center">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-gradient-to-tr from-violet-600/10 to-blue-600/10 dark:from-violet-500/5 dark:to-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl bg-white/70 border border-gray-150 rounded-3xl p-8 sm:p-10 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-xl"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-violet-100 dark:bg-violet-950/40 rounded-2xl text-violet-600 dark:text-violet-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent font-poppins">
              Complete Your Profile
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Tell other students and faculty about yourself to start connecting
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-sm font-inter">
          {/* General Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rahul Verma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                  disabled={loading}
                />
                <User className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                Department
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Computer Science & Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                  disabled={loading}
                />
                <Book className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Student Specific Fields */}
          {user.role === 'student' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-455 mb-1.5 uppercase tracking-wider">
                    Campus
                  </label>
                  <div className="relative">
                    <select
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs appearance-none"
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
                    <School className="absolute left-3.5 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                    Academic Year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                    disabled={loading}
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                    Section / Batch
                  </label>
                  <input
                    type="text"
                    placeholder="Section A, Batch 2"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-455 mb-1.5 uppercase tracking-wider">
                    GitHub Profile
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      placeholder="https://github.com/username"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                      disabled={loading}
                    />
                    <LinkIcon className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                  Skills (comma separated)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="React, TypeScript, Tailwind CSS, Node.js"
                    value={skillsString}
                    onChange={(e) => setSkillsString(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                    disabled={loading}
                  />
                  <Award className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </>
          )}

          {/* Teacher Specific Fields */}
          {user.role === 'teacher' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
                    Subjects Taught
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Web Architecture, Artificial Intelligence"
                      value={subjectsTaught}
                      onChange={(e) => setSubjectsTaught(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                      disabled={loading}
                    />
                    <Book className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-455 mb-1.5 uppercase tracking-wider">
                    Experience Details
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="12 Years, Assistant Professor"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                      disabled={loading}
                    />
                    <Briefcase className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Socials & Bio */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
              LinkedIn URL
            </label>
            <div className="relative">
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs"
                disabled={loading}
              />
              <LinkIcon className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
              Profile Bio
            </label>
            <textarea
              placeholder="Tell us about your college objectives, research areas, or tech hobbies..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-xs resize-none"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 active:scale-98 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4.5 h-4.5 animate-spin" />
                  <span>Saving Setup...</span>
                </>
              ) : (
                <span>Finalize Account Setup</span>
              )}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={loading}
              className="py-3 px-6 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-xs font-semibold transition-all hover:bg-gray-50/50 dark:hover:bg-gray-850/50"
            >
              Sign Out
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
