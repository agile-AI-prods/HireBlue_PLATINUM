
'use client'
import { useDispatch, useSelector } from "react-redux";
import { addJobType } from "../../../features/filter/filterSlice";
import { jobTypeCheck } from "../../../features/job/jobSlice";

const JobType = () => {
    const { jobTypeList } = useSelector((state: any) => state.job) || {};
    const dispatch = useDispatch();

    // dispatch job-type
    const jobTypeHandler = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        dispatch(addJobType(e.target.value));
        dispatch(jobTypeCheck(id));
    };

    return (
        <ul className="space-y-3">
            {jobTypeList?.map((item: any) => (
                <li key={item.id}>
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <div className="relative">
                            <input
                                type="checkbox"
                                value={item.value}
                                checked={item.isChecked || false}
                                onChange={(e) => jobTypeHandler(e, item.id)}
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
        </ul>
    );
};

export default JobType;
