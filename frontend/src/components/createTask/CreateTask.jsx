import React, { useState, useContext } from 'react';
import TaskContext from '../../context/TaskContext';
import TokenContext from '../../context/TokenContext';
import axios from '../../Axios/axios';

function CreateTask() {
    const { dispatch } = useContext(TaskContext);
    const { userToken } = useContext(TokenContext);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState("");
    const [subtasks, setSubtasks] = useState([]);
    const [subtaskInput, setSubtaskInput] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleAdd = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await axios.post(
                "/api/tasks",
                { title, description, category, tags, subtasks },
                {
                    headers: {
                        Authorization: `Bearer ${userToken}`,
                    },
                }
            );
            console.log("Form submitted with data:", { title, description, category, tags, subtasks });
            dispatch({
                type: "ADD_TASK",
                payload: res.data,
            });
            setTitle("");
            setDescription("");
            setCategory("");
            setTags("");
            setSubtasks([]);
        } catch (error) {
            console.error("Error creating task:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAddSubtask = () => {
        if (subtaskInput.trim() !== "") {
            setSubtasks([...subtasks, { title: subtaskInput }]);
            setSubtaskInput("");
        }
    };

    const handleRemoveSubtask = (index) => {
        const updatedSubtasks = subtasks.filter((_, i) => i !== index);
        setSubtasks(updatedSubtasks);
    };

    return (
        <div className="addContainer md:w-1/3 md:mx-auto mx-3 mt-3 flex justify-center">
            <div className='w-11/12'>
                <form onSubmit={handleAdd}>
                    <div>
                        <label htmlFor="title">Title</label>
                        <input
                            type="text"
                            name="title"
                            id="title"
                            value={title}
                            required
                            onChange={(e) => setTitle(e.target.value)}
                            className='bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500' />
                    </div>
                    <div className='my-3'>
                        <label htmlFor="description">Description</label>
                        <textarea
                            rows={5}
                            name="description"
                            id="description"
                            value={description}
                            required
                            onChange={(e) => setDescription(e.target.value)}
                            style={{ resize: "none" }}
                            className='bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500' />
                    </div>
                    <div className="form-field animate-field-6">
                        <label htmlFor="tags" className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                            <span className="mr-2">🏷️</span> Tags (comma-separated)
                        </label>
                        <input
                            type="text"
                            id="tags"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="urgent, important, meeting..."
                            className="w-full bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl p-4 text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-blue-300 focus:border-blue-400 transition-all duration-300 outline-none hover:shadow-lg transform hover:scale-105"
                        />
                    </div>

                    <div className="form-field animate-field-7">
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                            <span className="mr-2">📋</span> Subtasks
                        </label>
                        <div className="flex mb-4">
                            <input
                                type="text"
                                value={subtaskInput}
                                onChange={(e) => setSubtaskInput(e.target.value)}
                                placeholder="Add a subtask..."
                                className="flex-1 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-l-2xl p-4 text-gray-900 placeholder-gray-400 focus:ring-4 focus:ring-blue-300 focus:border-blue-400 transition-all duration-300 outline-none"
                            />
                            <button
                                type="button"
                                onClick={handleAddSubtask}
                                className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white px-6 rounded-r-2xl transition-all duration-300 transform hover:scale-110 hover:shadow-lg font-bold"
                            >
                                ➕
                            </button>
                        </div>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                            {subtasks.map((subtask, index) => (
                                <div key={index} className="flex items-center justify-between bg-white/60 backdrop-blur-sm p-3 rounded-xl shadow-sm animate-subtask-appear">
                                    <span className="text-gray-800 flex items-center">
                                        <span className="mr-2">✅</span>
                                        {subtask.title}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSubtask(index)}
                                        className="text-red-500 hover:text-red-700 transition-colors duration-200 transform hover:scale-125"
                                    >
                                        ❌
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-center mt-8">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 hover:from-blue-600 hover:via-purple-600 hover:to-indigo-700 text-white px-12 py-4 rounded-2xl font-bold text-xl transition-all duration-500 transform hover:scale-110 hover:shadow-2xl focus:ring-4 focus:ring-purple-300 disabled:opacity-50 disabled:cursor-not-allowed ${isSubmitting ? 'animate-pulse' : ''}`}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                                    Creating Task...
                                </div>
                            ) : (
                                <div className="flex items-center">
                                    🚀 Launch Task
                                </div>
                            )}

                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default CreateTask;
