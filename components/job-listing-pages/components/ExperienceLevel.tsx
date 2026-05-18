
'use client'
import { useDispatch, useSelector } from "react-redux";
import { addExperience } from "../../../features/filter/filterSlice";
import { experienceLavelCheck } from "../../../features/job/jobSlice";

const ExperienceLevel = () => {
    const { experienceLavel } = useSelector((state: any) => state.job) || {};
    const dispatch = useDispatch();

    // experience handler
    const experienceHandler = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        dispatch(addExperience(e.target.value));
        dispatch(experienceLavelCheck(id));
    };

    return (
        <ul className="space-y-3">
            {experienceLavel?.map((item: any) => (
                <li key={item.id}>
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <div className="relative">
                            <input
                                type="checkbox"
                                checked={item.isChecked}
                                value={item.value}
                                onChange={(e) => experienceHandler(e, item.id)}
                                className="sr-only"
                            />
                            <div className={`w-11 h-6 rounded-full transition-colors duration-200 ${item.isChecked
                                ? 'bg-blue-600 dark:bg-blue-500'
                                : 'bg-gray-300 dark:bg-gray-600'
                                }`}>
                                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${item.isChecked ? 'translate-x-5' : 'translate-x-0.5'
                                    } mt-0.5`}></div>
                            </div>
                        </div>
                        <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">{item.name}</span>
                    </label>
                </li>
            ))}
            <li>
                <button className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium transition-colors">
                    <span className="icon flaticon-plus"></span>
                    <span>View More</span>
                </button>
            </li>
        </ul>
    );
};

export default ExperienceLevel;
