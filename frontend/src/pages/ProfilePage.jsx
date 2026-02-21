import React, { useState, useRef } from 'react';
import {
    User as UserIcon,
    Camera,
    MapPin,
    Briefcase,
    GraduationCap,
    Calendar,
    Edit2,
    Save,
    X,
    Weight,
    Ruler,
    Droplets,
    Loader2,
    Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { cn } from '../utils/cn';

const InfoCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-[#1a1c24] p-6 rounded-3xl border border-gray-800/50 flex flex-col gap-3 group hover:border-[#b0f2e1]/30 transition-all">
        <div className={cn("p-3 rounded-2xl w-fit transition-transform group-hover:scale-110", color)}>
            <Icon className="w-5 h-5" />
        </div>
        <div>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
            <p className="text-white font-bold text-lg">{value || 'Not set'}</p>
        </div>
    </div>
);

const ProfilePage = () => {
    const { user, setUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: user?.name || '',
        gender: user?.gender || '',
        age: user?.age || '',
        hometown: user?.hometown || '',
        jobTitle: user?.jobTitle || '',
        company: user?.company || '',
        aboutMe: user?.aboutMe || '',
        weight: user?.weight || '',
        height: user?.height || '',
        bloodType: user?.bloodType || '',
        avatar: user?.avatar || ''
    });

    const handleSave = async () => {
        setSaving(true);
        try {
            const { data } = await api.put('/settings', formData);
            setUser(data);
            setIsEditing(false);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            console.error('Update profile error:', error);
            setMessage({ type: 'error', text: 'Failed to update profile' });
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('image', file);

        setSaving(true);
        try {
            const { data } = await api.post('/upload', uploadData);
            setFormData({ ...formData, avatar: data.url });
            // Immediately update the user profile too
            const updateRes = await api.put('/settings', { avatar: data.url });
            setUser(updateRes.data);
            setMessage({ type: 'success', text: 'Avatar updated!' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            console.error('Avatar upload error:', error);
            setMessage({ type: 'error', text: 'Failed to upload photo' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="flex-1 p-10 flex flex-col gap-10 overflow-y-auto max-h-screen custom-scrollbar">
            {/* Profile Header Card */}
            <div className="relative bg-[#1a1c24] rounded-[3rem] border border-gray-800/50 p-10 overflow-hidden shadow-2xl">
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#b0f2e1]/5 rounded-full blur-3xl -mr-20 -mt-20"></div>

                <div className="relative flex flex-col md:flex-row items-center gap-10">
                    {/* Avatar Section */}
                    <div className="relative group">
                        <div className="w-40 h-40 rounded-[2.5rem] overflow-hidden border-4 border-[#b0f2e1]/20 shadow-xl group-hover:border-[#b0f2e1]/50 transition-all">
                            {formData.avatar ? (
                                <img src={formData.avatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-[#0d0f14] flex items-center justify-center">
                                    <UserIcon className="w-16 h-16 text-gray-700" />
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-2 right-2 p-3 bg-[#b0f2e1] text-black rounded-2xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                        >
                            <Camera className="w-5 h-5" />
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                        />
                    </div>

                    {/* Name & Title Section */}
                    <div className="flex-1 text-center md:text-left">
                        <div className="flex flex-col gap-2 mb-6">
                            <h1 className="text-4xl font-bold text-white tracking-tight leading-none">{user?.name}</h1>
                            <p className="text-[#b0f2e1] font-medium tracking-wide flex items-center justify-center md:justify-start gap-2">
                                <Briefcase className="w-4 h-4" />
                                {user?.jobTitle || 'Fitness Enthusiast'} @ {user?.company || 'Goal Getter'}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/50 rounded-xl text-gray-400 text-sm">
                                <MapPin className="w-4 h-4 text-rose-400" />
                                {user?.hometown || 'Earth'}
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/50 rounded-xl text-gray-400 text-sm">
                                <Calendar className="w-4 h-4 text-emerald-400" />
                                Age: {user?.age || 'N/A'}
                            </div>
                        </div>
                    </div>

                    {/* Action Section */}
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className={cn(
                                "px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg",
                                isEditing ? "bg-gray-800 text-white hover:bg-gray-700" : "bg-[#b0f2e1] text-black hover:shadow-[#b0f2e1]/20 hover:scale-[1.02]"
                            )}
                        >
                            {isEditing ? <X className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>

                        {message.text && (
                            <div className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold",
                                message.type === 'success' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                            )}>
                                {message.type === 'success' ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                {message.text}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Content Area */}
                <div className="lg:col-span-2 flex flex-col gap-10">
                    {isEditing ? (
                        <div className="bg-[#1a1c24] rounded-[2.5rem] p-10 border border-gray-800/50 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Hometown</label>
                                    <input
                                        type="text"
                                        value={formData.hometown}
                                        onChange={e => setFormData({ ...formData, hometown: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Job Title</label>
                                    <input
                                        type="text"
                                        value={formData.jobTitle}
                                        onChange={e => setFormData({ ...formData, jobTitle: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Company</label>
                                    <input
                                        type="text"
                                        value={formData.company}
                                        onChange={e => setFormData({ ...formData, company: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">About Me</label>
                                <textarea
                                    rows={4}
                                    value={formData.aboutMe}
                                    onChange={e => setFormData({ ...formData, aboutMe: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-[#b0f2e1] transition-all resize-none"
                                    placeholder="Write something about your fitness journey..."
                                />
                            </div>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="bg-[#b0f2e1] text-black py-5 rounded-2xl font-bold hover:shadow-lg hover:shadow-[#b0f2e1]/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                                Save Profile Changes
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-10">
                            {/* Bio Section */}
                            <div className="bg-[#1a1c24] p-10 rounded-[3rem] border border-gray-800/50">
                                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                    <Edit2 className="w-5 h-5 text-[#b0f2e1]" />
                                    About Me
                                </h3>
                                <p className="text-gray-400 leading-relaxed text-lg italic uppercase tracking-tight">
                                    {user?.aboutMe || "No fitness bio yet. Update your profile to tell us about your goals!"}
                                </p>
                            </div>

                            {/* Quick Health Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <InfoCard label="Weight" value={`${user?.weight || '--'} kg`} icon={Weight} color="bg-orange-500/10 text-orange-400" />
                                <InfoCard label="Height" value={`${user?.height || '--'} cm`} icon={Ruler} color="bg-blue-500/10 text-blue-400" />
                                <InfoCard label="Blood" value={user?.bloodType || '--'} icon={Droplets} color="bg-rose-500/10 text-rose-400" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Area */}
                <div className="flex flex-col gap-10">
                    <div className="bg-[#1a1c24] p-8 rounded-[3rem] border border-gray-800/50 flex flex-col gap-8">
                        <h3 className="text-xl font-bold text-white mb-2 tracking-tight">Personal Data</h3>

                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between py-4 border-b border-gray-800/50">
                                <span className="text-gray-500 font-medium">Gender</span>
                                <span className="text-white font-bold">{user?.gender || 'Not specified'}</span>
                            </div>
                            <div className="flex items-center justify-between py-4 border-b border-gray-800/50">
                                <span className="text-gray-500 font-medium">Age</span>
                                <span className="text-white font-bold">{user?.age || '--'} Years Old</span>
                            </div>
                            <div className="flex items-center justify-between py-4">
                                <span className="text-gray-500 font-medium">Status</span>
                                <span className="flex items-center gap-1.5 text-emerald-500 font-bold px-3 py-1 bg-emerald-500/10 rounded-full text-xs">
                                    Active User
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Summary Widget */}
                    <div className="bg-gradient-to-br from-[#b0f2e1]/10 to-transparent p-10 rounded-[3.5rem] border border-[#b0f2e1]/10 flex flex-col items-center text-center gap-6">
                        <div className="w-20 h-20 bg-[#b0f2e1] rounded-3xl flex items-center justify-center rotate-12 shadow-xl shadow-[#b0f2e1]/20">
                            <GraduationCap className="w-10 h-10 text-black -rotate-12" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold text-xl mb-2">Keep Grinding!</h4>
                            <p className="text-gray-500 text-sm leading-relaxed">You've completed 85% of your fitness program. Only 2 weeks left to your goal!</p>
                        </div>
                        <button className="w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-gray-100 transition-colors shadow-lg">
                            View Progress
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ProfilePage;
