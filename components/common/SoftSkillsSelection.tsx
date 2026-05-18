'use client';

import { useState } from 'react';
import { SOFT_SKILLS_OPTIONS, SOFT_SKILLS_CATEGORIES, SoftSkillsSelectionProps } from '@/lib/softSkills';

export default function SoftSkillsSelection({
    selectedSkills,
    onSkillsChange,
    maxSkills = 5,
    required = false,
    showCategories = true
}: SoftSkillsSelectionProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');

    const filteredSkills = SOFT_SKILLS_OPTIONS.filter(skill => {
        const matchesSearch = skill.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' ||
            Object.entries(SOFT_SKILLS_CATEGORIES).some(([category, skills]) =>
                category === selectedCategory && skills.includes(skill)
            );
        return matchesSearch && matchesCategory;
    });

    const handleSkillToggle = (skill: string) => {
        if (selectedSkills.includes(skill)) {
            // Remove skill
            onSkillsChange(selectedSkills.filter(s => s !== skill));
        } else if (selectedSkills.length < maxSkills) {
            // Add skill
            onSkillsChange([...selectedSkills, skill]);
        }
    };

    const getSkillButtonClass = (skill: string) => {
        const isSelected = selectedSkills.includes(skill);
        const isDisabled = !isSelected && selectedSkills.length >= maxSkills;

        if (isSelected) {
            return 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700';
        } else if (isDisabled) {
            return 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed';
        } else {
            return 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400';
        }
    };

    return (
        <div className="soft-skills-selection">
            {/* Header */}
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Select Your Top {maxSkills} Soft Skills
                    {required && <span className="text-red-500 ml-1">*</span>}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                    Choose the soft skills that best describe your work style and strengths.
                    Selected: {selectedSkills.length}/{maxSkills}
                </p>
            </div>

            {/* Search and Filter */}
            <div className="mb-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search skills..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {showCategories && (
                        <div className="sm:w-48">
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                           bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="All">All Categories</option>
                                {Object.keys(SOFT_SKILLS_CATEGORIES).map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            </div>

            {/* Selected Skills Summary */}
            {selectedSkills.length > 0 && (
                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                    <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                        Selected Skills ({selectedSkills.length}/{maxSkills}):
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {selectedSkills.map(skill => (
                            <span
                                key={skill}
                                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium 
                           bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100"
                            >
                                {skill}
                                <button
                                    onClick={() => handleSkillToggle(skill)}
                                    className="ml-1 text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {filteredSkills.map(skill => (
                    <button
                        key={skill}
                        onClick={() => handleSkillToggle(skill)}
                        disabled={!selectedSkills.includes(skill) && selectedSkills.length >= maxSkills}
                        className={`px-3 py-2 text-sm font-medium border rounded-md transition-colors
                       ${getSkillButtonClass(skill)}`}
                    >
                        <div className="flex items-center justify-between">
                            <span>{skill}</span>
                            {selectedSkills.includes(skill) && (
                                <span className="ml-2 text-xs">✓</span>
                            )}
                        </div>
                    </button>
                ))}
            </div>

            {/* No Results */}
            {filteredSkills.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <p>No skills found matching your search.</p>
                    <button
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory('All');
                        }}
                        className="mt-2 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        Clear filters
                    </button>
                </div>
            )}

            {/* Validation Message */}
            {required && selectedSkills.length === 0 && (
                <div className="mt-3 text-sm text-red-600 dark:text-red-400">
                    Please select at least one soft skill.
                </div>
            )}
        </div>
    );
}
