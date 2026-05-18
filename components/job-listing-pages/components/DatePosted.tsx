
'use client'
import { useDispatch, useSelector } from "react-redux";
import { addDatePosted } from "../../../features/filter/filterSlice";
import { datePostCheck } from "../../../features/job/jobSlice";

const DatePosted = () => {
    const { datePost } = useSelector((state: any) => state.job) || {};
    const dispatch = useDispatch();

    //  date-post handler
    const datePostHandler = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        dispatch(addDatePosted(e.target.value));
        dispatch(datePostCheck(id));
    };

    return (
        <ul className="space-y-3">
            {datePost?.map((item: any) => (
                <li key={item.id}>
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <div className="relative">
                            <input
                                type="radio"
                                value={item.value}
                                onChange={(e) => datePostHandler(e, item.id)}
                                checked={item.isChecked}
                                className="sr-only"
                            />
                            <div className={`w-5 h-5 rounded-full border-2 transition-colors duration-200 ${item.isChecked
                                ? 'border-blue-600 dark:border-blue-500 bg-blue-600 dark:bg-blue-500'
                                : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                                }`}>
                                {item.isChecked && (
                                    <div className="w-2 h-2 bg-white rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                                )}
                            </div>
                        </div>
                        <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">{item.name}</span>
                    </label>
                </li>
            ))}
        </ul>
    );
};

export default DatePosted;
