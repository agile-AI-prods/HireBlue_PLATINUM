"use client";
import { useState, useEffect } from "react";

interface WorkHistorySkillsProps {
    data: Record<string, any>;
    onChange: (field: string, value: any) => void;
}

const SOFT_SKILLS_OPTIONS = [
    'Communication',
    'Leadership',
    'Problem Solving',
    'Teamwork',
    'Time Management',
    'Adaptability',
    'Attention to Detail',
    'Critical Thinking',
    'Customer Service',
    'Project Management',
    'Technical Writing',
    'Mentoring',
    'Conflict Resolution',
    'Creativity',
    'Work Ethic',
    'Reliability',
    'Initiative',
    'Patience',
    'Stress Management',
    'Cultural Awareness'
];

const CONTACT_READINESS_OPTIONS = [
    'Immediately available',
    'Available within 1 week',
    'Available within 2 weeks',
    'Available within 1 month',
    'Available within 2 months',
    'Currently employed - need notice period',
    'Open to discussion'
];

export default function WorkHistorySkills({ data, onChange }: WorkHistorySkillsProps) {
    const [workHistory, setWorkHistory] = useState(data.workHistory || '');
    const [softSkills, setSoftSkills] = useState<string[]>(data.softSkills || []);
    const [contactReadiness, setContactReadiness] = useState(data.contactReadiness || '');

    useEffect(() => {
        onChange('workHistory', workHistory);
    }, [workHistory, onChange]);

    useEffect(() => {
        onChange('softSkills', softSkills);
    }, [softSkills, onChange]);

    useEffect(() => {
        onChange('contactReadiness', contactReadiness);
    }, [contactReadiness, onChange]);

    const handleSoftSkillToggle = (skill: string) => {
        setSoftSkills(prev => {
            if (prev.includes(skill)) {
                return prev.filter(s => s !== skill);
            } else {
                return [...prev, skill];
            }
        });
    };

    return (
        <div className="work-history-skills">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Work History & Skills
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                    Help employers understand your background and availability.
                </p>
            </div>

            <div className="space-y-6">
                {/* Work History */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Work History (Last 2 Jobs) *
                    </label>
                    <textarea
                        value={workHistory}
                        onChange={(e) => setWorkHistory(e.target.value)}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Describe your last 2 jobs, including company names, positions, responsibilities, and achievements..."
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Include specific details about your responsibilities and achievements in each role.
                    </p>
                </div>

                {/* Soft Skills */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Soft Skills *
                    </label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Select all skills that apply to you (minimum 3 required)
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {SOFT_SKILLS_OPTIONS.map((skill) => (
                            <label
                                key={skill}
                                className={`flex items-center p-2 rounded-md border cursor-pointer transition-colors ${softSkills.includes(skill)
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={softSkills.includes(skill)}
                                    onChange={() => handleSoftSkillToggle(skill)}
                                    className="sr-only"
                                />
                                <div className="flex items-center">
                                    <div className={`w-4 h-4 rounded border-2 mr-2 ${softSkills.includes(skill)
                                            ? 'border-blue-500 bg-blue-500'
                                            : 'border-gray-300 dark:border-gray-600'
                                        }`}>
                                        {softSkills.includes(skill) && (
                                            <div className="w-2 h-2 bg-white rounded-sm m-0.5"></div>
                                        )}
                                    </div>
                                    <span className="text-sm text-gray-900 dark:text-white">{skill}</span>
                                </div>
                            </label>
                        ))}
                    </div>
                    {softSkills.length > 0 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                            Selected: {softSkills.length} skills
                        </p>
                    )}
                </div>

                {/* Contact Readiness */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        When are you available to start? *
                    </label>
                    <select
                        value={contactReadiness}
                        onChange={(e) => setContactReadiness(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Select your availability</option>
                        {CONTACT_READINESS_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Summary */}
                {(workHistory || softSkills.length > 0 || contactReadiness) && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                            📋 Profile Summary
                        </h5>
                        <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                            {workHistory && (
                                <div>
                                    <span className="font-medium">Work History:</span> {workHistory.length} characters
                                </div>
                            )}
                            {softSkills.length > 0 && (
                                <div>
                                    <span className="font-medium">Soft Skills:</span> {softSkills.length} selected
                                </div>
                            )}
                            {contactReadiness && (
                                <div>
                                    <span className="font-medium">Availability:</span> {contactReadiness}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
