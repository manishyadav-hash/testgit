import React, { useState, useContext } from 'react';
import moment from 'moment';
import "./task.css";
import TaskContext from '../../context/TaskContext';
import TokenContext from '../../context/TokenContext';
import axios from "../../Axios/axios";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

function Task({ task, id }) {
    const { dispatch } = useContext(TaskContext);
    const { userToken } = useContext(TokenContext);
    const [expanded, setExpanded] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleRemove = async (e) => {
        e.preventDefault();
        if (!confirmDelete) {
            setConfirmDelete(true);
            return;
        }

        setIsDeleting(true);
        try {
            await axios.delete(`/api/tasks/${task.id}`, {
                headers: { Authorization: `Bearer ${userToken}` }
            });
            dispatch({ type: "REMOVE_TASK", id: task.id });
        } catch (error) {
            console.log("Delete error:", error);
            setIsDeleting(false);
        }
        setConfirmDelete(false);
    };

    const handleMarkDone = async (e) => {
        setIsUpdating(true);
        const updatedTask = { ...task, completed: !task.completed };
        console.log("Marking task as done with data:", updatedTask);
        try {
            const response = await axios.put(`/api/tasks/${task.id}`, updatedTask, {
                headers: { Authorization: `Bearer ${userToken}` }
            });
            console.log("Response from backend:", response.data);
            dispatch({ type: "UPDATE_TASK", payload: response.data });
        } catch (error) {
            console.error("Update error:", error.response?.data || error.message);
        }
        setIsUpdating(false);
    };

    const handleSubtaskToggle = async (subtaskIndex) => {
        const updatedSubtasks = task.subtasks.map((sub, idx) =>
            idx === subtaskIndex ? { ...sub, completed: !sub.completed } : sub
        );
        const updatedTask = { ...task, subtasks: updatedSubtasks };
        try {
            await axios.put(`/task/${task.id}`, updatedTask, {
                headers: { Authorization: `Bearer ${userToken}` }
            });
            dispatch({ type: "UPDATE_TASK", payload: updatedTask });
        } catch (error) {
            console.log("Update subtask error:", error);
        }
    };

    const priorityColor = {
        low: 'bg-green-400',
        medium: 'bg-yellow-400',
        high: 'bg-red-400'
    };

    const priorityBorder = {
        low: 'border-green-400',
        medium: 'border-yellow-400',
        high: 'border-red-400'
    };

    return (
        <div className={`bg-white rounded-xl shadow-lg mb-4 p-4 border-l-4 ${priorityBorder[task.priority]} transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${isDeleting ? 'animate-pulse opacity-50' : ''} ${task.completed ? 'bg-gray-100' : ''}`}>
            <div className='flex items-center justify-between'>
                <div className="flex items-center gap-3 flex-1">
                    <button
                        onClick={handleMarkDone}
                        disabled={isUpdating}
                        className={`transition-all duration-200 ${isUpdating ? 'animate-spin' : ''}`}
                    >
                        {task.completed ? (
                            <CheckCircleIcon className="text-green-500 w-6 h-6" />
                        ) : (
                            <RadioButtonUncheckedIcon className="text-gray-400 w-6 h-6 hover:text-blue-500" />
                        )}
                    </button>
                    <div className={`w-4 h-4 rounded-full ${priorityColor[task.priority]} animate-pulse`}></div>
                    <div className="task-info flex-1">
                        <h4 className={`task-title text-lg font-semibold capitalize transition-all duration-300 ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                            {task.title}
                        </h4>
                        <p className="task-description text-sm text-gray-600 mt-1">{task.description}</p>
                        <div className='text-xs text-gray-500 mt-2 flex gap-3 flex-wrap'>
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">📁 {task.category}</span>
                            {task.dueDate && (
                                <span className={`px-2 py-1 rounded-full ${moment(task.dueDate).isBefore(moment()) ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                    📅 {moment(task.dueDate).format('MMM DD')}
                                </span>
                            )}
                            <span className="text-gray-400">🕒 {moment(task.created_at).fromNow()}</span>
                        </div>
                        {Array.isArray(task.tags) && task.tags.length > 0 && (
                            <div className='flex gap-1 mt-2 flex-wrap'>
                                {task.tags.map((tag, idx) => (
                                    <span key={idx} className='bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full animate-fade-in'>
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                    >
                        {expanded ? <ExpandLessIcon className="text-gray-600" /> : <ExpandMoreIcon className="text-gray-600" />}
                    </button>
                    <EditIcon className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors duration-200" />
                    <button
                        onClick={handleRemove}
                        className={`p-2 rounded-full transition-all duration-200 ${confirmDelete ? 'bg-red-100 animate-bounce' : 'hover:bg-red-100'}`}
                        disabled={isDeleting}
                    >
                        <DeleteIcon className="text-red-500" />
                    </button>
                </div>
            </div>
            {confirmDelete && (
                <div className='mt-3 p-3 bg-red-50 rounded-lg border border-red-200 animate-slide-down'>
                    <p className='text-red-700 text-sm'>Are you sure you want to delete this task?</p>
                    <div className='flex gap-2 mt-2'>
                        <button onClick={handleRemove} className='bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors'>Yes</button>
                        <button onClick={() => setConfirmDelete(false)} className='bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600 transition-colors'>No</button>
                    </div>
                </div>
            )}
            {expanded && (
                <div className='mt-4 p-3 bg-gray-50 rounded-lg animate-slide-down'>
                    {task.subtasks.length > 0 && (
                        <div>
                            <h5 className='font-semibold text-gray-800 mb-2'>Subtasks:</h5>
                            <ul className='space-y-2'>
                                {task.subtasks.map((sub, idx) => (
                                    <li key={idx} className='flex items-center gap-2 p-2 bg-white rounded shadow-sm'>
                                        <input
                                            type='checkbox'
                                            checked={sub.completed}
                                            onChange={() => handleSubtaskToggle(idx)}
                                            className='w-4 h-4 text-blue-600 rounded focus:ring-blue-500'
                                        />
                                        <span className={`flex-1 ${sub.completed ? 'line-through text-gray-500' : 'text-gray-800'} transition-all duration-200`}>
                                            {sub.title}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Task;