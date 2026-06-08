import React from 'react';
import Task from './Task/Task';
import { useContext } from 'react';
import TaskContext from '../context/TaskContext';

function AllTask() {
    const { tasks } = useContext(TaskContext);
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
            {tasks.length !== 0 ? (
                <div className="max-w-4xl mx-auto space-y-4">
                    {tasks.map((task, index) => (
                        <div
                            key={task.id}
                            className="animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <Task
                                task={task}
                                id={task.id}
                            />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                    <div className="text-6xl mb-4 animate-bounce">📝</div>
                    <h1 className="text-3xl font-bold text-gray-700 mb-2">No Tasks Yet!</h1>
                    <p className="text-gray-500 text-lg">Create your first task to get started on your productivity journey.</p>
                    <div className="mt-6 animate-pulse">
                        <div className="w-16 h-16 bg-blue-200 rounded-full mx-auto mb-4"></div>
                        <p className="text-sm text-gray-400">Add tasks above to see them here</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AllTask;