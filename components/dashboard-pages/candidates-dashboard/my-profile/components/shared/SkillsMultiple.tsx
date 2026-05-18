"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const SkillsMultiple = () => {
    const { data: session } = useSession();
    const [skills, setSkills] = useState<string[]>([]);
    const [availableSkills, setAvailableSkills] = useState<string[]>([]);
    const [customSkill, setCustomSkill] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (session?.user?.id) {
            fetchSkills();
            fetchAvailableSkills();
        }
    }, [session?.user?.id]);

    const fetchSkills = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/candidates', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setSkills(data.data?.skills || []);
            }
        } catch (error) {
            console.error('Error fetching skills:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableSkills = async () => {
        try {
            const response = await fetch('/api/skills', {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setAvailableSkills(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching available skills:', error);
            // Fallback to common trade skills
            setAvailableSkills([
                'Electrical Installation',
                'Plumbing',
                'HVAC Systems',
                'Welding',
                'Carpentry',
                'Concrete Work',
                'Roofing',
                'Painting',
                'Drywall',
                'Flooring',
                'Tile Work',
                'Blueprint Reading',
                'Safety Protocols',
                'Power Tools',
                'Hand Tools',
                'Equipment Maintenance',
                'Quality Control',
                'Project Management',
                'Team Leadership',
                'Customer Service'
            ]);
        }
    };

    const saveSkills = async (newSkills: string[]) => {
        setSaving(true);
        try {
            const response = await fetch('/api/candidates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    skills: newSkills
                })
            });

            if (response.ok) {
                setSkills(newSkills);
            }
        } catch (error) {
            console.error('Error saving skills:', error);
        } finally {
            setSaving(false);
        }
    };

    const toggleSkill = (skill: string) => {
        const newSkills = skills.includes(skill)
            ? skills.filter(s => s !== skill)
            : [...skills, skill];
        saveSkills(newSkills);
    };

    const addCustomSkill = () => {
        if (!customSkill.trim() || skills.includes(customSkill.trim())) return;

        const newSkills = [...skills, customSkill.trim()];
        saveSkills(newSkills);
        setCustomSkill('');
    };

    const removeSkill = (skill: string) => {
        const newSkills = skills.filter(s => s !== skill);
        saveSkills(newSkills);
    };

    if (loading) {
        return (
            <div className="text-center py-3">
                <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading skills...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="skills-multiple">
            {/* Selected Skills */}
            {skills.length > 0 && (
                <div className="selected-skills mb-3">
                    <h6 className="mb-2 dark:text-white">Your Skills ({skills.length})</h6>
                    <div className="d-flex flex-wrap gap-2">
                        {skills.map((skill) => (
                            <span
                                key={skill}
                                className="badge bg-primary d-flex align-items-center gap-1"
                                style={{ fontSize: '0.9rem', padding: '0.5rem 0.75rem' }}
                            >
                                {skill}
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    style={{ fontSize: '0.7rem' }}
                                    onClick={() => removeSkill(skill)}
                                    title="Remove skill"
                                ></button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Add Custom Skill */}
            <div className="add-custom-skill mb-3">
                <div className="input-group">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Add a custom skill..."
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addCustomSkill()}
                    />
                    <button
                        className="btn btn-outline-primary"
                        type="button"
                        onClick={addCustomSkill}
                        disabled={!customSkill.trim() || skills.includes(customSkill.trim()) || saving}
                    >
                        {saving ? (
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                        ) : (
                            <i className="la la-plus"></i>
                        )}
                    </button>
                </div>
            </div>

            {/* Available Skills */}
            <div className="available-skills">
                <h6 className="mb-2 dark:text-white">Popular Skills</h6>
                <div className="row">
                    {availableSkills.map((skill) => (
                        <div key={skill} className="col-md-6 col-lg-4 mb-2">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`skill-${skill}`}
                                    checked={skills.includes(skill)}
                                    onChange={() => toggleSkill(skill)}
                                    disabled={saving}
                                />
                                <label
                                    className="form-check-label dark:text-white"
                                    htmlFor={`skill-${skill}`}
                                >
                                    {skill}
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Skills Suggestions */}
            <div className="skills-suggestions mt-4">
                <div className="alert alert-info">
                    <i className="la la-lightbulb me-2"></i>
                    <strong>Tip:</strong> Select skills that match your experience and the jobs you're interested in.
                    You can also add custom skills that aren't listed above.
                </div>
            </div>
        </div>
    );
};

export default SkillsMultiple;
