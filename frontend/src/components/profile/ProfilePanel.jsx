import React, { useState, useEffect } from 'react';
import { MoreHorizontal, Loader2, Plus, Camera, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api';

const InfoCard = ({ label, value, unit }) => (
    <div className="bg-[#11131a] p-3 rounded-xl flex-1 text-center">
        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mb-1">{label}</p>
        <p className="text-white font-bold text-sm">
            {value}<span className="text-[10px] font-normal text-gray-400 ml-0.5">{unit}</span>
        </p>
    </div>
);

const ScheduleItem = ({ title, date, startTime, endTime }) => (
    <div className="bg-[#11131a] p-4 rounded-2xl flex items-center justify-between group hover:bg-[#1a1c24] transition-colors cursor-pointer">
        <div>
            <h4 className="text-white font-bold text-sm mb-1">{title}</h4>
            <p className="text-[11px] text-gray-500 font-medium">
                {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, {startTime} - {endTime}
            </p>
        </div>
        <button className="text-gray-600 hover:text-white transition-colors">
            <MoreHorizontal className="w-5 h-5" />
        </button>
    </div>
);

const ProfilePanel = () => {
    const { user, setUser } = useAuth();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const fileInputRef = React.useRef(null);
    const videoRef = React.useRef(null);
    const canvasRef = React.useRef(null);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const { data } = await api.get('/schedule');
                setSchedules(data.slice(0, 4)); // Show only first 4
            } catch (error) {
                console.error('Error fetching schedules:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSchedules();
    }, []);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        uploadAvatar(file);
    };

    const uploadAvatar = async (fileOrBlob) => {
        setUploading(true);
        const formData = new FormData();
        formData.append('image', fileOrBlob, 'avatar.jpg');

        try {
            // 1. Upload the image
            const { data: uploadData } = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // 2. Update the user profile with the new avatar URL
            const { data: userData } = await api.put('/auth/profile', {
                avatar: uploadData.url
            });

            setUser(userData);
            setShowCamera(false);
        } catch (error) {
            console.error('Error uploading avatar:', error);
            alert('Failed to upload image. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const toggleCamera = async () => {
        if (!showCamera) {
            setShowCamera(true);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera: ", err);
                alert("Could not access camera. Please check permissions.");
                setShowCamera(false);
            }
        } else {
            stopCamera();
            setShowCamera(false);
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    };

    const takePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            canvas.toBlob((blob) => {
                uploadAvatar(blob);
                stopCamera();
            }, 'image/jpeg');
        }
    };

    return (
        <aside className="w-80 bg-[#0d0f14] h-screen border-l border-gray-800/50 p-8 flex flex-col gap-10 overflow-y-auto sticky top-0 custom-scrollbar">
            <div className="flex flex-col items-center">
                <div className="relative group/avatar">
                    <div className="w-24 h-24 rounded-full border-4 border-[#1a1c24] p-1 mb-4 overflow-hidden">
                        <img
                            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Summer'}`}
                            alt="Profile"
                            className="w-full h-full rounded-full bg-[#1a1c24] object-cover"
                        />
                        {uploading && (
                            <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                                <Loader2 className="w-6 h-6 text-[#b0f2e1] animate-spin" />
                            </div>
                        )}
                    </div>

                    {/* Hover controls */}
                    <div className="absolute -right-2 bottom-4 flex flex-col gap-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 bg-[#1a1c24] border border-gray-800 rounded-full text-gray-400 hover:text-[#b0f2e1] transition-colors shadow-lg"
                            title="Upload Photo"
                        >
                            <Upload className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={toggleCamera}
                            className="p-2 bg-[#1a1c24] border border-gray-800 rounded-full text-gray-400 hover:text-[#b0f2e1] transition-colors shadow-lg"
                            title="Take Photo"
                        >
                            <Camera className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                </div>

                {showCamera && (
                    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
                        <div className="relative w-full max-w-md bg-[#0d0f14] rounded-3xl overflow-hidden border border-gray-800">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-full bg-black" />
                            <canvas ref={canvasRef} className="hidden" />

                            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-6">
                                <button
                                    onClick={takePhoto}
                                    className="w-16 h-16 rounded-full border-4 border-white bg-white/20 hover:bg-white/40 transition-colors flex items-center justify-center"
                                />
                                <button
                                    onClick={() => { stopCamera(); setShowCamera(false); }}
                                    className="w-16 h-16 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-500 transition-colors flex items-center justify-center"
                                >
                                    <X className="w-8 h-8" />
                                </button>
                            </div>
                        </div>
                        <p className="text-white/60 mt-4 text-sm font-medium">Align your face in the center</p>
                    </div>
                )}
                <h3 className="text-white font-bold text-lg mb-1">{user?.name}</h3>
                <button className="text-[#b0f2e1] text-xs font-medium hover:underline opacity-80 hover:opacity-100 italic transition-opacity">Edit health details</button>
            </div>

            <div className="flex gap-2 w-full">
                <InfoCard label="Weight" value={user?.weight || '--'} unit="kg" />
                <InfoCard label="Height" value={user?.height || '--'} unit="cm" />
                <InfoCard label="Blood Type" value={user?.bloodType || '--'} unit="" />
            </div>

            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-white font-bold text-base tracking-tight">Scheduled</h3>
                    <button className="text-gray-500 hover:text-[#b0f2e1] transition-colors">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex flex-col gap-3 min-h-[100px] justify-center">
                    {loading ? (
                        <Loader2 className="w-6 h-6 text-gray-600 animate-spin mx-auto" />
                    ) : schedules.length > 0 ? (
                        schedules.map((item) => (
                            <ScheduleItem key={item._id} {...item} />
                        ))
                    ) : (
                        <p className="text-gray-600 text-xs text-center italic">No upcoming activities</p>
                    )}
                </div>
            </div>
        </aside>
    );
};

export default ProfilePanel;
