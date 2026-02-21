import React, { useState, useEffect } from 'react';
import Sidebar from '../components/common/Sidebar';
import ProfilePanel from '../components/profile/ProfilePanel';
import {
    Dumbbell,
    Plus,
    Trash2,
    CheckCircle2,
    Clock,
    Flame,
    Filter,
    Activity,
    ChevronDown,
    X,
    ClipboardList,
    Loader2
} from 'lucide-react';
import api from '../api';
import { cn } from '../utils/cn';

const ExerciseCard = ({ exercise, onComplete, onDelete }) => (
    <div className={cn(
        "bg-[#1a1c24] p-5 rounded-2xl border border-gray-800/50 flex items-center justify-between group transition-all hover:bg-[#1f222b]",
        exercise.completed && "opacity-60"
    )}>
        <div className="flex items-center gap-4">
            <div className={cn(
                "p-3 rounded-xl",
                exercise.type === 'Cardio' ? "bg-blue-500/10 text-blue-400" :
                    exercise.type === 'Strength' ? "bg-rose-500/10 text-rose-400" :
                        exercise.type === 'Yoga' ? "bg-emerald-500/10 text-emerald-400" :
                            "bg-amber-500/10 text-amber-400"
            )}>
                <Dumbbell className="w-5 h-5" />
            </div>
            <div>
                <h4 className={cn("text-white font-bold text-base mb-1", exercise.completed && "line-through")}>
                    {exercise.name}
                </h4>
                <div className="flex items-center gap-3 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {exercise.duration} mins</span>
                    <span className="flex items-center gap-1"><Flame className="w-3 h-3" /> {exercise.caloriesBurned} kcal</span>
                    <span className="px-2 py-0.5 bg-gray-800 rounded-full text-[10px] uppercase">{exercise.intensity}</span>
                </div>
            </div>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {!exercise.completed && (
                <button
                    onClick={() => onComplete(exercise._id)}
                    className="p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                    title="Mark Completed"
                >
                    <CheckCircle2 className="w-5 h-5" />
                </button>
            )}
            <button
                onClick={() => onDelete(exercise._id)}
                className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                title="Delete"
            >
                <Trash2 className="w-5 h-5" />
            </button>
        </div>
    </div>
);

const Exercises = () => {
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newExercise, setNewExercise] = useState({
        name: '',
        type: 'Cardio',
        duration: '',
        caloriesBurned: '',
        intensity: 'Medium',
        date: new Date().toISOString().split('T')[0]
    });

    const fetchExercises = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/exercise?date=' + new Date().toISOString().split('T')[0]);
            setExercises(data);
        } catch (error) {
            console.error('Error fetching exercises:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExercises();
    }, []);

    const handleAddExercise = async (e) => {
        e.preventDefault();
        try {
            await api.post('/exercise', newExercise);
            setShowAddModal(false);
            setNewExercise({
                name: '',
                type: 'Cardio',
                duration: '',
                caloriesBurned: '',
                intensity: 'Medium',
                date: new Date().toISOString().split('T')[0]
            });
            fetchExercises();
        } catch (error) {
            console.error('Error adding exercise:', error);
        }
    };

    const handleComplete = async (id) => {
        try {
            await api.put(`/exercise/${id}`, { completed: true });
            fetchExercises();
        } catch (error) {
            console.error('Error completing exercise:', error);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/exercise/${id}`);
            fetchExercises();
        } catch (error) {
            console.error('Error deleting exercise:', error);
        }
    };

    const totalBurnedToday = exercises.reduce((acc, curr) => acc + (curr.completed ? curr.caloriesBurned : 0), 0);
    const pendingWorkouts = exercises.filter(e => !e.completed).length;

    return (
        <div className="flex flex-col gap-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">My Workouts</h1>
                    <p className="text-gray-500 font-medium">Manage and track your daily physical activities</p>
                </div>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-[#b0f2e1] text-black px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-[#b0f2e1]/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <Plus className="w-5 h-5" />
                    Add Exercise
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1a1c24] p-6 rounded-[2rem] border border-gray-800/50 flex items-center gap-5">
                    <div className="p-4 bg-orange-500/10 text-orange-500 rounded-2xl">
                        <Flame className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Burned Today</p>
                        <h3 className="text-2xl font-bold text-white">{totalBurnedToday} <span className="text-sm font-normal text-gray-500">kcal</span></h3>
                    </div>
                </div>
                <div className="bg-[#1a1c24] p-6 rounded-[2rem] border border-gray-800/50 flex items-center gap-5">
                    <div className="p-4 bg-[#b0f2e1]/10 text-[#b0f2e1] rounded-2xl">
                        <ClipboardList className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Pending</p>
                        <h3 className="text-2xl font-bold text-white">{pendingWorkouts} <span className="text-sm font-normal text-gray-500">workouts</span></h3>
                    </div>
                </div>
                <div className="bg-[#1a1c24] p-6 rounded-[2rem] border border-gray-800/50 flex items-center gap-5">
                    <div className="p-4 bg-blue-500/10 text-blue-500 rounded-2xl">
                        <Activity className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Total Logs</p>
                        <h3 className="text-2xl font-bold text-white">{exercises.length} <span className="text-sm font-normal text-gray-500">entries</span></h3>
                    </div>
                </div>
            </div>

            {/* Workouts List */}
            <div className="bg-[#1a1c24] p-8 rounded-[2rem] border border-gray-800/50 flex flex-col gap-8 min-h-[400px]">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <Dumbbell className="w-6 h-6 text-[#b0f2e1]" />
                        Today's Schedule
                    </h3>
                    <div className="flex items-center gap-3">
                        <button className="p-2 text-gray-500 hover:text-white transition-colors">
                            <Filter className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {loading ? (
                        <div className="flex-1 flex items-center justify-center py-20">
                            <Loader2 className="w-10 h-10 text-[#b0f2e1] animate-spin" />
                        </div>
                    ) : exercises.length > 0 ? (
                        exercises.map(exercise => (
                            <ExerciseCard
                                key={exercise._id}
                                exercise={exercise}
                                onComplete={handleComplete}
                                onDelete={handleDelete}
                            />
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-20 h-20 bg-gray-800/30 rounded-full flex items-center justify-center mb-6">
                                <Dumbbell className="w-10 h-10 text-gray-600" />
                            </div>
                            <h4 className="text-white font-bold text-lg mb-2">No exercises planned</h4>
                            <p className="text-gray-500 text-sm max-w-xs">Start your fitness journey by adding your first workout for today!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal remains same */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-[#1a1c24] w-full max-w-md rounded-[2.5rem] border border-gray-800 p-8 shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-2xl font-bold text-white">Add Exercise</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-white transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddExercise} className="flex flex-col gap-5">
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Workout Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. HIIT Morning Run"
                                    value={newExercise.name}
                                    onChange={e => setNewExercise({ ...newExercise, name: e.target.value })}
                                    className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Type</label>
                                    <select
                                        value={newExercise.type}
                                        onChange={e => setNewExercise({ ...newExercise, type: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="Cardio">Cardio</option>
                                        <option value="Strength">Strength</option>
                                        <option value="Yoga">Yoga</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Intensity</label>
                                    <select
                                        value={newExercise.intensity}
                                        onChange={e => setNewExercise({ ...newExercise, intensity: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Duration (min)</label>
                                    <input
                                        type="number"
                                        required
                                        placeholder="30"
                                        value={newExercise.duration}
                                        onChange={e => setNewExercise({ ...newExercise, duration: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Calories (kcal)</label>
                                    <input
                                        type="number"
                                        required
                                        placeholder="250"
                                        value={newExercise.caloriesBurned}
                                        onChange={e => setNewExercise({ ...newExercise, caloriesBurned: e.target.value })}
                                        className="bg-[#0d0f14] border border-gray-800 rounded-xl px-4 py-3 text-white outline-none focus:border-[#b0f2e1] transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="mt-4 bg-[#b0f2e1] text-black py-4 rounded-2xl font-bold hover:shadow-lg hover:shadow-[#b0f2e1]/20 transition-all hover:scale-[1.01]"
                            >
                                Schedule Workout
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Exercises;
