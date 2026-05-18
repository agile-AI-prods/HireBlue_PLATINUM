
'use client'

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addCategory } from "../../../features/filter/filterSlice";

const Categories = () => {
    const { jobList } = useSelector((state: any) => state.filter) || {};
    const [getCategory, setCategory] = useState(jobList.category);

    const dispatch = useDispatch();

    // category handler
    const categoryHandler = (e: React.ChangeEvent<HTMLSelectElement>) => {
        dispatch(addCategory(e.target.value));
    };

    useEffect(() => {
        setCategory(jobList.category);
    }, [setCategory, jobList]);

    return (
        <div className="relative">
            <select
                className="w-full px-4 py-3 pr-10 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors appearance-none cursor-pointer"
                value={jobList.category}
                onChange={categoryHandler}
            >
                <option value="">Choose a category</option>
                <option value="electrician">Electrician</option>
                <option value="plumber">Plumber</option>
                <option value="hvac">HVAC Technician</option>
                <option value="welder">Welder</option>
                <option value="cdl">CDL Driver</option>
                <option value="carpenter">Carpenter</option>
                <option value="mechanic">Mechanic</option>
                <option value="construction">Construction</option>
                <option value="maintenance">Maintenance</option>
                <option value="other">Other Trades</option>
            </select>
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 icon flaticon-briefcase pointer-events-none"></span>
        </div>
    );
};

export default Categories;
