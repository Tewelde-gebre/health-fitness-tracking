import React, { useState } from 'react';
import {
    Settings as SettingsIcon,
    User,
    Moon,
    Sun,
    Bell,
    Globe,
    Lock,
    Save,
    Check,
    AlertCircle,
    Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { cn } from '../utils/cn';

const SettingsSection = ({ title, icon: Icon, children }) => (
    <div className="bg-[#1a1c24] rounded-[2.5rem] border border-gray-800/50 overflow-hidden shadow-sm">
        <div className="px-8 py-6 border-b border-gray-800 flex items-center gap-3">
            <div className="p-2 bg-[#b0f2e1]/10 text-[#b0f2e1] rounded-lg">
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-lg">{title}</h3>
        </div>
        <div className="p-8 flex flex-col gap-6">
            {children}
        </div>
    </div>
);

const Toggle = ({ enabled, onChange, label, description }) => (
    <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
            <span className="text-white font-medium">{label}</span>
            {description && <span className="text-gray-500 text-xs">{description}</span>}
        </div>
        <button
            onClick={() => onChange(!enabled)}
            className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                enabled ? "bg-[#b0f2e1]" : "bg-gray-700"
            )}
        >
            <span
                className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    enabled ? "translate-x-6" : "translate-x-1"
                )}
            />
        </button>
    </div>
);

const Settings = () => {
    const { user, setUser } = useAuth();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Form States
    const [formData, setFormData] = useState({
        name: user?.name || '',
        weight: user?.weight || '',
        height: user?.height || '',
        bloodType: user?.bloodType || '',
        settings: user?.settings || {
            theme: 'dark',
            notifications: true,
            language: 'English'
        }
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleUpdateSettings = async (updates) => {
        setSaving(true);
        setMessage({ type: '', text: '' });
        try {
            const { data } = await api.put('/settings', updates);
            setUser(data);
            setMessage({ type: 'success', text: 'Settings updated successfully!' });
        } catch (error) {
            console.error('Update settings error:', error);
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update settings' });
        } finally {
            setSaving(false);
            // Clear success message after 3 seconds
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        setSaving(true);
        try {
            await api.put('/settings', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setMessage({ type: 'success', text: 'Password changed successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            console.error('Password change error:', error);
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to change password' });
        } finally {
            setSaving(false);
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    return (
        <div className="flex flex-col gap-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">App Settings</h1>
                    <p className="text-gray-500 font-medium">Customize your experience and manage your account</p>
                </div>

                {message.text && (
                    <div className={cn(
                        "flex items-center gap-2 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-4 duration-300",
                        message.type === 'success' ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                    )}>
                        {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        <span className="text-sm font-bold">{message.text}</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
                <div className="flex flex-col gap-10">
                    {/* Appearance & Preferences */}
                    <SettingsSection title="Preferences" icon={Moon}>
                        <Toggle
                            label="Dark Mode"
                            description="Switch between dark and light themes"
                            enabled={formData.settings.theme === 'dark'}
                            onChange={(val) => {
                                const theme = val ? 'dark' : 'light';
                                setFormData({ ...formData, settings: { ...formData.settings, theme } });
                                handleUpdateSettings({ settings: { ...formData.settings, theme } });
                            }}
                        />
                        <Toggle
                            label="Notifications"
                            description="Receive alerts for your daily workouts and goals"
                            enabled={formData.settings.notifications}
                            onChange={(val) => {
                                setFormData({ ...formData, settings: { ...formData.settings, notifications: val } });
                                handleUpdateSettings({ settings: { ...formData.settings, notifications: val } });
                            }}
                        />
                        <div className="flex flex-col gap-2">
                            <label className="text-white font-medium flex items-center gap-2">
                                <Globe className="w-4 h-4 text-gray-500" />
                                Language
                            </label>
                            <select
                                value={formData.settings.language}
                                onChange={(e) => {
                                    setFormData({ ...formData, settings: { ...formData.settings, language: e.target.value } });
                                    handleUpdateSettings({ settings: { ...formData.settings, language: e.target.value } });
                                }}
                                className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-colors appearance-none cursor-pointer"
                            >
                                <option>English</option>
                                <option>Spanish</option>
                                <option>French</option>
                                <option>German</option>
                            </select>
                        </div>
                    </SettingsSection>

                    {/* Account Details */}
                    <SettingsSection title="Account Details" icon={User}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Full Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Weight (kg)</label>
                                <input
                                    type="number"
                                    value={formData.weight}
                                    onChange={e => setFormData({ ...formData, weight: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Height (cm)</label>
                                <input
                                    type="number"
                                    value={formData.height}
                                    onChange={e => setFormData({ ...formData, height: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Blood Type</label>
                                <select
                                    value={formData.bloodType}
                                    onChange={e => setFormData({ ...formData, bloodType: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all appearance-none"
                                >
                                    <option value="">Select Type</option>
                                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <button
                            onClick={() => handleUpdateSettings({
                                name: formData.name,
                                weight: formData.weight,
                                height: formData.height,
                                bloodType: formData.bloodType
                            })}
                            disabled={saving}
                            className="mt-4 bg-[#b0f2e1] text-black py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-[#b0f2e1]/20 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 group disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                            Save Account Details
                        </button>
                    </SettingsSection>
                </div>

                <div className="flex flex-col gap-10">
                    {/* Security */}
                    <SettingsSection title="Security" icon={Lock}>
                        <form onSubmit={handlePasswordChange} className="flex flex-col gap-5">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Current Password</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordData.currentPassword}
                                    onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={passwordData.newPassword}
                                    onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    value={passwordData.confirmPassword}
                                    onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="mt-2 bg-gray-800 text-white py-4 rounded-2xl font-bold hover:bg-gray-700 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                                Update Password
                            </button>
                        </form>
                    </SettingsSection>

                    {/* Danger Zone */}
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-[2.5rem] p-8">
                        <h3 className="text-rose-500 font-bold text-lg mb-2 flex items-center gap-2">
                            <AlertCircle className="w-5 h-5" />
                            Danger Zone
                        </h3>
                        <p className="text-gray-400 text-sm mb-6">Once you delete your account, there is no going back. Please be certain.</p>
                        <button className="text-rose-500 font-bold border border-rose-500/30 px-6 py-3 rounded-xl hover:bg-rose-500 hover:text-white transition-all duration-300">
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
